import { useEffect, useState } from 'react';
import { CLOTHES_STORAGE_KEY, MAX_TRIP_DAYS, addDays, calculateClothes, clothingTypes, createClothesPlan, daysBetween, isClothesPlan } from './clothesCalculator.js';

const dateFormatter = new Intl.DateTimeFormat('da-DK', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

function loadPlan() {
  try {
    const saved = localStorage.getItem(CLOTHES_STORAGE_KEY);
    if (!saved) return { plan: createClothesPlan(), error: false };
    const plan = JSON.parse(saved);
    if (!isClothesPlan(plan)) {
      throw new Error('Ugyldige indstillinger til tøjberegneren');
    }
    return { plan, error: false };
  } catch (error) {
    console.error('Kunne ikke indlæse tøjberegneren:', error);
    return { plan: createClothesPlan(), error: true };
  }
}

export default function ClothesCalculator() {
  const [initial] = useState(loadPlan);
  const [plan, setPlan] = useState(initial.plan);
  const [storageError, setStorageError] = useState(initial.error);
  const calculation = calculateClothes(plan);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== CLOTHES_STORAGE_KEY) return;
      const next = loadPlan();
      setPlan(next.plan);
      setStorageError(next.error);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function updatePlan(next) {
    setPlan(next);
    try {
      localStorage.setItem(CLOTHES_STORAGE_KEY, JSON.stringify(next));
      setStorageError(false);
    } catch (error) {
      console.error('Kunne ikke gemme tøjberegneren:', error);
      setStorageError(true);
    }
  }

  function setStart(start) {
    const days = Number(plan.days);
    const end = plan.days && Number.isInteger(days) && days >= 1 && days <= MAX_TRIP_DAYS ? addDays(start, days - 1) : '';
    updatePlan({ ...plan, start, end });
  }

  function setEnd(end) {
    const days = daysBetween(plan.start, end);
    updatePlan({ ...plan, end, days: days === null ? '' : String(days) });
  }

  function setDays(value) {
    const days = Number(value);
    const end = value && Number.isInteger(days) && days >= 1 && days <= MAX_TRIP_DAYS ? addDays(plan.start, days - 1) : '';
    updatePlan({ ...plan, days: value, end });
  }

  return (
    <section className="workspace clothes-workspace" id="toejberegner">
      <div className="wrap workspace-grid">
        <div className="list-intro">
          <div>
            <h1>Tøjberegner<span className="accent">.</span></h1>
            <p className="muted">Se, hvor meget almindeligt tøj du skal bruge, og hvornår du skifter.</p>
          </div>
        </div>
        {storageError && <p className="storage-message" role="alert">Tøjberegnerens indstillinger kunne ikke indlæses eller gemmes i browseren.</p>}
        <section className="category-card clothes-panel" aria-labelledby="clothes-trip-heading">
          <div className="category-heading">
            <span className="category-icon" aria-hidden="true">▤</span>
            <h2 id="clothes-trip-heading">Din rejse</h2>
          </div>
          <div className="clothes-panel-body">
            <p>Begge rejsedage tæller med. Indtast slutdatoen eller antallet af dage.</p>
            <div className="clothes-dates">
              <label>Første rejsedag<input type="date" value={plan.start} onChange={event => setStart(event.target.value)} /></label>
              <label>Sidste rejsedag<input type="date" value={plan.end} onChange={event => setEnd(event.target.value)} /></label>
              <label>Antal dage<input type="number" min="1" max={MAX_TRIP_DAYS} step="1" value={plan.days} onChange={event => setDays(event.target.value)} /></label>
            </div>
          </div>
        </section>
        <section className="category-card clothes-panel" aria-labelledby="clothes-options-heading">
          <div className="category-heading">
            <span className="category-icon" aria-hidden="true">♧</span>
            <h2 id="clothes-options-heading">Hvor ofte skifter du?</h2>
          </div>
          <div className="clothes-panel-body">
            <p>Tilføj ekstra tøj til f.eks. løbeture eller uheld. Ekstra tøj er reserve og fordeles ikke på bestemte dage.</p>
            <label className="item-label clothes-checkbox">
              <input type="checkbox" checked={plan.noSocks} onChange={event => updatePlan({ ...plan, noSocks: event.target.checked })} />
              <span className="checkmark" aria-hidden="true"></span>
              <span>Jeg bruger ikke sokker på rejsen</span>
            </label>
            <div className="clothes-options">
              {clothingTypes.map(type => (
                <fieldset key={type.id} disabled={type.id === 'socks' && plan.noSocks}>
                  <legend>{type.label}</legend>
                  <label>Skift hver <span><input aria-label={`${type.label}: skift hver antal dage`} type="number" min="1" max={MAX_TRIP_DAYS} step="1" value={plan.intervals[type.id]} onChange={event => updatePlan({ ...plan, intervals: { ...plan.intervals, [type.id]: event.target.value } })} /> dag(e)</span></label>
                  <label>Ekstra <input aria-label={`${type.label}: ekstra antal`} type="number" min="0" max={MAX_TRIP_DAYS} step="1" value={plan.extras[type.id]} onChange={event => updatePlan({ ...plan, extras: { ...plan.extras, [type.id]: event.target.value } })} /></label>
                </fieldset>
              ))}
            </div>
          </div>
        </section>
        {calculation.error ? <p className="clothes-error" role="alert">{calculation.error}</p> : (
          <>
            <section className="category-card clothes-panel" aria-labelledby="clothes-summary-heading">
              <div className="category-heading">
                <span className="category-icon" aria-hidden="true">✓</span>
                <h2 id="clothes-summary-heading">Forslag til din taske</h2>
              </div>
              <div className="clothes-panel-body">
                <p>Antal til hele rejsen, inklusive det tøj du eventuelt har på ved afrejse. Beregningen forudsætter ingen tøjvask.</p>
                <div className="clothes-totals">
                  {clothingTypes.map(type => {
                    const total = calculation.totals[type.id];
                    return <div key={type.id}><strong>{total.base + total.extra}</strong><span>{type.label}</span><small>{total.base} til dagene + {total.extra} ekstra</small></div>;
                  })}
                </div>
              </div>
            </section>
            <section className="category-card clothes-panel" aria-labelledby="clothes-calendar-heading">
              <div className="category-heading">
                <span className="category-icon" aria-hidden="true">▦</span>
                <h2 id="clothes-calendar-heading">Din rejse dag for dag</h2>
              </div>
              <div className="clothes-panel-body">
                <p>Samme nummer betyder, at du bruger det samme stykke tøj igen.</p>
                <div className="clothes-calendar">
                  {calculation.calendar.map((day, index) => {
                    const date = new Date(`${day.date}T00:00:00Z`);
                    const weekday = (date.getUTCDay() + 6) % 7;
                    return <article key={day.date} className={`clothes-day${index === 0 ? ' clothes-day--first' : ''}`} style={index === 0 ? { '--weekday': weekday + 1 } : undefined}>
                      <time dateTime={day.date}>{dateFormatter.format(date)}</time>
                      <span className="clothes-day-number">Dag {day.day}</span>
                      <ul>{day.items.map(item => <li key={item.id}><span>{item.label}</span><strong>#{item.number}</strong></li>)}</ul>
                    </article>;
                  })}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </section>
  );
}
