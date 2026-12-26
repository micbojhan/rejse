import { useEffect, useRef, useState } from 'react';
import { getSwipeAction, getSwipeCards } from './swipe.js';

export default function SwipeDeck({ groups, list, mode, swiped, relevant, hasSearch, error, onChoice, onUndo, onReset }) {
  const [cards] = useState(() => getSwipeCards(groups, list, mode, relevant, swiped));
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState('');
  const [settling, setSettling] = useState(false);
  const pointer = useRef(null);
  const busy = useRef(false);
  const timer = useRef(null);
  const settleTimer = useRef(null);
  const card = cards[index];
  const preview = leaving || (Math.abs(offset.x) > Math.abs(offset.y)
    ? offset.x > 45 ? 'yes' : offset.x < -45 ? 'skip' : ''
    : offset.y < -45 ? 'super' : '');

  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(settleTimer.current);
  }, []);

  function choose(action) {
    if (!card || busy.current) return false;
    busy.current = true;
    const change = onChoice(card.id, action);
    if (!change) {
      busy.current = false;
      return false;
    }
    pointer.current = null;
    clearTimeout(settleTimer.current);
    setSettling(false);
    setDragging(false);
    setHistory(current => [...current, { id: card.id, action, ...change }]);
    setLeaving(action);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(() => {
      setSettling(true);
      setIndex(current => current + 1);
      setOffset({ x: 0, y: 0 });
      setLeaving('');
      busy.current = false;
      settleTimer.current = setTimeout(() => setSettling(false), reducedMotion ? 0 : 240);
    }, reducedMotion ? 0 : 300);
    return true;
  }

  function undo() {
    if (busy.current) return;
    const previous = history[history.length - 1];
    if (!previous || !onUndo(previous)) return;
    setHistory(current => current.slice(0, -1));
    setIndex(current => current - 1);
  }

  function pointerDown(event) {
    if (busy.current || pointer.current || event.button !== 0 || !event.isPrimary) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    if (pointer.current?.id !== event.pointerId) return;
    const x = event.clientX - pointer.current.x;
    const y = event.clientY - pointer.current.y;
    const maxX = event.currentTarget.clientWidth * 0.25;
    const maxY = event.currentTarget.clientHeight * 0.4;
    setOffset({ x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) });
  }

  function pointerEnd(event) {
    if (pointer.current?.id !== event.pointerId) return;
    const x = event.clientX - pointer.current.x;
    const y = event.clientY - pointer.current.y;
    pointer.current = null;
    const action = event.type === 'pointerup' ? getSwipeAction(x, y) : null;
    if (!action || !choose(action)) {
      setDragging(false);
      setOffset({ x: 0, y: 0 });
    }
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
    <div className="swipe-progress">
      <p>{swiped.length} gennemgået på denne liste. Nulstilling ændrer ikke dine valg eller pakkemarkeringer.</p>
      <button type="button" className="backup-button" onClick={onReset} disabled={!swiped.length || !!leaving}>Nulstil swipe-historik</button>
    </div>
    {error && <p className="storage-message">{error}</p>}
    {card ? <>
      <div className="swipe-stage">
        <article className={`swipe-card${dragging ? ' swipe-card--dragging' : ''}${leaving ? ' swipe-card--leaving' : ''}${settling ? ' swipe-card--settling' : ''}`} tabIndex="0" aria-describedby="swipe-instructions"
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}
          onKeyDown={keyDown} style={{ transform: leaving
            ? leaving === 'super' ? 'translate(0, -120vh) rotate(0deg)' : `translate(${leaving === 'yes' ? '120vw' : '-120vw'}, -35px) rotate(${leaving === 'yes' ? 18 : -18}deg)`
            : `translate(${offset.x}px, ${offset.y}px) rotate(${offset.x / 20}deg)` }}>
          {preview && <span className={`swipe-stamp swipe-stamp--${preview}`} aria-hidden="true">{preview === 'skip' ? 'SPRING OVER' : preview === 'super' ? 'SUPERLIKE' : mode === 'all' ? 'VÆLG' : 'PAKKET'}</span>}
          <div className="swipe-card-inner" key={card.id}>
            <div className="swipe-card-top"><span>{card.category}</span><span>{index + 1} / {cards.length}</span></div>
            <div className="swipe-card-emoji" aria-hidden="true">{card.emoji}</div>
            <div className="swipe-card-content" aria-live="polite">
              {card.parent && <p>{card.parent}</p>}
              <h4>{card.name}</h4>
              {mode === 'all' && relevant && !card.relevant && <span>Øvrigt punkt</span>}
              {mode === 'all' && list.selected.includes(card.id) && <span>Allerede valgt</span>}
              {mode === 'personal' && list.checked.includes(card.id) && <span>Allerede pakket</span>}
              {list.superImportant.includes(card.id) && <span>♥ Supervigtig for mig</span>}
            </div>
          </div>
        </article>
      </div>
      <div className="swipe-actions">
        <button type="button" className="swipe-action swipe-action--undo" onClick={undo} disabled={!history.length || !!leaving} aria-label="Fortryd sidste swipe"><span aria-hidden="true">↶</span><small>Fortryd</small></button>
        <button type="button" className="swipe-action swipe-action--skip" onClick={() => choose('skip')} aria-disabled={!!leaving} aria-label="Spring over"><span aria-hidden="true">×</span><small>Spring over</small></button>
        <button type="button" className="swipe-action swipe-action--super" onClick={() => choose('super')} aria-disabled={!!leaving} aria-label={mode === 'all' ? 'Vælg med hjerte' : 'Pakket med hjerte'}><span aria-hidden="true">★</span><small>Superlike</small></button>
        <button type="button" className="swipe-action swipe-action--yes" onClick={() => choose('yes')} aria-disabled={!!leaving} aria-label={mode === 'all' ? 'Vælg til Vigtigt for mig' : 'Markér som pakket'}><span aria-hidden="true">♥</span><small>{mode === 'all' ? 'Vælg' : 'Pakket'}</small></button>
      </div>
    </> : <div className="swipe-empty" role="status">
      <span aria-hidden="true">✨</span>
      <h4>{cards.length ? 'Du er igennem denne omgang' : mode === 'all' ? 'Ingen flere ting at swipe her' : 'Ingen flere valgte ting at swipe her'}</h4>
      <p>{cards.length || swiped.length ? 'Du kan nulstille swipe-historikken og starte forfra. Dine valg og pakkemarkeringer bevares.' : 'Prøv en anden søgning eller vend tilbage til listen.'}</p>
      {history.length > 0 && <button type="button" className="backup-button" onClick={undo}>↶ Fortryd sidste swipe</button>}
    </div>}
  </section>;
}
