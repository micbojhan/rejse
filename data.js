// Tags identify trips where an item is especially useful; untagged items are always suggested.
export const travelers = [
  ['adult', 'Voksne', '◉'], ['child', 'Børn', '✿'], ['baby', 'Baby', '♧'], ['pet', 'Kæledyr', '♙']
];

export const plans = [
  ['beach', 'Strandferie'], ['city', 'Storby'], ['hiking', 'Vandring'], ['active', 'Aktiv ferie'],
  ['winter', 'Vintersport'], ['watersport', 'Vandsport'], ['camping', 'Camping'],
  ['backpacking', 'Backpacking'], ['cruise', 'Krydstogt'], ['inclusive', 'All inclusive'],
  ['yoga', 'Yoga'], ['summer', 'Sommersport'], ['holidayhome', 'Feriebolig']
];

// Each line is a unique item, optionally followed by matching profile tags.
export const categories = [
  { id: 'documents', title: 'Dokumenter & penge', icon: '▤', items: [
    'Pas', 'ID-kort', 'Billetter og boardingkort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
    'Visum og indrejsetilladelse', 'Betalingskort', 'Kontanter og lokal valuta',
    'Kørekort', 'Internationalt kørekort', 'Bookingbekræftelser', 'Vaccinationskort',
    'Kopier af rejsedokumenter', 'Vigtige telefonnumre', 'Adresse og kontakt til overnatning',
    'MitID', 'Nøgler', 'Pung eller pengebælte', 'Kort og rejseguide', 'Studiekort',
    'Billetter til seværdigheder|city', 'Liftkort og skileje|winter'
  ]},
  { id: 'clothes', title: 'Tøj & sko', icon: '♧', items: [
    'Undertøj', 'Strømper', 'T-shirts og toppe', 'Skjorter og bluser', 'Bukser',
    'Shorts|beach,summer', 'Kjole eller nederdel', 'Varm trøje', 'Jakke',
    'Regntøj', 'Nattøj', 'Behagelige sko', 'Sandaler|beach,summer',
    'Klipklapper|beach', 'Bælte', 'Pænt tøj', 'Tørklæde eller sjal', 'Strømpebukser eller leggings',
    'Tøj der dækker skuldre og knæ', 'Hue og handsker|winter,hiking',
    'Sportstøj|active,summer,yoga', 'Træningssko|active,summer',
    'Varmt undertøj|winter,hiking', 'Fleece|winter,hiking',
    'Vandresko|hiking', 'Vandrestrømper|hiking',
    'Skijakke og skibukser|winter', 'Skiundertøj|winter', 'Skihjelm|winter',
    'Skibriller|winter', 'Badetøj|beach,watersport', 'Solhat eller kasket|beach,summer,hiking'
  ]},
  { id: 'toiletries', title: 'Toilettaske', icon: '✳', items: [
    'Tandbørste', 'Tandpasta', 'Tandtråd', 'Deodorant', 'Shampoo',
    'Balsam', 'Sæbe', 'Hårbørste eller kam', 'Hårelastikker',
    'Barbergrej', 'Ansigtspleje', 'Bodylotion', 'Læbepomade',
    'Makeup og makeupfjerner', 'Vatrondeller og vatpinde', 'Menstruationsprodukter',
    'Negleklipper og neglefil', 'Pincet', 'Parfume', 'Hårtørrer eller glattejern',
    'Kontaktlinser og rensevæske', 'Briller', 'Håndsprit', 'Vådservietter',
    'Solcreme|beach,summer,hiking,watersport,winter', 'Aftersun|beach,summer',
    'Hårprodukter', 'Neglelak og neglelakfjerner'
  ]},
  { id: 'health', title: 'Medicin & førstehjælp', icon: '✚', items: [
    'Personlig medicin', 'Recepter og medicindokumentation', 'Smertestillende',
    'Plastre', 'Vabelplastre', 'Førstehjælpssæt', 'Allergimedicin',
    'Medicin mod diarré', 'Medicin mod transportsyge', 'Termometer',
    'Insektmiddel', 'Prævention', 'Forkølelsesmedicin', 'Vitaminer',
    'Håndkøbsmedicin til maven', 'Væskeerstatning', 'Flåtfjerner|hiking,camping',
    'Sportstape|hiking,active'
  ]},
  { id: 'electronics', title: 'Elektronik', icon: 'ϟ', items: [
    'Mobiltelefon', 'Mobiloplader', 'Powerbank', 'Rejseadapter',
    'Høretelefoner', 'Kamera og oplader', 'Hukommelseskort', 'Batterier',
    'Computer eller tablet og oplader', 'Stikdåse', 'E-bogslæser',
    'Pandelampe eller lommelygte|hiking,camping,backpacking'
  ]},
  { id: 'handbag', title: 'På rejsen', icon: '▣', items: [
    'Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagemærke', 'Hængelås til bagage',
    'Drikkeflaske', 'Snacks', 'Nakkepude', 'Ørepropper', 'Sovemaske',
    'Bog eller magasin', 'Spillekort eller rejsespil', 'Kuglepen og notesbog',
    'Ekstra tøj i håndbagagen', 'Solbriller', 'Paraply', 'Pakkeposer',
    'Vasketøjspose|week,long', 'Lille sysæt', 'Tæppe',
    'Genlukkelig pose til væsker', 'Bagagevægt', 'Smykker og ur',
    'Genanvendeligt krus|inclusive,cruise'
  ]},
  { id: 'beach', title: 'Strand & vand', icon: '☼', items: [
    'Badehåndklæde|beach,watersport', 'Strandtaske|beach', 'Svømmebriller|beach,watersport',
    'Snorkel og dykkermaske|beach,watersport', 'Badesko|beach,watersport',
    'Vandtæt pose|beach,watersport', 'Dykkerudstyr og logbog|watersport'
  ]},
  { id: 'family', title: 'Børn & baby', icon: '☻', items: [
    'Bleer|baby', 'Pusleunderlag|baby', 'Barnevogn eller klapvogn|baby,child',
    'Bæresele|baby', 'Sut|baby', 'Sutteflasker|baby', 'Babymad|baby',
    'Hagesmække|baby', 'Babydyne og sengetøj|baby', 'Rejseseng|baby',
    'Babyalarm|baby', 'Barnestol|baby,child', 'Babybadekar|baby',
    'Børnenes medicin|baby,child', 'Børnesolcreme|baby,child', 'UV-tøj til børn|baby,child',
    'Badevinger eller svømmevest|baby,child',
    'Solhat til børn|baby,child', 'Badetøj til børn|baby,child',
    'Badebleer|baby', 'Legetøj og krammedyr|baby,child',
    'Tegnegrej|child', 'Underholdning til børn|child',
    'Autostol|baby,child', 'Ekstra børnetøj|baby,child'
  ]},
  { id: 'pet', title: 'Kæledyr', icon: '♧', items: [
    'Kæledyrspas og vaccinationspapirer|pet', 'Transportbur|pet', 'Snor og sele|pet',
    'Foder og godbidder|pet', 'Mad- og vandskål|pet', 'Hømhømposer|pet',
    'Medicin til kæledyr|pet', 'Tæppe til kæledyr|pet'
  ]},
  { id: 'outdoor', title: 'Friluft & aktiviteter', icon: '⌁', items: [
    'Vandrerygsæk|hiking,backpacking', 'Vandrestave|hiking', 'Rutebeskrivelse og offlinekort|hiking',
    'Drikkesystem|hiking', 'Myggenet|camping,backpacking', 'Sovepose|camping,backpacking',
    'Liggeunderlag|camping', 'Telt|camping', 'Lagenpose|backpacking',
    'Turhåndklæde|hiking,backpacking', 'Multiværktøj|hiking,camping',
    'Vandrensning|hiking,backpacking', 'Tørresnor og klemmer|camping,backpacking',
    'Yogamåtte|yoga', 'Sportsudstyr|summer,active',
    'Kikkert|hiking,cruise', 'Vaskemiddel til tøj|backpacking,camping,long',
    'Regnslag til rygsæk|hiking,backpacking', 'Turkøkken og brændstof|camping',
    'Spisegrej til turen|camping', 'Tændstikker eller lighter|camping'
  ]},
  { id: 'holidayhome', title: 'Feriebolig', icon: '⌂', items: [
    'Sengetøj|holidayhome,camping', 'Håndklæder|holidayhome,camping',
    'Toiletpapir|holidayhome,camping', 'Viskestykker og karklude|holidayhome',
    'Opvaskemiddel og opvasketabs|holidayhome', 'Køkkenrulle og servietter|holidayhome',
    'Affaldsposer|holidayhome,camping', 'Fryseposer og stanniol|holidayhome',
    'Kaffe, te og filtre|holidayhome', 'Salt og krydderier|holidayhome',
    'Rengøringsmidler|holidayhome'
  ]},
  { id: 'home', title: 'Inden du tager afsted', icon: '⌂', items: [
    'Lås døre og vinduer', 'Tjek afrejsetid og bagageregler', 'Tjek pas og indrejsekrav',
    'Aftal pasning af planter og kæledyr', 'Tøm køleskabet', 'Tag skraldet ud',
    'Skru ned for varmen', 'Sluk unødvendige apparater', 'Sæt leveringer på pause',
    'Giv en ekstranøgle til en du stoler på', 'Tjek mobilabonnement og roaming',
    'Download billetter og offlinekort', 'Tjek vaccinationsbehov',
    'Tjek vejrudsigten', 'Aftal at nogen holder øje med boligen',
    'Tjek risiko for vandspild og vandskader', 'Tjek alarmsystemet'
  ]},
  { id: 'custom', title: 'Mine egne ting', icon: '✎', items: [] }
];
