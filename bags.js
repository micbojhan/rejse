export const currentBagLabels = {
  'small-suitcase': 'Kabine lille kuffert',
  suitcase: 'Check-in stor kuffert',
  backpack: 'Rygsæk',
  'computer-bag': 'Computertaske',
  'on-body': 'På kroppen (lomme)'
};

export const legacyBagLabels = {
  'hand-luggage': 'Tidligere: Håndbagage',
  'both-suitcases': 'Tidligere: Begge kufferter',
  'shoulder-bag': 'Tidligere: Skuldertaske'
};

export const bagLabels = { ...currentBagLabels, ...legacyBagLabels };

export const isBag = value => typeof value === 'string' && Object.hasOwn(bagLabels, value);
