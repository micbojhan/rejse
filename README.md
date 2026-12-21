# Pak & afsted

En selvstændig pakkeliste bygget med React og Vite. Den eksisterende `pakke-vue`-mappe bruges ikke.

Installér med `npm install`, start med `npm run dev`, og åbn `http://localhost:8000`. Siden gemmer automatisk valgte og pakkede ting, indkøb og egne punkter i browserens localStorage. Nulstil alt rydder også egne punkter og indkøbslisten. Data bliver i den pågældende browser og deles ikke mellem enheder. Brug samme adresse og port som tidligere for at beholde eksisterende valg: browserens localStorage er knyttet til adressen.

Vælg de relevante ting i bruttolisten. De vises derefter på “Vigtigt for mig”, hvor de kan markeres som pakket eller “Skal skaffes”. Fremgangen tæller kun valgte ting. Knappen “Skaffet” fjerner et punkt fra indkøbslisten uden at ændre, om det er pakket. Et fravalgt punkts pakke- og indkøbsmarkering gemmes og kommer frem igen, hvis punktet vælges på ny.

Ved opgradering kommer tidligere pakkede punkter, indkøbspunkter og egne ting automatisk med på den personlige liste. Alle punkter vises i deres kategori. Tjek altid aktuelle regler for bagage, indrejse og medicin hos de relevante myndigheder og rejseselskaber.

Beslægtede ting er samlet i undergrupper, f.eks. barbergrej, mundpleje og puslegrej. Hovedpunktet og underpunkterne kan pakkes og sættes på indkøbslisten hver for sig; de tæller hver især med i fremgangen og ændrer ikke hinandens markeringer. Symbolerne 👶, 🕺 og 💃 er vejledende og begrænser ikke, hvem der kan bruge punkterne.

Udvalgte punkter er mærket “Vigtigt” som en huskepåmindelse. Hvilke ting der faktisk er nødvendige, afhænger af rejsen og de rejsende.

Listen er samlet og bearbejdet ud fra den medfølgende CSV, de håndskrevne noter, de vedhæftede pakkelistebilleder og Spies-PDF samt inspiration fra bl.a. Spies, Klartilrejsen, Global Contact, Dansk Rejsehjælp, Bolius, Apotekeren, TUI, Jysk Rejsebureau, FDM Travel og Landal. Der er også hentet inspiration fra SmarterTravel, Eagle Creek, Lonely Planet, Pack Hacker, Culture Explorer og Tripidle; engelske punkter er oversat og overlappende forslag samlet. Apotekerens feriehuskeliste er gennemgået. TUI's dynamiske liste er undersøgt med udvalgte kombinationer for Mallorca og Bangkok, og Tripidle med fire rejseprofiler; andre valg kan give andre forslag. Listerne og kilderne kan ændre sig, og bruttolisten er ikke en garanti for at dække alle rejser eller alle kombinationer. Den medfølgende Egypten-PDF indeholdt ingen pakkepunkter.

Kør de automatiske logiktest med `npm test` og byg produktionsversionen med `npm run build` (Node.js 20.19+ eller 22.12+ kræves).
