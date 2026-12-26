import { useId, useState } from 'react';
import {
  addPreDepartureTask, MAX_PRE_DEPARTURE_TASK_LENGTH,
  removePreDepartureTask, setPreDepartureTaskChecked
} from './preDepartureChecklist.js';

export default function PreDepartureChecklist({ tasks, onSave }) {
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const inputId = useId();
  const errorId = useId();

  function addTask(event) {
    event.preventDefault();
    let updated;
    try {
      updated = addPreDepartureTask(tasks, label);
    } catch (problem) {
      setError(problem.message);
      return;
    }
    if (!onSave(updated)) return;
    setLabel('');
    setError('');
  }

  return (
    <section className="workspace" aria-label="Før afrejse">
      <div className="wrap workspace-grid">
        <div className="list-intro">
          <div>
            <h1>Før afrejse<span className="accent">.</span></h1>
            <p className="muted">Hold styr på opgaverne inden rejsen.</p>
          </div>
        </div>
        <section className="category-card" aria-label="Tjekliste før afrejse">
          <div className="category-heading">
            <span className="category-icon" aria-hidden="true">✓</span>
            <h2>Tjekliste</h2>
            <span className="category-count">{tasks.filter(task => task.checked).length}/{tasks.length}</span>
          </div>
          {tasks.length === 0 ? <p className="clothes-panel-body">Der er ingen opgaver endnu.</p> : (
            <ul className="item-list">
              {tasks.map(task => (
                <li className="item-row" key={task.id}>
                  <label className="item-label">
                    <input type="checkbox" checked={task.checked} onChange={event => onSave(setPreDepartureTaskChecked(tasks, task.id, event.target.checked))} />
                    <span className="checkmark" aria-hidden="true"></span>
                    <span className="item-name">{task.label}</span>
                  </label>
                  {task.custom && <button type="button" className="remove-item" aria-label={`Fjern ${task.label}`} onClick={() => onSave(removePreDepartureTask(tasks, task.id))}>×</button>}
                </li>
              ))}
            </ul>
          )}
          <div className="clothes-panel-body">
            <form className="trip-create" onSubmit={addTask}>
              <label htmlFor={inputId}>Tilføj en opgave</label>
              <input id={inputId} value={label} maxLength={MAX_PRE_DEPARTURE_TASK_LENGTH} onChange={event => { setLabel(event.target.value); setError(''); }} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? errorId : undefined} />
              <button type="submit" className="print-button">Tilføj</button>
            </form>
            {error && <p id={errorId} role="alert">{error}</p>}
          </div>
        </section>
      </div>
    </section>
  );
}
