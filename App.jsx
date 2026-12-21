import { useEffect, useRef, useState } from 'react';
import { importantItems } from './data.js';
import { allItems, defaultState, getGroups, normalizeName, progress, restoreState, STORAGE_KEY } from './logic.js';

const storageErrorMessage = 'Listen kunne ikke gemmes i browseren. Kontrollér browserens lagerindstillinger, så dine valg ikke går tabt.';

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return { list: saved ? restoreState(JSON.parse(saved)) : defaultState(), error: false };
  } catch (error) {
    console.error('Kunne ikke indlæse pakkelisten:', error);
    return { list: defaultState(), error: true };
  }
}

function Category({ group, checked, shopping, onCheck, onShopping, onRemove }) {
  const items = group.items;
  return (
    <section className="category-card">
      <div className="category-heading">
        <span className="category-icon" aria-hidden="true">{group.icon}</span>
        <h4>{group.title}</h4>
        <span className="category-count">{items.filter(item => checked.includes(item.id)).length}/{items.length}</span>
      </div>
      <ul className="item-list">
        {items.map(item => (
          <li className="item-row" key={item.id}>
            <label className="item-label">
              <input type="checkbox" checked={checked.includes(item.id)} aria-describedby={importantItems.has(item.id) ? `important-${encodeURIComponent(item.id)}` : undefined} onChange={event => onCheck(item.id, event.target.checked)} />
              <span className="checkmark" aria-hidden="true"></span>
              <span className="item-name">{item.name}</span>
            </label>
            {importantItems.has(item.id) && <span className="important-badge" id={`important-${encodeURIComponent(item.id)}`}>Vigtigt</span>}
            <button type="button" className="shopping-toggle" aria-label={`Skal skaffes: ${item.name}`} aria-pressed={shopping.includes(item.id)} onClick={() => onShopping(item.id, !shopping.includes(item.id))}>
              {shopping.includes(item.id) ? 'På indkøbslisten' : 'Skal skaffes'}
            </button>
            {group.id === 'custom' && (
              <button type="button" className="remove-item" aria-label={`Fjern ${item.name}`} onClick={() => onRemove(item)}>×</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  const [initial] = useState(loadState);
  const [list, setList] = useState(initial.list);
  const [storageError, setStorageError] = useState(initial.error);
  const [customName, setCustomName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const customInput = useRef(null);

  function updateList(next) {
    setList(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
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
    updateList({ ...list, custom: [...list.custom, name] });
    setCustomName('');
    setCustomMessage(`${name} er tilføjet til dine egne ting.`);
    customInput.current.focus();
  }

  function removeCustomItem(item) {
    updateList({
      ...list,
      custom: list.custom.filter(name => normalizeName(name) !== normalizeName(item.name)),
      checked: list.checked.filter(id => id !== item.id),
      shopping: list.shopping.filter(id => id !== item.id)
    });
    customInput.current.focus();
  }

  function reset() {
    if (!window.confirm('Vil du nulstille alle afkrydsninger, indkøbslisten og dine egne punkter?')) return;
    updateList(defaultState());
    setCustomName('');
    setCustomMessage('');
  }

  const groups = getGroups(list);
  const shoppingItems = groups.flatMap(group => group.items
    .filter(item => list.shopping.includes(item.id))
    .map(item => ({ ...item, category: group.title })));
  const result = progress(list);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Pak og afsted, til toppen"><span className="brand-mark">✳</span> pak <span className="brand-amp">&amp;</span> afsted<span className="brand-dot">.</span></a>
          <span className="header-note"><span></span> Din rejse. Din liste.</span>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line"></span> MINDRE HUSKELISTE. MERE FERIE.</p>
            <h1>God tur starter<br />med <em>godt pakket.</em></h1>
            <p className="hero-description">Solcreme, pas og alt det derimellem. Saml tankerne ét sted, og rejs afsted med ro i maven.</p>
            <a className="hero-link" href="#pakkeliste">Lad os pakke <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-sun"></div><div className="art-cloud cloud-one"></div><div className="art-cloud cloud-two"></div>
            <div className="art-hill hill-back"></div><div className="art-hill hill-front"></div>
            <div className="suitcase"><span className="case-handle"></span><span className="case-line line-one"></span><span className="case-line line-two"></span><span className="case-sticker">GOD<br />TUR!</span><span className="case-wheel wheel-one"></span><span className="case-wheel wheel-two"></span></div>
            <span className="art-sparkle sparkle-one">✳</span><span className="art-sparkle sparkle-two">✦</span>
            <span className="art-caption">KLAR TIL NYE EVENTYR</span>
          </div>
        </section>

        <section className="workspace">
          <div className="wrap workspace-grid">
            <div className="list-column" id="pakkeliste">
              <div className="list-intro">
                <div>
                  <h2>Din pakkeliste<span className="accent">.</span></h2>
                  <p className="muted" id="list-subtitle">Klar, parat, pak! Sæt flueben, efterhånden som du er klar.</p>
                </div>
                <button type="button" className="reset-button" id="reset-button" onClick={reset}><span aria-hidden="true">↺</span> Nulstil alt</button>
              </div>
              <div id="storage-message" className="storage-message" role="status" hidden={!storageError}>{storageError && storageErrorMessage}</div>
              <div className="progress-card">
                <div className="progress-icon" aria-hidden="true">✓</div>
                <div className="progress-info"><div className="progress-heading"><strong>Du er godt på vej</strong><span id="progress-count">{result.completed} af {result.total}</span></div><div className="progress-track"><div id="progress-bar" className="progress-fill" style={{ width: `${result.percent}%` }}></div></div><p id="progress-detail">{result.completed} {result.completed === 1 ? 'punkt afkrydset' : 'punkter afkrydset'} i alt · Fremgang for hele pakkelisten</p></div>
                <div id="progress-percent" className="progress-percent">{result.percent}%</div>
              </div>
              <section className="shopping-section" aria-labelledby="shopping-heading">
                <div className="shopping-heading">
                  <div><p className="eyebrow small-eyebrow">INDEN DU PAKKER</p><h3 id="shopping-heading">Skal skaffes <span>{shoppingItems.length}</span></h3></div>
                  <span className="shopping-icon" aria-hidden="true">✳</span>
                </div>
                <p className="muted shopping-description">Brug “Skal skaffes” ved en ting på pakkelisten. Når du har skaffet den, kan du fjerne den her. Den markeres ikke automatisk som pakket.</p>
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
              </section>
              <div className="list-section-heading"><div><p className="eyebrow small-eyebrow">PAKKET MED OMTANKE</p><h3>Godt at have med</h3></div><span className="section-hint">KLIK OG KRYDS AF ↓</span></div>
              <div id="packing-list" className="category-grid">
                {groups.filter(group => group.items.length > 0).map(group => <Category key={group.id} group={group} checked={list.checked} shopping={list.shopping} onCheck={checkItem} onShopping={setShopping} onRemove={removeCustomItem} />)}
              </div>
              <section className="custom-section" aria-labelledby="custom-heading">
                <div><p className="eyebrow small-eyebrow">DET PERSONLIGE TOUCH</p><h3 id="custom-heading">Mangler der noget?</h3><p className="muted">Tilføj dine egne ting til listen.</p></div>
                <form id="custom-form" className="custom-form" onSubmit={addCustomItem}><label className="sr-only" htmlFor="custom-item">Tilføj en ting</label><input ref={customInput} id="custom-item" maxLength="100" placeholder="F.eks. min yndlingsbog" required value={customName} onChange={event => setCustomName(event.target.value)} /><button type="submit">Tilføj <span aria-hidden="true">+</span></button></form>
                <p className="form-message" id="custom-message" role="status">{customMessage}</p>
              </section>
            </div>
          </div>
        </section>
        <section className="closing wrap"><span>✳</span><p>Det eneste, du skal huske nu, er at glæde dig.</p><a href="#top">Til toppen ↑</a></section>
      </main>
      <footer><div className="wrap footer-inner"><span className="brand footer-brand">✳ &nbsp;pak &amp; afsted<span className="brand-dot">.</span></span><span>Lavet til store og små eventyr.</span><span>Din liste gemmes i din browser.</span></div></footer>
    </>
  );
}
