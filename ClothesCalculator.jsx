import { useState } from 'react';
import { MAX_TRIP_DAYS, addDays, calculateClothes, clothingTypes, createClothesPlan, daysBetween } from './clothesCalculator.js';

const storageKey = 'pak-og-afsted-clothes-v1';
const dateFormatter = new Intl.DateTimeFormat('da-DK', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

function loadPlan() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return { plan: createClothesPlan(), error: false };
    const plan = JSON.parse(saved);
    if (!plan || typeof plan.start !== 'string' || typeof plan.end !== 'string' || typeof plan.days !== 'string'
      || typeof plan.noSocks !== 'boolean' || !plan.intervals || !plan.extras
      || clothingTypes.some(type => typeof plan.intervals[type.id] !== 'string' || typeof plan.extras[type.id] !== 'string')) {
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

  function updatePlan(next) {
    setPlan(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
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
            <p className="eyebrow small-eyebrow">PLANLÆG DIN GARDEROBE</p>
            <h2>Tøjberegner<span className="accent">.</span></h2>
            <p className="muted">Se, hvor meget almindeligt tøj du skal bruge, og hvornår du skifter.</p>
          </div>
        </div>
        {storageError && <p className="storage-message" role="alert">Tøjberegnerens indstillinger kunne ikke indlæses eller gemmes i browseren.</p>}
        <div className="clothes-settings">
          <h3>Din rejse</h3>
          <p>Begge rejsedage tæller med. Indtast slutdatoen eller antallet af dage.</p>
          <div className="clothes-dates">
            <label>Første rejsedag<input type="date" value={plan.start} onChange={event => setStart(event.target.value)} /></label>
            <label>Sidste rejsedag<input type="date" value={plan.end} onChange={event => setEnd(event.target.value)} /></label>
            <label>Antal dage<input type="number" min="1" max={MAX_TRIP_DAYS} step="1" value={plan.days} onChange={event => setDays(event.target.value)} /></label>
          </div>
          <h3>Hvor ofte skifter du?</h3>
          <p>Tilføj ekstra tøj til f.eks. løbeture eller uheld. Ekstra tøj er reserve og fordeles ikke på bestemte dage.</p>
          <label className="clothes-checkbox"><input type="checkbox" checked={plan.noSocks} onChange={event => updatePlan({ ...plan, noSocks: event.target.checked })} /> Jeg bruger ikke sokker på rejsen</label>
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
        {calculation.error ? <p className="clothes-error" role="alert">{calculation.error}</p> : (
          <>
            <section className="clothes-summary" aria-labelledby="clothes-summary-heading">
              <h3 id="clothes-summary-heading">Forslag til din taske</h3>
              <p>Antal til hele rejsen, inklusive det tøj du eventuelt har på ved afrejse. Beregningen forudsætter ingen tøjvask.</p>
              <div className="clothes-totals">
                {clothingTypes.map(type => {
                  const total = calculation.totals[type.id];
                  return <div key={type.id}><strong>{total.base + total.extra}</strong><span>{type.label}</span><small>{total.base} til dagene + {total.extra} ekstra</small></div>;
                })}
              </div>
            </section>
            <section className="clothes-calendar-section" aria-labelledby="clothes-calendar-heading">
              <h3 id="clothes-calendar-heading">Din rejse dag for dag</h3>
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
            </section>
          </>
        )}
      </div>
    </section>
  );
}
