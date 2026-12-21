export const importantItems = new Set([
  'Pas', 'Billetter og boardingkort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
  'Visum og indrejsetilladelse', 'Betalingskort', 'Personlig medicin',
  'Recepter og medicindokumentation', 'Mobiltelefon', 'Mobiloplader',
  'Badetøj', 'Sandaler', 'Bleer', 'Børnenes medicin', 'Autostol',
  'Kæledyrspas og vaccinationspapirer'
]);

export const subItems = {
  'Barbergrej': ['Barbermaskine', 'Barberskraber', 'Barberskum', 'Aftershave', 'Skægolie'],
  'Mundpleje': [
    'Tandbørste', 'Tandpasta', 'Tandtråd', 'Mundskyl', 'Mellemrumsbørster',
    'Tandstikker', 'Oplader til eltandbørste', 'Tandbøjle eller tandskinne',
    'Etui til tandskinne', 'Rensemiddel til tandskinne'
  ],
  'Smertestillende': ['Panodil (paracetamol)', 'Ipren (ibuprofen)', 'Acetylsalicylsyre', 'Smertestillende gel'],
  'Snacks': [
    'Tyggummi', 'Slik', 'Chips', 'Nødder', 'Sandwich', 'Chokolade', 'Proteinbar',
    'Tørret frugt', 'Kiks', 'Frisk frugt', 'Müslibar', 'Knækbrød'
  ],
  'Prævention': ['Kondomer', 'P-piller'],
  'Insektmiddel': ['Myggespray', 'Myggebalsam', 'Middel efter insektstik'],
  'Allergimedicin': ['Langtidsvirkende allergimiddel', 'Allergimiddel til akutte symptomer', 'Øjendråber mod allergi'],
  'Medicin mod diarré': ['Forebyggende diarrémiddel', 'Stoppende diarrémiddel'],
  'Håndkøbsmedicin til maven': ['Middel mod halsbrand', 'Middel mod forstoppelse', 'Middel mod luft i maven'],
  'Førstehjælpssæt': [
    'Plastre', 'Vabelplastre', 'Sårforbinding og gaze', 'Saltvand til sår',
    'Sårdesinfektion', 'Sportstape', 'Termometer', 'Kompressionsforbinding',
    'Elastikbind', 'Redningstæppe'
  ],
  'Hårprodukter (hårvoks, saltvandsspray og hårlak)': [
    'Hårvoks', 'Saltvandsspray', 'Hårlak', 'Hårolie', 'Hårgelé', 'Varmebeskyttelse til hår'
  ],
  'Deodorant': ['Deostick'],
  'Shampoo': ['Tørshampoo'],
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
  'Solcreme': ['Solstift', 'Solcreme til ansigtet'],
  'Læbepomade': ['Læbepomade med solfaktor'],
  'Kamera og oplader': [
    'Kamera', 'Kameraoplader', 'Vandtæt kamera', 'Kamerataske', 'Kamerastativ',
    'Kamerabatterier', 'Batterioplader til kamera', 'Kameraobjektiver', 'Polfilter',
    'Kamerastabilisator'
  ],
  'Computer eller tablet og oplader': [
    'Computer', 'Computeroplader', 'Tablet', 'Tabletoplader', 'Computerstativ',
    'Computermus', 'Tastatur', 'USB-hub', 'HDMI-adapter'
  ],
  'Mobiltelefon': ['Mobilstativ', 'SIM-kortværktøj'],
  'Høretelefoner': ['Oplader til høretelefoner', 'Høretelefonfordeler'],
  'Pandelampe eller lommelygte': ['Pandelampe', 'Lommelygte'],
  'Kuffert eller rejsetaske': ['Kuffert', 'Rejsetaske'],
  'Ørepropper': ['Ørepropper til badning', 'Trykregulerende ørepropper'],
  'Bog eller magasin': ['Bog', 'Magasin'],
  'Spillekort eller rejsespil': ['Spillekort', 'Rejsespil', 'Brætspil', 'Terninger'],
  'Kuglepen og notesbog': ['Kuglepen', 'Notesbog', 'Dagbog', 'Papir'],
  'Smykker og ur': ['Smykker', 'Ur'],
  'T-shirts og toppe': ['T-shirts', 'Toppe'],
  'Undertøj': ['Underbukser', 'Trusser', 'BH', 'Sports-BH'],
  'Bukser': ['Jeans'],
  'Skjorter og bluser': ['Skjorter', 'Bluser'],
  'Kjole eller nederdel': ['Kjole', 'Nederdel'],
  'Regntøj': ['Regnjakke', 'Regnslag', 'Regnbukser'],
  'Hue og handsker': ['Hue', 'Handsker'],
  'Skijakke og skibukser': ['Skijakke', 'Skibukser'],
  'Skiundertøj': ['Skiundertrøje', 'Skiunderbukser'],
  'Solhat eller kasket': ['Solhat', 'Kasket'],
  'Pung eller pengebælte': ['Pung', 'Pengebælte', 'Vandtæt pengebælte', 'Halspung'],
  'Kort og rejseguide': ['Landkort', 'Guidebog', 'Parlør eller lommeordbog'],
  'Gult og blåt sygesikringskort': ['Gult sygesikringskort', 'Blåt sygesikringskort'],
  'Snorkel og dykkermaske': ['Snorkel', 'Dykkermaske', 'Svømmefødder'],
  'Babydyne og sengetøj': ['Babydyne', 'Babysengetøj', 'Babypude', 'Tisseunderlag til barneseng'],
  'Puslegrej': ['Bleer', 'Bleposer', 'Pusleunderlag', 'Pusletaske', 'Skumklude', 'Blesalve', 'Stofbleer'],
  'Sut': ['Suttesnor'],
  'Barnevogn eller klapvogn': [
    'Barnevogn', 'Klapvogn', 'Solskærm til barnevogn',
    'Regnslag til barnevogn', 'Myggenet til barnevogn eller seng'
  ],
  'Børnenes medicin': ['Børnepanodil', 'D-dråber til baby'],
  'Babymad': ['Modermælkserstatning', 'Vælling', 'Babygrød', 'Babymos'],
  'Legetøj og krammedyr': ['Legetøj', 'Krammedyr'],
  'Tegnegrej': ['Tegneblok', 'Tusser', 'Farveblyanter', 'Malebog'],
  'Strandlegetøj': ['Sandspand', 'Sandskovl', 'Sandforme'],
  'Badevinger eller svømmevest': ['Badevinger', 'Svømmevest til børn'],
  'Snor og sele': ['Kæledyrssnor', 'Kæledyrssele'],
  'Vandrensning': ['Vandfilter', 'Vandrensningstabletter'],
  'Vandrerygsæk': ['Regnslag til rygsæk', 'Beskyttelsespose til rygsæk'],
  'Telt': ['Teltpløkker', 'Lappegrej til telt', 'Klud til telt'],
  'Liggeunderlag': ['Lappegrej til liggeunderlag'],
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
  'Viskestykker og karklude': ['Viskestykker', 'Karklude'],
  'Opvaskemiddel og opvasketabs': ['Opvaskemiddel', 'Opvasketabs'],
  'Køkkenrulle og servietter': ['Køkkenrulle', 'Servietter'],
  'Fryseposer og stanniol': ['Fryseposer', 'Stanniol', 'Isterningeposer'],
  'Kaffe, te og filtre': ['Kaffe', 'Tebreve', 'Kaffefiltre'],
  'Salt og krydderier': ['Salt', 'Peber', 'Krydderier', 'Sukker'],
  'Køkkengrej': [
    'Bestik', 'Tallerkener', 'Kopper', 'Drikkeglas', 'Vinglas', 'Stegefad',
    'Stegepande', 'Gryder', 'Grydelapper', 'Køkkenkniv', 'Urtekniv', 'Brødkniv',
    'Skåle', 'Brødkurv', 'Grydeske', 'Målebæger', 'Grøntsagsskræller',
    'Hvidløgspresser', 'Ostehøvl', 'Flaskeåbner', 'Dåseåbner', 'Skærebræt'
  ],
  'Opvaske- og rengøringsgrej': [
    'Opvaskebalje', 'Spand', 'Engangshandsker', 'Støvsuger', 'Fejebakke og kost',
    'Toiletrens'
  ],
  'Download musik, podcasts og lydbøger': [
    'Download musik', 'Download podcasts', 'Download lydbøger',
    'Download Spotify-playlister', 'Download lydbøger fra Audible', 'Download lydbøger fra Mofibo',
    'Download film og serier', 'Download spil'
  ]
};

export const itemMarkers = {
  'Slips': 'man',
  'Barbergrej': 'man',
  'Barbermaskine': 'man',
  'Barberskraber': 'man',
  'Barberskum': 'man',
  'Aftershave': 'man',
  'Skægolie': 'man',
  'Kjole eller nederdel': 'woman',
  'Kjole': 'woman',
  'Nederdel': 'woman',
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
  { id: 'documents', title: 'Dokumenter & penge', icon: '▤', items: [
    'Pas', 'ID-kort', 'Visum og indrejsetilladelse', 'Kørekort', 'Internationalt kørekort',
    'Studiekort', 'MitID', 'Kopier af rejsedokumenter', 'Pasfotos',
    'Visitkort', 'Adgangskort til arbejde', 'Firmabetalingskort', 'Præsentationsmateriale',
    'Billetter og boardingkort', 'Bookingbekræftelser', 'Billetter til seværdigheder',
    'Liftkort og skileje', 'Lejebevis', 'Bro- eller færgebilletter',
    'Rejseforsikring', 'Gult og blåt sygesikringskort', 'Vaccinationskort',
    'Betalingskort', 'Ekstra betalingskort', 'Kontanter og lokal valuta',
    'Pung eller pengebælte', 'Telefonnummer til spærring af betalingskort',
    'Vigtige telefonnumre', 'Adresse og kontakt til overnatning', 'Adressebog',
    'Kort og rejseguide', 'Nøgler'
  ]},
  { id: 'clothes', title: 'Tøj & sko', icon: '♧', items: [
    'Undertøj', 'Varmt undertøj', 'Svedtransporterende undertøj', 'Indershorts',
    'Strømper', 'Støttestrømper', 'Strømpebukser eller leggings', 'Nattøj', 'Undertrøjer',
    'T-shirts og toppe', 'Skjorter og bluser', 'Langærmet trøje', 'Varm trøje',
    'Fleece', 'Rullekrave', 'Bukser', 'Shorts', 'Kjole eller nederdel',
    'Pænt tøj', 'Jakkesæt', 'Slips', 'Bælte', 'Tøj der dækker skuldre og knæ',
    'Jakke', 'Windbreaker', 'Softshelljakke', 'Skaljakke', 'Regntøj',
    'Hue og handsker', 'Tørklæde eller sjal', 'Halsedisse', 'Solhat eller kasket',
    'Sportstøj', 'Løbetøj', 'Træningssko', 'Vandrebukser', 'Vandrestrømper', 'Gaiters',
    'Vandresko', 'Vandresandaler', 'Skijakke og skibukser', 'Skiundertøj',
    'Skistrømper', 'Skihandsker', 'Skihue', 'Skihjelm', 'Skibriller',
    'Badetøj', 'Behagelige sko', 'Pæne sko', 'Vinterstøvler', 'Sandaler', 'Klipklapper', 'Hjemmesko',
    'Gummistøvler', 'Ekstra sko', 'Nye sko'
  ]},
  { id: 'toiletries', title: 'Toilettaske', icon: '✳', items: [
    'Toilettaske', 'Mundpleje',
    'Shampoo', 'Balsam', 'Hårbørste eller kam', 'Hårelastikker', 'Hårnåle', 'Hårklemmer', 'Hårbånd',
    'Hårprodukter (hårvoks, saltvandsspray og hårlak)',     'Hårtørrer eller glattejern',
    'Barbergrej', 'Ansigtspleje', 'Bodylotion', 'Håndcreme', 'Læbepomade',
    'Sæbe', 'Vaskeklud', 'Badekåbe', 'Deodorant', 'Parfume',
    'Makeup og makeupfjerner', 'Spejl', 'Vatrondeller og vatpinde',
    'Menstruationsprodukter', 'Negleklipper og neglefil', 'Neglesaks', 'Pincet',
    'Neglelak og neglelakfjerner', 'Kontaktlinser og rensevæske', 'Briller',
    'Håndsprit', 'Vådservietter', 'Lommetørklæder', 'Solcreme', 'Aftersun',
    'Rejseflasker og beholdere', 'Sæbeetui'
  ]},
  { id: 'health', title: 'Medicin & førstehjælp', icon: '✚', items: [
    'Personlig medicin', 'Recepter og medicindokumentation', 'Smertestillende',
    'Førstehjælpssæt', 'Lokalbedøvende middel', 'Allergimedicin', 'Næsespray',
    'Medicin mod diarré', 'Håndkøbsmedicin til maven', 'Væskeerstatning',
    'Medicin mod transportsyge', 'Insektmiddel', 'Kløestillende middel',
    'Flåtfjerner', 'Giftsuger', 'Forkølelsesmedicin', 'Halstabletter',
    'Middel mod forkølelsessår', 'Middel mod ørevokspropper', 'Vitaminer',
    'Nikotinerstatning', 'Prævention', 'Mundbind', 'Medicin mod højdesyge',
    'Personlig sovemedicin', 'Øjenskyllevæske'
  ]},
  { id: 'electronics', title: 'Elektronik', icon: 'ϟ', items: [
    'Mobiltelefon', 'Mobiloplader', 'Computer eller tablet og oplader', 'E-bogslæser',
    'Høretelefoner', 'Små højttalere', 'MP3-afspiller',
    'Kamera og oplader', 'Fotoudstyr', 'Hukommelseskort', 'USB-stik',
    'Powerbank', 'Batterier', 'Opladerkabler', 'Rejseadapter',
    'Spændingsomformer', 'Stikdåse', 'Forlængerledning',
    'Pandelampe eller lommelygte', 'Rejsevækkeur', 'Bagagetracker', 'Sportsur',
    'Oplader til sportsur', 'Kabeletui', 'Oplader til e-bogslæser', 'Hukommelseskortlæser',
    'Ekstern SSD', 'Mobilt hotspot', 'Solcelleoplader', 'Drone', 'Selfiestang'
  ]},
  { id: 'handbag', title: 'På rejsen', icon: '▣', items: [
    'Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagemærke', 'Hængelås til bagage',
    'Bagagevægt', 'Bæltetaske', 'Foldbar indkøbstaske', 'Pakkeposer', 'Skoposer',
    'Vasketøjspose', 'Genlukkelig pose til væsker', 'Køletaske',
    'Drikkeflaske', 'Genanvendeligt krus', 'Vand til rejsen', 'Juice', 'Snacks',
    'Nakkepude', 'Rejsepude', 'Tæppe', 'Ørepropper', 'Sovemaske',
    'Bog eller magasin', 'Spillekort eller rejsespil', 'Krydsord', 'Sudoku', 'Strikketøj',
    'Kuglepen og notesbog', 'Billeder af familie og venner', 'Gaver',
    'Ekstra tøj i håndbagagen', 'Smykker og ur', 'Solbriller', 'Paraply',
    'Rejsevifte eller rejseventilator', 'Lille sysæt', 'Saks', 'Fnugrulle',
    'Pletfjerner', 'Rejsestrygejern', 'Skohorn', 'Kvitteringsmappe',
    'Rejselås til dør', 'Døralarm', 'Sikkerhedsnåle', 'Rejsedamper',
    'Mobilholder til flysæde', 'Varmeplaster'
  ]},
  { id: 'beach', title: 'Strand & vand', icon: '☼', items: [
    'Badehåndklæde', 'Strandtaske', 'Svømmebriller',
    'Snorkel og dykkermaske', 'Badesko',
    'Vandtæt pose', 'Dykkerudstyr og logbog', 'Sarong', 'Vandtæt mobilcover',
    'Strandbold', 'Lille oppusteligt badebassin', 'UV-trøje til voksne',
    'Strandtæppe', 'Badedyr', 'Pumpe til oppusteligt badeudstyr'
  ]},
  { id: 'family', title: 'Børn & baby', icon: '☻', items: [
    'Puslegrej', 'Babybadekar', 'Babyolie', 'Lusekam', 'Næsesuger',
    'Børnetandbørste', 'Børnetandpasta', 'Børnenes medicin',
    'Sut', 'Sutteflasker', 'Drikkekop til børn', 'Babymad', 'Hagesmække',
    'Børnebestik', 'Barnestol', 'Babydyne og sengetøj', 'Rejseseng', 'Babyalarm',
    'Oplader til babyalarm', 'Babytæppe', 'Børnehøretelefoner', 'Selepude',
    'Brystpumpe', 'Ammeslag', 'Babyshampoo', 'Babysæbe', 'Flyverdragt til børn',
    'Skiudstyr til børn', 'Skisele til børn', 'Cykel til børn', 'Cykelhjelm til børn',
    'Barnevogn eller klapvogn', 'Bæresele', 'Autostol', 'Ekstra børnetøj',
    'Børnesolcreme', 'UV-tøj til børn', 'Solhat til børn', 'Solbriller til børn',
    'Badetøj til børn', 'Badebleer', 'Blebadebukser', 'Badevinger eller svømmevest', 'Strandlegetøj',
    'Legetøj og krammedyr', 'Tegnegrej', 'Underholdning til børn',
    'Håndholdt spillekonsol', 'Rejsedagbog til børn'
  ]},
  { id: 'pet', title: 'Kæledyr', icon: '♧', items: [
    'Kæledyrspas og vaccinationspapirer', 'Transportbur', 'Snor og sele',
    'Foder og godbidder', 'Mad- og vandskål', 'Hømhømposer',
    'Medicin til kæledyr', 'Tæppe til kæledyr', 'Hundetegn',
    'Forsikringsoplysninger til kæledyr', 'Hundelegetøj', 'Hundekurv'
  ]},
  { id: 'outdoor', title: 'Friluft & aktiviteter', icon: '⌁', items: [
    'Vandrerygsæk', 'Drybag', 'Vandrestave', 'Rutebeskrivelse og offlinekort',
    'Kompas', 'Kikkert', 'Sikkerhedsfløjte', 'Kortlomme',
    'Telt', 'Sovepose', 'Liggeunderlag', 'Lagenpose', 'Myggenet',
    'Siddeunderlag', 'Foldestol', 'Lille skovl', 'Turhåndklæde', 'Hængekøje', 'Karabinhager',
    'Drikkesystem', 'Vandrensning', 'Termokande', 'Madbeholder',
    'Turkøkken og brændstof', 'Spisegrej til turen', 'Tændstikker eller lighter',
    'Multiværktøj', 'Lommekniv', 'Tørresnor og klemmer', 'Vaskemiddel til tøj',
    'Universalprop til håndvask', 'Reparationstape', 'Knæstøtte',
    'Teltlygte', 'Ildstål', 'Optændingsblokke', 'Snor', 'Varmepude',
    'Turmad', 'Müsli', 'Peanutbutter',
    'Skiudstyr', 'Sportsudstyr', 'Yogamåtte', 'Fodbold', 'Havespil'
  ]},
  { id: 'holidayhome', title: 'Feriebolig', icon: '⌂', items: [
    'Sengetøj', 'Gæsteseng', 'Håndklæder', 'Toiletpapir',
    'Viskestykker og karklude', 'Opvaskemiddel og opvasketabs',
    'Opvaskebørste', 'Skuresvamp', 'Rengøringsmidler', 'Gulvklud',
    'Køkkenrulle og servietter', 'Affaldsposer', 'Fryseposer og stanniol',
    'Bagepapir', 'Kaffe, te og filtre', 'Salt og krydderier', 'Madolie',
    'Køkkengrej', 'Opvaske- og rengøringsgrej', 'Skyllemiddel', 'Bøjler',
    'Elkedel', 'Brødrister', 'Toastjern', 'Kaffekværn', 'Stempelkande', 'Tekande',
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
  { id: 'home', title: 'Inden du tager afsted', icon: '⌂', items: [
    'Tjek afrejsetid og bagageregler', 'Tjek pas og indrejsekrav',
    'Tjek vaccinationsbehov', 'Oversæt oplysninger om allergier',
    'Tjek regler for rejse med kæledyr', 'Tjek vejrudsigten',
    'Tjek mobilabonnement og roaming', 'Oplad elektroniske enheder',
    'Frigør plads til billeder på telefonen', 'Gem vigtige dokumenter digitalt',
    'Download billetter og offlinekort', 'Download musik, podcasts og lydbøger',
    'Betal regninger', 'Aflys faste aftaler', 'Sæt leveringer på pause',
    'Aftal tømning af postkasse', 'Aftal pasning af planter og kæledyr',
    'Aftal at nogen holder øje med boligen', 'Giv en ekstranøgle til en du stoler på',
    'Giv rejseplan og kontaktoplysninger til en betroet person',
    'Lav pasningsvejledning og sørg for foder til kæledyr',
    'Tjek betingelser og dokumentér skader på lejebil', 'Sæt autosvar på arbejdsmail',
    'Tøm køleskabet', 'Tag skraldet ud', 'Skru ned for varmen',
    'Sluk unødvendige apparater', 'Sæt lys på timer', 'Tjek risiko for vandspild og vandskader',
    'Tjek alarmsystemet', 'Lås døre og vinduer'
  ]},
  { id: 'custom', title: 'Mine egne ting', icon: '✎', items: [] }
];
