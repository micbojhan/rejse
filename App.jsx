import { useEffect, useId, useRef, useState } from 'react';
import ClothesCalculator from './ClothesCalculator.jsx';
import { backupFilename, createBackup, readBackup, saveBackup } from './backup.js';
import { importantItems, itemMarkers } from './data.js';
import { allItems, defaultState, getGroupItems, getGroupSections, getGroups, getShoppingItems, normalizeName, progress, restoreState, restoreWithPhotoPreset, searchGroups, serializeState, setItemSelected, setItemSuperImportant, STORAGE_KEY } from './logic.js';
import { exclusionFilters, focusFilters, getExcludedItems, getFilterCounts, getItemsForRelevance, getRelevantItems, isItemRelevant, personFilters, topicFilters, travelFilters } from './travelFilters.js';

const storageErrorMessage = 'Listen kunne ikke gemmes i browseren. Kontrollér browserens lagerindstillinger, så dine valg ikke går tabt.';

function loadState() {
  let stored;
  let list;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    stored = saved ? JSON.parse(saved) : null;
    list = restoreWithPhotoPreset(stored);
  } catch (error) {
    console.error('Kunne ikke indlæse pakkelisten:', error);
    return { list: defaultState(), error: true };
  }
  try {
    if (stored?.handwrittenPresetApplied !== true || stored?.superImportantMigrationApplied !== true || stored?.csvPresetApplied !== true || stored?.photoOnlyPresetApplied !== true) {
      localStorage.setItem(STORAGE_KEY, serializeState(list));
    }
    return { list, error: false };
  } catch (error) {
    console.error('Kunne ikke gemme de opdaterede markeringer:', error);
    return { list, error: true };
  }
}

const markerLabels = {
  baby: { emoji: '👶', label: 'Børn og baby' },
  man: { emoji: '🕺', label: 'Typisk til mænd' },
  woman: { emoji: '💃', label: 'Typisk til kvinder' }
};

function ItemRow({ item, group, mode, selected, superImportant, checked, shopping, onSelect, onSuperImportant, onCheck, onShopping, onRemove, printing, relevant }) {
  const marker = markerLabels[itemMarkers[item.id] || (group.id === 'family' ? 'baby' : '')];
  const choosing = mode === 'all';
  const isSuperImportant = superImportant.includes(item.id);
  const importantId = useId();
  return (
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
      {!choosing && <button type="button" className="shopping-toggle" aria-label={`Skal skaffes: ${item.name}`} aria-pressed={shopping.includes(item.id)} onClick={() => onShopping(item.id, !shopping.includes(item.id))}>
        {shopping.includes(item.id) && !printing ? 'På indkøbslisten' : 'Skal skaffes'}
      </button>}
      {!choosing && <button type="button" className="remove-item" aria-label={`Fjern ${item.name} fra Vigtigt for mig`} title="Fjern fra Vigtigt for mig" onClick={() => onSelect(item.id, false)}>×</button>}
      {choosing && group.id === 'custom' && (
        <button type="button" className="remove-item" aria-label={`Fjern ${item.name}`} onClick={() => onRemove(item)}>×</button>
      )}
    </div>
  );
}

function Category({ group, mode, selected, superImportant, checked, shopping, onSelect, onSuperImportant, onCheck, onShopping, onRemove, printing, relevant, showRelevant }) {
  const choosing = mode === 'all';
  const items = getGroupItems(group).filter(item => !item.searchContext);
  const selectedIds = new Set(selected);
  const matchesSection = item => showRelevant === undefined || isItemRelevant(group.id, item.id, relevant) === showRelevant;
  const visibleItems = (choosing ? (showRelevant === undefined ? group.items : getItemsForRelevance(group, relevant, showRelevant)) : group.items.filter(item =>
    selectedIds.has(item.id) || item.children?.some(child => selectedIds.has(child.id))
  )).filter(item => !item.searchContext || item.children?.some(child => choosing || selectedIds.has(child.id)));
  const countedItems = choosing ? items.filter(matchesSection) : items.filter(item => selectedIds.has(item.id));
  const markedItems = choosing ? selectedIds : new Set(checked);
  const rowProps = { group, mode, selected, superImportant, checked, shopping, onSelect, onSuperImportant, onCheck, onShopping, onRemove, printing, relevant };
  if (!visibleItems.length) return null;
  return (
    <section className="category-card">
      <div className="category-heading">
        <span className="category-icon" aria-hidden="true">{group.icon}</span>
        <h4>{group.title}</h4>
        <span className="category-count">{countedItems.filter(item => markedItems.has(item.id)).length}/{countedItems.length}</span>
      </div>
      {getGroupSections(group, visibleItems).map(section => (
        <div className="category-section" key={section.title}>
          {section.title && <h5>{section.title}</h5>}
          <ul className="item-list">
            {section.items.map(item => {
              const children = choosing ? item.children : item.children?.filter(child => selectedIds.has(child.id));
              return <li key={item.id}>
                {(!item.searchContext && (choosing ? matchesSection(item) : selectedIds.has(item.id)))
                  ? <ItemRow item={item} {...rowProps} />
                  : <div className="subitem-context">{item.name}</div>}
                {children?.length > 0 && (
                  <ul className="subitem-list" aria-label={`Underpunkter til ${item.name}`}>
                    {children.map(child => <li key={child.id}><ItemRow item={child} {...rowProps} /></li>)}
                  </ul>
                )}
              </li>;
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function App() {
  const [initial] = useState(loadState);
  const [list, setList] = useState(initial.list);
  const [mode, setMode] = useState(initial.list.selected.length ? 'personal' : 'all');
  const [page, setPage] = useState('packing');
  const [activeFilters, setActiveFilters] = useState([]);
  const [excludedFilters, setExcludedFilters] = useState([]);
  const [search, setSearch] = useState('');
  const [storageError, setStorageError] = useState(initial.error);
  const [customName, setCustomName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const customInput = useRef(null);
  const importInput = useRef(null);

  function updateList(next) {
    setList(next);
    try {
      localStorage.setItem(STORAGE_KEY, serializeState(next));
      setStorageError(false);
    } catch (error) {
      setStorageError(true);
      console.error('Kunne ikke gemme pakkelisten:', error);
    }
  }

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY) return;
      try {
        setList(event.newValue ? restoreState(JSON.parse(event.newValue)) : defaultState());
      } catch (error) {
        setStorageError(true);
        console.error('Kunne ikke opdatere pakkelisten:', error);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function selectItem(id, selected) {
    updateList(setItemSelected(list, id, selected));
  }

  function markSuperImportant(id, important) {
    updateList(setItemSuperImportant(list, id, important));
  }

  function checkItem(id, checked) {
    updateList({
      ...list,
      checked: checked ? [...list.checked, id] : list.checked.filter(value => value !== id)
    });
  }

  function setShopping(id, needed) {
    updateList({
      ...list,
      shopping: needed ? [...list.shopping, id] : list.shopping.filter(value => value !== id)
    });
  }

  function clearPacked() {
    if (!window.confirm('Vil du rydde alle pakkemarkeringer, også for ting der ikke er valgt lige nu? Dine valg og skaffelisten bevares.')) return;
    updateList({ ...list, checked: [] });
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
    updateList({ ...list, custom: [...list.custom, name], selected: [...list.selected, `custom:${key}`] });
    setCustomName('');
    setCustomMessage(`${name} er tilføjet til dine egne ting.`);
    customInput.current.focus();
  }

  function removeCustomItem(item) {
    updateList({
      ...list,
      custom: list.custom.filter(name => normalizeName(name) !== normalizeName(item.name)),
      selected: list.selected.filter(id => id !== item.id),
      superImportant: list.superImportant.filter(id => id !== item.id),
      checked: list.checked.filter(id => id !== item.id),
      shopping: list.shopping.filter(id => id !== item.id)
    });
    customInput.current.focus();
  }

  function reset() {
    if (!window.confirm('Vil du nulstille dine valgte og supervigtige ting, pakkemarkeringer, indkøbslisten og dine egne punkter?')) return;
    updateList(defaultState());
    setMode('all');
    setActiveFilters([]);
    setExcludedFilters([]);
    setSearch('');
    setCustomName('');
    setCustomMessage('');
  }

  function exportBackup() {
    try {
      const text = createBackup(list, localStorage);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = backupFilename(new Date());
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupMessage('Sikkerhedskopien er klar til download.');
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
      const backup = readBackup(text);
      if (!window.confirm('Import erstatter dine nuværende valg, pakkemarkeringer, egne punkter og tøjberegnerens indstillinger. Vil du fortsætte?')) return;
      saveBackup(backup, localStorage);
      setList(backup.packingList);
      setStorageError(false);
      setMode(backup.packingList.selected.length ? 'personal' : 'all');
      setBackupMessage('Sikkerhedskopien er importeret.');
    } catch (error) {
      console.error('Kunne ikke importere sikkerhedskopien:', error);
      setBackupMessage(`Import mislykkedes: ${error.message}`);
    }
  }

  const groups = getGroups(list);
  const filteredGroups = searchGroups(groups, search);
  const rootItems = groups.flatMap(group => group.items);
  const relevant = getRelevantItems(activeFilters, rootItems, excludedFilters);
  const filterCounts = getFilterCounts(groups, relevant);
  const shoppingItems = getShoppingItems(list);
  const result = progress(list);
  const hasSearch = search.trim().length > 0;
  const hasSearchResults = filteredGroups.some(group => group.items.some(item =>
    (!item.searchContext && (mode === 'all' || list.selected.includes(item.id)))
    || item.children?.some(child => mode === 'all' || list.selected.includes(child.id))
  ));
  const hasOtherResults = mode === 'all' && relevant && filteredGroups.some(group =>
    getItemsForRelevance(group, relevant, false).some(item => !item.searchContext || item.children?.length)
  );

  function filterButton(filter) {
    const counts = getFilterCounts(groups, getRelevantItems([filter.id], rootItems));
    return <button key={filter.id} type="button" aria-pressed={activeFilters.includes(filter.id)} onClick={() => setActiveFilters(activeFilters.includes(filter.id) ? activeFilters.filter(id => id !== filter.id) : [...activeFilters, filter.id])}><span>{filter.label}</span><span className="filter-count">{counts.highlighted} fremhævet · {counts.dimmed} nedtonet</span></button>;
  }

  function exclusionButton(filter) {
    const count = getExcludedItems([filter.id], rootItems).size;
    return <button key={filter.id} type="button" aria-pressed={excludedFilters.includes(filter.id)} onClick={() => setExcludedFilters(excludedFilters.includes(filter.id) ? excludedFilters.filter(id => id !== filter.id) : [...excludedFilters, filter.id])}><span>− {filter.label}</span><span className="filter-count">{count} punkter til øvrige</span></button>;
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
          </nav>
        </div>
      </header>

      <main id="top">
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
              <div id="storage-message" className="storage-message" role="status" hidden={!storageError}>{storageError && storageErrorMessage}</div>
              {backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}
              <div className="list-switcher" aria-label="Vælg liste">
                <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>Bruttoliste <span>{allItems.length + list.custom.length}</span></button>
                <button type="button" aria-pressed={mode === 'personal'} onClick={() => setMode('personal')}>Vigtigt for mig <span>{list.selected.length}</span></button>
              </div>
              <p className="list-mode-description">
                {mode === 'all'
                  ? 'Sæt kryds ved de ting, du vil have med på din personlige pakkeliste. Brug hjertet til ting, der er supervigtige for dig. Hoved- og underpunkter vælges hver for sig.'
                  : 'Her kan du markere dine valgte ting som pakket eller sætte dem på indkøbslisten. Fjernede ting beholder deres markeringer, hvis du vælger dem igen.'}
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
                <p>Søg i punkter og kategorier. En ny søgning viser bruttolisten; du kan også skifte til Vigtigt for mig. Dine valg ændres ikke.</p>
              </div>
              {mode === 'all' && <fieldset className="travel-filters">
                <legend>Tilpas bruttolisten</legend>
                <p>Vælg positive filtre for forslag, og negative filtre for emner, du vil flytte til listen nederst. Alle punkter kan stadig vælges. Antallet ved hver knap gælder valget alene. Egne punkter er altid fremhævet.</p>
                <h4>Positive filtre: vis forslag</h4>
                <h4>Rejsetype og aktiviteter</h4>
                <div className="travel-filter-buttons">
                  <button type="button" aria-pressed={activeFilters.length === 0 && excludedFilters.length === 0} onClick={() => { setActiveFilters([]); setExcludedFilters([]); }}><span>Alle</span><span className="filter-count">{allItems.length + list.custom.length} fremhævet · 0 nedtonet</span></button>
                  {travelFilters.map(filterButton)}
                </div>
                <h4>Særlige lister</h4>
                <div className="travel-filter-buttons">
                  {focusFilters.map(filterButton)}
                </div>
                <p className="filter-note">Billed- og CSV-filtrene fremhæver deres punkter, medmindre et negativt filter flytter dem ned.</p>
                <h4>Hvem skal med?</h4>
                <div className="travel-filter-buttons">
                  {personFilters.map(filterButton)}
                </div>
                <h4>Emner: fremhæv kun disse ting</h4>
                <p>Vælg et eller flere emner for at fremhæve deres punkter. De øvrige punkter ligger stadig nederst og kan vælges.</p>
                <div className="travel-filter-buttons">
                  {topicFilters.map(filterButton)}
                </div>
                <h4>Negative filtre: flyt emner til øvrige</h4>
                <p>Fravalg overstyrer positive filtre. Nogle ting kan også bruges til andre rejser; tjek derfor listen nederst. Dine valg og hjerter ændres ikke.</p>
                <div className="travel-filter-buttons exclusion-filter-buttons">
                  {exclusionFilters.map(exclusionButton)}
                </div>
                {(activeFilters.length > 0 || excludedFilters.length > 0) && <p className="filter-total" role="status">Samlet for dit valg: {filterCounts.highlighted} fremhævet · {filterCounts.dimmed} nedtonet</p>}
              </fieldset>}
              {mode === 'personal' && <div className="progress-card">
                <div className="progress-icon" aria-hidden="true">✓</div>
                <div className="progress-info"><div className="progress-heading"><strong>Du er godt på vej</strong><span id="progress-count">{result.completed} af {result.total}</span></div><div className="progress-track"><div id="progress-bar" className="progress-fill" style={{ width: `${result.percent}%` }}></div></div><p id="progress-detail">{result.completed} {result.completed === 1 ? 'punkt pakket' : 'punkter pakket'} · Fremgang for Vigtigt for mig</p></div>
                <div id="progress-percent" className="progress-percent">{result.percent}%</div>
              </div>}
              {mode === 'personal' && <div className="personal-actions">
                <button type="button" className="reset-button" disabled={!list.checked.length} onClick={clearPacked}>Ryd pakkemarkeringer</button>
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
              <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">{mode === 'all' ? 'VÆLG TIL DIN REJSE' : 'PAKKET MED OMTANKE'}</p><h3>{mode === 'all' ? (relevant ? 'Forslag til dine filtre' : 'Alle ting') : 'Vigtigt for mig'}</h3></div><span className="section-hint">KLIK OG KRYDS AF ↓</span></div>
              <p className="marker-legend">👶 Børn og baby &nbsp; 🕺 Typisk til mænd &nbsp; 💃 Typisk til kvinder. Symbolerne er vejledende; alle kan bruge punkterne.</p>
              {mode === 'personal' && list.selected.length === 0 && <div className="empty-selection">
                <p>Du har ikke valgt nogen ting endnu.</p>
                <button type="button" onClick={() => setMode('all')}>Vælg ting fra bruttolisten</button>
              </div>}
              {hasSearch && !hasSearchResults && <p className="empty-selection" role="status">Ingen resultater. Prøv et andet søgeord eller skift liste.</p>}
              <div id="packing-list" className="category-grid">
                {filteredGroups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} mode={mode} selected={list.selected} superImportant={list.superImportant} checked={list.checked} shopping={list.shopping} onSelect={selectItem} onSuperImportant={markSuperImportant} onCheck={checkItem} onShopping={setShopping} onRemove={removeCustomItem} relevant={mode === 'all' ? relevant : null} showRelevant={mode === 'all' && relevant ? true : undefined} />)}
              </div>
              {hasOtherResults && <section className="other-items" aria-labelledby="other-items-heading">
                <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">STADIG TILGÆNGELIGE</p><h3 id="other-items-heading">Øvrige punkter</h3></div>{!hasSearch && <span className="section-hint">{filterCounts.dimmed} PUNKTER</span>}</div>
                <p className="muted">Disse punkter passer ikke til de valgte filtre, men du kan stadig vælge dem.</p>
                <div id="other-packing-list" className="category-grid">
                  {filteredGroups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} mode={mode} selected={list.selected} superImportant={list.superImportant} checked={list.checked} shopping={list.shopping} onSelect={selectItem} onSuperImportant={markSuperImportant} onCheck={checkItem} onShopping={setShopping} onRemove={removeCustomItem} relevant={relevant} showRelevant={false} />)}
                </div>
              </section>}
              <section className="custom-section" aria-labelledby="custom-heading">
                <div><p className="eyebrow small-eyebrow">DET PERSONLIGE TOUCH</p><h3 id="custom-heading">Mangler der noget?</h3><p className="muted">Tilføj dine egne ting direkte til Vigtigt for mig.</p></div>
                <form id="custom-form" className="custom-form" onSubmit={addCustomItem}><label className="sr-only" htmlFor="custom-item">Tilføj en ting</label><input ref={customInput} id="custom-item" maxLength="100" placeholder="F.eks. min yndlingsbog" required value={customName} onChange={event => setCustomName(event.target.value)} /><button type="submit">Tilføj <span aria-hidden="true">+</span></button></form>
                <p className="form-message" id="custom-message" role="status">{customMessage}</p>
              </section>
            </div>
          </div>
        </section>
        </> : <ClothesCalculator />}
        <section className="closing wrap"><span>✳</span><p>Det eneste, du skal huske nu, er at glæde dig.</p><a href="#top">Til toppen ↑</a></section>
      </main>
      <footer><div className="wrap footer-inner"><span className="brand footer-brand">✳ &nbsp;pak &amp; afsted<span className="brand-dot">.</span></span><span>Lavet til store og små eventyr.</span><span>Din liste gemmes i din browser.</span></div></footer>
      </div>
      {page === 'packing' && <main className="print-only">
        <h1>Vigtigt for mig</h1>
        <p>{result.completed} af {result.total} punkter pakket</p>
        {list.selected.length === 0 && <p>Du har ikke valgt nogen ting endnu.</p>}
        <div className="print-list">
          {groups.filter(group => group.items.length > 0).map(group => (
            <Category key={group.id} group={group} mode="personal" selected={list.selected} superImportant={list.superImportant} checked={list.checked} shopping={list.shopping} printing />
          ))}
        </div>
      </main>}
    </>
  );
}
