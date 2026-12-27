import { categories, handwrittenPreset, itemMarkers, subItems } from './data.js';
import { csvColumnFilters } from './csvLists.js';
import { sourceLists } from './sourceLists.js';

const commonItems = [
  'Pas', 'ID-kort', 'Visum og indrejsetilladelse', 'Billetter og boardingkort',
  'Bookingbekræftelser', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
  'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
  'Pung eller pengebælte', 'Vigtige telefonnumre', 'Adresse og kontakt til overnatning',
  'Kopier af rejsedokumenter', 'MitID', 'Nøgler', 'Undertøj', 'Strømper', 'Nattøj',
  'T-shirts og toppe', 'Skjorter og bluser', 'Langærmet trøje', 'Bukser', 'Jeans', 'Behagelige sko',
  'Toilettaske', 'Mundpleje', 'Shampoo', 'Balsam', 'Hårbørste eller kam',
  'Barbergrej', 'Deodorant', 'Deostick', 'Sæbe', 'Håndsprit', 'Solcreme', 'Ansigtspleje',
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
  'Fjern nøgler, du ikke skal bruge på ferien, fra nøglebundtet',
  'Fjern ting, du ikke skal bruge på ferien, fra pungen',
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
  'Strandlegetøj', 'Strandkjole', 'Løs strandskjorte', 'Hawaiiskjorte', 'Hørskjorte',
  'Solbrilleetui', 'Strop til solbriller',
  'Håndklædekort til hotellet', 'Svømmebøje til åbent vand',
  'Tjek om hotellet udleverer badehåndklæder'
];

const hikingItems = [
  'Vandresko', 'Vandresandaler', 'Vandrebukser', 'Vandrestrømper',
  'Shorts', 'Svedtransporterende undertøj', 'Fleece', 'Fleece-vest', 'Regntøj', 'Skaljakke',
  'Softshelljakke', 'Halsedisse', 'Solhat eller kasket', 'Hue og handsker',
  'Vandrerygsæk', 'Regnslag til rygsæk', 'Vandrestave', 'Rutebeskrivelse og offlinekort', 'Kompas', 'Kortlomme',
  'Pandelampe eller lommelygte', 'Drikkesystem', 'Vabelplastre', 'Flåtfjerner',
  'Insektmiddel', 'Siddeunderlag', 'Turhåndklæde', 'Knæstøtte', 'Sikkerhedsfløjte'
];

const holidayHomeItems = [
  'Lejebevis', 'Sengetøj', 'Pude', 'Inde- og udendørstermometer (temperaturmåler)', 'Håndklæder', 'Toiletpapir', 'Viskestykker og karklude',
  'Opvaskemiddel og opvasketabs', 'Opvaske- og rengøringsgrej', 'Køkkenrulle og servietter',
  'Affaldsposer', 'Fryseposer og stanniol', 'Bagepapir', 'Kaffe, te og filtre', 'Salt og krydderier',
  'Madolie', 'Køkkengrej', 'Kaffetragt', 'Kaffekande', 'AeroPress', 'Kaffekværn', 'Stempelkande', 'Rengøringsmidler', 'Mad til første måltid',
  'Brætspil', 'Havespil', 'Grillkul og optænding'
];

const roadTripItems = [
  'Kørekort', 'Internationalt kørekort', 'Bilens registrerings- og forsikringspapirer',
  'Bro- eller færgebilletter', 'GPS eller kørselsvejledning', 'Refleksveste',
  'Advarselstrekant', 'Reservehjul og donkraft', 'Vejafgifter og miljømærker',
  'Startkabler', 'Mobilholder til bilen', 'Billader', 'Affaldspose til bilen',
  'Køletaske', 'Tjek betingelser og dokumentér skader på lejebil'
];

const workItems = [
  'Visitkort', 'Adgangskort til arbejde', 'Firmabetalingskort',
  'Præsentationsmateriale', 'Sæt autosvar på arbejdsmail', 'Praktikuniform',
  'Download studie- eller arbejdsfiler'
];

const workEquipment = [
  'Computer', 'Computeroplader', 'Computerstativ', 'Computermus',
  'Tastatur', 'USB-hub', 'HDMI-adapter', 'USB-stik', 'Computertaske'
];

export const travelFilters = [
  { id: 'sun', label: 'Sol, strand og charter', items: [
    ...beachItems, 'Dykkerudstyr og logbog', 'Strandbold', 'Badedyr',
    'Pumpe til oppusteligt badeudstyr', 'Pænt tøj', 'Pæne sko', 'Kjole eller nederdel', 'Rejsepude',
    'Nakkepude', 'Ørepropper', 'Sovemaske', 'Bagagevægt', 'Tjek transfer til hotellet'
  ] },
  { id: 'city', label: 'Storbyferie', items: [
    'Behagelige sko', 'Pæne sko', 'Jakke', 'Paraply', 'Regntøj',
    'Kort og rejseguide', 'Billetter til seværdigheder', 'Bæltetaske', 'Lille skuldertaske (crossbody)',
    'Kamera og oplader', 'Pakkeposer', 'Vabelplastre', 'Pænt tøj',
    'Rejseflasker og beholdere', 'Genlukkelig pose til væsker'
  ] },
  { id: 'study-trip', label: 'Studietur', items: [
    'Studiekort', 'Kort og rejseguide', 'Billetter til seværdigheder',
    'Behagelige sko', 'Pæne sko', 'Pænt tøj', 'Jakke', 'Regntøj', 'Solhat eller kasket',
    'Håndklæder', 'Vabelplastre', 'Kamera og oplader', 'Kuglepen og notesbog',
    'Paraply', 'Ørepropper'
  ] },
  { id: 'weekend', label: 'Weekendtur', items: [
    'Behagelige sko', 'Pæne sko', 'Pænt tøj', 'Jakke', 'Paraply',
    'Kort og rejseguide', 'Billetter til seværdigheder', 'Pakkeposer',
    'Rejseflasker og beholdere', 'Genlukkelig pose til væsker', 'Ekstra tøj i håndbagagen'
  ] },
  { id: 'business', label: 'Arbejde på rejsen', items: [
    ...workItems, ...workEquipment, 'Pænt tøj', 'Jakkesæt', 'Slips', 'Pæne sko',
    'Bælte', 'Kuglepen og notesbog', 'Kvitteringsmappe', 'Rejsestrygejern',
    'Fnugrulle', 'Rejsedamper', 'Tøjpose til jakkesæt', 'Mobilt hotspot',
    'Computer eller tablet og oplader', 'Ekstern SSD', 'Kabeletui', 'Stikdåse',
    'Pakkeposer', 'Vaskemiddel til tøj'
  ] },
  { id: 'hand-luggage', label: 'Rejse med håndbagage', items: [
    'Genlukkelig pose til væsker', 'Rejseflasker og beholdere', 'Ekstra tøj i håndbagagen',
    'Lille rygsæk', 'Pakkeposer', 'Bagagevægt', 'Nakkepude', 'Ørepropper',
    'Sovemaske', 'Bog eller magasin', 'Tjek afrejsetid og bagageregler'
  ] },
  { id: 'family-holiday', label: 'Familieferie', items: [
    ...categories.find(category => category.id === 'family').items,
    'Børnebog', 'Tjek transfer til hotellet', 'Snacks', 'Vand til rejsen'
  ] },
  { id: 'camping-holiday', label: 'Camping og telt', items: [
    'Telt', 'Sovepose', 'Liggeunderlag', 'Lagenpose', 'Teltlygte',
    'Turkøkken og brændstof', 'Spisegrej til turen', 'Foldestol', 'Siddeunderlag',
    'Pandelampe eller lommelygte', 'Drikkesystem', 'Vandrensning', 'Tørresnor og klemmer',
    'Vaskemiddel til tøj', 'Insektmiddel', 'Regntøj', 'Håndklæder', 'Toiletpapir',
    'Viskestykker og karklude', 'Opvaskemiddel og opvasketabs', 'Affaldsposer',
    'Køkkengrej', 'Mad til første måltid', 'Havespil',
    'Turmad', 'Tændstikker eller lighter', 'Drybag'
  ] },
  { id: 'camper', label: 'Campingvogn og autocamper', items: [
    ...roadTripItems, ...holidayHomeItems, 'Foldestol', 'Teltlygte',
    'Pandelampe eller lommelygte', 'Tørresnor og klemmer', 'Vaskemiddel til tøj',
    'Insektmiddel', 'Regntøj'
  ] },
  { id: 'hiking', label: 'Vandreferie', items: hikingItems },
  { id: 'holidayhome', label: 'Sommerhus', items: holidayHomeItems },
  { id: 'ski', label: 'Skiferie', items: [
    'Liftkort og skileje', 'Varmt undertøj', 'Fleece', 'Fleece-vest', 'Hue og handsker',
    'Skijakke og skibukser', 'Skiundertøj', 'Skistrømper', 'Skihandsker',
    'Skihue', 'Skihjelm', 'Skibriller', 'Vinterstøvler', 'Varm jakke', 'Vinterjakke', 'Dunjakke', 'Skiudstyr', 'Solcreme',
    'Læbepomade med solfaktor'
  ] },
  { id: 'backpacking', label: 'Backpacking', items: [
    ...hikingItems, 'Lagenpose', 'Hængelås til bagage', 'Pakkeposer', 'Vaskemiddel til tøj',
    'Vandrensning', 'Myggenet', 'Lille sysæt', 'Tørresnor og klemmer', 'Drybag',
    'Ørepropper', 'Sovemaske', 'Reparationstape'
  ] },
  { id: 'roadtrip', label: 'Kør selv', items: roadTripItems },
  { id: 'pet-holiday', label: 'Ferie med kæledyr', items: [
    ...categories.find(category => category.id === 'pet').items,
    'Tjek regler for rejse med kæledyr'
  ] }
];

export const personFilters = [
  { id: 'man', label: 'Mand', marker: 'man' },
  { id: 'woman', label: 'Kvinde', marker: 'woman' },
  { id: 'children', label: 'Børn', marker: 'baby' }
];

const ultimatePackingList = [
  'Undertøj', 'Strømper', 'BH', 'Nattøj', 'T-shirts', 'Pæn skjorte', 'Hverdagsskjorte',
  'Jeans', 'Bukser', 'Shorts', 'Kjole', 'Nederdel', 'Varm trøje', 'Sweatshirt',
  'Jakkesæt', 'Badetøj', 'Strandkjole', 'Sarong', 'Frakke', 'Solhat eller kasket',
  'Hue', 'Handsker', 'Tørklæde eller sjal', 'Paraply', 'Tøjvask på rejsen', 'Vasketøjspose',
  'Behagelige sko', 'Vandrestøvler', 'Sneakers', 'Vinterstøvler', 'Pæne sko',
  'Sandaler', 'Bælte', 'Slips', 'Smykker', 'Håndtaske', 'Foldbar indkøbstaske', 'Pengebælte',
  'Tandbørste', 'Tandpasta', 'Tandtråd', 'Sæbe', 'Deodorant', 'Shampoo', 'Balsam',
  'Hårbørste', 'Hårtørrer eller glattejern', 'Ansigtsrens', 'Ansigtscreme', 'Solcreme',
  'Bodylotion', 'Kontaktlinser', 'Kontaktlinsevæske', 'Kontaktlinseetui', 'Briller',
  'Brilleetui', 'Barbergrej', 'Makeup', 'Makeupfjerner', 'Læbepomade',
  'Menstruationsprodukter', 'Personlig medicin', 'Negleklipper', 'Pincet', 'Håndsprit',
  'Plastre', 'Sårforbinding og gaze', 'Førstehjælpssalve', 'Insektmiddel',
  'Håndkøbsmedicin', 'Vitaminer',
  'Mobiltelefon', 'Computer', 'Tablet', 'Fotofilm', 'Hukommelseskort', 'Medicinliste',
  'Bankens kontaktoplysninger', 'Opladerkabler', 'Vigtige telefonnumre',
  'Kopier af rejsedokumenter', 'Rejseadapter',
  'Bog', 'E-bog', 'Høretelefoner', 'Tæppe', 'Rejsepude', 'Sovemaske', 'Ørepropper',
  'Lommetørklæder', 'Desinficerende vådservietter', 'Ekstra tøj i håndbagagen',
  'Snacks', 'Drikkeflaske', 'Værdigenstande', 'Kamera', 'Pas', 'Visum og indrejsetilladelse',
  'ID-kort', 'Tyggummi', 'Kontanter og lokal valuta', 'Betalingskort', 'Rejseforsikring',
  'Gult og blåt sygesikringskort', 'Rejseplan', 'Landkort', 'Rutebeskrivelse og offlinekort',
  'Solbriller', 'Nøgler', 'Mundbind'
];

export const focusFilters = [
  { id: 'running', label: 'Løb', items: [
    'Løbetøj', 'Løbebukser', 'Løbestrømper', 'Løbeudstyr', 'Løbeur / sportsur', 'Sports-BH', 'Høretelefoner',
    'Pandelampe eller lommelygte', 'Drikkesystem', 'Drikkeflaske', 'Vabelplastre', 'Sportstape',
    'Sikkerhedsnåle', 'Proteinbar', 'Solhat eller kasket', 'Solbriller', 'Solcreme',
    'Træningselastik', 'Massagebold'
  ], includeChildren: true },
  { id: 'sun-items', label: 'Solting', items: [
    ...beachItems, 'Solcreme', 'Solbriller', 'Læbepomade med solfaktor',
    'Ansigtscreme med solfaktor'
  ], includeChildren: true },
  { id: 'handwritten', label: 'Fra mine billeder', items: handwrittenPreset, includeChildren: false },
  { id: 'ultimate-packing-list', label: 'Ultimate packing list', items: ultimatePackingList, includeChildren: false },
  ...sourceLists,
  ...csvColumnFilters
];

export const exclusionFilters = [
  { id: 'children', label: 'Børn og baby', categories: ['family'], items: ['Børnebog'] },
  { id: 'women', label: 'Typisk til kvinder', marker: 'woman' },
  { id: 'men', label: 'Typisk til mænd', marker: 'man' },
  { id: 'hiking', label: 'Vandring', items: [
    'Vandrebukser', 'Vandrestrømper', 'Gaiters', 'Vandresko', 'Vandrestøvler',
    'Vandresandaler', 'Lejrsko', 'Vandrerygsæk', 'Vandrestave',
    'Rutebeskrivelse og offlinekort', 'Kortlomme', 'Drikkesystem', 'Turhåndklæde'
  ] },
  { id: 'ski', label: 'Ski og snowboard', items: [
    'Liftkort og skileje', 'Skijakke og skibukser', 'Skiundertøj', 'Skistrømper',
    'Skihandsker', 'Skihue', 'Skihjelm', 'Skibriller', 'Skiudstyr',
    'Skiudstyr til børn', 'Skisele til børn'
  ] },
  { id: 'running', label: 'Løb', items: ['Løbetøj', 'Løbebukser', 'Løbestrømper', 'Løbeudstyr', 'Løbeur / sportsur'] },
  { id: 'pets', label: 'Kæledyr', categories: ['pet'], items: [
    'Tjek regler for rejse med kæledyr', 'Lav pasningsvejledning og sørg for foder til kæledyr'
  ] },
  { id: 'car', label: 'Bil og kør selv', categories: ['car'] },
  { id: 'holidayhome', label: 'Feriebolig', categories: ['holidayhome'], items: ['Lejebevis'] },
  { id: 'camping', label: 'Camping', items: [
    'Telt', 'Sovepose', 'Liggeunderlag', 'Lagenpose', 'Teltlygte', 'Turkøkken og brændstof',
    'Spisegrej til turen', 'Ildstål', 'Optændingsblokke', 'Hængekøje', 'Lille skovl'
  ] },
  { id: 'beach', label: 'Sol, strand og badning', categories: ['beach'], items: [
    'Badetøj', 'Strandkjole', 'Løs strandskjorte', 'Badetøj til børn', 'UV-tøj til børn',
    'Badebleer', 'Blebadebukser', 'Badevinger eller svømmevest', 'Strandlegetøj',
    'Tjek om hotellet udleverer badehåndklæder'
  ] },
  { id: 'city', label: 'Storby og sightseeing', items: [
    'Billetter til seværdigheder', 'Guidebog', 'Lille skuldertaske (crossbody)'
  ] },
  { id: 'makeup', label: 'Makeup', items: ['Makeup og makeupfjerner'] },
  { id: 'work', label: 'Arbejde', items: workItems },
  { id: 'photography', label: 'Foto og kamera', items: [
    'Kamera og oplader', 'Fotoudstyr', 'Hukommelseskort', 'Hukommelseskortlæser',
    'Drone', 'Selfiestang'
  ] },
  { id: 'electronics', label: 'Elektronik', categories: ['electronics'] },
  { id: 'health', label: 'Medicin og førstehjælp', categories: ['health'] },
  { id: 'toiletries', label: 'Toiletartikler', categories: ['toiletries'] },
  { id: 'entertainment', label: 'Underholdning og spil', items: [
    'Bog eller magasin', 'E-bogslæser', 'Oplader til e-bogslæser',
    'Spillekort eller rejsespil', 'Krydsord', 'Sudoku', 'Strikketøj',
    'Håndholdt spillekonsol', 'Download musik, podcasts og lydbøger'
  ] },
  { id: 'food', label: 'Mad og drikke', items: [
    'Snacks', 'Vand til rejsen', 'Juice', 'Drikkeflaske', 'Genanvendeligt krus',
    'Køletaske', 'Termokande', 'Madbeholder', 'Turmad', 'Müsli', 'Peanutbutter',
    'Mad til første måltid'
  ] },
  { id: 'water-sports', label: 'Snorkling og dykning', items: [
    'Snorkel og dykkermaske', 'Dykkerudstyr og logbog', 'Vandtæt kamera'
  ] },
  { id: 'sports', label: 'Sport og træning', items: [
    'Sportstøj', 'Træningssko', 'Sportsudstyr', 'Yogamåtte'
  ] },
  { id: 'home-preparation', label: 'Inden afrejse', categories: ['home'], items: ['Sæt autosvar på arbejdsmail'] },
  { id: 'winter', label: 'Vinter og kulde', items: [
    'Varmt undertøj', 'Varm trøje', 'Fleece', 'Rullekrave', 'Hue og handsker',
    'Tørklæde eller sjal', 'Halsedisse', 'Vinterstøvler', 'Varm jakke', 'Vinterjakke', 'Dunjakke',
    'Skiundertøj', 'Skistrømper', 'Skijakke og skibukser', 'Skihandsker', 'Skihue',
    'Flyverdragt til børn'
  ] }
];

export const topicFilters = exclusionFilters.map(filter => ({
  id: `topic-${filter.id}`,
  label: filter.id === 'work' ? 'Arbejde og arbejdsrejse' : filter.label,
  exclusionId: filter.id,
  items: filter.id === 'work' ? workEquipment : []
}));

export function cycleTopicFilter(filter, activeFilters, excludedFilters) {
  if (activeFilters.includes(filter.id)) {
    return {
      activeFilters: activeFilters.filter(id => id !== filter.id),
      excludedFilters: [...excludedFilters.filter(id => id !== filter.exclusionId), filter.exclusionId]
    };
  }
  if (excludedFilters.includes(filter.exclusionId)) {
    return { activeFilters, excludedFilters: excludedFilters.filter(id => id !== filter.exclusionId) };
  }
  return { activeFilters: [...activeFilters, filter.id], excludedFilters };
}

const familyItems = new Set(categories
  .filter(category => category.id === 'family')
  .flatMap(category => category.items.flatMap(id => [id, ...(subItems[id] || [])])));

export function getExcludedItems(filterIds, items) {
  const selected = exclusionFilters.filter(filter => filterIds.includes(filter.id));
  const names = new Set(selected.flatMap(filter => [
    ...(filter.items || []),
    ...categories.filter(category => (filter.categories || []).includes(category.id)).flatMap(category => category.items)
  ]));
  const markers = new Set(selected.map(filter => filter.marker).filter(Boolean));
  const excluded = new Set();
  for (const item of items) {
    const excludeParent = names.has(item.id) || markers.has(itemMarkers[item.id]);
    if (excludeParent) excluded.add(item.id);
    for (const child of item.children || []) {
      if ((excludeParent && (subItems[item.id] || []).includes(child.id)) || names.has(child.id) || markers.has(itemMarkers[child.id])) excluded.add(child.id);
    }
  }
  return excluded;
}

export function getRelevantItems(filterIds, items, excludedFilterIds = []) {
  if (!filterIds.length && !excludedFilterIds.length) return null;
  if (!filterIds.length) {
    const relevant = new Set(items.flatMap(item => [item.id, ...(item.children || []).map(child => child.id)]));
    for (const id of getExcludedItems(excludedFilterIds, items)) relevant.delete(id);
    return relevant;
  }
  const hasTravelFilter = travelFilters.some(filter => filterIds.includes(filter.id));
  const personMarkers = new Set(personFilters.filter(filter => filterIds.includes(filter.id)).map(filter => filter.marker));
  const relevant = new Set(hasTravelFilter || personMarkers.size ? commonItems : []);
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
  const expandable = new Set(relevant);
  for (const id of ['Strømper', 'Bukser']) {
    if (!travelFilters.some(filter => filterIds.includes(filter.id) && filter.items.includes(id))) {
      expandable.delete(id);
    }
  }
  for (const filter of focusFilters) {
    if (filterIds.includes(filter.id)) {
      for (const id of filter.items) {
        relevant.add(id);
        if (filter.includeChildren) expandable.add(id);
      }
    }
  }
  const selectedTopics = topicFilters.filter(filter => filterIds.includes(filter.id));
  const topicItems = getExcludedItems(selectedTopics.map(filter => filter.exclusionId), items);
  for (const filter of selectedTopics) {
    for (const id of filter.items) topicItems.add(id);
  }
  for (const id of topicItems) relevant.add(id);
  for (const item of items) {
    if (expandable.has(item.id)) {
      for (const child of subItems[item.id] || []) relevant.add(child);
    }
  }
  const fixedItems = new Set(focusFilters
    .filter(filter => !filter.includeChildren && filterIds.includes(filter.id))
    .flatMap(filter => filter.items));
  for (const id of topicItems) fixedItems.add(id);
  if (personMarkers.size) {
    for (const item of items) {
      for (const entry of [item, ...(item.children || [])]) {
        const marker = itemMarkers[entry.id] || (familyItems.has(entry.id) ? 'baby' : null);
        if (marker && !personMarkers.has(marker) && !fixedItems.has(entry.id)) relevant.delete(entry.id);
      }
    }
  }
  for (const item of items) {
    if (item.children?.some(child => relevant.has(child.id))) relevant.add(item.id);
  }
  for (const id of getExcludedItems(excludedFilterIds, items)) relevant.delete(id);
  return relevant;
}

export function isItemRelevant(groupId, itemId, relevant) {
  return !relevant || groupId === 'custom' || relevant.has(itemId);
}

export function getItemsForRelevance(group, relevant, showRelevant) {
  const matches = item => isItemRelevant(group.id, item.id, relevant) === showRelevant;
  return group.items.flatMap(item => {
    const children = (item.children || []).filter(matches);
    return matches(item) || children.length ? [{ ...item, children }] : [];
  });
}

export function getFilterCounts(groups, relevant) {
  let highlighted = 0;
  let dimmed = 0;
  const counted = new Set();
  for (const group of groups) {
    for (const item of group.items) {
      for (const entry of [item, ...(item.children || [])]) {
        if (counted.has(entry.id)) continue;
        counted.add(entry.id);
        if (isItemRelevant(group.id, entry.id, relevant)) highlighted++;
        else dimmed++;
      }
    }
  }
  return { highlighted, dimmed };
}
