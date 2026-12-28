import { useEffect, useId, useRef, useState } from 'react';
import ClothesCalculator from './ClothesCalculator.jsx';
import BagDistributionEditor from './BagDistributionEditor.jsx';
import BagView from './BagView.jsx';
import PreDepartureChecklist from './PreDepartureChecklist.jsx';
import SwipeDeck from './SwipeDeck.jsx';
import UsageReview from './UsageReview.jsx';
import { backupFilename } from './backup.js';
import { bagLabels, currentBagLabels, legacyBagLabels } from './bags.js';
import { copyActiveTrip } from './copyTrip.js';
import { importantItems, itemMarkers } from './data.js';
import { refreshOfflineApp } from './offline-register.js';
import { allItems, clearAllPackedQuantities, deduplicateGroups, defaultState, getGroupItems, getGroupSections, getGroups, getItemBagAllocations, getShoppingItems, normalizeName, progress, searchGroups, setItemBag, setItemBagPackedQuantity, setItemBagQuantity, setItemQuantity, setItemSelected, setItemSuperImportant, synchronizeCheckedQuantity } from './logic.js';
import { createPreDepartureChecklist, withPreDepartureSuggestions } from './preDepartureChecklist.js';
import { useBackupReminder } from './useBackupReminder.js';
import { cycleTopicFilter, focusFilters, getExcludedItems, getFilterCounts, getItemsForRelevance, getRelevantItems, isItemRelevant, personFilters, topicFilters, travelFilters } from './travelFilters.js';
import { applyClothesTotalsToList, createTrip, createTripsBackup, loadTripStore, readTripsBackup, readTripStore, saveTripStore, TRIPS_STORAGE_KEY, updateActiveTrip } from './trips.js';
import { applySwipeChoice, reviseSwipeChoice, swipeHistoryAction, swipeHistoryId, swipeItemState, undoSwipeChoice, undoSwipeRevision } from './swipe.js';

const storageErrorMessage = 'Listen kunne ikke gemmes i browseren. Kontrollér browserens lagerindstillinger, så dine valg ikke går tabt.';
const sortCheckedStorageKey = 'pak-og-afsted-sort-checked-last';
const showDuplicatesStorageKey = 'pak-og-afsted-show-duplicates';

function loadState() {
  try {
    const store = loadTripStore(localStorage);
    return {
      store, snapshot: localStorage.getItem(TRIPS_STORAGE_KEY),
      sortCheckedLast: localStorage.getItem(sortCheckedStorageKey) === 'true',
      showDuplicates: localStorage.getItem(showDuplicatesStorageKey) !== 'false', error: false
    };
  } catch (error) {
    console.error('Kunne ikke indlæse rejserne:', error);
    return { store: null, error: true };
  }
}

const markerLabels = {
  baby: { emoji: '👶', label: 'Børn og baby' },
  man: { emoji: '🕺', label: 'Typisk til mænd' },
  woman: { emoji: '💃', label: 'Typisk til kvinder' }
};

function OfflineStatus() {
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');
  useEffect(() => {
    let active = true;
    function updateOnline() { setOnline(navigator.onLine); }
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        if (active) setReady(true);
      }).catch(error => console.error('Kunne ikke kontrollere offline-adgang:', error));
    }
    return () => {
      active = false;
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
    };
  }, []);
  async function updateApp() {
    setUpdating(true);
    setUpdateError('');
    try {
      await refreshOfflineApp({
        serviceWorker: navigator.serviceWorker,
        scope: new URL(import.meta.env.BASE_URL, window.location.href).href,
        online: navigator.onLine
      });
      window.location.reload();
    } catch (error) {
      console.error('Kunne ikke opdatere appen:', error);
      setUpdateError(error instanceof Error ? error.message : 'Appen kunne ikke opdateres. Prøv igen.');
      setUpdating(false);
    }
  }
  return <div className="offline-update">
    {ready && <p className="offline-status" role="status">{online ? '✓ Klar til offlinebrug' : '📴 Offline – ændringer gemmes på denne enhed'}</p>}
    <button type="button" className="backup-button" disabled={updating} onClick={updateApp}>{updating ? 'Opdaterer appen…' : 'Opdatér appen'}</button>
    <p className="offline-update-hint">Henter appens nyeste filer. Dine rejser og pakkelister bevares.</p>
    {updateError && <p className="storage-message" role="alert">{updateError}</p>}
  </div>;
}

function QuantityInput({ item, quantity, onQuantity }) {
  const [value, setValue] = useState(String(quantity));
  const [error, setError] = useState('');
  useEffect(() => setValue(String(quantity)), [quantity]);
  function changeValue(next) {
    setValue(next);
    const number = Number(next);
    if (next !== '' && Number.isInteger(number) && number >= 1 && number <= 999) {
      try {
        if (onQuantity(item.id, number)) setError('');
        else {
          setError('Antallet kunne ikke gemmes.');
          setValue(String(quantity));
        }
      } catch (problem) {
        setError(problem.message);
        setValue(String(quantity));
      }
    }
  }
  function finishEditing() {
    const number = Number(value);
    if (value === '' || !Number.isInteger(number) || number < 1 || number > 999) {
      setError('Vælg et helt antal fra 1 til 999.');
      setValue(String(quantity));
    }
  }
  return <>
    <label><span className="item-details-field-label">Antal</span>
      <input type="number" min="1" max="999" step="1" aria-label={`Antal: ${item.name}`}
        aria-invalid={!!error || undefined} value={value} onChange={event => changeValue(event.target.value)} onBlur={finishEditing} />
    </label>
    {error && <span className="quantity-error" role="alert">{error}</span>}
  </>;
}

export function ItemRow({ item, group, mode, selected, superImportant, checked, shopping, quantities, packedQuantities = {}, bags, packingList, onSelect, onSuperImportant, onCheck, onShopping, onRemove, onQuantity, onBag, onBagQuantity, printing, relevant }) {
  const marker = markerLabels[itemMarkers[item.id] || (group.id === 'family' ? 'baby' : '')];
  const choosing = mode === 'all';
  const isSuperImportant = superImportant.includes(item.id);
  const importantId = useId();
  const quantity = quantities[item.id] || 1;
  const packed = packedQuantities[item.id] ?? (checked.includes(item.id) ? quantity : 0);
  const distributed = !!packingList?.bagAllocations?.[item.id];
  const distribution = printing && distributed ? getItemBagAllocations(packingList, item.id) : null;
  const printDistribution = distribution && [
    ...Object.entries(distribution.allocations).map(([bag, amount]) => `${bagLabels[bag]}: ${amount.packed}/${amount.quantity} pakket`),
    ...(distribution.unassigned.quantity ? [`Ufordelt: ${distribution.unassigned.packed}/${distribution.unassigned.quantity} pakket`] : [])
  ].join(' · ');
  if (mode === 'details' && !printing) {
    return <div className="item-details-row">
      <span className="item-details-name">{item.name}</span>
      <div className="item-details">
        <QuantityInput item={item} quantity={quantities[item.id] || 1} onQuantity={onQuantity} />
        <label><span className="item-details-field-label">Taske</span>
          <select aria-label={`Taske: ${item.name}`} value={distributed && !bags[item.id] ? 'distributed' : bags[item.id] || ''} disabled={distributed} onChange={event => onBag(item.id, event.target.value)}>
            <option value="">Ikke valgt</option>
            {distributed && !bags[item.id] && <option value="distributed">Fordelt på tasker</option>}
            {legacyBagLabels[bags[item.id]] && <option value={bags[item.id]} disabled>{legacyBagLabels[bags[item.id]]} – vælg ny taske</option>}
            {Object.entries(currentBagLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      {packingList && <details className="bag-distribution">
        <summary>Fordel på flere tasker</summary>
        {distributed && <p className="muted">Tilpas fordelingen her, så ingen pakkede antal overskrives.</p>}
        <BagDistributionEditor list={packingList} item={item} onBagQuantity={onBagQuantity} />
      </details>}
    </div>;
  }
  return (
    <>
    <div className={`item-row${choosing ? ' item-row--selection' : ''}${choosing && isSuperImportant ? ' item-row--super-important' : ''}${choosing && !isItemRelevant(group.id, item.id, relevant) ? ' item-row--deprioritized' : ''}`}>
      <label className="item-label">
        <input type="checkbox" aria-label={`${choosing ? 'Vælg' : 'Pakket'}: ${item.name}`} checked={(choosing ? selected : checked).includes(item.id)} aria-describedby={importantItems.has(item.id) ? importantId : undefined} onChange={event => (choosing ? onSelect : onCheck)(item.id, event.target.checked)} />
        <span className="checkmark" aria-hidden="true"></span>
        <span className="item-name">{item.name}</span>
        {marker && <span className="item-marker" role="img" aria-label={marker.label} title={marker.label}>{marker.emoji}</span>}
      </label>
      {choosing ? (
        <button type="button" className="heart-toggle" aria-label={`Supervigtig for mig: ${item.name}`} aria-pressed={isSuperImportant} title={isSuperImportant ? 'Fjern supervigtig' : 'Markér som supervigtig'} onClick={() => onSuperImportant(item.id, !isSuperImportant)}>{isSuperImportant ? '♥' : '♡'}</button>
      ) : isSuperImportant && <span className="super-important-marker" role="img" aria-label="Supervigtig for mig" title="Supervigtig for mig">♥</span>}
      {importantItems.has(item.id) && <span className="important-badge" id={importantId}>Vigtigt</span>}
      {mode === 'personal' && <button type="button" className="shopping-toggle" aria-label={`Skal skaffes: ${item.name}`} aria-pressed={shopping.includes(item.id)} onClick={() => onShopping(item.id, !shopping.includes(item.id))}>
        {shopping.includes(item.id) && !printing ? 'På indkøbslisten' : 'Skal skaffes'}
      </button>}
      {mode === 'personal' && <button type="button" className="remove-item" aria-label={`Fjern ${item.name} fra Vigtigt for mig`} title="Fjern fra Vigtigt for mig" onClick={() => onSelect(item.id, false)}>×</button>}
      {choosing && group.id === 'custom' && (
        <button type="button" className="remove-item" aria-label={`Fjern ${item.name}`} onClick={() => onRemove(item)}>×</button>
      )}
    </div>
    {printing && <div className="item-details-print">Antal: {quantity}{distributed
      ? ` · ${printDistribution}`
      : bags[item.id] ? ` · ${bagLabels[bags[item.id]]}` : ''}{quantity > 1 ? ` · Pakket: ${packed}/${quantity}` : ''}</div>}
    </>
  );
}

export function Category({ group, mode, selected, superImportant, checked, shopping, quantities, packedQuantities, bags, packingList, onSelect, onSuperImportant, onCheck, onShopping, onRemove, onQuantity, onBag, onBagQuantity, printing, relevant, showRelevant, showMarked }) {
  const choosing = mode === 'all';
  const items = getGroupItems(group).filter(item => !item.searchContext);
  const selectedIds = new Set(selected);
  const matchesSection = item => showRelevant === undefined || isItemRelevant(group.id, item.id, relevant) === showRelevant;
  const visibleItems = (choosing ? (showRelevant === undefined ? group.items : getItemsForRelevance(group, relevant, showRelevant)) : group.items.filter(item =>
    selectedIds.has(item.id) || item.children?.some(child => selectedIds.has(child.id))
  )).filter(item => !item.searchContext || item.children?.some(child => choosing || selectedIds.has(child.id)));
  const markedItems = choosing ? selectedIds : new Set(checked);
  const matchesMarked = item => showMarked === undefined || markedItems.has(item.id) === showMarked;
  const countedItems = (choosing ? items.filter(matchesSection) : items.filter(item => selectedIds.has(item.id))).filter(matchesMarked);
  const rowProps = { group, mode, selected, superImportant, checked, shopping, quantities, packedQuantities, bags, packingList, onSelect, onSuperImportant, onCheck, onShopping, onRemove, onQuantity, onBag, onBagQuantity, printing, relevant };
  const sections = getGroupSections(group, visibleItems).map(section => ({
    ...section,
    entries: section.items.flatMap(item => {
      const showRow = !item.searchContext && (choosing ? matchesSection(item) : selectedIds.has(item.id)) && matchesMarked(item);
      const children = (choosing ? item.children : item.children?.filter(child => selectedIds.has(child.id))) || [];
      const visibleChildren = children.filter(matchesMarked);
      return showRow || visibleChildren.length ? [{ item, showRow, children: visibleChildren }] : [];
    })
  })).filter(section => section.entries.length);
  if (!sections.length) return null;
  return (
    <section className={`category-card${mode === 'details' ? ' category-card--details' : ''}`}>
      <div className="category-heading">
        <span className="category-icon" aria-hidden="true">{group.icon}</span>
        <h4>{group.title}</h4>
        {mode !== 'details' && <span className="category-count">{countedItems.filter(item => markedItems.has(item.id)).length}/{countedItems.length}</span>}
      </div>
      {sections.map(section => (
          <div className="category-section" key={section.title}>
            {section.title && <h5>{section.title}</h5>}
            <ul className="item-list">
              {section.entries.map(({ item, showRow, children }) => (
                <li key={item.id}>
                  {showRow
                    ? <ItemRow item={item} {...rowProps} />
                    : <div className="subitem-context">{item.name}</div>}
                  {children.length > 0 && (
                    <ul className="subitem-list" aria-label={`Underpunkter til ${item.name}`}>
                      {children.map(child => <li key={child.id}><ItemRow item={child} {...rowProps} /></li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
      ))}
    </section>
  );
}

export default function App() {
  const [initial] = useState(loadState);
  const backupReminder = useBackupReminder();
  const [store, setStore] = useState(initial.store);
  const trip = store?.trips.find(entry => entry.id === store.activeId);
  const list = trip?.packingList || defaultState();
  const [mode, setMode] = useState(list.selected.length ? 'personal' : 'all');
  const [swipeMode, setSwipeMode] = useState(false);
  const [swipeCycle, setSwipeCycle] = useState(0);
  const [sortCheckedLast, setSortCheckedLast] = useState(initial.sortCheckedLast || false);
  const [sortError, setSortError] = useState(false);
  const [showDuplicates, setShowDuplicates] = useState(initial.showDuplicates !== false);
  const [duplicatesError, setDuplicatesError] = useState(false);
  const [page, setPage] = useState('packing');
  const [activeFilters, setActiveFilters] = useState([]);
  const [excludedFilters, setExcludedFilters] = useState([]);
  const [search, setSearch] = useState('');
  const [storageError, setStorageError] = useState(initial.error);
  const [customName, setCustomName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [tripName, setTripName] = useState('');
  const [tripMessage, setTripMessage] = useState('');
  const storageSnapshot = useRef(initial.snapshot);
  const customInput = useRef(null);
  const importInput = useRef(null);

  function updateStore(next) {
    try {
      saveTripStore(localStorage, next, storageSnapshot.current);
      storageSnapshot.current = JSON.stringify(next);
      setStore(next);
      setStorageError(false);
      return true;
    } catch (error) {
      setStorageError(error.message.startsWith('Rejserne er ændret i en anden fane.')
        ? error.message : storageErrorMessage);
      console.error('Kunne ikke gemme rejserne:', error);
      return false;
    }
  }

  function updateList(next) {
    return updateStore(updateActiveTrip(store, { packingList: next }));
  }

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === sortCheckedStorageKey) {
        setSortCheckedLast(event.newValue === 'true');
        return;
      }
      if (event.key === showDuplicatesStorageKey) {
        setShowDuplicates(event.newValue !== 'false');
        return;
      }
      if (event.key !== TRIPS_STORAGE_KEY) return;
      try {
        if (!event.newValue) throw new Error('Rejsedata blev fjernet i en anden fane.');
        const next = readTripStore(JSON.parse(event.newValue));
        storageSnapshot.current = event.newValue;
        setStore(next);
        setStorageError(false);
      } catch (error) {
        setStorageError(true);
        console.error('Kunne ikke opdatere rejserne:', error);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  if (!store || !trip) {
    return <main className="workspace"><div className="wrap">
      <h1>Rejserne kunne ikke indlæses</h1>
      <p className="storage-message" role="alert">Kontrollér browserens lagerindstillinger. Dine eksisterende data er ikke blevet nulstillet.</p>
    </div></main>;
  }

  function addTrip(event) {
    event.preventDefault();
    try {
      const next = createTrip(store, tripName);
      if (!updateStore(next)) return;
      setTripName('');
      setTripMessage('Rejsen er oprettet.');
      setMode('all');
      setSearch('');
      setActiveFilters([]);
      setExcludedFilters([]);
    } catch (error) {
      setTripMessage(error.message);
    }
  }

  function duplicateTrip() {
    const name = window.prompt('Navn til den nye rejse:', `${trip.name} (kopi)`);
    if (name === null) return;
    try {
      const next = copyActiveTrip(store, name);
      if (!updateStore(next)) return;
      setTripMessage('Rejsen er kopieret. Pakning og swipe-historik starter forfra.');
      setMode(next.trips.find(entry => entry.id === next.activeId).packingList.selected.length ? 'personal' : 'all');
      setSwipeMode(false);
      setSearch('');
      setActiveFilters([]);
      setExcludedFilters([]);
    } catch (error) {
      setTripMessage(error.message);
    }
  }

  function switchTrip(id) {
    const next = store.trips.find(entry => entry.id === id);
    if (!next || !updateStore({ ...store, activeId: id })) return;
    setMode(next.packingList.selected.length ? 'personal' : 'all');
    setSearch('');
    setActiveFilters([]);
    setExcludedFilters([]);
    setTripMessage('');
  }

  function renameTrip() {
    const name = window.prompt('Nyt navn til rejsen:', trip.name);
    if (name === null) return;
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (!cleanName || cleanName.length > 100) {
      setTripMessage('Rejsen skal have et navn på højst 100 tegn.');
      return;
    }
    if (updateStore(updateActiveTrip(store, { name: cleanName }))) setTripMessage('Rejsen er omdøbt.');
  }

  function deleteTrip() {
    if (store.trips.length === 1) return;
    if (!window.confirm(`Vil du slette rejsen "${trip.name}" med dens pakkeliste, tjekliste og tøjberegner?`)) return;
    const trips = store.trips.filter(entry => entry.id !== trip.id);
    if (!updateStore({ ...store, activeId: trips[0].id, trips })) return;
    setMode(trips[0].packingList.selected.length ? 'personal' : 'all');
    setTripMessage('Rejsen er slettet.');
  }

  function selectItem(id, selected) {
    updateList(setItemSelected(list, id, selected));
  }

  function changeSortCheckedLast(value) {
    try {
      localStorage.setItem(sortCheckedStorageKey, String(value));
      setSortCheckedLast(value);
      setSortError(false);
    } catch (error) {
      console.error('Kunne ikke gemme sorteringsindstillingen:', error);
      setSortError(true);
    }
  }

  function changeShowDuplicates(value) {
    try {
      localStorage.setItem(showDuplicatesStorageKey, String(value));
      setShowDuplicates(value);
      setDuplicatesError(false);
    } catch (error) {
      console.error('Kunne ikke gemme indstillingen for gentagne punkter:', error);
      setDuplicatesError(true);
    }
  }

  function markSuperImportant(id, important) {
    updateList(setItemSuperImportant(list, id, important));
  }

  function checkItem(id, checked) {
    updateList(synchronizeCheckedQuantity(list, id, checked));
  }

  function setShopping(id, needed) {
    updateList({
      ...list,
      shopping: needed ? [...list.shopping, id] : list.shopping.filter(value => value !== id)
    });
  }

  function clearPacked() {
    if (!window.confirm('Vil du rydde alle pakkemarkeringer og pakkede antal, også for ting der ikke er valgt lige nu? Dine valg og skaffelisten bevares.')) return;
    updateList(clearAllPackedQuantities(list));
  }

  function clearShopping() {
    if (!window.confirm('Vil du rydde hele skaffelisten, også markeringer på ting der ikke er valgt lige nu? Dine valg og pakkemarkeringer bevares.')) return;
    updateList({ ...list, shopping: [] });
  }

  function clearSelected() {
    if (!window.confirm('Vil du fjerne alle ting fra Vigtigt for mig? Deres hjerter fjernes også, men pakkemarkeringer, skaffelisten og egne ting bevares.')) return;
    updateList({ ...list, selected: [], superImportant: [] });
  }

  function addCustomItem(event) {
    event.preventDefault();
    const name = customName.trim().replace(/\s+/g, ' ');
    const key = normalizeName(name);
    if (!key) {
      setCustomMessage('Skriv en ting, du gerne vil tilføje.');
      return;
    }
    if ([...allItems.map(item => item.name), ...list.custom].some(item => normalizeName(item) === key)) {
      setCustomMessage('Punktet findes allerede på listen.');
      return;
    }
    if (!updateList({ ...list, custom: [...list.custom, name], selected: [...list.selected, `custom:${key}`] })) return;
    setCustomName('');
    setCustomMessage(`${name} er tilføjet til dine egne ting.`);
    customInput.current.focus();
  }

  function removeCustomItem(item) {
    const quantities = { ...list.quantities };
    const packedQuantities = { ...list.packedQuantities };
    const bags = { ...list.bags };
    const bagAllocations = { ...list.bagAllocations };
    delete quantities[item.id];
    delete packedQuantities[item.id];
    delete bags[item.id];
    delete bagAllocations[item.id];
    const packingList = {
      ...list,
      quantities,
      packedQuantities,
      bags,
      ...(list.bagAllocations ? { bagAllocations } : {}),
      custom: list.custom.filter(name => normalizeName(name) !== normalizeName(item.name)),
      selected: list.selected.filter(id => id !== item.id),
      superImportant: list.superImportant.filter(id => id !== item.id),
      checked: list.checked.filter(id => id !== item.id),
      shopping: list.shopping.filter(id => id !== item.id)
    };
    const history = trip.swipeHistory;
    const changes = history ? {
      packingList,
      swipeHistory: {
        all: history.all.filter(entry => swipeHistoryId(entry) !== item.id),
        personal: history.personal.filter(entry => swipeHistoryId(entry) !== item.id)
      }
    } : { packingList };
    if (!updateStore(updateActiveTrip(store, changes))) return;
    customInput.current.focus();
  }

  function reset() {
    if (!window.confirm('Vil du nulstille denne rejses valgte og supervigtige ting, pakkemarkeringer, antal, tasker, indkøbsliste, egne punkter, swipe-historik og vurderinger?')) return;
    if (!updateStore(updateActiveTrip(store, { packingList: defaultState(), swipeHistory: { all: [], personal: [] }, usageReview: {}, previousUsageReview: {} }))) return;
    setSwipeMode(false);
    setMode('all');
    setActiveFilters([]);
    setExcludedFilters([]);
    setSearch('');
    setCustomName('');
    setCustomMessage('');
  }

  function exportBackup() {
    try {
      const text = createTripsBackup(store);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = backupFilename(new Date());
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupMessage(backupReminder.recordExport()
        ? 'Sikkerhedskopien er klar til download.'
        : 'Sikkerhedskopien er klar til download, men påmindelsen kunne ikke gemmes.');
    } catch (error) {
      console.error('Kunne ikke eksportere sikkerhedskopien:', error);
      setBackupMessage(`Eksport mislykkedes: ${error.message}`);
    }
  }

  async function importBackup(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Filen er større end 5 MB.');
      const text = await file.text();
      const backup = readTripsBackup(text, store);
      const version = JSON.parse(text).version;
      const message = version === 1
        ? 'Denne ældre sikkerhedskopi erstatter pakkelisten og tøjberegneren for den aktive rejse og nulstiller dens swipe-historik. De andre rejser bevares. Vil du fortsætte?'
        : 'Import erstatter alle dine nuværende rejser og deres data. Vil du fortsætte?';
      if (!window.confirm(message)) return;
      if (!updateStore(backup)) throw new Error('Sikkerhedskopien kunne ikke gemmes. De tidligere data er bevaret.');
      setSwipeMode(false);
      const activeTrip = backup.trips.find(entry => entry.id === backup.activeId);
      setMode(activeTrip.packingList.selected.length ? 'personal' : 'all');
      setBackupMessage('Sikkerhedskopien er importeret.');
    } catch (error) {
      console.error('Kunne ikke importere sikkerhedskopien:', error);
      setBackupMessage(`Import mislykkedes: ${error.message}`);
    }

  }

  function applyClothesTotals(totals) {
    try {
      const updated = applyClothesTotalsToList(list, totals);
      if (updateStore(updateActiveTrip(store, { packingList: updated }))) {
        setSearch('');
        setMode('details');
        setPage('packing');
      }
    } catch (error) {
      setStorageError(error.message);
    }
  }

  const groups = getGroups(list);
  const filteredGroups = searchGroups(groups, search);
  const displayGroups = showDuplicates ? filteredGroups : deduplicateGroups(filteredGroups);
  const printGroups = showDuplicates ? groups : deduplicateGroups(groups);
  const rootItems = groups.flatMap(group => group.items);
  const relevant = getRelevantItems(activeFilters, rootItems, excludedFilters);
  const filterCounts = getFilterCounts(groups, relevant);
  const shoppingItems = getShoppingItems(list);
  const result = progress(list);
  const hasSearch = search.trim().length > 0;
  const hasSearchResults = displayGroups.some(group => group.items.some(item =>
    (!item.searchContext && (mode === 'all' || list.selected.includes(item.id)))
    || item.children?.some(child => mode === 'all' || list.selected.includes(child.id))
  ));
  const hasOtherResults = mode === 'all' && relevant && displayGroups.some(group =>
    getItemsForRelevance(group, relevant, false).some(item =>
      (!item.searchContext && !isItemRelevant(group.id, item.id, relevant) && (!sortCheckedLast || !list.selected.includes(item.id)))
      || item.children?.some(child => !sortCheckedLast || !list.selected.includes(child.id))
    )
  );
  const markedIds = new Set(mode === 'all' ? list.selected : list.checked);
  const hasMarkedResults = mode !== 'details' && sortCheckedLast && displayGroups.some(group =>
    getGroupItems(group).some(item => !item.searchContext && markedIds.has(item.id)
      && (mode === 'all' || list.selected.includes(item.id)))
  );
  const categoryProps = {
    selected: list.selected, superImportant: list.superImportant, checked: list.checked, shopping: list.shopping,
    quantities: list.quantities, packedQuantities: list.packedQuantities, bags: list.bags, packingList: list, onSelect: selectItem, onSuperImportant: markSuperImportant,
    onCheck: checkItem, onShopping: setShopping, onRemove: removeCustomItem,
    onQuantity: (id, value) => updateList(setItemQuantity(list, id, value)),
    onBagQuantity: (id, bag, value) => updateList(setItemBagQuantity(list, id, bag, value)),
    onBag: (id, value) => updateList(setItemBag(list, id, value))
  };

  function chooseSwipeItem(id, action) {
    if (!groups.some(group => getGroupItems(group).some(item => item.id === id))
      || (mode === 'personal' && !list.selected.includes(id))) {
      setStorageError('Punktet er ændret eller fjernet. Åbn swipe-visningen igen for at opdatere listen.');
      return null;
    }
    const history = trip.swipeHistory || { all: [], personal: [] };
    if (history[mode].some(entry => swipeHistoryId(entry) === id)) {
      setStorageError('Punktet er allerede swipet. Åbn swipe-visningen igen for at opdatere listen.');
      return null;
    }
    const before = swipeItemState(list, id);
    const next = applySwipeChoice(list, mode, id, action);
    const swipeHistory = { ...history, [mode]: [...history[mode], { id, action }] };
    if (!updateStore(updateActiveTrip(store, { packingList: next, swipeHistory }))) return null;
    return { before, after: swipeItemState(next, id) };
  }

  function reviseSwipeItem(id, action) {
    const history = trip.swipeHistory || { all: [], personal: [] };
    const previous = history[mode].find(entry => swipeHistoryId(entry) === id);
    if (!previous || !groups.some(group => getGroupItems(group).some(item => item.id === id))) {
      setStorageError('Punktet eller swipe-historikken er ændret. Åbn swipe-visningen igen.');
      return null;
    }
    if (swipeHistoryAction(previous) === action) return null;
    const before = swipeItemState(list, id);
    const next = reviseSwipeChoice(list, mode, id, action);
    const swipeHistory = { ...history, [mode]: history[mode].map(entry => swipeHistoryId(entry) === id ? { id, action } : entry) };
    if (!updateStore(updateActiveTrip(store, { packingList: next, swipeHistory }))) return null;
    return { before, after: swipeItemState(next, id), previous };
  }

  function undoSwipeItem({ id, action, before, after, previous, revision }) {
    if (!groups.some(group => getGroupItems(group).some(item => item.id === id))
      || (!revision && mode === 'personal' && !list.selected.includes(id))) {
      setStorageError('Punktet er ændret eller fjernet og kan ikke fortrydes her.');
      return false;
    }
    const history = trip.swipeHistory || { all: [], personal: [] };
    const entry = history[mode].find(item => swipeHistoryId(item) === id);
    if (!entry || swipeHistoryAction(entry) !== action) {
      setStorageError('Swipe-historikken er ændret, og punktet kan ikke fortrydes her.');
      return false;
    }
    try {
      const next = revision ? undoSwipeRevision(list, id, before, after) : undoSwipeChoice(list, mode, id, action, before, after);
      const swipeHistory = { ...history, [mode]: revision
        ? history[mode].map(item => swipeHistoryId(item) === id ? previous : item)
        : history[mode].filter(item => swipeHistoryId(item) !== id) };
      return updateStore(updateActiveTrip(store, { packingList: next, swipeHistory }));
    } catch (error) {
      setStorageError(error.message);
      return false;
    }
  }

  function resetSwipeHistory() {
    const history = trip.swipeHistory || { all: [], personal: [] };
    const swipeHistory = { ...history, [mode]: [] };
    if (!updateStore(updateActiveTrip(store, { swipeHistory }))) return;
    setSwipeCycle(value => value + 1);
  }

  function filterButton(filter) {
    const counts = getFilterCounts(groups, getRelevantItems([filter.id], rootItems));
    return <button key={filter.id} type="button" aria-pressed={activeFilters.includes(filter.id)} onClick={() => setActiveFilters(activeFilters.includes(filter.id) ? activeFilters.filter(id => id !== filter.id) : [...activeFilters, filter.id])}><span>{filter.label}</span><span className="filter-count">{counts.highlighted} fremhævet · {counts.dimmed} nedtonet</span></button>;
  }

  function topicButton(filter) {
    const count = getExcludedItems([filter.exclusionId], rootItems).size;
    const state = activeFilters.includes(filter.id) ? 'highlighted' : excludedFilters.includes(filter.exclusionId) ? 'dimmed' : 'neutral';
    const label = state === 'highlighted' ? 'Fremhævet' : state === 'dimmed' ? 'Nedtonet' : 'Ikke valgt';
    return (
      <button key={filter.id} type="button" data-state={state} aria-describedby="topic-filter-help" onClick={() => {
        const next = cycleTopicFilter(filter, activeFilters, excludedFilters);
        setActiveFilters(next.activeFilters);
        setExcludedFilters(next.excludedFilters);
      }}><span>{filter.label}</span><span className="filter-count">{label} · {count} kan nedtones</span></button>
    );
  }

  return (
    <>
      <div className="screen-only">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Pak og afsted, til toppen"><span className="brand-mark">✳</span> pak <span className="brand-amp">&amp;</span> afsted<span className="brand-dot">.</span></a>
          <nav className="page-nav" aria-label="Sider">
            <button type="button" aria-current={page === 'packing' ? 'page' : undefined} onClick={() => setPage('packing')}>Pakkeliste</button>
            <button type="button" aria-current={page === 'clothes' ? 'page' : undefined} onClick={() => setPage('clothes')}>Tøjberegner</button>
            <button type="button" aria-current={page === 'departure' ? 'page' : undefined} onClick={() => setPage('departure')}>Før afrejse</button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="trip-selector wrap" aria-labelledby="trips-heading">
          <div className="trip-selector-heading">
            <h2 id="trips-heading">🧳 Mine rejser</h2>
            <label>Aktiv rejse
              <select value={store.activeId} onChange={event => switchTrip(event.target.value)}>
                {store.trips.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </select>
            </label>
            <button type="button" className="backup-button" onClick={renameTrip}>Omdøb</button>
            <button type="button" className="backup-button" onClick={duplicateTrip}>Kopiér rejse</button>
            <button type="button" className="reset-button" disabled={store.trips.length === 1} onClick={deleteTrip}>Slet rejse</button>
          </div>
          <form className="trip-create" onSubmit={addTrip}>
            <label htmlFor="trip-name">Ny rejse</label>
            <input id="trip-name" value={tripName} maxLength="100" placeholder="F.eks. sommerferie" onChange={event => setTripName(event.target.value)} />
            <button type="submit" className="print-button">Opret rejse</button>
          </form>
          {tripMessage && <p className="trip-message" role="status">{tripMessage}</p>}
          <OfflineStatus />
          {storageError && <p className="storage-message" role="alert">{typeof storageError === 'string' ? storageError : storageErrorMessage}</p>}
        </section>
        {page === 'packing' ? <>
        <section className="workspace">
          <div className="wrap workspace-grid">
            <div className="list-column" id="pakkeliste">
              <div className="list-intro">
                <div>
                  <h1>Din pakkeliste<span className="accent">.</span></h1>
                  <p className="muted" id="list-subtitle">Vælg først dine ting, og pak derefter ud fra din egen liste.</p>
                </div>
                <div className="list-actions">
                  <button type="button" className="backup-button" onClick={exportBackup}>Eksportér JSON</button>
                  <button type="button" className="backup-button" onClick={() => importInput.current.click()}>Importér JSON</button>
                  <input ref={importInput} type="file" accept=".json,application/json" hidden onChange={importBackup} />
                  <button type="button" className="print-button" onClick={() => window.print()}>Print Vigtigt for mig</button>
                  <button type="button" className="reset-button" id="reset-button" onClick={reset}><span aria-hidden="true">↺</span> Nulstil alt</button>
                </div>
              </div>
              <p className="muted">JSON-sikkerhedskopien indeholder alle rejser, også antal og tasker.</p>
              {backupReminder.due && <p className="backup-message" role="status">💾 Husk en sikkerhedskopi: Det er mindst 30 dage siden, du sidst eksporterede eller begyndte at bruge påmindelsen. Gem JSON-filen et sikkert sted.</p>}
              {backupReminder.error && <p className="storage-message" role="alert">Påmindelsen om sikkerhedskopi kunne ikke gemmes eller læses. Du kan stadig eksportere dine rejser.</p>}
              {backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}
              <div className="list-switcher" aria-label="Vælg liste">
                <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>Bruttoliste <span>{allItems.length + list.custom.length}</span></button>
                <button type="button" aria-pressed={mode === 'personal'} onClick={() => setMode('personal')}>Vigtigt for mig <span>{list.selected.length}</span></button>
                <button type="button" aria-pressed={mode === 'details'} onClick={() => setMode('details')}>Antal &amp; tasker <span>{list.selected.length}</span></button>
                <button type="button" aria-pressed={mode === 'bags'} onClick={() => setMode('bags')}>Pak efter taske <span>{list.selected.length}</span></button>
                <button type="button" aria-pressed={mode === 'usage'} onClick={() => setMode('usage')}>Efter rejsen <span>{Object.keys(trip.usageReview || {}).length}</span></button>
              </div>
              {(mode === 'all' || mode === 'personal') && <button type="button" className="swipe-toggle" aria-pressed={swipeMode} onClick={() => setSwipeMode(value => !value)}>
                {swipeMode ? '☰ Tilbage til listen' : '🃏 Prøv swipe-visning'}
              </button>}
              {mode === 'bags'
                ? <BagView list={list} onPackedCount={(id, bag, value) => updateList(setItemBagPackedQuantity(list, id, bag, value))} />
                : mode === 'usage'
                ? <UsageReview key={trip.id} list={list} usageReview={trip.usageReview || {}} previousUsageReview={trip.previousUsageReview} showDuplicates={showDuplicates} onSave={usageReview => updateStore(updateActiveTrip(store, { usageReview }))} />
                : swipeMode && mode !== 'details'
                ? <SwipeDeck key={`${trip.id}-${mode}-${swipeCycle}`} groups={filteredGroups} overviewGroups={groups} list={list} mode={mode} swiped={trip.swipeHistory?.[mode] || []} relevant={mode === 'all' ? relevant : null} hasSearch={hasSearch} error={storageError ? (typeof storageError === 'string' ? storageError : storageErrorMessage) : ''} onChoice={chooseSwipeItem} onRevise={reviseSwipeItem} onUndo={undoSwipeItem} onReset={resetSwipeHistory} />
                : <>
              <p className="list-mode-description">
                {mode === 'all'
                  ? 'Sæt kryds ved de ting, du vil have med på din personlige pakkeliste. Brug hjertet til ting, der er supervigtige for dig. Hoved- og underpunkter vælges hver for sig.'
                  : mode === 'personal'
                    ? 'Her kan du markere dine valgte ting som pakket eller sætte dem på indkøbslisten. Fjernede ting beholder deres markeringer, hvis du vælger dem igen.'
                    : 'Her kan du angive antal og taske for dine valgte ting.'}
              </p>
              <div className="list-search">
                <label htmlFor="packing-search">Søg på pakkelisten</label>
                <div><input id="packing-search" type="search" placeholder="F.eks. håndklæde eller hårpleje" value={search} onChange={event => {
                  const value = event.target.value;
                  if (!search.trim() && value.trim() && mode === 'personal') setMode('all');
                  setSearch(value);
                }} />
                  {hasSearch && <button type="button" onClick={() => setSearch('')}>Ryd søgning</button>}
                </div>
                <p>Søg i punkter og kategorier. Fra Vigtigt for mig åbner en ny søgning bruttolisten; i Antal &amp; tasker søger du i dine valgte ting. Dine valg ændres ikke.</p>
              </div>
              {mode === 'all' && <fieldset className="travel-filters">
                <legend>Tilpas bruttolisten</legend>
                <p>Vælg positive filtre for forslag, og negative filtre for emner, du vil flytte til listen nederst. Alle punkter kan stadig vælges. Antallet ved hver knap gælder valget alene. Egne punkter er altid fremhævet.</p>
                <h4>Positive filtre: vis forslag</h4>
                <h4>Rejsetype og aktiviteter</h4>
                <p className="filter-note">Kombinér gerne flere, f.eks. Vandreferie + Camping og telt.</p>
                <div className="travel-filter-buttons">
                  <button type="button" aria-pressed={activeFilters.length === 0 && excludedFilters.length === 0} onClick={() => { setActiveFilters([]); setExcludedFilters([]); }}><span>Alle</span><span className="filter-count">{allItems.length + list.custom.length} fremhævet · 0 nedtonet</span></button>
                  {travelFilters.map(filterButton)}
                </div>
                <h4>Særlige lister</h4>
                <div className="travel-filter-buttons">
                  {focusFilters.map(filterButton)}
                </div>
                <p className="filter-note">De særlige lister fremhæver deres punkter, medmindre et negativt filter flytter dem ned.</p>
                <h4>Hvem skal med?</h4>
                <div className="travel-filter-buttons">
                  {personFilters.map(filterButton)}
                </div>
                <h4>Emner: fremhæv eller nedton</h4>
                <p id="topic-filter-help">Tryk én gang for at fremhæve, igen for at nedtone og en tredje gang for at fjerne filteret. Nedtonede punkter ligger nederst og kan stadig vælges. Nedtoning overstyrer fremhævning, og dine gemte valg ændres ikke.</p>
                <div className="travel-filter-buttons">
                  {topicFilters.map(topicButton)}
                </div>
                {(activeFilters.length > 0 || excludedFilters.length > 0) && <p className="filter-total" role="status">Samlet for dit valg: {filterCounts.highlighted} fremhævet · {filterCounts.dimmed} nedtonet</p>}
              </fieldset>}
              {mode === 'personal' && <div className="progress-card">
                <div className="progress-icon" aria-hidden="true">✓</div>
                <div className="progress-info"><div className="progress-heading"><strong>Du er godt på vej</strong><span id="progress-count">{result.completed} af {result.total}</span></div><div className="progress-track"><div id="progress-bar" className="progress-fill" style={{ width: `${result.percent}%` }}></div></div><p id="progress-detail">{result.completed} {result.completed === 1 ? 'punkt pakket' : 'punkter pakket'} · Fremgang for Vigtigt for mig</p></div>
                <div id="progress-percent" className="progress-percent">{result.percent}%</div>
              </div>}
              {mode === 'personal' && <div className="personal-actions">
                <button type="button" className="reset-button" disabled={!list.checked.length && !Object.keys(list.packedQuantities || {}).length} onClick={clearPacked}>Ryd pakkemarkeringer</button>
                <button type="button" className="reset-button" disabled={!list.selected.length} onClick={clearSelected}>Fjern alle fra Vigtigt for mig</button>
              </div>}
              {mode === 'personal' && <section className="shopping-section" aria-labelledby="shopping-heading">
                <div className="shopping-heading">
                  <div><p className="eyebrow small-eyebrow">INDEN DU PAKKER</p><h3 id="shopping-heading">Skal skaffes <span>{shoppingItems.length}</span></h3></div>
                  <span className="shopping-icon" aria-hidden="true">✳</span>
                </div>
                <p className="muted shopping-description">Brug “Skal skaffes” ved en ting på pakkelisten. Når du har skaffet den, kan du fjerne den her. Den markeres ikke automatisk som pakket.</p>
                <button type="button" className="reset-button clear-shopping" disabled={!list.shopping.length} onClick={clearShopping}>Ryd skaffelisten</button>
                {shoppingItems.length === 0 ? <p className="shopping-empty">Din indkøbsliste er tom.</p> : (
                  <ul className="shopping-list">
                    {shoppingItems.map(item => (
                      <li key={item.id}>
                        <div><span className="shopping-name">{item.name}</span><span className="shopping-category">{item.category}</span></div>
                        <button type="button" aria-label={`Markér ${item.name} som skaffet`} onClick={() => setShopping(item.id, false)}>Skaffet ✓</button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>}
              <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">{mode === 'all' ? 'VÆLG TIL DIN REJSE' : 'PAKKET MED OMTANKE'}</p><h3>{mode === 'all' ? (relevant ? 'Forslag til dine filtre' : 'Alle ting') : mode === 'details' ? 'Antal & tasker' : 'Vigtigt for mig'}</h3></div><span className="section-hint">{mode === 'details' ? 'ANGIV ANTAL OG TASKE ↓' : 'KLIK OG KRYDS AF ↓'}</span></div>
              <div className="sort-option">
                <label><input type="checkbox" role="switch" checked={showDuplicates} onChange={event => changeShowDuplicates(event.target.checked)} /><span className="sort-switch" aria-hidden="true"></span> Vis punkter flere steder</label>
                <p>Slå fra for kun at vise hvert punkt ét sted. Dine valg og markeringer ændres ikke.</p>
                {duplicatesError && <p className="storage-message" role="alert">Indstillingen for gentagne punkter kunne ikke gemmes i browseren.</p>}
              </div>
              {mode !== 'details' && <div className="sort-option">
                <label><input type="checkbox" role="switch" checked={sortCheckedLast} onChange={event => changeSortCheckedLast(event.target.checked)} /><span className="sort-switch" aria-hidden="true"></span> Flyt afkrydsede nederst</label>
                <p>Flytter {mode === 'all' ? 'valgte' : 'pakkede'} punkter til en selvstændig sektion nederst. Alle punkter kan stadig ændres.</p>
                {sortError && <p className="storage-message" role="alert">Sorteringsindstillingen kunne ikke gemmes i browseren.</p>}
              </div>}
              {mode !== 'details' && <p className="marker-legend">👶 Børn og baby &nbsp; 🕺 Typisk til mænd &nbsp; 💃 Typisk til kvinder. Symbolerne er vejledende; alle kan bruge punkterne.</p>}
              {mode !== 'all' && list.selected.length === 0 && <div className="empty-selection">
                <p>Du har ikke valgt nogen ting endnu.</p>
                <button type="button" onClick={() => setMode('all')}>Vælg ting fra bruttolisten</button>
              </div>}
              {hasSearch && !hasSearchResults && <p className="empty-selection" role="status">Ingen resultater. Prøv et andet søgeord eller skift liste.</p>}
              <div id="packing-list" className="category-grid">
                {displayGroups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} mode={mode} {...categoryProps} relevant={mode === 'all' ? relevant : null} showRelevant={mode === 'all' && relevant ? true : undefined} showMarked={mode !== 'details' && sortCheckedLast ? false : undefined} />)}
              </div>
              {hasOtherResults && <section className="other-items" aria-labelledby="other-items-heading">
                <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">STADIG TILGÆNGELIGE</p><h3 id="other-items-heading">Øvrige punkter</h3></div>{!hasSearch && !sortCheckedLast && <span className="section-hint">{filterCounts.dimmed} PUNKTER</span>}</div>
                <p className="muted">Disse punkter passer ikke til de valgte filtre, men du kan stadig vælge dem.</p>
                <div id="other-packing-list" className="category-grid">
                  {displayGroups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} mode={mode} {...categoryProps} relevant={relevant} showRelevant={false} showMarked={sortCheckedLast ? false : undefined} />)}
                </div>
              </section>}
              {hasMarkedResults && <section className="marked-items" aria-labelledby="marked-items-heading">
                <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">ALLEREDE KRYDSET AF</p><h3 id="marked-items-heading">{mode === 'all' ? 'Valgte punkter' : 'Pakkede punkter'}</h3></div></div>
                <p className="muted">Du kan stadig ændre dine afkrydsninger her.</p>
                <div id="marked-packing-list" className="category-grid">
                  {displayGroups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} mode={mode} {...categoryProps} relevant={mode === 'all' ? relevant : null} showMarked />)}
                </div>
              </section>}
              <section className="custom-section" aria-labelledby="custom-heading">
                <div><p className="eyebrow small-eyebrow">DET PERSONLIGE TOUCH</p><h3 id="custom-heading">Mangler der noget?</h3><p className="muted">Tilføj dine egne ting direkte til Vigtigt for mig.</p></div>
                <form id="custom-form" className="custom-form" onSubmit={addCustomItem}><label className="sr-only" htmlFor="custom-item">Tilføj en ting</label><input ref={customInput} id="custom-item" maxLength="100" placeholder="F.eks. min yndlingsbog" required value={customName} onChange={event => setCustomName(event.target.value)} /><button type="submit">Tilføj <span aria-hidden="true">+</span></button></form>
                <p className="form-message" id="custom-message" role="status">{customMessage}</p>
              </section>
              </>}
            </div>
          </div>
        </section>
        </> : page === 'clothes'
          ? <ClothesCalculator plan={trip.clothesCalculator} onChange={next => updateStore(updateActiveTrip(store, { clothesCalculator: next }))} onApplyToPacking={applyClothesTotals} />
          : <PreDepartureChecklist key={trip.id} tasks={trip.preDeparture ? withPreDepartureSuggestions(trip.preDeparture) : createPreDepartureChecklist()} onSave={tasks => updateStore(updateActiveTrip(store, { preDeparture: tasks }))} />}
        <section className="closing wrap"><span>✳</span><p>Det eneste, du skal huske nu, er at glæde dig.</p><a href="#top">Til toppen ↑</a></section>
      </main>
      <footer><div className="wrap footer-inner"><span className="brand footer-brand">✳ &nbsp;pak &amp; afsted<span className="brand-dot">.</span></span><span>Lavet til store og små eventyr.</span><span>Din liste gemmes i din browser.</span></div></footer>
      </div>
      {page === 'packing' && <main className="print-only">
        <h1>Vigtigt for mig</h1>
        <p>{result.completed} af {result.total} punkter pakket</p>
        {list.selected.length === 0 && <p>Du har ikke valgt nogen ting endnu.</p>}
        <div className="print-list">
          {printGroups.filter(group => group.items.length > 0).map(group => (
            <Category key={group.id} group={group} mode="personal" {...categoryProps} printing />
          ))}
        </div>
      </main>}
    </>
  );
}
