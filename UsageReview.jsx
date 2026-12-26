import { useEffect, useId, useState } from 'react';
import {
  getUsageCandidates, getUsageSummary, getUsageSuggestions,
  recordItemUsage
} from './usageReview.js';
import { deduplicateGroups, getGroupSections, getGroups } from './logic.js';

function UsageRow({ item, usageReview, onSave }) {
  const errorId = useId();
  const [amount, setAmount] = useState(item.assessed ? item.used : 0);
  const [error, setError] = useState('');
  const used = amount;
  const total = item.brought;

  useEffect(() => {
    setAmount(item.assessed ? item.used : 0);
    setError('');
  }, [item.used, item.assessed, item.brought]);

  function changeUsed(next) {
    if (next > total) {
      setAmount(next);
      setError('Tryk minus, indtil brugt antal passer til antallet på pakkelisten. Derefter gemmes det automatisk.');
      return;
    }
    try {
      const review = recordItemUsage(usageReview, item.id, next, total);
      if (onSave(review) !== true) throw new Error('Vurderingen kunne ikke gemmes. Prøv igen.');
      setAmount(next);
      setError('');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Vurderingen kunne ikke gemmes. Prøv igen.');
    }
  }

  return (
    <div className="usage-item">
      <div className="usage-item-line">
        <div className="usage-item-name">{item.name}{!item.assessed && <small>Ikke vurderet</small>}</div>
        <div className="bag-item-controls" role="group" aria-label={`Brugt antal: ${item.name}`} aria-describedby={error ? errorId : undefined}>
          <button type="button" className="backup-button" aria-label={!item.assessed && used === 0 ? `Markér som ubrugt: ${item.name}` : `Én færre brugt: ${item.name}`} disabled={item.assessed && used === 0} onClick={() => changeUsed(Math.max(0, used - 1))}>−</button>
          <span aria-live="polite" aria-label={`${item.name}: ${used} af ${total} brugt`}>{used}/{total}</span>
          <button type="button" className="backup-button" aria-label={`Én mere brugt: ${item.name}`} disabled={used >= total} onClick={() => changeUsed(used + 1)}>+</button>
        </div>
      </div>
      {(error || (item.assessed && item.used > total)) && <p id={errorId} role="alert">{error || 'Brugt antal overstiger antallet på pakkelisten. Tryk minus, indtil antallet passer.'}</p>}
    </div>
  );
}

export function UsageSuggestions({ usageReview = {}, items = [], title = 'Forslag til næste rejse' }) {
  const suggestions = getUsageSuggestions(usageReview, items);
  return (
    <section className="usage-suggestions" aria-label={title}>
      <h3>{title}</h3>
      <p>Kun forslag: kopien ændres ikke automatisk. Behold nødvendigt sikkerheds- og reserveudstyr, fx medicin og førstehjælp, selvom det ikke blev brugt.</p>
      {suggestions.length > 0
        ? <ul>{suggestions.map(suggestion => <li key={suggestion.id}>{suggestion.message}</li>)}</ul>
        : <p>Ingen forslag til reduktion. Ikke vurderede ting tæller ikke som ubrugte.</p>}
    </section>
  );
}

/**
 * Controlled per-trip component; key it by trip ID to isolate unsaved drafts.
 * onSave(nextUsageReview) must synchronously return true only after persistence.
 */
export default function UsageReview({ list, items, selected, packedQuantities, usageReview = {}, previousUsageReview, showDuplicates = true, onSave }) {
  const candidates = getUsageCandidates({ list, items, selected, packedQuantities, usageReview });
  const summary = getUsageSummary(candidates);
  const conflicts = candidates.filter(item => item.assessed && item.used > item.brought);
  const currentReview = Object.fromEntries(candidates.filter(item => item.assessed && item.used <= item.brought)
    .map(item => [item.id, { used: item.used, brought: item.brought }]));
  const candidatesById = new Map(candidates.map(item => [item.id, item]));
  const groupedIds = new Set();
  const groups = list ? getGroups({ ...list, custom: list.custom || [] }) : [];
  const visibleGroups = showDuplicates ? groups : deduplicateGroups(groups);
  const categories = visibleGroups.flatMap(group => {
    const sections = getGroupSections(group).map(section => ({
      ...section,
      entries: section.items.flatMap(item => {
        const row = !item.searchContext && candidatesById.get(item.id);
        const children = (item.children || []).map(child => candidatesById.get(child.id)).filter(Boolean);
        if (row) groupedIds.add(row.id);
        children.forEach(child => groupedIds.add(child.id));
        return row || children.length ? [{ item, row, children }] : [];
      })
    })).filter(section => section.entries.length);
    if (!sections.length) return [];
    const ids = new Set(sections.flatMap(section => section.entries.flatMap(({ row, children }) =>
      [...(row ? [row.id] : []), ...children.map(child => child.id)])));
    return [{ ...group, sections, count: ids.size, assessed: [...ids].filter(id => candidatesById.get(id).assessed).length }];
  });
  const ungrouped = candidates.filter(item => !groupedIds.has(item.id));
  return (
    <section className="usage-review" aria-label="Efter rejsen">
      <div>
        <div className="list-intro">
          <div>
            <h2>Efter rejsen<span className="accent">.</span></h2>
            <p className="muted">Brug plus og minus til at angive, hvor mange du brugte. Tryk minus ved 0 for at markere en ting som ubrugt. Dine valg gemmes automatisk, og antallet hentes fra Antal &amp; tasker.</p>
          </div>
        </div>
        <section className="category-card" aria-label="Overblik over brug">
          <div className="clothes-panel-body">
            <h2>Overblik over brug</h2>
            <p>{summary.assessed} af {summary.total} ting vurderet · {summary.unknown} ikke vurderet</p>
            <progress value={summary.assessed} max={Math.max(1, summary.total)} aria-label="Vurderede ting" />
            <p>{summary.usedItems} brugt · {summary.unusedItems} bevidst ubrugt · {summary.notBrought} ikke medbragt</p>
            <p>{summary.used} af {summary.brought} medbragte enheder brugt blandt vurderede ting ({summary.usagePercent} %)</p>
            <progress value={summary.used} max={Math.max(1, summary.brought)} aria-label="Brug blandt vurderede ting" />
            {conflicts.length > 0 && <p role="alert">{conflicts.length} {conflicts.length === 1 ? 'vurdering skal' : 'vurderinger skal'} tilpasses, fordi brugt antal overstiger antallet på pakkelisten. De tæller ikke med i brugsoversigten endnu.</p>}
          </div>
        </section>
        {candidates.length === 0
          ? <p className="empty-selection">Vælg ting på pakkelisten for at vurdere dem efter rejsen.</p>
          : <div className="category-grid usage-category-grid">
            {categories.map(group => <section className="category-card" key={group.id}>
              <div className="category-heading">
                <span className="category-icon" aria-hidden="true">{group.icon}</span>
                <h4>{group.title}</h4>
                <span className="category-count">{group.assessed}/{group.count}</span>
              </div>
              {group.sections.map(section => <div className="category-section" key={section.title}>
                {section.title && <h5>{section.title}</h5>}
                <ul className="item-list">
                  {section.entries.map(({ item, row, children }) => <li key={item.id}>
                    {row
                      ? <UsageRow item={row} usageReview={usageReview} onSave={onSave} />
                      : <div className="subitem-context">{item.name}</div>}
                    {children.length > 0 && <ul className="subitem-list" aria-label={`Underpunkter til ${item.name}`}>
                      {children.map(child => <li key={child.id}><UsageRow item={child} usageReview={usageReview} onSave={onSave} /></li>)}
                    </ul>}
                  </li>)}
                </ul>
              </div>)}
            </section>)}
            {ungrouped.length > 0 && <section className="category-card">
              <div className="category-heading">
                <span className="category-icon" aria-hidden="true">▤</span>
                <h4>Øvrige ting</h4>
                <span className="category-count">{ungrouped.filter(item => item.assessed).length}/{ungrouped.length}</span>
              </div>
              <ul className="item-list">{ungrouped.map(item => <li key={item.id}><UsageRow item={item} usageReview={usageReview} onSave={onSave} /></li>)}</ul>
            </section>}
          </div>}
        <section className="category-card usage-suggestions-card">
          <div className="clothes-panel-body"><UsageSuggestions usageReview={currentReview} items={candidates} /></div>
          {previousUsageReview && Object.keys(previousUsageReview).length > 0 && <div className="clothes-panel-body">
            <UsageSuggestions title="Erfaringer fra den kopierede rejse" usageReview={previousUsageReview} items={getUsageCandidates({ list, items, usageReview: previousUsageReview })} />
          </div>}
        </section>
      </div>
    </section>
  );
}
