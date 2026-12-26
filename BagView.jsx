import { getBagGroups } from './bagView.js';
import { legacyBagLabels } from './bags.js';

export default function BagView({ list, packedCount, onPackedCount }) {
  const groups = getBagGroups(list);
  return <section aria-labelledby="bags-heading">
    <div className="list-section-heading">
      <div><p className="eyebrow small-eyebrow">PAK ÉN TASKE AD GANGEN</p><h3 id="bags-heading">Pak efter taske</h3></div>
    </div>
    <p className="muted">Dine valgte ting vises én gang i den taske, du har valgt under Antal &amp; tasker.{groups.some(group => legacyBagLabels[group.id]) && ' Tidligere taskevalg er bevaret, indtil du vælger en ny taske under Antal & tasker.'}</p>
    {!groups.length && <p className="empty-selection">Vælg først ting til din pakkeliste.</p>}
    <div className="bag-grid">
      {groups.map(group => {
        const total = group.items.reduce((sum, item) => sum + (list.quantities[item.id] || 1), 0);
        const packed = group.items.reduce((sum, item) => sum + packedCount(item.id), 0);
        const percent = total ? Math.round(packed / total * 100) : 0;
        return <section className="bag-card" key={group.id}>
          <div className="bag-card-heading"><h4>🧳 {group.label}</h4><span>{packed} / {total} pakket</span></div>
          <div className="progress-track" role="progressbar" aria-label={`${group.label}: pakket`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={packed}>
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <ul className="bag-items">
            {group.items.map(item => {
              const quantity = list.quantities[item.id] || 1;
              const packed = packedCount(item.id);
              return <li key={item.id}>
                <span>{item.name}</span>
                <div className="bag-item-controls">
                  <button type="button" className="backup-button" aria-label={`Pak én færre: ${item.name}`} disabled={packed === 0} onClick={() => onPackedCount(item.id, packed - 1)}>−</button>
                  <span aria-label={`${item.name}: ${packed} af ${quantity} pakket`}>{packed}/{quantity}</span>
                  <button type="button" className="backup-button" aria-label={`Pak én mere: ${item.name}`} disabled={packed >= quantity} onClick={() => onPackedCount(item.id, packed + 1)}>+</button>
                </div>
              </li>;
            })}
          </ul>
        </section>;
      })}
    </div>
  </section>;
}
