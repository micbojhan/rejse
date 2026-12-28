import { homePreparationSuggestions } from './preDepartureChecklist.js';

export const importantItems = new Set([
  'Pas', 'Billetter og boardingkort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
  'Visum og indrejsetilladelse', 'Betalingskort', 'Personlig medicin',
  'Recepter og medicindokumentation', 'Mobiltelefon', 'Mobiloplader',
  'Badetøj', 'Sandaler', 'Bleer', 'Børnenes medicin', 'Autostol',
  'Kæledyrspas og vaccinationspapirer'
]);

export const personalPreset = [
  'Pas', 'Rejseforsikring', 'Gult og blåt sygesikringskort', 'Gult sygesikringskort',
  'Blåt sygesikringskort', 'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
  'Pung eller pengebælte', 'Pung', 'Kort og rejseguide', 'Guidebog',
  'Undertøj', 'Underbukser', 'Strømper', 'Undertrøjer', 'T-shirts og toppe', 'T-shirts',
  'Skjorter og bluser', 'Skjorter', 'Bluser', 'Langærmet trøje', 'Bukser', 'Shorts',
  'Pænt tøj', 'Slips', 'Bælte', 'Tøj der dækker skuldre og knæ', 'Jakke', 'Solhat',
  'Kasket', 'Sportstøj', 'Løbetøj', 'Træningssko', 'Badetøj', 'Behagelige sko',
  'Pæne sko', 'Sandaler', 'Klipklapper', 'Ekstra sko', 'Nye sko',
  'Toilettaske', 'Tandbørste', 'Tandpasta', 'Tandtråd', 'Shampoo', 'Balsam',
  'Hårbørste', 'Kam', 'Hårvoks', 'Saltvandsspray', 'Hårlak', 'Hårolie',
  'Barbergrej', 'Barbermaskine', 'Barberskraber', 'Barberskum', 'Badesæbe',
  'Vaskeklud', 'Deodorant', 'Deostick', 'Parfume', 'Vatrondeller', 'Vatpinde',
  'Negleklipper', 'Neglefil', 'Neglesæt 3-i-1', 'Neglesaks', 'Pincet', 'Håndsprit',
  'Solcreme', 'Solstift', 'Solcreme til ansigtet', 'Aftersun',
  'Personlig medicin', 'Smertestillende', 'Panodil (paracetamol)', 'Ipren (ibuprofen)',
  'Førstehjælpssæt', 'Plastre', 'Medicin mod diarré', 'Håndkøbsmedicin til maven',
  'Medicin mod transportsyge', 'Kondomer',
  'Mobiltelefon', 'Mobiloplader', 'Computer', 'Computeroplader', 'Høretelefoner',
  'Oplader til høretelefoner', 'Powerbank', 'Opladerkabler', 'Rejseadapter',
  'Stikdåse', 'Forlængerledning',
  'Kuffert', 'Rejsetaske', 'Lille rygsæk', 'Hængelås til bagage', 'Bagagevægt',
  'Bæltetaske', 'Pakkeposer', 'Vasketøjspose', 'Drikkeflaske', 'Vand til rejsen', 'Juice',
  'Slik', 'Sandwich', 'Chokolade', 'Proteinbar', 'Nakkepude', 'Rejsepude', 'Tæppe',
  'Ørepropper', 'Sovemaske', 'Bog', 'Magasin', 'Spillekort', 'Rejsespil', 'Brætspil',
  'Kuglepen', 'Notesbog', 'Dagbog', 'Papir', 'Billeder af familie og venner', 'Gaver',
  'Smykker', 'Ur', 'Solbriller', 'Paraply', 'Lille sysæt', 'Saks', 'Fnugrulle',
  'Rejsestrygejern',
  'Badehåndklæde', 'Svømmebriller', 'Snorkel', 'Dykkermaske', 'Dykkerudstyr og logbog',
  'Bleer', 'Babybadekar', 'Barnestol', 'Babydyne', 'Babysengetøj', 'Babypude',
  'Tisseunderlag til barneseng', 'Rejseseng', 'Babyalarm', 'Klapvogn', 'Tegneblok',
  'Farveblyanter', 'Håndholdt spillekonsol',
  'Vandrerygsæk', 'Kikkert', 'Sovepose', 'Lagenpose', 'Myggenet', 'Turhåndklæde',
  'Drikkesystem', 'Vandrensning', 'Tændstikker', 'Lighter', 'Lommekniv',
  'Tørresnor og klemmer', 'Vaskemiddel til tøj', 'Fodbold', 'Havespil',
  'Bilens registrerings- og forsikringspapirer', 'GPS eller kørselsvejledning',
  'Tjek afrejsetid og bagageregler', 'Frigør plads til billeder på telefonen',
  'Download billetter og offlinekort', 'Download musik', 'Download podcasts',
  'Download Spotify-playlister', 'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo',
  'Sæt leveringer på pause', 'Aftal pasning af planter og kæledyr',
  'Giv en ekstranøgle til en du stoler på', 'Tøm køleskabet', 'Skru ned for varmen',
  'Sluk unødvendige apparater', 'Lås døre og vinduer'
];

export const personalSuperImportantPreset = [
  'Pas', 'Rejseforsikring', 'Gult og blåt sygesikringskort', 'Gult sygesikringskort',
  'Blåt sygesikringskort', 'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
  'Guidebog', 'Undertøj', 'Underbukser', 'Strømper', 'Undertrøjer', 'T-shirts',
  'Skjorter', 'Bluser', 'Bukser', 'Shorts', 'Slips', 'Bælte', 'Jakke', 'Kasket',
  'Løbetøj', 'Badetøj', 'Behagelige sko', 'Ekstra sko', 'Nye sko',
  'Tandbørste', 'Tandpasta', 'Shampoo', 'Balsam', 'Hårvoks', 'Saltvandsspray', 'Hårolie',
  'Barbermaskine', 'Barberskraber', 'Deodorant', 'Deostick', 'Vatpinde',
  'Negleklipper', 'Neglefil', 'Neglesaks', 'Pincet', 'Håndsprit', 'Solcreme', 'Aftersun',
  'Personlig medicin', 'Panodil (paracetamol)', 'Ipren (ibuprofen)', 'Medicin mod diarré',
  'Kondomer', 'Mobiloplader', 'Høretelefoner', 'Rejseadapter', 'Stikdåse', 'Forlængerledning',
  'Rejsetaske', 'Bagagevægt', 'Bæltetaske', 'Vasketøjspose', 'Slik', 'Nakkepude',
  'Ørepropper', 'Sovemaske', 'Kuglepen', 'Notesbog', 'Solbriller', 'Paraply',
  'Frigør plads til billeder på telefonen', 'Download billetter og offlinekort',
  'Download musik', 'Download podcasts', 'Download Spotify-playlister',
  'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo'
];

export const handwrittenPreset = [
  'Vabelplastre', 'Plastre', 'Kasket', 'Panodil (paracetamol)', 'Ipren (ibuprofen)',
  'Personlig medicin', 'Medicin mod diarré', 'Mobiloplader', 'Powerbank',
  'Opladerkabler', 'Forlængerledning', 'Rejseadapter', 'Spændingsomformer', 'Stikdåse',
  'Guidebog', 'Solbriller', 'Barbermaskine', 'Barberskraber', 'Tandbørste',
  'Tandpasta', 'Deostick', 'Deodorant', 'Shampoo', 'Balsam', 'Solcreme',
  'Aftersun', 'Negleklipper', 'Neglefil', 'Neglesaks', 'Pincet', 'Håndklæder',
  'Ørepropper', 'Nakkepude', 'Sovemaske', 'Bagagevægt', 'Kondomer', 'Myggespray',
  'Saltvandsspray', 'Hårolie', 'Hårvoks', 'Vatpinde', 'Vasketøjspose', 'Håndsprit',
  'Notesbog', 'Kuglepen', 'Frigør plads til billeder på telefonen',
  'Download billetter og offlinekort', 'Download Spotify-playlister', 'Download musik',
  'Download podcasts', 'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo',
  'Høretelefoner', 'Hårtørrer', 'Regnslag', 'Badetøj', 'Paraply', 'Bælte',
  'Bæltetaske', 'Rejsetaske', 'Underbukser', 'Jakke', 'Strømper', 'Shorts',
  'T-shirts', 'Skjorter', 'Bukser', 'Ekstra sko', 'Slips', 'Bluser', 'Løbetøj',
  'Slik', 'Nye sko', 'Behagelige sko', 'Pas', 'Visum og indrejsetilladelse'
];

export const defaultImportantItems = [
  'Plastre', 'Kasket', 'Panodil (paracetamol)', 'Ipren (ibuprofen)',
  'Personlig medicin', 'Medicin mod diarré', 'Mobiloplader', 'Powerbank',
  'Opladerkabler', 'Forlængerledning', 'Rejseadapter', 'Spændingsomformer', 'Stikdåse',
  'Guidebog', 'Solbriller', 'Barbermaskine', 'Barberskraber', 'Tandbørste',
  'Tandpasta', 'Deostick', 'Deodorant', 'Shampoo', 'Balsam', 'Solcreme',
  'Aftersun', 'Negleklipper', 'Neglefil', 'Neglesaks', 'Pincet', 'Håndklæder',
  'Ørepropper', 'Nakkepude', 'Sovemaske', 'Bagagevægt', 'Kondomer',
  'Saltvandsspray', 'Hårolie', 'Hårvoks', 'Vatpinde', 'Vasketøjspose', 'Håndsprit',
  'Notesbog', 'Kuglepen', 'Frigør plads til billeder på telefonen',
  'Download billetter og offlinekort', 'Download Spotify-playlister', 'Download musik',
  'Download podcasts', 'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo',
  'Høretelefoner', 'Badetøj', 'Bælte', 'Bæltetaske', 'Rejsetaske', 'Underbukser',
  'Jakke', 'Strømper', 'T-shirts', 'Skjorter', 'Bukser',
  'Slips', 'Bluser', 'Løbetøj', 'Slik', 'Behagelige sko', 'Pas',
  'Løbe-t-shirt', 'Løbetights', 'Løbestrømper', 'Løbesko',
  'Solhat eller kasket', 'Løbepandebånd', 'Solcreme faktor 20', 'Solcreme til ansigtet',
  'Oplader til høretelefoner', 'Løbeur / sportsur', 'Oplader til løbeur / sportsur',
  'Løs strandskjorte', 'Skjorter og bluser', 'Stråhat', 'Badeshorts', 'Sandaler',
  'Klipklapper', 'Badehåndklæde', 'Solstolhåndklæde', 'Køletaske',
  'Aftersun-lotion', 'Billetter og boardingkort', 'Rejseforsikring',
  'Gult og blåt sygesikringskort', 'Blåt sygesikringskort', 'Betalingskort',
  'Pung', 'T-shirts og toppe', 'Mundpleje',
  'Hårbørste', 'Barbergrej', 'Parfume', 'Dansk kørekort', 'Kørekort',
  'Gult sygesikringskort', 'Ekstra betalingskort', 'Toilettaske',
  'Smertestillende', 'Forebyggende diarrémiddel', 'Stoppende diarrémiddel',
  'Hårbørste eller kam', 'Barberskum', 'Badesæbe', 'Duft og deodorant',
  'Negleklipper og neglefil', 'Mobiltelefon', 'Strøm og opladning',
  'Kuffert eller rejsetaske', 'Kuffert', 'Lille rygsæk', 'Tyggummi',
  'Solbriller og tilbehør', 'Strandtaske',
  'Badebukser', 'Computer', 'Computer eller tablet og oplader', 'Computeroplader', 'Computermus',
  'Tandtråd', 'Tandstikker', 'Neglesæt 3-i-1', 'Undertøj', 'Sko og sandaler',
  'Rutebeskrivelse og offlinekort', 'Kuglepen og notesbog', 'Pænt tøj',
  'Svedtransporterende undertøj', 'Ankelstrømper', 'Lange strømper', 'Langærmet trøje',
  'Fine bukser', 'Shorts', 'Pæne sko', 'Shampoo og badesæbe 2-i-1',
  'Balsamspray', 'Krøllecreme', 'Vaskeklud', 'Pakkeposer', 'Skoposer',
  'Bog', 'Bog eller magasin', 'Skønlitterær bog', 'Faglitteratur', 'Lydbog',
  'Solbrilleetui', 'Bagagetracker', 'Download musik, podcasts og lydbøger',
  'Download lydbøger', 'Download film og serier'
];

export const csvPreset = [
  'Pas', 'Billetter og boardingkort', 'Rejseforsikring', 'Blåt sygesikringskort',
  'Gult sygesikringskort', 'Visum og indrejsetilladelse', 'Vaccinationskort',
  'Bookingbekræftelser', 'Kørekort', 'Internationalt kørekort', 'Studiekort',
  'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
  'Lejebevis', 'Bilens registrerings- og forsikringspapirer', 'Bro- eller færgebilletter',
  'Billetter til seværdigheder', 'Adresse og kontakt til overnatning', 'Adressebog',
  'Kopier af rejsedokumenter', 'Vigtige telefonnumre', 'Telefonnummer til spærring af betalingskort',
  'MitID', 'Nøgler', 'Pung', 'Pengebælte', 'Vandtæt pengebælte',
  'Landkort', 'Guidebog', 'Parlør eller lommeordbog', 'GPS eller kørselsvejledning',
  'Kuffert', 'Rejsetaske', 'Vandrerygsæk', 'Lille rygsæk', 'Bæltetaske',
  'Hængelås til bagage', 'Pakkeposer', 'Vasketøjspose',
  'Undertøj', 'Strømper', 'T-shirts', 'Bluser', 'Skjorter', 'Langærmet trøje',
  'Varm trøje', 'Fleece', 'Bukser', 'Nederdel', 'Kjole', 'Shorts',
  'Pænt tøj', 'Jakkesæt', 'Slips', 'Bælte', 'Tøj der dækker skuldre og knæ',
  'Tørklæde eller sjal', 'Varmt undertøj', 'Svedtransporterende undertøj',
  'Sportstøj', 'Jakke', 'Windbreaker', 'Regntøj', 'Regnjakke', 'Hue', 'Handsker',
  'Kasket', 'Solhat', 'Nattøj', 'Badetøj', 'Behagelige sko', 'Vandresko',
  'Vandresandaler', 'Sandaler', 'Klipklapper',
  'Toilettaske', 'Tandbørste', 'Tandpasta', 'Tandtråd', 'Barbergrej',
  'Barbermaskine', 'Barberskum', 'Aftershave', 'Deodorant', 'Hårbørste', 'Kam',
  'Makeup', 'Ansigtsrens', 'Vatrondeller', 'Shampoo', 'Balsam', 'Solcreme',
  'Aftersun', 'Parfume', 'Neglesæt 3-i-1', 'Neglefil', 'Bind', 'Tamponer',
  'Bleer', 'Neglelak', 'Neglelakfjerner', 'Pincet', 'P-piller', 'Kondomer',
  'Kontaktlinser', 'Kontaktlinsevæske', 'Briller', 'Hårtørrer', 'Glattejern',
  'Læbepomade', 'Vatpinde', 'Sæbe', 'Håndsæbe', 'Vådservietter',
  'Hårvoks', 'Hårlak', 'Vaskeklud', 'Uparfumeret creme', 'Håndsprit',
  'Personlig medicin', 'Recepter og medicindokumentation', 'Smertestillende',
  'Medicin mod diarré', 'Insektmiddel', 'Myggespray', 'Myggebalsam',
  'Førstehjælpssæt', 'Plastre', 'Vabelplastre', 'Termometer', 'Vitaminer',
  'Forkølelsesmedicin', 'Håndkøbsmedicin til maven', 'Medicin mod transportsyge',
  'Mobiltelefon', 'Mobiloplader', 'Kamera', 'Kameraoplader', 'Kamerabatterier',
  'Fotoudstyr', 'Hukommelseskort', 'Batterier', 'Opladerkabler', 'Rejseadapter',
  'Stikdåse', 'Forlængerledning', 'Computer', 'Computeroplader', 'USB-stik',
  'MP3-afspiller', 'Små højttalere', 'Pandelampe', 'Lommelygte', 'Rejsevækkeur',
  'Bog', 'Magasin', 'Spillekort', 'Rejsespil', 'Brætspil',
  'Kuglepen', 'Notesbog', 'Dagbog', 'Papir', 'Billeder af familie og venner',
  'Gaver', 'Tæppe', 'Rejsepude', 'Nakkepude', 'Ørepropper', 'Solbriller',
  'Paraply', 'Lille sysæt', 'Saks', 'Fnugrulle', 'Rejsestrygejern',
  'Smykker', 'Ur', 'Drikkeflaske', 'Vand til rejsen', 'Juice', 'Sandwich',
  'Slik', 'Chokolade', 'Proteinbar',
  'Badehåndklæde', 'Svømmebriller', 'Snorkel', 'Dykkermaske', 'Dykkerudstyr og logbog',
  'Håndklæder', 'Turhåndklæde', 'Lagenpose', 'Sovepose', 'Myggenet',
  'Lommekniv', 'Kikkert', 'Vaskemiddel til tøj', 'Tørresnor og klemmer',
  'Drikkesystem', 'Vandrensning', 'Tændstikker', 'Lighter',
  'Sengetøj', 'Gæsteseng', 'Viskestykker', 'Karklude', 'Rengøringsmidler',
  'Opvaskemiddel', 'Opvasketabs', 'Gulvklud', 'Køkkenrulle', 'Servietter',
  'Fryseposer', 'Affaldsposer', 'Stanniol', 'Salt', 'Peber', 'Krydderier',
  'Kaffe', 'Tebreve', 'Kaffefiltre', 'Toiletpapir',
  'Rejseseng', 'Babydyne', 'Babypude', 'Babysengetøj', 'Tisseunderlag til barneseng',
  'Barnestol', 'Babybadekar', 'Babyalarm', 'Klapvogn', 'Håndholdt spillekonsol',
  'DVD-film', 'Tegneblok', 'Farveblyanter', 'Fodbold', 'Havespil',
  'Grillkul og optænding', 'Stearinlys eller fyrfadslys',
  'Lås døre og vinduer', 'Sæt leveringer på pause', 'Skru ned for varmen',
  'Aftal pasning af planter og kæledyr', 'Tjek afrejsetid og bagageregler',
  'Sluk unødvendige apparater', 'Tøm køleskabet', 'Giv en ekstranøgle til en du stoler på'
];

export const subItems = {
  'Kørekort': ['Dansk kørekort', 'Internationalt kørekort'],
  'Billetter og reservationer': [
    'Billetter og boardingkort', 'Bookingbekræftelser', 'Billetter til seværdigheder',
    'Liftkort og skileje', 'Lejebevis', 'Bro- eller færgebilletter',
    'Gem dokumentation ved forsinkelse eller bortkommet bagage'
  ],
  'Betaling og valuta': [
    'Betalingskort', 'Ekstra betalingskort', 'Visakort', 'Mastercard', 'Kreditkort', 'Debetkort',
    'Kontanter og lokal valuta', 'Drikkepenge', 'Småmønter (håndører)', 'Små sedler', 'Dollar', 'Euro', 'Lokal valuta', 'Rejsechecks'
  ],
  'Kontaktoplysninger': ['Telefonnummer til spærring af betalingskort', 'Bankens kontaktoplysninger', 'Vigtige telefonnumre', 'Adresse og kontakt til overnatning', 'Adressebog'],
  'Trøjer og fleece': ['Langærmet trøje', 'Varm trøje', 'Sweatshirt', 'Fleece', 'Fleece-vest', 'Rullekrave', 'Cardigan', 'Funktionstrøje'],
  'Jakker': ['Jakke', 'Let jakke', 'Varm jakke', 'Frakke', 'Vinterjakke', 'Dunjakke', 'Windbreaker', 'Softshelljakke', 'Skaljakke', 'Vest', 'Poncho'],
  'Sko og sandaler': [
    'Træningssko', 'Sneakers', 'Vandresko', 'Vandrestøvler', 'Vandresandaler', 'Behagelige sko', 'Pæne sko', 'Ballerinasko', 'Indendørssko med lyse såler',
    'Vinterstøvler', 'Sandaler', 'Klipklapper', 'Hjemmesko', 'Gummistøvler', 'Ekstra sko', 'Nye sko', 'Lejrsko'
  ],
  'Hårtilbehør': ['Hårelastikker', 'Hårnåle', 'Hårklemmer', 'Hårbånd'],
  'Cremer til kroppen': ['Bodylotion', 'Uparfumeret creme', 'Håndcreme'],
  'Strøm og opladning': [
    'Mobiloplader', 'Powerbank', 'Batterier', 'Opladerkabler', 'Rejseadapter',
    'Spændingsomformer', 'Stikdåse', 'Forlængerledning', 'Kabeletui', 'Solcelleoplader',
    'USB-oplader med flere porte'
  ],
  'Bagagetilbehør': ['Bagagemærke', 'Hængelås til bagage', 'Bagagevægt', 'Pakkeposer', 'Skoposer', 'Vasketøjspose', 'Tøjpose til jakkesæt', 'Refleks til bagage', 'Taskekrog', 'Kuffertrem', 'Regnovertræk til kuffert'],
  'Køletaske': ['Køleelementer'],
  'Solbriller og tilbehør': ['Solbriller', 'Solbriller til løb', 'Solbrilleetui', 'Strop til solbriller'],
  'Solstol og strandplads': [
    'Solstolhåndklæde', 'Håndklædeklemmer til solstol', 'Overtræk til solstol',
    'Strandtæppe', 'Strandmåtte', 'Strandparasol', 'Strandtelt', 'Strandstol'
  ],
  'Svømmeudstyr': ['Svømmebriller', 'Badehætte', 'Næseklemme til svømning', 'Svømmebøje til åbent vand'],
  'Oppusteligt badeudstyr': ['Badedyr', 'Badering', 'Lille oppusteligt badebassin', 'Pumpe til oppusteligt badeudstyr'],
  'Tøjvask på rejsen': ['Tørresnor og klemmer', 'Vaskemiddel til tøj', 'Universalprop til håndvask'],
  'Barbergrej': ['Barbermaskine', 'Oplader til barbermaskine', 'Barberskraber', 'Barberskum', 'Barbergel', 'Skægolie'],
  'Mundpleje': [
    'Tandbørste', 'Tandpasta', 'Tandtråd', 'Mundskyl', 'Mellemrumsbørster',
    'Tandstikker', 'Oplader til eltandbørste', 'Tandbøjle eller tandskinne',
    'Etui til tandskinne', 'Rensemiddel til tandskinne'
  ],
  'Smertestillende': ['Panodil (paracetamol)', 'Ipren (ibuprofen)', 'Acetylsalicylsyre', 'Smertestillende gel'],
  'Snacks': [
    'Tyggummi', 'Slik', 'Chips', 'Nødder', 'Sandwich', 'Chokolade', 'Proteinbar',
    'Tørret frugt', 'Rosiner', 'Kiks', 'Frisk frugt', 'Müslibar', 'Knækbrød',
    'Rugbrød', 'Hårdkogte æg'
  ],
  'Prævention': ['Kondomer', 'P-piller'],
  'Insektmiddel': ['Myggespray', 'Myggebalsam', 'Middel efter insektstik', 'Myggeapparat'],
  'Personlig medicin': ['Astmamedicin', 'ADHD-medicin'],
  'Vitaminer': ['D-vitamin', 'C-vitamin', 'Jern'],
  'Kosttilskud': ['HUSK (psyllium) Mavebalance'],
  'Høreapparat': ['Batterier til høreapparat'],
  'Allergimedicin': ['Langtidsvirkende allergimiddel', 'Allergimiddel til akutte symptomer', 'Øjendråber mod allergi'],
  'Medicin mod diarré': ['Forebyggende diarrémiddel', 'Stoppende diarrémiddel', 'Imodium Plus'],
  'Håndkøbsmedicin til maven': ['Middel mod halsbrand', 'Middel mod forstoppelse', 'Middel mod luft i maven'],
  'Førstehjælpssæt': [
    'Plastre', 'Vandfaste plastre', 'Vabelplastre', 'Sårforbinding og gaze', 'Saltvand til sår',
    'Sårdesinfektion', 'Førstehjælpssalve', 'Sportstape', 'Termometer', 'Kompressionsforbinding',
    'Elastikbind', 'Redningstæppe'
  ],
  'Hårprodukter (hårvoks, saltvandsspray og hårlak)': [
    'Hårvoks', 'Saltvandsspray', 'Hårlak', 'Hårolie', 'Hårgelé', 'Krøllecreme',
    'Stylingcreme', 'Krølle-gelspray', 'Hårmousse', 'Hårserum', 'Varmebeskyttelse til hår'
  ],
  'Duft og deodorant': ['Deodorant', 'Deostick', 'Parfume', 'Aftershave'],
  'Shampoo': ['Tørshampoo', 'Silvershampoo', 'Shampoo og badesæbe 2-i-1'],
  'Balsam': ['Leave-in-balsam', 'Balsamspray', 'Hårkur eller hårmaske'],
  'Sæbe': ['Håndsæbe', 'Badesæbe', 'Intimpleje', 'Intimsæbe'],
  'Hårbørste eller kam': ['Hårbørste', 'Kam'],
  'Ansigtspleje': [
    'Ansigtsrens', 'Ansigtscreme', 'Ansigtsspray', 'Natcreme', 'Ansigtscreme med solfaktor',
    'Ansigtsserum', 'Øjencreme', 'Fugtgivende ansigtsmaske', 'Ansigtsscrub'
  ],
  'Makeup og makeupfjerner': [
    'Makeup', 'Makeupfjerner', 'Foundation', 'Concealer', 'Mascara', 'Eyeliner',
    'Øjenbrynsblyant', 'Øjenbrynsbørste', 'Læbestift', 'Lipgloss', 'Makeupbørster',
    'Øjenskygge', 'Rouge', 'Makeupprimer', 'Øjenbrynsgel'
  ],
  'Menstruationsprodukter': ['Bind', 'Tamponer', 'Menstruationskop', 'Trusseindlæg'],
  'Vatrondeller og vatpinde': ['Vatrondeller', 'Vatpinde'],
  'Negleklipper og neglefil': ['Negleklipper', 'Neglefil'],
  'Neglelak og neglelakfjerner': ['Neglelak', 'Neglelakfjerner'],
  'Hårtørrer eller glattejern': ['Hårtørrer', 'Glattejern', 'Krøllejern'],
  'Kontaktlinser og rensevæske': ['Kontaktlinser', 'Kontaktlinsevæske', 'Kontaktlinseetui'],
  'Briller': ['Brilleetui', 'Læsebriller', 'Ekstra briller', 'Brillerens'],
  'Solcreme': [
    'Solstift', 'Solcreme til ansigtet', 'Solcreme faktor 15', 'Solcreme faktor 20',
    'Solcreme faktor 30', 'Solcreme faktor 50', 'Solcreme faktor 50+',
    'Solcreme til hovedbund', 'Vandfast solcreme', 'Sololie med solfaktor'
  ],
  'Aftersun': ['Aftersun-lotion', 'Aftersun-gel', 'Aftersun-spray', 'Aloe vera-gel'],
  'Læbepomade': ['Læbepomade med solfaktor'],
  'Vådservietter': ['Desinficerende vådservietter'],
  'Kamera og oplader': [
    'Kamera', 'Kameraoplader', 'Fotofilm', 'Vandtæt kamera', 'Actionkamera', 'Kamerataske', 'Kamerastativ',
    'Kamerabatterier', 'Batterioplader til kamera', 'Kameraobjektiver', 'Polfilter',
    'Kamerastabilisator'
  ],
  'Computer eller tablet og oplader': [
    'Computer', 'Computeroplader', 'Tablet', 'Tabletoplader', 'Computerstativ',
    'Computermus', 'Tastatur', 'USB-hub', 'HDMI-adapter'
  ],
  'Mobiltelefon': ['Mobilstativ', 'Mobilcover', 'SIM-kortværktøj'],
  'Høretelefoner': [
    'Støjreducerende headset', 'In-ear-høretelefoner (fx AirPods eller EarPods)', 'Høretelefoner med kabel (fx til museum)',
    'Lydkabel til høretelefoner', 'Flyadapter til høretelefoner',
    'USB-C-til-jack-adapter', 'Lightning-til-jack-adapter',
    'Opladningsetui til in-ear-høretelefoner', 'Ekstra ørepropper til in-ear-høretelefoner',
    'Oplader til høretelefoner', 'Høretelefonfordeler', 'Bluetooth-sender til flyets underholdningssystem'
  ],
  'E-bogslæser': ['Oplader til e-bogslæser'],
  'Smartwatch': ['Oplader til smartwatch'],
  'Løbeur / sportsur': ['Oplader til løbeur / sportsur', 'Pulsbælte', 'Batteri til pulsbælte', 'Løbesensor'],
  'Pandelampe eller lommelygte': ['Pandelampe', 'Lommelygte'],
  'Kuffert eller rejsetaske': ['Kuffert', 'Rejsetaske'],
  'Ørepropper': ['Ørepropper til badning', 'Trykregulerende ørepropper'],
  'Bog eller magasin': ['Bog', 'Skønlitterær bog', 'Faglitteratur', 'Børnebog', 'Andagtsbog', 'Salmebog', 'E-bog', 'Lydbog', 'Magasin', 'Tegneserie', 'Medicinsk fagordbog'],
  'Spillekort eller rejsespil': ['Spillekort', 'Rejsespil', 'Brætspil', 'Terninger'],
  'Kuglepen og notesbog': ['Kuglepen', 'Notesbog', 'Dagbog', 'Papir'],
  'Smykker og ur': ['Smykker', 'Ur'],
  'T-shirts og toppe': ['T-shirts', 'Toppe'],
  'Løbetøj': [
    'Løbe-t-shirt', 'Løbesinglet', 'Langærmet løbetrøje', 'Løbejakke',
    'Løbeshorts', 'Løbetights', 'Løbesko',
    'Ekstra snørebånd til løbesko', 'Løbekasket eller løbevisir', 'Løbehandsker',
    'Løbepandebånd', 'Refleksvest til løb'
  ],
  'Badetøj': ['Badebukser', 'Badeshorts', 'Badedragt', 'Bikini', 'Bikinitop', 'Bikinitrusser', 'Tankini', 'UV-badedragt til voksne'],
  'Undertøj': ['Underbukser', 'Boksershorts', 'Trusser', 'BH', 'Sports-BH', 'Undertrøjer', 'Indershorts', 'Varmt undertøj', 'Svedtransporterende undertøj'],
  'Strømper': [
    'Ankelstrømper', 'Lange strømper', 'Løbestrømper', 'Vandrestrømper',
    'Skistrømper', 'Støttestrømper', 'Strømpebukser eller leggings'
  ],
  'Bukser': ['Jeans', 'Skinny jeans', 'Baggy jeans', 'Rejsebukser', 'Løse bukser', 'Fine bukser', 'Løbebukser', 'Vandrebukser'],
  'Skjorter og bluser': ['Skjorter', 'Pæn skjorte', 'Hverdagsskjorte', 'Bluser', 'Løs strandskjorte', 'Hawaiiskjorte', 'Hørskjorte'],
  'Kjole eller nederdel': ['Kjole', 'Nederdel'],
  'Regntøj': ['Regnjakke', 'Regnslag', 'Regnbukser'],
  'Hue og handsker': ['Hue', 'Handsker'],
  'Skijakke og skibukser': ['Skijakke', 'Skibukser'],
  'Skiundertøj': ['Skiundertrøje', 'Skiunderbukser'],
  'Solhat eller kasket': ['Solhat', 'Kasket', 'Bøllehat', 'Stråhat', 'Solskærm', 'Solhat med nakkebeskyttelse'],
  'Pung eller pengebælte': ['Pung', 'Pengebælte', 'Vandtæt pengebælte', 'Halspung', 'Skjult pung til benet', 'Skjult pung til BH'],
  'Nøgler': ['Nøglebrik'],
  'Kort og rejseguide': ['Landkort', 'Guidebog', 'Parlør eller lommeordbog'],
  'Gult og blåt sygesikringskort': ['Gult sygesikringskort', 'Blåt sygesikringskort'],
  'Snorkel og dykkermaske': ['Snorkel', 'Dykkermaske', 'Svømmefødder', 'Våddragt', 'Antidugmiddel til dykkermaske', 'Ekstra maskestrop til dykkermaske'],
  'Babydyne og sengetøj': ['Babydyne', 'Babysengetøj', 'Babypude', 'Tisseunderlag til barneseng'],
  'Babyalarm': ['Oplader til babyalarm'],
  'Børnemundpleje': ['Børnetandbørste', 'Børnetandpasta'],
  'Puslegrej': ['Bleer', 'Bleposer', 'Pusleunderlag', 'Pusletaske', 'Skumklude', 'Blesalve', 'Stofbleer', 'Babyvatpinde', 'Potte til barn', 'Engangsvaskeklude'],
  'Sut': ['Suttesnor'],
  'Sutteflasker': ['Flaskerenser til sutteflasker'],
  'Barnevogn eller klapvogn': [
    'Barnevogn', 'Klapvogn', 'Solskærm til barnevogn',
    'Regnslag til barnevogn', 'Myggenet til barnevogn eller seng'
  ],
  'Børnenes medicin': ['Børnepanodil', 'D-dråber til baby'],
  'Babymad': ['Modermælkserstatning', 'Modermælk', 'Vælling', 'Babygrød', 'Babymos', 'Smoothie til børn'],
  'Ekstra børnetøj': ['Bodyer til børn', 'Cardigan til børn'],
  'Legetøj og krammedyr': ['Legetøj', 'Krammedyr', 'Bidering', 'Aktivitetstæppe til baby'],
  'Tegnegrej': ['Tegneblok', 'Tusser', 'Farveblyanter', 'Malebog'],
  'Strandlegetøj': ['Sandspand', 'Sandskovl', 'Sandforme'],
  'Badevinger eller svømmevest': ['Badevinger', 'Badeluffer', 'Svømmevest til børn'],
  'Snor og sele': ['Kæledyrssnor', 'Kæledyrssele', 'Bilsele til kæledyr'],
  'Vandrensning': ['Vandfilter', 'Vandrensningstabletter'],
  'Vandrerygsæk': ['Regnslag til rygsæk', 'Beskyttelsespose til rygsæk'],
  'Løbeudstyr': [
    'Løbebælte', 'Løbevest', 'Blød løbeflaske', 'Mobilholder til løb',
    'Energigel til løb', 'Elektrolytter til løb', 'Anti-gnavesårsstift',
    'Startnummer til løb', 'Nummerbælte til startnummer', 'Tidtagningschip til motionsløb'
  ],
  'Telt': ['Teltpløkker', 'Lappegrej til telt', 'Klud til telt'],
  'Liggeunderlag': ['Lappegrej til liggeunderlag'],
  'Sportsudstyr': [
    'Golfudstyr', 'Tennisudstyr', 'Cykelhjelm', 'Cykelsko', 'Sadelpude', 'Cykeltøj',
    'Buksefedt', 'Cykelpumpe', 'Lappegrej til cykel', 'Cykellås', 'Træningselastik', 'Massagebold'
  ],
  'Skiudstyr': [
    'Ski', 'Skistave', 'Skistøvler', 'Snowboard', 'Liftkortholder', 'Snowboardstøvler',
    'Rygskjold til ski', 'Hoftebeskytter til ski', 'Skivoks', 'Skilås', 'Skistropper',
    'Skitaske eller snowboardtaske', 'Støvletaske', 'Støvlevarmer eller støvletørrer',
    'Lavinerygsæk'
  ],
  'Spisegrej til turen': ['Turgryde', 'Spork', 'Turkop', 'Turskål', 'Bestik til turen'],
  'Hængekøje': ['Stropper til hængekøje'],
  'Reservehjul og donkraft': ['Reservehjul', 'Donkraft', 'Hjulnøgle'],
  'Tændstikker eller lighter': ['Tændstikker', 'Lighter'],
  'Sengetøj': ['Dynebetræk', 'Hovedpudebetræk', 'Lagen'],
  'Viskestykker og karklude': ['Viskestykker', 'Karklude', 'Stofklude'],
  'Opvaskemiddel og opvasketabs': ['Opvaskemiddel', 'Opvasketabs'],
  'Køkkenrulle og servietter': ['Køkkenrulle', 'Servietter'],
  'Fryseposer og stanniol': ['Fryseposer', 'Stanniol', 'Isterningeposer', 'Poseklemmer'],
  'Kaffe, te og filtre': ['Kaffe', 'Tebreve', 'Kaffefiltre'],
  'Salt og krydderier': ['Salt', 'Peber', 'Krydderier', 'Sukker'],
  'Køkkengrej': [
    'Bestik', 'Tallerkener', 'Kopper', 'Kaffekop', 'Drikkeglas', 'Vinglas', 'Stegefad',
    'Stegepande', 'Gryder', 'Grydelapper', 'Køkkenkniv', 'Urtekniv', 'Brødkniv',
    'Skåle', 'Engangstallerkener', 'Engangsskåle', 'Brødkurv', 'Grydeske', 'Målebæger', 'Grøntsagsskræller',
    'Hvidløgspresser', 'Ostehøvl', 'Flaskeåbner', 'Dåseåbner', 'Skærebræt'
  ],
  'Opvaske- og rengøringsgrej': [
    'Opvaskebalje', 'Opvaskebørste', 'Skuresvamp', 'Rengøringsmidler', 'Gulvklud',
    'Spand', 'Engangshandsker', 'Støvsuger', 'Fejebakke og kost', 'Toiletrens'
  ],
  'Badehåndklæde': ['Badehåndklæde med hætte'],
  'Genanvendeligt krus': ['Termokrus'],
  'Turmad': ['Pulversuppe'],
  'Snor': ['Elastikker'],
  'Gem vigtige dokumenter digitalt': ['Download studie- eller arbejdsfiler'],
  'Download musik, podcasts og lydbøger': [
    'Download musik', 'Download podcasts', 'Download lydbøger',
    'Download Spotify-playlister', 'Download lydbøger fra Spotify', 'Download podcast fra Spotify',
    'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo',
    'Download film og serier', 'Download serier fra HBO', 'Download spil'
  ]
};

export const additionalSubItems = {
  'Løbetøj': ['Løbestrømper', 'Løbebukser', 'Sports-BH'],
  'Sko og sandaler': ['Løbesko', 'Badesko', 'Skistøvler', 'Snowboardstøvler'],
  'Bukser': ['Løbetights', 'Regnbukser', 'Skibukser', 'Shorts'],
  'Undertøj': ['Skiundertrøje', 'Skiunderbukser'],
  'Hue og handsker': ['Skihue', 'Skihandsker', 'Løbehandsker', 'Løbepandebånd'],
  'Solhat eller kasket': ['Løbekasket eller løbevisir'],
  'Skjorter og bluser': ['UV-trøje til voksne'],
  'Barbergrej': ['Aftershave'],
  'Cremer til kroppen': ['Anti-gnavesårsstift'],
  'Sæbe': ['Shampoo og badesæbe 2-i-1'],
  'Bog eller magasin': ['Guidebog'],
  'Håndklæder': ['Badehåndklæde', 'Solstolhåndklæde', 'Turhåndklæde'],
  'Førstehjælpssæt': ['Flåtfjerner', 'Giftsuger', 'Kløestillende middel', 'Øjenskyllevæske'],
  'Mobiltelefon': ['Mobiloplader', 'Powerbank', 'Opladerkabler', 'Vandtæt mobilcover', 'Mobilholder til bilen'],
  'Strøm og opladning': [
    'Computeroplader', 'Tabletoplader', 'Oplader til høretelefoner', 'Oplader til e-bogslæser',
    'Oplader til løbeur / sportsur', 'Oplader til smartwatch', 'Oplader til barbermaskine', 'Batterioplader til kamera', 'Oplader til eltandbørste', 'Billader'
  ],
  'Computer eller tablet og oplader': ['USB-stik', 'Ekstern SSD', 'Mobilt hotspot', 'Hukommelseskortlæser'],
  'Kamera og oplader': ['Fotoudstyr', 'Hukommelseskort', 'Hukommelseskortlæser', 'Selfiestang'],
  'Kort og rejseguide': ['Rutebeskrivelse og offlinekort', 'GPS eller kørselsvejledning'],
  'Svømmeudstyr': ['Snorkel', 'Dykkermaske', 'Svømmefødder', 'Badesko'],
  'Løbeudstyr': [
    'Løbe-t-shirt', 'Løbebukser', 'Løbestrømper', 'Løbesko', 'Løbeur / sportsur',
    'Pulsbælte', 'Høretelefoner', 'Vabelplastre', 'Sportstape', 'Drikkeflaske'
  ],
  'Skiudstyr': [
    'Skijakke', 'Skibukser', 'Skiundertrøje', 'Skiunderbukser', 'Skistrømper',
    'Skihandsker', 'Skihue', 'Skihjelm', 'Skibriller', 'Vinterstøvler'
  ],
  'Sportsudstyr': ['Løbeur / sportsur', 'Pulsbælte', 'Knæstøtte']
};

export const additionalCategoryItems = {
  beach: [
    'Badetøj', 'Solhat eller kasket', 'Solcreme', 'Aftersun', 'Solbriller og tilbehør',
    'Strandkjole', 'Løs strandskjorte', 'Hawaiiskjorte', 'Hørskjorte', 'Shorts', 'Sandaler', 'Klipklapper',
    'Bog eller magasin', 'E-bogslæser'
  ],
  winter: [
    'Varmt undertøj', 'Varm trøje', 'Fleece', 'Fleece-vest', 'Rullekrave', 'Varm jakke', 'Vinterjakke', 'Dunjakke',
    'Vinterstøvler', 'Hue og handsker', 'Tørklæde eller sjal', 'Halsedisse'
  ],
  outdoor: [
    'Løbetøj', 'Løbeur / sportsur', 'Regntøj', 'Solhat eller kasket', 'Førstehjælpssæt', 'Insektmiddel',
    'Vandresko', 'Vandresandaler', 'Vandrebukser', 'Vandrestrømper', 'Solcreme',
    'Pandelampe eller lommelygte', 'Drikkeflaske', 'Snacks'
  ],
  work: ['Computer eller tablet og oplader', 'Computertaske', 'Kuglepen og notesbog', 'Mobilt hotspot', 'Pænt tøj', 'Jakkesæt', 'Slips'],
  handbag: ['Pas', 'Billetter og boardingkort', 'Personlig medicin', 'Mobiltelefon', 'Høretelefoner', 'Powerbank', 'Opladerkabler', 'E-bogslæser'],
  family: ['Børnebog'],
  holidayhome: ['Tøjvask på rejsen', 'Brætspil', 'Bog eller magasin', 'E-bogslæser', 'Inde- og udendørstermometer (temperaturmåler)'],
  car: ['Kørekort', 'Førstehjælpssæt', 'Køletaske', 'Snacks', 'Vand til rejsen', 'Tæppe', 'Rejsepude', 'Vådservietter', 'Opladerkabler']
};

export const itemMarkers = {
  'Børnebog': 'baby',
  'Slips': 'man',
  'Boksershorts': 'man',
  'Barbergrej': 'man',
  'Barbermaskine': 'man',
  'Barberskraber': 'man',
  'Barberskum': 'man',
  'Barbergel': 'man',
  'Aftershave': 'man',
  'Skægolie': 'man',
  'Kjole eller nederdel': 'woman',
  'Kjole': 'woman',
  'Nederdel': 'woman',
  'Strandkjole': 'woman',
  'Badedragt': 'woman',
  'Bikini': 'woman',
  'Bikinitop': 'woman',
  'Bikinitrusser': 'woman',
  'Tankini': 'woman',
  'Trusser': 'woman',
  'Strømpebukser eller leggings': 'woman',
  'Neglelak og neglelakfjerner': 'woman',
  'Neglelak': 'woman',
  'Neglelakfjerner': 'woman',
  'Makeup og makeupfjerner': 'woman',
  'Makeup': 'woman',
  'Makeupfjerner': 'woman',
  'Foundation': 'woman',
  'Concealer': 'woman',
  'Mascara': 'woman',
  'Eyeliner': 'woman',
  'Øjenbrynsblyant': 'woman',
  'Øjenbrynsbørste': 'woman',
  'Læbestift': 'woman',
  'Lipgloss': 'woman',
  'Makeupbørster': 'woman',
  'Øjenskygge': 'woman',
  'Rouge': 'woman',
  'Makeupprimer': 'woman',
  'Øjenbrynsgel': 'woman',
  'BH': 'woman',
  'Sports-BH': 'woman',
  'Menstruationsprodukter': 'woman',
  'P-piller': 'woman',
  'Bind': 'woman',
  'Tamponer': 'woman',
  'Menstruationskop': 'woman',
  'Trusseindlæg': 'woman'
};

export const categories = [
  { id: 'documents', title: 'Dokumenter & penge', icon: '🛂', items: [
    'Pas', 'ID-kort', 'Visum og indrejsetilladelse', 'Kørekort',
    'Studiekort', 'MitID', 'Kopier af rejsedokumenter', 'Pasfotos',
    'Billetter og reservationer', 'Rejseplan',
    'Rejseforsikring', 'Gult og blåt sygesikringskort', 'Vaccinationskort',
    'Betaling og valuta', 'Pung eller pengebælte', 'Kontaktoplysninger',
    'Kort og rejseguide', 'Nøgler'
  ]},
  { id: 'work', title: 'Arbejde & forretning', icon: '💼', items: [
    'Visitkort', 'Adgangskort til arbejde', 'Firmabetalingskort',
    'Præsentationsmateriale', 'Sæt autosvar på arbejdsmail'
  ]},
  { id: 'clothes', title: 'Tøj & sko', icon: '👕', items: [
    'Undertøj', 'Strømper', 'Nattøj',
    'T-shirts og toppe', 'Skjorter og bluser', 'Trøjer og fleece', 'Bukser', 'Shorts', 'Kjole eller nederdel',
    'Pænt tøj', 'Jakkesæt', 'Slips', 'Bælte', 'Praktikuniform', 'Tøj der dækker skuldre og knæ', 'Tøj der passer til vejret',
    'Jakker', 'Regntøj',
    'Hue og handsker', 'Tørklæde eller sjal', 'Halsedisse', 'Solhat eller kasket',
    'Sportstøj', 'Løbetøj', 'Gaiters',
    'Skijakke og skibukser', 'Skiundertøj',
    'Skihandsker', 'Skihue', 'Skihjelm', 'Skibriller',
    'Badetøj', 'Strandkjole', 'Sko og sandaler'
  ]},
  { id: 'toiletries', title: 'Toilettaske', icon: '🧴', items: [
    'Toilettaske', 'Mundpleje',
    'Shampoo', 'Balsam', 'Hårbørste eller kam', 'Hårtilbehør',
    'Hårprodukter (hårvoks, saltvandsspray og hårlak)',     'Hårtørrer eller glattejern',
    'Barbergrej', 'Ansigtspleje', 'Cremer til kroppen', 'Læbepomade',
    'Sæbe', 'Vaskeklud', 'Badesvamp', 'Badekåbe', 'Duft og deodorant',
    'Makeup og makeupfjerner', 'Spejl', 'Vatrondeller og vatpinde',
    'Menstruationsprodukter', 'Negleklipper og neglefil', 'Neglesæt 3-i-1', 'Neglesaks', 'Pincet',
    'Neglelak og neglelakfjerner', 'Kontaktlinser og rensevæske', 'Briller',
    'Håndsprit', 'Vådservietter', 'Lommetørklæder', 'Solcreme', 'Aftersun',
    'Rejseflasker og beholdere', 'Sæbeetui'
  ]},
  { id: 'health', title: 'Medicin & førstehjælp', icon: '🩹', items: [
    'Personlig medicin', 'Medicinliste', 'Medicinæske', 'Recepter og medicindokumentation', 'Håndkøbsmedicin', 'Smertestillende',
    'Førstehjælpssæt', 'Lokalbedøvende middel', 'Allergimedicin', 'Næsespray',
    'Medicin mod diarré', 'Håndkøbsmedicin til maven', 'Væskeerstatning',
    'Medicin mod transportsyge', 'Insektmiddel', 'Kløestillende middel',
    'Flåtfjerner', 'Giftsuger', 'Forkølelsesmedicin', 'Halstabletter',
    'Middel mod forkølelsessår', 'Middel mod ørevokspropper', 'Vitaminer', 'Kosttilskud',
    'Nikotinerstatning', 'Prævention', 'Mundbind', 'Medicin mod højdesyge',
    'Personlig sovemedicin', 'Øjenskyllevæske', 'Høreapparat', 'CPAP-maskine og tilbehør'
  ]},
  { id: 'electronics', title: 'Elektronik', icon: '🔌', items: [
    'Mobiltelefon', 'Computer eller tablet og oplader', 'E-bogslæser',
    'Høretelefoner', 'Små højttalere', 'MP3-afspiller',
    'Kamera og oplader', 'Fotoudstyr', 'Hukommelseskort', 'USB-stik',
    'Strøm og opladning',
    'Pandelampe eller lommelygte', 'Rejsevækkeur', 'Bagagetracker', 'Smartwatch', 'Løbeur / sportsur',
    'Inde- og udendørstermometer (temperaturmåler)',
    'Hukommelseskortlæser',
    'Ekstern SSD', 'Mobilt hotspot', 'Drone', 'Selfiestang'
  ]},
  { id: 'handbag', title: 'På rejsen', icon: '🧳', items: [
    'Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagetilbehør',
    'Bæltetaske', 'Håndtaske', 'Lille skuldertaske (crossbody)', 'Computertaske', 'Foldbar indkøbstaske', 'Genlukkelig pose til væsker', 'Køletaske', 'Tøjvask på rejsen',
    'Drikkeflaske', 'Genanvendeligt krus', 'Vand til rejsen', 'Juice', 'Snacks',
    'Nakkepude', 'Rejsepude', 'Tæppe', 'Ørepropper', 'Sovemaske',
    'Bog eller magasin', 'Spillekort eller rejsespil', 'Krydsord', 'Sudoku', 'Strikketøj', 'Lille instrument',
    'Kuglepen og notesbog', 'Billeder af familie og venner', 'Gaver',
    'Ekstra tøj i håndbagagen', 'Værdigenstande', 'Smykker og ur', 'Solbriller og tilbehør', 'Paraply',
    'Rejsevifte eller rejseventilator', 'Lille sysæt', 'Saks', 'Fnugrulle',
    'Pletfjerner', 'Rejsestrygejern', 'Skohorn', 'Kvitteringsmappe',
    'Rejselås til dør', 'Døralarm', 'Sikkerhedsnåle', 'Rejsedamper',
    'Mobilholder til flysæde', 'Varmeplaster'
  ]},
  { id: 'beach', title: 'Strand & vand', icon: '🏖️', items: [
    'Badehåndklæde', 'Solstol og strandplads', 'Strandtaske', 'Svømmeudstyr',
    'Snorkel og dykkermaske', 'Badesko',
    'Vandtæt pose', 'Dykkerudstyr og logbog', 'Sarong', 'Vandtæt mobilcover',
    'Strandbold', 'Oppusteligt badeudstyr', 'UV-trøje til voksne',
    'Håndklædekort til hotellet', 'Vandtæt pung'
  ]},
  { id: 'winter', title: 'Vinter & kulde', icon: '❄️', items: [] },
  { id: 'family', title: 'Børn & baby', icon: '👶', items: [
    'Puslegrej', 'Babybadekar', 'Babyolie', 'Lusekam', 'Næsesuger',
    'Børnemundpleje', 'Børnenes medicin',
    'Sut', 'Sutteflasker', 'Drikkekop til børn', 'Babymad', 'Hagesmække',
    'Børnebestik', 'Barnestol', 'Babydyne og sengetøj', 'Rejseseng', 'Babyalarm', 'Vågelampe',
    'Babytæppe', 'Børnehøretelefoner', 'Selepude',
    'Brystpumpe', 'Ammeslag', 'Babyshampoo', 'Babysæbe', 'Flyverdragt til børn',
    'Skiudstyr til børn', 'Skisele til børn', 'Cykel til børn', 'Cykelhjelm til børn',
    'Barnevogn eller klapvogn', 'Bæresele', 'Autostol', 'Ekstra børnetøj',
    'Børnesolcreme', 'UV-tøj til børn', 'Solhat til børn', 'Solbriller til børn',
    'Badetøj til børn', 'Badebleer', 'Blebadebukser', 'Badevinger eller svømmevest', 'Strandlegetøj',
    'Legetøj og krammedyr', 'Tegnegrej', 'Underholdning til børn',
    'Håndholdt spillekonsol', 'Rejsedagbog til børn'
  ]},
  { id: 'pet', title: 'Kæledyr', icon: '🐾', items: [
    'Kæledyrspas og vaccinationspapirer', 'Transportbur', 'Snor og sele',
    'Foder og godbidder', 'Mad- og vandskål', 'Hømhømposer',
    'Medicin til kæledyr', 'Tæppe til kæledyr', 'Hundetegn',
    'Forsikringsoplysninger til kæledyr', 'Hundelegetøj', 'Hundekurv', 'Kradsebræt', 'Pelsbørste'
  ]},
  { id: 'outdoor', title: 'Friluft & aktiviteter', icon: '🏕️', items: [
    'Vandrerygsæk', 'Drybag', 'Vandrestave', 'Rutebeskrivelse og offlinekort',
    'Kompas', 'Kikkert', 'Sikkerhedsfløjte', 'Kortlomme',
    'Telt', 'Sovepose', 'Liggeunderlag', 'Lagenpose', 'Myggenet',
    'Siddeunderlag', 'Foldestol', 'Lille skovl', 'Turhåndklæde', 'Hængekøje', 'Karabinhager',
    'Løbeudstyr', 'Drikkesystem', 'Vandrensning', 'Termokande', 'Madbeholder',
    'Turkøkken og brændstof', 'Spisegrej til turen', 'Tændstikker eller lighter',
    'Multiværktøj', 'Lommekniv', 'Reparationstape', 'Knæstøtte',
    'Teltlygte', 'Ildstål', 'Optændingsblokke', 'Snor', 'Varmepude',
    'Turmad', 'Müsli', 'Peanutbutter',
    'Skiudstyr', 'Sportsudstyr', 'Yogamåtte', 'Fodbold', 'Havespil'
  ]},
  { id: 'holidayhome', title: 'Feriebolig', icon: '🏡', items: [
    'Sengetøj', 'Pude', 'Gæsteseng', 'Håndklæder', 'Toiletpapir',
    'Viskestykker og karklude', 'Opvaskemiddel og opvasketabs',
    'Køkkenrulle og servietter', 'Affaldsposer', 'Fryseposer og stanniol',
    'Bagepapir', 'Kaffe, te og filtre', 'Salt og krydderier', 'Madolie',
    'Køkkengrej', 'Opvaske- og rengøringsgrej', 'Skyllemiddel', 'Bøjler',
    'Elkedel', 'Brødrister', 'Toastjern', 'Kaffetragt', 'Kaffekande', 'AeroPress', 'Kaffekværn', 'Stempelkande', 'Tekande',
    'Dug', 'Lyskæde',
    'Mad til første måltid', 'Grillkul og optænding', 'Stearinlys eller fyrfadslys',
    'Vinoplukker', 'DVD-film'
  ]},
  { id: 'car', title: 'Kør selv', icon: '🚗', items: [
    'Bilens registrerings- og forsikringspapirer', 'Refleksveste',
    'Advarselstrekant', 'Reservehjul og donkraft', 'Vejafgifter og miljømærker',
    'GPS eller kørselsvejledning', 'Startkabler', 'Starthjælpsbatteri', 'Dækpumpe',
    'Isskraber', 'Mobilholder til bilen', 'Billader', 'Affaldspose til bilen'
  ]},
  { id: 'home', title: 'Inden du tager afsted', icon: '✅', items: [
    'Tjek afrejsetid og bagageregler', 'Tjek pas og indrejsekrav',
    'Tjek vaccinationsbehov', 'Oversæt oplysninger om allergier',
    'Tjek transfer til hotellet', 'Tjek om hotellet udleverer badehåndklæder',
    'Tjek regler for rejse med kæledyr', 'Tjek vejrudsigten',
    'Tjek mobilabonnement og roaming', 'Rejsearrangørens app', 'Oplad elektroniske enheder',
    'Frigør plads til billeder på telefonen', 'Gem vigtige dokumenter digitalt',
    'Download billetter og offlinekort', 'Download musik, podcasts og lydbøger',
    'Betal regninger', 'Aflys faste aftaler', 'Sæt leveringer på pause',
    'Aftal tømning af postkasse', 'Aftal pasning af planter og kæledyr',
    'Aftal at nogen holder øje med boligen', 'Giv en ekstranøgle til en du stoler på',
    'Fjern nøgler, du ikke skal bruge på ferien, fra nøglebundtet',
    'Fjern ting, du ikke skal bruge på ferien, fra pungen',
    'Giv rejseplan og kontaktoplysninger til en betroet person',
    'Lav pasningsvejledning og sørg for foder til kæledyr',
    'Tjek betingelser og dokumentér skader på lejebil',
    'Tøm køleskabet', 'Tag skraldet ud', ...homePreparationSuggestions.map(([, label]) => label),
    'Opbevar værdigenstande sikkert derhjemme', 'Skru ned for varmen',
    'Sluk unødvendige apparater', 'Sæt lys på timer', 'Tjek risiko for vandspild og vandskader',
    'Tjek alarmsystemet', 'Undgå ferieopslag på sociale medier', 'Lås døre og vinduer'
  ]},
  { id: 'custom', title: 'Mine egne ting', icon: '📝', items: [] }
];
