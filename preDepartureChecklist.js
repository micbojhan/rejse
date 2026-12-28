export const MAX_PRE_DEPARTURE_TASK_LENGTH = 100;

export const homePreparationSuggestions = [
  ['home-water-plants', 'Vand planterne en sidste gang'],
  ['home-tidy', 'Ryd op, så hjemmet er rart at komme hjem til'],
  ['home-vacuum', 'Støvsug'],
  ['home-laundry', 'Vask tøj og hæng det til tørre'],
  ['home-dishes', 'Vask op eller tøm opvaskemaskinen'],
  ['home-clean-kitchen', 'Rengør køkkenbord og køkkenvask'],
  ['home-bedding', 'Skift sengetøj'],
  ['home-stove', 'Tjek, at komfur og ovn er slukket'],
  ['home-water-check', 'Luk vandhaner og tjek for synlige utætheder']
];

const presetTasks = [
  ['home-lock', 'Lås døre og vinduer'],
  ['home-appliances', 'Sluk unødvendige apparater'],
  ['home-waste', 'Tøm køleskabet og tag skraldet ud'],
  ['home-care', 'Aftal pasning af planter og kæledyr'],
  ['check-in', 'Check ind til rejsen'],
  ['documents', 'Tjek pas, billetter og indrejsekrav'],
  ['transport', 'Tjek afrejsetid og transport til lufthavnen eller stationen'],
  ...homePreparationSuggestions
];

export function createPreDepartureChecklist() {
  return presetTasks.map(([id, label]) => ({ id, label, checked: false, custom: false }));
}

export function withPreDepartureSuggestions(tasks) {
  const ids = new Set(tasks.map(task => task.id));
  const labels = new Set(tasks.map(task => task.label.trim().replace(/\s+/g, ' ').toLocaleLowerCase('da-DK')));
  const additions = homePreparationSuggestions
    .filter(([id, label]) => !ids.has(id) && !labels.has(label.toLocaleLowerCase('da-DK')))
    .map(([id, label]) => ({ id, label, checked: false, custom: false }));
  return additions.length ? [...tasks, ...additions] : tasks;
}

export function isPreDepartureChecklist(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  return value.every(task => {
    if (!task || typeof task !== 'object' || Array.isArray(task)
      || typeof task.id !== 'string' || !task.id.trim() || task.id !== task.id.trim()
      || ids.has(task.id)
      || typeof task.label !== 'string' || !task.label.trim()
      || task.label !== task.label.trim() || task.label.length > MAX_PRE_DEPARTURE_TASK_LENGTH
      || typeof task.checked !== 'boolean' || typeof task.custom !== 'boolean') return false;
    ids.add(task.id);
    return true;
  });
}

export function addPreDepartureTask(tasks, label) {
  const cleanLabel = typeof label === 'string' ? label.trim().replace(/\s+/g, ' ') : '';
  if (!cleanLabel) throw new Error('Skriv en opgave først.');
  if (cleanLabel.length > MAX_PRE_DEPARTURE_TASK_LENGTH) {
    throw new Error(`Skriv en opgave på højst ${MAX_PRE_DEPARTURE_TASK_LENGTH} tegn.`);
  }
  const ids = new Set(tasks.map(task => task.id));
  let number = 1;
  while (ids.has(`custom-${number}`)) number += 1;
  return [...tasks, { id: `custom-${number}`, label: cleanLabel, checked: false, custom: true }];
}

export function setPreDepartureTaskChecked(tasks, id, checked) {
  return tasks.map(task => task.id === id ? { ...task, checked } : task);
}

export function removePreDepartureTask(tasks, id) {
  return tasks.filter(task => task.id !== id || !task.custom);
}

export function resetPreDepartureChecklist(tasks) {
  return tasks.map(task => ({ ...task, checked: false }));
}
