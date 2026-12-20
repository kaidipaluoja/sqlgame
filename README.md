# Klaasmaja 07

**Mängi brauseris:** [https://kaidipaluoja.github.io/sqlgame/](https://kaidipaluoja.github.io/sqlgame/)

## Mängu idee

Torm kahjustas kasvuhoone kastmissüsteemi. Mängijal on üks varupump, tööriistakott ja kuus akupunkti. Eesmärk on selgitada välja rikkega alad, päästa suurima veevajadusega ala, valida sobiv varuosa ning taastada kastmine. Vale sihtkoha või varuosa valik kulutab ühe akupunkti. Õigesse piirkonda sõit maksab kaks ja varuosa toomine ühe akupunkti.

## Mängujuhend

1. Loe ekraanil olevat ülesannet, tabelite ja veergude kirjeldusi ning võimalikke seoseid.
2. Kirjuta oma SQL-päring SQL-terminali. Vajuta **Käivita SQL** või **Ctrl+Enter**. Võid vabalt katsetada ja uurida ka muid andmeid.
3. Automaattäide pakub märksõnu ja tabelinimesid. Vali soovitus nooleklahvidega ja kinnita Tab-klahviga. Kui jääd hätta, ava **Vajan SQL-vihjet**.
4. Vaata päringu tegelikku vastust. Kui SQL-is on viga, saad SQLite'i veateate ja võid uuesti proovida. Õige tulemuse korral märgitakse rikked kaardile, avaneb valik või jätkamisnupp.
5. Kasuta päringu infot ala ja varuosa valimiseks. Seejärel lisa osa varustusse, ava õige ventiil ning eemalda kasutatud osa varustusest.
6. Missioon on edukas, kui kõik kuus etappi on läbitud ja Põhja ala veevarustus taastatud. Kui aku saab otsa, alusta uuesti. Nupp **Alusta uuesti** taastab ka andmebaasi algseisu.

## Andmebaas ja käivitamine

Mäng kasutab **SQLite 3.49.1**, mis töötab brauseris WebAssembly kaudu (sql.js 1.13.0). Igal mängijal on oma ajutine andmebaas. Päringuid käivitatakse päriselt ning tulemust kontrollitakse oodatud ridade või andmebaasi soovitud seisundi järgi. Veerunimede aliased ja erinevad sama tulemuseni jõudvad SQL-lahendused on lubatud.

Käivita kohalikult Node.js-iga (versioon 18 või uuem):

```sh
node serve.cjs
```

Ava [http://127.0.0.1:8080](http://127.0.0.1:8080). Võid kasutada ka muud staatilist veebiserverit. Kõik vajalikud SQLite'i failid on kaasas `vendor/` kaustas, andmed failis `andmed.sql`.

## 18 kohustuslikku SQL-i võimalust

| Etapp | SQL-i võimalused (ülesande punktid) | Kasutus mängus |
| --- | --- | --- |
| 1. Tuvasta kahjustatud alad | 1 SELECT, 2 FROM, 3 DISTINCT, 4 WHERE, 5 võrdlused, 6 AND, 7 OR | Tuvastatakse madala rõhuga lekkivad või ummistunud alad; korduvad andurinäidud eemaldatakse. |
| 2. Otsusta, kuhu pumbaga minna | 8 IN, 10 ORDER BY, 11 LIMIT, 13 COUNT, 14 SUM, 15 GROUP BY | Leitakse kahe rikkega ala hulgast suurima kogu veevajadusega ala ning loendatakse selle taimekastid. |
| 3. Leia ventiilile sobiv varuosa | 9 LIKE, 12 INNER JOIN, 5 võrdlused, 6 AND, 8 IN | Mudeli ja laotabeli põhjal leitakse sobiva mõõdu, liigi, sildi ja laoseisuga varuosa. |
| 4. Paki varuosa tööriistakotti | 16 INSERT | Lisatakse valitud varuosa mängija varustusse. |
| 5. Taasta veevarustus | 17 UPDATE, 4 WHERE | Avatakse ainult parandatud ventiil P-1. |
| 6. Lõpeta remont | 18 DELETE, 4 WHERE | Eemaldatakse ainult paigaldatud varuosa A17. |

## Läbimängimise test

Allolevad pildid näitavad AI abil tehtud brauseritesti käigus päriselt mängitud kuut etappi. Oma kaitsmiseks mängi mäng samuti läbi ja selgita, kuidas iga SQL-päring töötab.

1. [Mängu algus](pildid/01-algus.png) – eesmärk, algne aku ja diagnoosimata kaart.
2. [Etapp 1](pildid/02-etapp-1.png) – DISTINCT eemaldab korduvad rikked; kaart näitab kahjustatud alasid.
3. [Etapp 2](pildid/03-etapp-2.png) – COUNT ja SUM annavad suurima veevajadusega ala; tulemus aitab valida sihtkoha.
4. [Etapp 3](pildid/04-etapp-3.png) – JOIN ühendab varuosa ja selle mudeli andmed, LIKE aitab leida tormikindla osa.
5. [Etapp 4](pildid/05-etapp-4.png) – INSERT lisab liitmiku tööriistakotti.
6. [Etapp 5](pildid/06-etapp-5.png) – UPDATE avab parandatud ventiili ja kaart muutub roheliseks.
7. [Etapp 6](pildid/07-etapp-6.png) – DELETE eemaldab kasutatud osa; muud tööriistad jäävad alles.
8. [Missioon täidetud](pildid/08-voitsid.png) – kõik kuus etappi on läbitud, neli taimekasti päästetud.
