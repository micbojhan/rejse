import { useState } from 'react';
import { currentBagLabels, legacyBagLabels } from './bags.js';
import { getItemBagAllocations } from './logic.js';

export default function BagDistributionEditor({ list, item, onBagQuantity }) {
  const [error, setError] = useState('');
  const { allocations, unassigned } = getItemBagAllocations(list, item.id);
  const bags = [
    ...Object.entries(currentBagLabels),
    ...Object.entries(legacyBagLabels).filter(([bag]) => allocations[bag]?.quantity > 0)
  ];
  const name = item.name || item.id;
  const canAssign = unassigned.quantity > unassigned.packed;

  function changeQuantity(bag, quantity) {
    try {
      if (onBagQuantity(item.id, bag, quantity) !== true) {
        setError('Taskefordelingen kunne ikke gemmes. Prøv igen.');
        return;
      }
      setError('');
    } catch (validationError) {
      setError(validationError instanceof Error && validationError.message
        ? validationError.message
        : 'Taskefordelingen kunne ikke gemmes. Prøv igen.');
    }
  }

  return (
    <section aria-label={`Taskefordeling for ${name}`} className="bag-distribution-editor">
      <p className="muted">Fordel {name} på tasker. I alt: {unassigned.quantity + Object.values(allocations).reduce((sum, allocation) => sum + allocation.quantity, 0)}.</p>
      <ul>
        {bags.map(([bag, label]) => {
          const allocation = allocations[bag] || { quantity: 0, packed: 0 };
          const canDecrease = allocation.quantity > allocation.packed;
          return (
            <li key={bag}>
              <span>{label}</span>
              <div className="bag-item-controls">
                <button
                  type="button"
                  className="backup-button"
                  aria-label={`Fjern én ${name} fra ${label}`}
                  disabled={!canDecrease}
                  onClick={() => changeQuantity(bag, allocation.quantity - 1)}
                >−</button>
                <span aria-label={`${label}: ${allocation.quantity} fordelt, ${allocation.packed} pakket`}>
                  {allocation.quantity} fordelt · {allocation.packed} pakket
                </span>
                <button
                  type="button"
                  className="backup-button"
                  aria-label={`Fordel én ${name} til ${label}`}
                  disabled={!canAssign}
                  onClick={() => changeQuantity(bag, allocation.quantity + 1)}
                >+</button>
              </div>
              {allocation.quantity > 0 && !canDecrease && (
                <small className="muted">Pak først genstandene ud af {label}, før du reducerer fordelingen.</small>
              )}
            </li>
          );
        })}
      </ul>
      <p className="muted" aria-label={`Ufordelt: ${unassigned.quantity}, pakket: ${unassigned.packed}`}>
        Ufordelt: {unassigned.quantity} ({unassigned.packed} pakket)
      </p>
      {unassigned.packed > 0 && (
        <p className="muted">Pak først de {unassigned.packed} ufordelte genstande ud, før de kan fordeles på en taske.</p>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
