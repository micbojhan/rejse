export const importantItems = new Set([
  'Pas', 'Billetter og boardingkort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
  'Visum og indrejsetilladelse', 'Betalingskort', 'Personlig medicin',
  'Recepter og medicindokumentation', 'Mobiltelefon', 'Mobiloplader',
  'Badetøj', 'Sandaler', 'Bleer', 'Børnenes medicin', 'Autostol',
  'Kæledyrspas og vaccinationspapirer'
]);

export const categories = [
  { id: 'documents', title: 'Dokumenter & penge', icon: '▤', items: [
    'Pas', 'ID-kort', 'Billetter og boardingkort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
    'Visum og indrejsetilladelse', 'Betalingskort', 'Kontanter og lokal valuta',
    'Kørekort', 'Internationalt kørekort', 'Bookingbekræftelser', 'Vaccinationskort',
    'Kopier af rejsedokumenter', 'Vigtige telefonnumre', 'Adresse og kontakt til overnatning',
    'MitID', 'Nøgler', 'Pung eller pengebælte', 'Kort og rejseguide', 'Studiekort',
    'Billetter til seværdigheder', 'Liftkort og skileje'
  ]},
  { id: 'clothes', title: 'Tøj & sko', icon: '♧', items: [
    'Undertøj', 'Strømper', 'T-shirts og toppe', 'Skjorter og bluser', 'Bukser',
    'Shorts', 'Kjole eller nederdel', 'Varm trøje', 'Jakke',
    'Regntøj', 'Nattøj', 'Behagelige sko', 'Sandaler',
    'Klipklapper', 'Bælte', 'Pænt tøj', 'Slips', 'Tørklæde eller sjal', 'Strømpebukser eller leggings',
    'Tøj der dækker skuldre og knæ', 'Hue og handsker',
    'Sportstøj', 'Løbetøj', 'Træningssko',
    'Varmt undertøj', 'Fleece',
    'Vandresko', 'Vandrestrømper',
    'Skijakke og skibukser', 'Skiundertøj', 'Skihjelm',
    'Skibriller', 'Badetøj', 'Solhat eller kasket'
  ]},
  { id: 'toiletries', title: 'Toilettaske', icon: '✳', items: [
    'Tandbørste', 'Tandpasta', 'Tandtråd', 'Deodorant', 'Shampoo',
    'Balsam', 'Sæbe', 'Hårbørste eller kam', 'Hårelastikker',
    'Barbergrej', 'Ansigtspleje', 'Bodylotion', 'Læbepomade',
    'Makeup og makeupfjerner', 'Vatrondeller og vatpinde', 'Menstruationsprodukter',
    'Negleklipper og neglefil', 'Neglesaks', 'Pincet', 'Parfume', 'Hårtørrer eller glattejern',
    'Kontaktlinser og rensevæske', 'Briller', 'Håndsprit', 'Vådservietter',
    'Solcreme', 'Aftersun',
    'Hårprodukter (hårvoks, saltvandsspray og hårlak)', 'Neglelak og neglelakfjerner'
  ]},
  { id: 'health', title: 'Medicin & førstehjælp', icon: '✚', items: [
    'Personlig medicin', 'Recepter og medicindokumentation', 'Smertestillende',
    'Plastre', 'Vabelplastre', 'Førstehjælpssæt', 'Allergimedicin',
    'Medicin mod diarré', 'Medicin mod transportsyge', 'Termometer',
    'Insektmiddel', 'Prævention', 'Forkølelsesmedicin', 'Vitaminer',
    'Håndkøbsmedicin til maven', 'Væskeerstatning', 'Flåtfjerner',
    'Sportstape', 'Næsespray'
  ]},
  { id: 'electronics', title: 'Elektronik', icon: 'ϟ', items: [
    'Mobiltelefon', 'Mobiloplader', 'Powerbank', 'Rejseadapter',
    'Høretelefoner', 'Kamera og oplader', 'Hukommelseskort', 'Batterier',
    'Computer eller tablet og oplader', 'Stikdåse', 'E-bogslæser',
    'Pandelampe eller lommelygte'
  ]},
  { id: 'handbag', title: 'På rejsen', icon: '▣', items: [
    'Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagemærke', 'Hængelås til bagage',
    'Drikkeflaske', 'Snacks', 'Nakkepude', 'Ørepropper', 'Sovemaske',
    'Bog eller magasin', 'Spillekort eller rejsespil', 'Kuglepen og notesbog',
    'Ekstra tøj i håndbagagen', 'Solbriller', 'Paraply', 'Pakkeposer',
    'Vasketøjspose', 'Lille sysæt', 'Tæppe',
    'Genlukkelig pose til væsker', 'Bagagevægt', 'Bæltetaske', 'Smykker og ur',
    'Genanvendeligt krus'
  ]},
  { id: 'beach', title: 'Strand & vand', icon: '☼', items: [
    'Badehåndklæde', 'Strandtaske', 'Svømmebriller',
    'Snorkel og dykkermaske', 'Badesko',
    'Vandtæt pose', 'Dykkerudstyr og logbog'
  ]},
  { id: 'family', title: 'Børn & baby', icon: '☻', items: [
    'Bleer', 'Bleposer', 'Pusleunderlag', 'Barnevogn eller klapvogn',
    'Bæresele', 'Sut', 'Sutteflasker', 'Babymad',
    'Hagesmække', 'Børnebestik', 'Babydyne og sengetøj', 'Rejseseng',
    'Babyalarm', 'Barnestol', 'Babybadekar',
    'Børnenes medicin', 'Børnesolcreme', 'UV-tøj til børn',
    'Badevinger eller svømmevest',
    'Solhat til børn', 'Badetøj til børn',
    'Badebleer', 'Legetøj og krammedyr',
    'Tegnegrej', 'Underholdning til børn',
    'Autostol', 'Ekstra børnetøj'
  ]},
  { id: 'pet', title: 'Kæledyr', icon: '♧', items: [
    'Kæledyrspas og vaccinationspapirer', 'Transportbur', 'Snor og sele',
    'Foder og godbidder', 'Mad- og vandskål', 'Hømhømposer',
    'Medicin til kæledyr', 'Tæppe til kæledyr'
  ]},
  { id: 'outdoor', title: 'Friluft & aktiviteter', icon: '⌁', items: [
    'Vandrerygsæk', 'Vandrestave', 'Rutebeskrivelse og offlinekort',
    'Drikkesystem', 'Myggenet', 'Sovepose',
    'Liggeunderlag', 'Telt', 'Lagenpose',
    'Turhåndklæde', 'Multiværktøj',
    'Vandrensning', 'Tørresnor og klemmer',
    'Yogamåtte', 'Sportsudstyr',
    'Kikkert', 'Vaskemiddel til tøj',
    'Regnslag til rygsæk', 'Turkøkken og brændstof',
    'Spisegrej til turen', 'Tændstikker eller lighter'
  ]},
  { id: 'holidayhome', title: 'Feriebolig', icon: '⌂', items: [
    'Sengetøj', 'Håndklæder',
    'Toiletpapir', 'Viskestykker og karklude',
    'Opvaskemiddel og opvasketabs', 'Køkkenrulle og servietter',
    'Affaldsposer', 'Fryseposer og stanniol',
    'Kaffe, te og filtre', 'Salt og krydderier',
    'Rengøringsmidler'
  ]},
  { id: 'car', title: 'Kør selv', icon: '🚗', items: [
    'Bilens registrerings- og forsikringspapirer', 'Refleksveste',
    'Advarselstrekant', 'Reservehjul og donkraft', 'Vejafgifter og miljømærker'
  ]},
  { id: 'home', title: 'Inden du tager afsted', icon: '⌂', items: [
    'Lås døre og vinduer', 'Tjek afrejsetid og bagageregler', 'Tjek pas og indrejsekrav',
    'Aftal pasning af planter og kæledyr', 'Tøm køleskabet', 'Tag skraldet ud',
    'Skru ned for varmen', 'Sluk unødvendige apparater', 'Sæt leveringer på pause',
    'Giv en ekstranøgle til en du stoler på', 'Tjek mobilabonnement og roaming',
    'Download billetter og offlinekort', 'Download musik, podcasts og lydbøger',
    'Frigør plads til billeder på telefonen', 'Tjek vaccinationsbehov',
    'Tjek vejrudsigten', 'Aftal at nogen holder øje med boligen',
    'Tjek risiko for vandspild og vandskader', 'Tjek alarmsystemet'
  ]},
  { id: 'custom', title: 'Mine egne ting', icon: '✎', items: [] }
];
