# Projekti arendusreeglid

## Issue'd ja vastuvõtukriteeriumid

- Enne iga uue funktsiooni või veaparanduse arendamist loo GitHubis issue.
- Kirjelda probleemi, soovitud muudatust ja selle vajalikkust.
- Lisa konkreetsed, testitavad vastuvõtukriteeriumid.

## Connextra vorm ja veateated

- Sõnasta uute funktsioonide issue'd Connextra vormis: „Kasutajana soovin [tegevus], et [eesmärk].“
- Veateates kirjelda arusaadavalt, mis juhtus ja kuidas kasutaja saab jätkata.

## Duplikaatide kontroll

- Kontrolli enne issue loomist nii avatud kui ka suletud issue'sid.
- Enne programmeerimist kontrolli olemasolevat koodi ning kasuta sobivat olemasolevat lahendust.

## Tööharud

- Loo iga issue jaoks eraldi tööharu, näiteks `feature/sql-editor` või `fix/veateade`.
- Hoia `main` töötavana. Tee muudatused ja testid tööharus.

## Kinnitamine ja ühendamine

1. Veendu testides, et kõik vastuvõtukriteeriumid on täidetud.
2. Esita muudatused ülevaatamiseks ja kinnitamiseks.
3. Pärast kinnitust ühenda tööharu muudatused `main`-harusse ühe sisulise commit'ina (squash).
4. Saada commit GitHubi (`git push`).
5. Sulge issue ning viita vastavale commit'ile.
6. Kustuta lõpetatud tööharu.
