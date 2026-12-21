import { categories, itemMarkers, subItems } from './data.js';

const commonItems = [
  'Pas', 'ID-kort', 'Visum og indrejsetilladelse', 'Billetter og boardingkort',
  'Bookingbekræftelser', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
  'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
  'Pung eller pengebælte', 'Vigtige telefonnumre', 'Adresse og kontakt til overnatning',
  'Kopier af rejsedokumenter', 'MitID', 'Nøgler', 'Undertøj', 'Strømper', 'Nattøj',
  'T-shirts og toppe', 'Skjorter og bluser', 'Langærmet trøje', 'Bukser', 'Behagelige sko',
  'Toilettaske', 'Mundpleje', 'Shampoo', 'Balsam', 'Hårbørste eller kam',
  'Barbergrej', 'Deodorant', 'Sæbe', 'Håndsprit', 'Solcreme', 'Ansigtspleje',
  'Bodylotion', 'Læbepomade', 'Menstruationsprodukter', 'Negleklipper og neglefil',
  'Kontaktlinser og rensevæske', 'Briller', 'Vådservietter', 'Lommetørklæder',
  'Personlig medicin', 'Recepter og medicindokumentation', 'Smertestillende',
  'Førstehjælpssæt', 'Medicin mod diarré', 'Allergimedicin', 'Medicin mod transportsyge',
  'Prævention', 'Mobiltelefon', 'Mobiloplader',
  'Opladerkabler', 'Rejseadapter', 'Powerbank', 'Høretelefoner',
  'Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagemærke', 'Drikkeflaske',
  'Snacks', 'Vand til rejsen', 'Solbriller', 'Vasketøjspose', 'Tjek afrejsetid og bagageregler',
  'Tjek pas og indrejsekrav', 'Tjek vejrudsigten', 'Tjek mobilabonnement og roaming',
  'Oplad elektroniske enheder', 'Gem vigtige dokumenter digitalt',
  'Download billetter og offlinekort', 'Betal regninger', 'Sæt leveringer på pause',
  'Aftal tømning af postkasse', 'Aftal pasning af planter og kæledyr',
  'Tøm køleskabet', 'Tag skraldet ud', 'Sluk unødvendige apparater', 'Lås døre og vinduer'
];

const beachItems = [
  'Badetøj', 'Sandaler', 'Klipklapper', 'Solhat eller kasket', 'Shorts',
  'Aftersun', 'Insektmiddel', 'Badehåndklæde', 'Strandtaske', 'Svømmebriller',
  'Snorkel og dykkermaske', 'Badesko', 'Vandtæt pose', 'Vandtæt mobilcover',
  'Strandtæppe', 'UV-trøje til voksne', 'Solstolhåndklæde', 'Håndklædeklemmer til solstol',
  'Overtræk til solstol', 'Strandmåtte', 'Strandparasol', 'Strandtelt', 'Strandstol',
  'Vandtæt pung', 'Badehætte', 'Næseklemme til svømning', 'Sarong',
  'Køletaske', 'Rejsevifte eller rejseventilator', 'Væskeerstatning',
  'Børnesolcreme', 'UV-tøj til børn', 'Solhat til børn', 'Solbriller til børn',
  'Badetøj til børn', 'Badebleer', 'Blebadebukser', 'Badevinger eller svømmevest',
  'Strandlegetøj', 'Strandkjole', 'Solbrilleetui', 'Strop til solbriller',
  'Håndklædekort til hotellet', 'Svømmebøje til åbent vand',
  'Tjek om hotellet udleverer badehåndklæder'
];

const hikingItems = [
  'Vandresko', 'Vandresandaler', 'Vandrebukser', 'Vandrestrømper',
  'Svedtransporterende undertøj', 'Fleece', 'Regntøj', 'Skaljakke',
  'Vandrerygsæk', 'Vandrestave', 'Rutebeskrivelse og offlinekort', 'Kompas',
  'Pandelampe eller lommelygte', 'Drikkesystem', 'Vabelplastre', 'Flåtfjerner',
  'Turhåndklæde', 'Knæstøtte', 'Sikkerhedsfløjte'
];

export const travelFilters = [
  { id: 'sun', label: 'Solferie', items: beachItems },
  { id: 'beach', label: 'Badeferie', items: [
    ...beachItems, 'Dykkerudstyr og logbog', 'Strandbold', 'Badedyr',
    'Pumpe til oppusteligt badeudstyr'
  ] },
  { id: 'charter', label: 'Charterferie', items: [
    ...beachItems, 'Pænt tøj', 'Kjole eller nederdel', 'Rejsepude',
    'Nakkepude', 'Ørepropper', 'Sovemaske', 'Bagagevægt', 'Tjek transfer til hotellet'
  ] },
  { id: 'city', label: 'Storbyferie', items: [
    'Behagelige sko', 'Pæne sko', 'Jakke', 'Paraply', 'Regntøj',
    'Kort og rejseguide', 'Billetter til seværdigheder', 'Bæltetaske',
    'Kamera og oplader', 'Pakkeposer'
  ] },
  { id: 'hiking', label: 'Vandreferie', items: hikingItems },
  { id: 'running', label: 'Løb', items: [
    'Løbetøj', 'Løbeudstyr', 'Løbeur / sportsur', 'Sports-BH', 'Høretelefoner',
    'Pandelampe eller lommelygte', 'Drikkesystem', 'Vabelplastre', 'Sportstape',
    'Sikkerhedsnåle', 'Proteinbar', 'Solhat eller kasket', 'Solbriller'
  ] },
  { id: 'holidayhome', label: 'Sommerhus', items: [
    'Lejebevis', 'Sengetøj', 'Håndklæder', 'Toiletpapir', 'Viskestykker og karklude',
    'Opvaskemiddel og opvasketabs', 'Køkkenrulle og servietter', 'Affaldsposer',
    'Kaffe, te og filtre', 'Salt og krydderier', 'Køkkengrej', 'Rengøringsmidler',
    'Mad til første måltid', 'Brætspil'
  ] },
  { id: 'ski', label: 'Skiferie', items: [
    'Liftkort og skileje', 'Varmt undertøj', 'Fleece', 'Hue og handsker',
    'Skijakke og skibukser', 'Skiundertøj', 'Skistrømper', 'Skihandsker',
    'Skihue', 'Skihjelm', 'Skibriller', 'Vinterstøvler', 'Skiudstyr', 'Solcreme',
    'Læbepomade med solfaktor'
  ] },
  { id: 'backpacking', label: 'Backpacking', items: [
    ...hikingItems, 'Lagenpose', 'Hængelås til bagage', 'Pakkeposer', 'Vaskemiddel til tøj',
    'Vandrensning', 'Myggenet', 'Lille sysæt', 'Tørresnor og klemmer', 'Drybag'
  ] },
  { id: 'roadtrip', label: 'Kør selv', items: [
    'Kørekort', 'Internationalt kørekort', 'Bilens registrerings- og forsikringspapirer',
    'Bro- eller færgebilletter', 'GPS eller kørselsvejledning', 'Refleksveste',
    'Advarselstrekant', 'Reservehjul og donkraft', 'Vejafgifter og miljømærker',
    'Startkabler', 'Mobilholder til bilen', 'Billader', 'Affaldspose til bilen'
  ] }
];

export const personFilters = [
  { id: 'man', label: 'Mand', marker: 'man' },
  { id: 'woman', label: 'Kvinde', marker: 'woman' },
  { id: 'children', label: 'Børn', marker: 'baby' }
];

const familyItems = new Set(categories
  .filter(category => category.id === 'family')
  .flatMap(category => category.items.flatMap(id => [id, ...(subItems[id] || [])])));

export function getRelevantItems(filterIds, items) {
  if (!filterIds.length) return null;
  const relevant = new Set(commonItems);
  const personMarkers = new Set(personFilters.filter(filter => filterIds.includes(filter.id)).map(filter => filter.marker));
  for (const filter of travelFilters) {
    if (filterIds.includes(filter.id)) {
      for (const id of filter.items) relevant.add(id);
    }
  }
  if (personMarkers.size) {
    for (const item of items) {
      for (const entry of [item, ...(item.children || [])]) {
        const marker = itemMarkers[entry.id] || (familyItems.has(entry.id) ? 'baby' : null);
        if (marker && personMarkers.has(marker)) relevant.add(entry.id);
      }
    }
  }
  for (const item of items) {
    if (relevant.has(item.id)) {
      for (const child of item.children || []) relevant.add(child.id);
    }
  }
  if (personMarkers.size) {
    for (const item of items) {
      for (const entry of [item, ...(item.children || [])]) {
        const marker = itemMarkers[entry.id] || (familyItems.has(entry.id) ? 'baby' : null);
        if (marker && !personMarkers.has(marker)) relevant.delete(entry.id);
      }
    }
  }
  for (const item of items) {
    if (item.children?.some(child => relevant.has(child.id))) relevant.add(item.id);
  }
  return relevant;
}

export function prioritizeItems(items, relevant) {
  if (!relevant) return items;
  const matches = item => relevant.has(item.id) || item.children?.some(child => relevant.has(child.id));
  const sortByMatch = list => [...list.filter(matches), ...list.filter(item => !matches(item))];
  return sortByMatch(items).map(item => item.children
    ? { ...item, children: sortByMatch(item.children) }
    : item);
}

export function isItemRelevant(groupId, itemId, relevant) {
  return !relevant || groupId === 'custom' || relevant.has(itemId);
}

export function getFilterCounts(groups, relevant) {
  let highlighted = 0;
  let dimmed = 0;
  for (const group of groups) {
    for (const item of group.items) {
      for (const entry of [item, ...(item.children || [])]) {
        if (isItemRelevant(group.id, entry.id, relevant)) highlighted++;
        else dimmed++;
      }
    }
  }
  return { highlighted, dimmed };
}
