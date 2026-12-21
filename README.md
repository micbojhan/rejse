# Pak & afsted

En selvstændig pakkeliste bygget med React og Vite. Den eksisterende `pakke-vue`-mappe bruges ikke.

Installér med `npm install`, start med `npm run dev`, og åbn `http://localhost:8000`. Siden gemmer automatisk valgte og pakkede ting, indkøb og egne punkter i browserens localStorage. Nulstil alt rydder også egne punkter og indkøbslisten. Data bliver i den pågældende browser og deles ikke mellem enheder. Brug samme adresse og port som tidligere for at beholde eksisterende valg: browserens localStorage er knyttet til adressen.

Vælg de relevante ting i bruttolisten. De vises derefter på “Vigtigt for mig”, hvor de kan markeres som pakket eller “Skal skaffes”. Fremgangen tæller kun valgte ting. Knappen “Skaffet” fjerner et punkt fra indkøbslisten uden at ændre, om det er pakket. Et fravalgt punkts pakke- og indkøbsmarkering gemmes og kommer frem igen, hvis punktet vælges på ny.

I bruttolisten kan positive filtre fremhæve forslag til rejsetyper, løb og hvem der skal med. “Solting” fremhæver sol- og strandudstyr, mens “Fra mine billeder” fremhæver de tidligere aflæste punkter fra de håndskrevne billeder samt deres overordnede punkter. De fem CSV-filtre under “Særlige lister” svarer til hver sin tekstkolonne i den medfølgende rejseliste; sammensatte celler er omsat til eksisterende punkter, og kolonneoverskrifter og regnearkstal er udeladt. Negative filtre flytter bestemte emner, f.eks. børn, vandring eller ski, ned blandt de øvrige punkter. De kan bruges alene eller kombineres med positive filtre, og fravalg overstyrer fremhævning, også fra billed- og CSV-filtrene. Person- og emneinddelingen er vejledende; nogle ting kan også bruges til andre formål. Ved hver knap vises antal for filteret alene; ved flere valg vises også det samlede antal. Hovedpunkter, underpunkter og egne punkter tæller hver især med, og egne punkter nedtones ikke. Ved aktive filtre vises forslagene øverst og øvrige punkter samlet nederst; begge lister bevarer kategorierne, og øvrige punkter er nedtonede, men stadig synlige og valgbare. Filtrene ændrer ikke dine valg og nulstilles ved genindlæsning; “Alle” rydder både positive og negative filtre.

Under “Emner” kan de samme emner som i de negative filtre også vælges positivt, f.eks. kun børn og baby, løb, foto eller arbejde. Det positive arbejdsemne medtager også computerudstyr, mens det negative kun nedtoner særlige arbejdspunkter. Rejsetypen “Forretningsrejse” fremhæver desuden almindelige rejseting og relevant udstyr. Der er også rejsetyper til fjernarbejde, håndbagage, familie og camping. Kombineres positive emner, fremhæves punkter fra hvert emne; negative filtre har fortsat forrang. Vurder især medicin og førstehjælp individuelt, selv hvis emnet nedtones. Håndbagagefilteret er en huskeliste, ikke en kontrol af reglerne: tjek kravene hos flyselskab og lufthavn.

Tryk på hjertet i bruttolisten for at gøre et punkt supervigtigt. Det tilføjes samtidig til “Vigtigt for mig”, hvor hjertet også vises og kommer med på print. Fjernes hjertet, er punktet stadig valgt; fravælges punktet helt, fjernes hjertet. Hjerter gemmes i browseren og ryddes ved nulstilling.

Når der endnu ikke findes en gemt liste i browseren, forudfyldes “Vigtigt for mig” med punkterne og hjerterne fra den personlige PDF. Eksisterende gemte valg bevares. Ændringer gemmes løbende, og “Nulstil alt” rydder listen i stedet for at gendanne forudvalget.

“Print Vigtigt for mig” åbner browserens udskriftsdialog med de valgte punkter, deres pakkemarkeringer og eventuelle “Skal skaffes”-markeringer, uanset hvilken liste der vises.

Ved opgradering kommer tidligere pakkede punkter, indkøbspunkter og egne ting automatisk med på den personlige liste. Alle punkter vises i deres kategori. Tjek altid aktuelle regler for bagage, indrejse og medicin hos de relevante myndigheder og rejseselskaber.

Beslægtede ting er samlet i undergrupper, f.eks. barbergrej, mundpleje og puslegrej. Hovedpunktet og underpunkterne kan pakkes og sættes på indkøbslisten hver for sig; de tæller hver især med i fremgangen og ændrer ikke hinandens markeringer. Symbolerne 👶, 🕺 og 💃 er vejledende og begrænser ikke, hvem der kan bruge punkterne.

Udvalgte punkter er mærket “Vigtigt” som en huskepåmindelse. Hvilke ting der faktisk er nødvendige, afhænger af rejsen og de rejsende.

Listen er samlet og bearbejdet ud fra den medfølgende CSV, de håndskrevne noter, de vedhæftede pakkelistebilleder og Spies-PDF samt inspiration fra bl.a. Spies, Klartilrejsen, Global Contact, Dansk Rejsehjælp, Bolius, Apotekeren, TUI, Jysk Rejsebureau, FDM Travel og Landal. Der er også hentet inspiration fra SmarterTravel, Eagle Creek, Lonely Planet, Pack Hacker, Culture Explorer og Tripidle; engelske punkter er oversat og overlappende forslag samlet. Apotekerens feriehuskeliste er gennemgået. TUI's dynamiske liste er undersøgt med udvalgte kombinationer for Mallorca og Bangkok, og Tripidle med fire rejseprofiler; andre valg kan give andre forslag. Listerne og kilderne kan ændre sig, og bruttolisten er ikke en garanti for at dække alle rejser eller alle kombinationer. Den medfølgende Egypten-PDF indeholdt ingen pakkepunkter.

Kør de automatiske logiktest med `npm test` og byg produktionsversionen med `npm run build` (Node.js 20.19+ eller 22.12+ kræves).
