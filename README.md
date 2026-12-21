# Pak & afsted

En selvstændig pakkeliste bygget med React og Vite. Den eksisterende `pakke-vue`-mappe bruges ikke.

Installér med `npm install`, start med `npm run dev`, og åbn `http://localhost:8000`. Siden gemmer automatisk rejsevalg, afkrydsninger og egne punkter i browserens localStorage. Nulstil alt rydder også egne punkter og rejsevalg. Data bliver i den pågældende browser og deles ikke mellem enheder. Brug samme adresse og port som tidligere for at beholde eksisterende valg: browserens localStorage er knyttet til adressen.

Rejsetype og rejsedeltagere fremhæver relevante punkter; resten er stadig synlige og kan afkrydses nederst. Varigheden påvirker blandt andet overnatnings- og vasketing. Destinationen er en personlig huskeseddel og ændrer ikke anbefalingerne. Tjek altid aktuelle regler for bagage, indrejse og medicin hos de relevante myndigheder og rejseselskaber.

Listen er samlet og bearbejdet ud fra den medfølgende CSV og Spies-PDF samt inspiration fra bl.a. Spies, Klartilrejsen, Global Contact, Dansk Rejsehjælp og Bolius. TUI's filtervalg har inspireret rejseprofilen; TUI's dynamiske resultatliste var ikke tilgængelig som en komplet liste under gennemgangen. Den medfølgende Egypten-PDF indeholdt ingen pakkepunkter.

Kør de automatiske logiktest med `npm test` og byg produktionsversionen med `npm run build` (Node.js 20.19+ eller 22.12+ kræves).
