import { useRef, useState } from 'react';
import { getSwipeCards } from './swipe.js';

export default function SwipeDeck({ groups, list, mode, relevant, hasSearch, error, onChoice, onUndo }) {
  const [cards] = useState(() => getSwipeCards(groups, list, mode, relevant));
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pointer = useRef(null);
  const card = cards[index];
  const preview = Math.abs(offset.x) > Math.abs(offset.y)
    ? offset.x > 45 ? 'yes' : offset.x < -45 ? 'skip' : ''
    : offset.y < -45 ? 'super' : '';

  function choose(action) {
    if (!card) return;
    const change = onChoice(card.id, action);
    if (!change) return;
    setHistory(current => [...current, { id: card.id, action, ...change }]);
    setIndex(current => current + 1);
  }

  function undo() {
    const previous = history[history.length - 1];
    if (!previous || !onUndo(previous)) return;
    setHistory(current => current.slice(0, -1));
    setIndex(current => current - 1);
  }

  function pointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    if (pointer.current?.id !== event.pointerId) return;
    setOffset({ x: event.clientX - pointer.current.x, y: event.clientY - pointer.current.y });
  }

  function pointerEnd(event) {
    if (pointer.current?.id !== event.pointerId) return;
    const x = event.clientX - pointer.current.x;
    const y = event.clientY - pointer.current.y;
    pointer.current = null;
    setOffset({ x: 0, y: 0 });
    if (event.type === 'pointercancel') return;
    if (Math.abs(x) >= 70 && Math.abs(x) > Math.abs(y)) choose(x > 0 ? 'yes' : 'skip');
    else if (y <= -70 && Math.abs(y) > Math.abs(x)) choose('super');
  }

  function keyDown(event) {
    const action = { ArrowLeft: 'skip', ArrowRight: 'yes', ArrowUp: 'super' }[event.key];
    if (!action) return;
    event.preventDefault();
    choose(action);
  }

  return <section className="swipe-deck" aria-labelledby="swipe-heading">
    <div className="swipe-heading">
      <div>
        <p className="eyebrow small-eyebrow">{mode === 'all' ? 'FIND DINE TING' : 'KLAR TIL AFREJSE'}</p>
        <h3 id="swipe-heading">{mode === 'all' ? 'Swipe til din pakkeliste' : 'Swipe dig færdig med at pakke'}</h3>
      </div>
      <span>{Math.min(index, cards.length)} / {cards.length}</span>
    </div>
    <p className="swipe-instructions" id="swipe-instructions">
      Venstre: spring over · Højre: {mode === 'all' ? 'vælg' : 'pakket'} · Op: {mode === 'all' ? 'vælg med hjerte' : 'pakket med hjerte'}. Du kan også bruge knapperne eller piletasterne.
    </p>
    {(hasSearch || (mode === 'all' && relevant)) && <p className="swipe-instructions">
      {hasSearch && 'Din søgning afgrænser kortene. '}{mode === 'all' && relevant && 'Dine filtrerede forslag vises først.'}
    </p>}
    {error && <p className="storage-message">{error}</p>}
    {card ? <>
      <article className="swipe-card" tabIndex="0" aria-describedby="swipe-instructions"
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
        onKeyDown={keyDown} style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(${offset.x / 20}deg)` }}>
        {preview && <span className={`swipe-stamp swipe-stamp--${preview}`} aria-hidden="true">{preview === 'skip' ? 'SPRING OVER' : preview === 'super' ? 'SUPERLIKE' : mode === 'all' ? 'VÆLG' : 'PAKKET'}</span>}
        <div className="swipe-card-top"><span>{card.category}</span><span>{index + 1} / {cards.length}</span></div>
        <div className="swipe-card-emoji" aria-hidden="true">{card.emoji}</div>
        <div className="swipe-card-content" aria-live="polite">
          {card.parent && <p>{card.parent}</p>}
          <h4>{card.name}</h4>
          {mode === 'all' && relevant && !card.relevant && <span>Øvrigt punkt</span>}
          {list.superImportant.includes(card.id) && <span>♥ Supervigtig for mig</span>}
        </div>
      </article>
      <div className="swipe-actions">
        <button type="button" className="swipe-action swipe-action--undo" onClick={undo} disabled={!history.length} aria-label="Fortryd sidste swipe"><span aria-hidden="true">↶</span><small>Fortryd</small></button>
        <button type="button" className="swipe-action swipe-action--skip" onClick={() => choose('skip')} aria-label="Spring over"><span aria-hidden="true">×</span><small>Spring over</small></button>
        <button type="button" className="swipe-action swipe-action--super" onClick={() => choose('super')} aria-label={mode === 'all' ? 'Vælg med hjerte' : 'Pakket med hjerte'}><span aria-hidden="true">★</span><small>Superlike</small></button>
        <button type="button" className="swipe-action swipe-action--yes" onClick={() => choose('yes')} aria-label={mode === 'all' ? 'Vælg til Vigtigt for mig' : 'Markér som pakket'}><span aria-hidden="true">♥</span><small>{mode === 'all' ? 'Vælg' : 'Pakket'}</small></button>
      </div>
    </> : <div className="swipe-empty" role="status">
      <span aria-hidden="true">✨</span>
      <h4>{cards.length ? 'Du er igennem denne omgang' : mode === 'all' ? 'Ingen flere ting at vælge her' : 'Ingen upakkede ting her'}</h4>
      <p>{cards.length ? 'Du kan fortryde det sidste swipe eller vende tilbage til listen. Oversprungne ting er ikke ændret.' : 'Prøv en anden søgning eller vend tilbage til listen.'}</p>
      {history.length > 0 && <button type="button" className="backup-button" onClick={undo}>↶ Fortryd sidste swipe</button>}
    </div>}
  </section>;
}
