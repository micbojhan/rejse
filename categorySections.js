import { homePreparationSuggestions } from './preDepartureChecklist.js';

export const categorySections = {
  documents: [
    { title: 'Identitet og indrejse', items: ['Pas', 'ID-kort', 'Visum og indrejsetilladelse', 'Kørekort', 'Studiekort', 'MitID', 'Kopier af rejsedokumenter', 'Pasfotos'] },
    { title: 'Billetter og forsikring', items: ['Billetter og reservationer', 'Rejseplan', 'Rejseforsikring', 'Gult og blåt sygesikringskort', 'Vaccinationskort'] },
    { title: 'Betaling og kontakt', items: ['Betaling og valuta', 'Pung eller pengebælte', 'Kontaktoplysninger', 'Nøgler'] },
    { title: 'Kort og vejvisning', items: ['Kort og rejseguide'] }
  ],
  work: [
    { title: 'Computer og udstyr', items: ['Computer eller tablet og oplader', 'Computertaske', 'Mobilt hotspot'] },
    { title: 'Arbejdskort og materialer', items: ['Visitkort', 'Adgangskort til arbejde', 'Firmabetalingskort', 'Præsentationsmateriale', 'Kuglepen og notesbog', 'Sæt autosvar på arbejdsmail'] },
    { title: 'Arbejdstøj', items: ['Pænt tøj', 'Jakkesæt', 'Slips'] }
  ],
  clothes: [
    { title: 'Undertøj og strømper', items: ['Undertøj', 'Strømper', 'Nattøj'] },
    { title: 'Overdele', items: ['T-shirts og toppe', 'Skjorter og bluser', 'Trøjer og fleece'] },
    { title: 'Bukser og kjoler', items: ['Bukser', 'Shorts', 'Kjole eller nederdel'] },
    { title: 'Pænt tøj og tilbehør', items: ['Pænt tøj', 'Jakkesæt', 'Slips', 'Bælte', 'Praktikuniform', 'Tøj der dækker skuldre og knæ'] },
    { title: 'Jakker og vejr', items: ['Tøj der passer til vejret', 'Jakker', 'Regntøj', 'Hue og handsker', 'Tørklæde eller sjal', 'Halsedisse', 'Solhat eller kasket'] },
    { title: 'Sport og ski', items: ['Sportstøj', 'Løbetøj', 'Gaiters', 'Skijakke og skibukser', 'Skiundertøj', 'Skihandsker', 'Skihue', 'Skihjelm', 'Skibriller'] },
    { title: 'Badetøj', items: ['Badetøj', 'Strandkjole'] },
    { title: 'Fodtøj', items: ['Sko og sandaler'] }
  ],
  toiletries: [
    { title: 'Tand- og mundpleje', items: ['Mundpleje'] },
    { title: 'Hårpleje', items: ['Shampoo', 'Balsam', 'Hårbørste eller kam', 'Hårtilbehør', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)', 'Hårtørrer eller glattejern'] },
    { title: 'Barbering', items: ['Barbergrej'] },
    { title: 'Ansigts- og kropspleje', items: ['Ansigtspleje', 'Cremer til kroppen', 'Læbepomade'] },
    { title: 'Duft og deodorant', items: ['Duft og deodorant'] },
    { title: 'Bad og hygiejne', items: ['Toilettaske', 'Sæbe', 'Vaskeklud', 'Badesvamp', 'Badekåbe', 'Håndsprit', 'Vådservietter', 'Lommetørklæder', 'Rejseflasker og beholdere', 'Sæbeetui'] },
    { title: 'Makeup og negle', items: ['Makeup og makeupfjerner', 'Spejl', 'Vatrondeller og vatpinde', 'Negleklipper og neglefil', 'Neglesæt 3-i-1', 'Neglesaks', 'Pincet', 'Neglelak og neglelakfjerner'] },
    { title: 'Linser og briller', items: ['Kontaktlinser og rensevæske', 'Briller'] },
    { title: 'Menstruation', items: ['Menstruationsprodukter'] },
    { title: 'Solpleje', items: ['Solcreme', 'Aftersun'] }
  ],
  health: [
    { title: 'Personlig medicin', items: ['Personlig medicin', 'Medicinliste', 'Medicinæske', 'Recepter og medicindokumentation', 'Håndkøbsmedicin', 'Vitaminer', 'Kosttilskud', 'Nikotinerstatning', 'Personlig sovemedicin'] },
    { title: 'Personlige hjælpemidler', items: ['Høreapparat', 'CPAP-maskine og tilbehør'] },
    { title: 'Smerter og førstehjælp', items: ['Smertestillende', 'Førstehjælpssæt', 'Lokalbedøvende middel', 'Øjenskyllevæske'] },
    { title: 'Allergi og forkølelse', items: ['Allergimedicin', 'Næsespray', 'Forkølelsesmedicin', 'Halstabletter', 'Middel mod forkølelsessår', 'Middel mod ørevokspropper'] },
    { title: 'Insekter og stik', items: ['Insektmiddel', 'Kløestillende middel', 'Flåtfjerner', 'Giftsuger'] },
    { title: 'Mave og væske', items: ['Medicin mod diarré', 'Håndkøbsmedicin til maven', 'Væskeerstatning'] },
    { title: 'Transport og højde', items: ['Medicin mod transportsyge', 'Medicin mod højdesyge'] },
    { title: 'Beskyttelse', items: ['Prævention', 'Mundbind'] }
  ],
  electronics: [
    { title: 'Telefon og computer', items: ['Mobiltelefon', 'Computer eller tablet og oplader', 'Mobilt hotspot'] },
    { title: 'Lyd og læsning', items: ['E-bogslæser', 'Høretelefoner', 'Små højttalere', 'MP3-afspiller'] },
    { title: 'Foto og lagring', items: ['Kamera og oplader', 'Fotoudstyr', 'Hukommelseskort', 'Hukommelseskortlæser', 'USB-stik', 'Ekstern SSD', 'Drone', 'Selfiestang'] },
    { title: 'Strøm og opladning', items: ['Strøm og opladning'] },
    { title: 'Lys, ur og sporing', items: ['Pandelampe eller lommelygte', 'Rejsevækkeur', 'Bagagetracker', 'Smartwatch', 'Løbeur / sportsur', 'Inde- og udendørstermometer (temperaturmåler)'] }
  ],
  handbag: [
    { title: 'Vigtige ting på rejsen', items: ['Pas', 'Billetter og boardingkort', 'Personlig medicin'] },
    { title: 'Telefon og opladning', items: ['Mobiltelefon', 'Høretelefoner', 'Powerbank', 'Opladerkabler', 'Mobilholder til flysæde'] },
    { title: 'Tasker og bagage', items: ['Kuffert eller rejsetaske', 'Lille rygsæk', 'Bagagetilbehør', 'Bæltetaske', 'Håndtaske', 'Lille skuldertaske (crossbody)', 'Computertaske', 'Foldbar indkøbstaske', 'Genlukkelig pose til væsker', 'Køletaske'] },
    { title: 'Mad og drikke', items: ['Drikkeflaske', 'Genanvendeligt krus', 'Vand til rejsen', 'Juice', 'Snacks'] },
    { title: 'Hvile og komfort', items: ['Nakkepude', 'Rejsepude', 'Tæppe', 'Ørepropper', 'Sovemaske', 'Rejsevifte eller rejseventilator', 'Varmeplaster'] },
    { title: 'Bøger og læsning', items: ['Bog eller magasin', 'E-bogslæser'] },
    { title: 'Spil og underholdning', items: ['Spillekort eller rejsespil', 'Krydsord', 'Sudoku', 'Strikketøj', 'Lille instrument'] },
    { title: 'Noter og personlige ting', items: ['Kuglepen og notesbog', 'Billeder af familie og venner', 'Gaver', 'Værdigenstande'] },
    { title: 'Tøj og tilbehør', items: ['Ekstra tøj i håndbagagen', 'Smykker og ur', 'Solbriller og tilbehør', 'Paraply', 'Tøjvask på rejsen', 'Lille sysæt', 'Saks', 'Fnugrulle', 'Pletfjerner', 'Rejsestrygejern', 'Rejsedamper', 'Skohorn', 'Sikkerhedsnåle'] },
    { title: 'Sikkerhed og papirer', items: ['Kvitteringsmappe', 'Rejselås til dør', 'Døralarm'] }
  ],
  beach: [
    { title: 'Badetøj og strandtøj', items: ['Badetøj', 'Strandkjole', 'Løs strandskjorte', 'Hawaiiskjorte', 'Hørskjorte', 'Shorts', 'Sarong', 'UV-trøje til voksne'] },
    { title: 'Fodtøj', items: ['Sandaler', 'Klipklapper', 'Badesko'] },
    { title: 'Solbeskyttelse', items: ['Solhat eller kasket', 'Solcreme', 'Aftersun', 'Solbriller og tilbehør'] },
    { title: 'Strandplads og håndklæder', items: ['Badehåndklæde', 'Solstol og strandplads', 'Strandtaske', 'Håndklædekort til hotellet'] },
    { title: 'Svømning og dykning', items: ['Svømmeudstyr', 'Snorkel og dykkermaske', 'Dykkerudstyr og logbog'] },
    { title: 'Vandtæt og badeleg', items: ['Vandtæt pose', 'Vandtæt mobilcover', 'Vandtæt pung', 'Strandbold', 'Oppusteligt badeudstyr'] },
    { title: 'Bøger og læsning', items: ['Bog eller magasin', 'E-bogslæser'] }
  ],
  winter: [
    { title: 'Varmt tøj', items: ['Varmt undertøj', 'Varm trøje', 'Fleece', 'Fleece-vest', 'Rullekrave'] },
    { title: 'Jakker og fodtøj', items: ['Varm jakke', 'Vinterjakke', 'Dunjakke', 'Vinterstøvler'] },
    { title: 'Hue, handsker og halstøj', items: ['Hue og handsker', 'Tørklæde eller sjal', 'Halsedisse'] }
  ],
  family: [
    { title: 'Pusling og pleje', items: ['Puslegrej', 'Babybadekar', 'Babyolie', 'Lusekam', 'Næsesuger', 'Børnemundpleje', 'Børnenes medicin', 'Babyshampoo', 'Babysæbe'] },
    { title: 'Mad og amning', items: ['Sut', 'Sutteflasker', 'Drikkekop til børn', 'Babymad', 'Hagesmække', 'Børnebestik', 'Barnestol', 'Brystpumpe', 'Ammeslag'] },
    { title: 'Søvn', items: ['Babydyne og sengetøj', 'Rejseseng', 'Babyalarm', 'Babytæppe', 'Vågelampe'] },
    { title: 'Transport og udflugter', items: ['Selepude', 'Barnevogn eller klapvogn', 'Bæresele', 'Autostol', 'Cykel til børn', 'Cykelhjelm til børn'] },
    { title: 'Børnetøj og ski', items: ['Ekstra børnetøj', 'Flyverdragt til børn', 'Skiudstyr til børn', 'Skisele til børn'] },
    { title: 'Sol og badning', items: ['Børnesolcreme', 'UV-tøj til børn', 'Solhat til børn', 'Solbriller til børn', 'Badetøj til børn', 'Badebleer', 'Blebadebukser', 'Badevinger eller svømmevest', 'Strandlegetøj'] },
    { title: 'Leg og underholdning', items: ['Børnebog', 'Børnehøretelefoner', 'Legetøj og krammedyr', 'Tegnegrej', 'Underholdning til børn', 'Håndholdt spillekonsol', 'Rejsedagbog til børn'] }
  ],
  pet: [
    { title: 'Papirer og medicin', items: ['Kæledyrspas og vaccinationspapirer', 'Forsikringsoplysninger til kæledyr', 'Medicin til kæledyr', 'Hundetegn'] },
    { title: 'Transport og gåtur', items: ['Transportbur', 'Snor og sele', 'Hømhømposer'] },
    { title: 'Mad og drikke', items: ['Foder og godbidder', 'Mad- og vandskål'] },
    { title: 'Hvile og leg', items: ['Tæppe til kæledyr', 'Hundekurv', 'Hundelegetøj', 'Kradsebræt'] },
    { title: 'Pleje', items: ['Pelsbørste'] }
  ],
  outdoor: [
    { title: 'Vandring og beklædning', items: ['Vandrerygsæk', 'Drybag', 'Vandrestave', 'Vandresko', 'Vandresandaler', 'Vandrebukser', 'Vandrestrømper', 'Regntøj', 'Solhat eller kasket'] },
    { title: 'Navigation og lys', items: ['Rutebeskrivelse og offlinekort', 'Kompas', 'Kikkert', 'Kortlomme', 'Pandelampe eller lommelygte'] },
    { title: 'Lejr og overnatning', items: ['Telt', 'Sovepose', 'Liggeunderlag', 'Lagenpose', 'Myggenet', 'Siddeunderlag', 'Foldestol', 'Lille skovl', 'Turhåndklæde', 'Hængekøje', 'Karabinhager', 'Teltlygte'] },
    { title: 'Mad og vand på turen', items: ['Drikkesystem', 'Drikkeflaske', 'Vandrensning', 'Termokande', 'Madbeholder', 'Turkøkken og brændstof', 'Spisegrej til turen', 'Tændstikker eller lighter', 'Ildstål', 'Optændingsblokke', 'Turmad', 'Snacks', 'Müsli', 'Peanutbutter'] },
    { title: 'Løb', items: ['Løbetøj', 'Løbeur / sportsur', 'Løbeudstyr'] },
    { title: 'Ski og sport', items: ['Skiudstyr', 'Sportsudstyr', 'Yogamåtte', 'Fodbold', 'Havespil'] },
    { title: 'Sikkerhed og reparation', items: ['Førstehjælpssæt', 'Insektmiddel', 'Solcreme', 'Sikkerhedsfløjte', 'Multiværktøj', 'Lommekniv', 'Reparationstape', 'Knæstøtte', 'Snor', 'Varmepude'] }
  ],
  holidayhome: [
    { title: 'Søvn og bad', items: ['Sengetøj', 'Pude', 'Gæsteseng', 'Håndklæder', 'Toiletpapir'] },
    { title: 'Klima og komfort', items: ['Inde- og udendørstermometer (temperaturmåler)'] },
    { title: 'Opvask og rengøring', items: ['Viskestykker og karklude', 'Opvaskemiddel og opvasketabs', 'Affaldsposer', 'Opvaske- og rengøringsgrej', 'Tøjvask på rejsen', 'Skyllemiddel', 'Bøjler'] },
    { title: 'Køkken og opbevaring', items: ['Køkkenrulle og servietter', 'Fryseposer og stanniol', 'Bagepapir', 'Køkkengrej', 'Elkedel', 'Brødrister', 'Toastjern', 'Kaffetragt', 'Kaffekande', 'AeroPress', 'Kaffekværn', 'Stempelkande', 'Tekande', 'Vinoplukker'] },
    { title: 'Mad og drikke', items: ['Kaffe, te og filtre', 'Salt og krydderier', 'Madolie', 'Mad til første måltid', 'Grillkul og optænding'] },
    { title: 'Bøger og læsning', items: ['Bog eller magasin', 'E-bogslæser'] },
    { title: 'Hygge og underholdning', items: ['Dug', 'Lyskæde', 'Stearinlys eller fyrfadslys', 'DVD-film', 'Brætspil'] }
  ],
  car: [
    { title: 'Kørekort og bilpapirer', items: ['Kørekort', 'Bilens registrerings- og forsikringspapirer', 'Vejafgifter og miljømærker'] },
    { title: 'Sikkerhed', items: ['Førstehjælpssæt', 'Refleksveste', 'Advarselstrekant'] },
    { title: 'Bil og reparation', items: ['Reservehjul og donkraft', 'Startkabler', 'Starthjælpsbatteri', 'Dækpumpe', 'Isskraber'] },
    { title: 'Under kørslen', items: ['GPS eller kørselsvejledning', 'Mobilholder til bilen', 'Billader', 'Opladerkabler', 'Affaldspose til bilen', 'Vådservietter'] },
    { title: 'Mad og komfort', items: ['Køletaske', 'Snacks', 'Vand til rejsen', 'Tæppe', 'Rejsepude'] }
  ],
  home: [
    { title: 'Rejse og indrejse', items: ['Tjek afrejsetid og bagageregler', 'Tjek pas og indrejsekrav', 'Tjek vaccinationsbehov', 'Oversæt oplysninger om allergier', 'Tjek transfer til hotellet', 'Tjek om hotellet udleverer badehåndklæder', 'Tjek regler for rejse med kæledyr', 'Tjek vejrudsigten', 'Tjek betingelser og dokumentér skader på lejebil'] },
    { title: 'Telefon og digitale ting', items: ['Tjek mobilabonnement og roaming', 'Rejsearrangørens app', 'Undgå ferieopslag på sociale medier', 'Oplad elektroniske enheder', 'Frigør plads til billeder på telefonen', 'Gem vigtige dokumenter digitalt', 'Download billetter og offlinekort', 'Download musik, podcasts og lydbøger'] },
    { title: 'Aftaler og post', items: ['Betal regninger', 'Aflys faste aftaler', 'Sæt leveringer på pause', 'Aftal tømning af postkasse'] },
    { title: 'Pasning og kontakt', items: ['Aftal pasning af planter og kæledyr', 'Aftal at nogen holder øje med boligen', 'Giv en ekstranøgle til en du stoler på', 'Giv rejseplan og kontaktoplysninger til en betroet person', 'Lav pasningsvejledning og sørg for foder til kæledyr'] },
    { title: 'Nøgler og pung', items: ['Fjern nøgler, du ikke skal bruge på ferien, fra nøglebundtet', 'Fjern ting, du ikke skal bruge på ferien, fra pungen'] },
    { title: 'Hjemmet før afrejse', items: ['Tøm køleskabet', 'Tag skraldet ud', ...homePreparationSuggestions.map(([, label]) => label), 'Opbevar værdigenstande sikkert derhjemme', 'Skru ned for varmen', 'Sluk unødvendige apparater', 'Sæt lys på timer', 'Tjek risiko for vandspild og vandskader', 'Tjek alarmsystemet', 'Lås døre og vinduer'] }
  ]
};
