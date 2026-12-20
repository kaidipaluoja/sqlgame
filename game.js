const schema = {
    zones: [
        ['id', 'PK'],
        ['name', 'ala nimi'],
    ],
    sensors: [
        ['id', 'PK'],
        ['zone_id', 'ala kood · FK'],
        ['pressure', 'rõhk'],
        ['status', 'seisund'],
    ],
    trays: [
        ['id', 'PK'],
        ['zone_id', 'ala kood · FK'],
        ['plant', 'taim'],
        ['water_l', 'veevajadus liitrites'],
    ],
    parts: [
        ['id', 'PK'],
        ['model_id', 'mudeli ID · FK'],
        ['label', 'silt'],
        ['stock', 'laoseis'],
    ],
    part_models: [
        ['id', 'PK'],
        ['kind', 'osa liik'],
        ['diameter_mm', 'läbimõõt mm'],
    ],
    inventory: [
        ['item_id', 'PK · eseme ID'],
        ['qty', 'kogus'],
    ],
    valves: [
        ['id', 'PK'],
        ['zone_id', 'ala kood · FK'],
        ['diameter_mm', 'läbimõõt mm'],
        ['state', 'olek'],
    ],
};

const stages = [
    {
        title: 'Tuvasta kahjustatud alad',
        tag: 'DIAGNOSTIKA',
        text: 'Andurid saadavad korduvaid näite. Tõeline rike on rõhk alla 30 ning olek „leke“ või „ummistus“. Kanna rikked kaardile.',
        goal: 'Tagasta üks veerg zone_id, iga kahjustatud ala kood ainult üks kord.',
        tables: ['sensors', 'zones'],
        relation: 'sensors.zone_id → zones.id',
        hint: 'SELECT DISTINCT … FROM … WHERE … < … AND (… = … OR … = …);',
        expected:
            "SELECT DISTINCT zone_id FROM sensors WHERE pressure < 30 AND (status = 'leke' OR status = 'ummistus')",
        success: 'Rikked on kaardile märgitud. Põhi ja Ida vajavad vett.',
    },
    {
        title: 'Otsusta, kuhu pumbaga minna',
        tag: 'PÄÄSTEPLAAN',
        text: 'Varupumbaga jõuad päästa ühe rikkega ala. Leia, millisel kahest kahjustatud alast on taimede kogu veevajadus suurim.',
        goal: 'Tagasta ainult üks rida veergudega zone_id, taimekastide arv ja water_l summa. Arvesta ainult P ja I, sorteeri suurim ette ja piira tulemus ühe reaga.',
        tables: ['trays', 'zones'],
        relation: 'trays.zone_id → zones.id',
        hint: 'SELECT …, COUNT(*), SUM(…) FROM … WHERE … IN (… , …) GROUP BY … ORDER BY SUM(…) DESC LIMIT …;',
        expected:
            "SELECT zone_id, COUNT(*), SUM(water_l) FROM trays WHERE zone_id IN ('P', 'I') GROUP BY zone_id ORDER BY SUM(water_l) DESC LIMIT 1",
        success: 'Päästeplaan valmis. Vali tulemuse põhjal ala. Sõit maksab 2 akut.',
        choices: [
            ['P', 'Põhi (P)'],
            ['I', 'Ida (I)'],
            ['L', 'Lõuna (L)'],
            ['K', 'Keskus (K)'],
        ],
        correct: 'P',
        cost: 2,
    },
    {
        title: 'Leia ventiilile sobiv varuosa',
        tag: 'LADU',
        text: 'Põhja lekkiv ventiil P-1 vajab 16 mm liitmikku või tihendit. Tormikindla osa silt algab TORM. Vali ainult laos olemas olev osa.',
        goal: 'Ühenda parts ja part_models. Tagasta sobiva osa id ja label. Laoseis peab olema üle 0.',
        tables: ['parts', 'part_models'],
        relation: 'parts.model_id → part_models.id',
        hint: 'SELECT p.id, p.label FROM parts AS p INNER JOIN part_models AS m ON … WHERE p.label LIKE … AND m.diameter_mm = … AND m.kind IN (…) AND p.stock > …;',
        expected:
            "SELECT p.id, p.label FROM parts p INNER JOIN part_models m ON p.model_id = m.id WHERE p.label LIKE 'TORM%' AND m.diameter_mm = 16 AND m.kind IN ('tihend','liitmik') AND p.stock > 0",
        success: 'Sobiv varuosa leitud. Vali laost vajalik kood.',
        choices: [
            ['A17', 'A17'],
            ['B22', 'B22'],
            ['C31', 'C31'],
            ['D08', 'D08'],
            ['E11', 'E11'],
        ],
        correct: 'A17',
        cost: 1,
    },
    {
        title: 'Paki varuosa tööriistakotti',
        tag: 'VARUSTUS',
        text: 'Valisid laost A17. Lisa see oma digitaalsesse tööriistakotti, et saaksid ventiili parandada. Hoia alles mutrivõti TOOL ja kaitsekork CAP.',
        goal: 'Lisa inventory tabelisse üks uus rida item_id = A17 ja qty = 1.',
        tables: ['inventory', 'parts'],
        relation: 'inventory.item_id = parts.id varuosade puhul. TOOL ja CAP on tööriistad.',
        hint: 'INSERT INTO inventory (item_id, qty) VALUES (…, …);',
        change: "INSERT INTO inventory (item_id, qty) VALUES ('A17', 1)",
        inspect: 'SELECT * FROM inventory',
        success: 'Varuosa on kotis. Nüüd saad töötada ventiiliga.',
    },
    {
        title: 'Taasta veevarustus',
        tag: 'REMONT',
        text: 'Paigaldasid sobiva liitmiku. Anna juhtimissüsteemile käsk avada parandatud P-1 ventiil. Ida tuleb jätta suletuks.',
        goal: 'Muuda valves tabelis ainult ventiili P-1 state väärtuseks avatud. Säilita ülejäänud read.',
        tables: ['valves', 'zones'],
        relation: 'valves.zone_id → zones.id',
        hint: 'UPDATE valves SET state = … WHERE id = …;',
        change: "UPDATE valves SET state = 'avatud' WHERE id = 'P-1'",
        inspect: 'SELECT * FROM valves',
        success: 'Vesi voolab! Põhja ala neli taimekasti on päästetud.',
    },
    {
        title: 'Lõpeta remont ja korrasta varustus',
        tag: 'KONTROLL',
        text: 'Liitmik A17 on paigaldatud ja seda pole enam kotis. Eemalda kasutatud osa varustusest, et laoseis oleks korrektne ning saaksid missiooni lõpetada.',
        goal: 'Kustuta inventory tabelist ainult A17 rida. TOOL ja CAP peavad alles jääma ning P-1 ventiil peab olema avatud.',
        tables: ['inventory', 'valves'],
        relation: 'Tööriistakott ja ventiili olek kontrollitakse enne missiooni lõppu.',
        hint: 'DELETE FROM inventory WHERE item_id = …;',
        change: "DELETE FROM inventory WHERE item_id = 'A17'",
        inspect: 'SELECT * FROM inventory',
        success: 'Remondikanne korras. Missioon on lõpetatud!',
    },
];

const $ = (id) => document.getElementById(id);
const game = {
    step: 0,
    energy: 6,
    accepted: false,
    location: 'Juhtimiskeskus',
    faults: false,
    saved: false,
    finished: false,
    failed: false,
    event: 'Side loodud. Ootan andurite analüüsi.',
    wrong: new Set(),
};

function renderStatus() {
    $('energy').textContent = `${game.energy}/6`;
    $('battery').replaceChildren();
    for (let index = 0; index < 6; index++) {
        const segment = document.createElement('i');
        if (index < game.energy) segment.className = 'filled';
        $('battery').append(segment);
    }
    const progress = game.finished
        ? stages.length
        : game.step + (game.accepted && !stages[game.step].choices ? 1 : 0);
    $('progress').textContent = `${progress}/${stages.length}`;
    $('progress-bar').style.width = `${(100 * progress) / stages.length}%`;
    $('location').textContent = game.location;
    $('map').replaceChildren();
    for (const [id, name] of [
        ['P', 'Põhi'],
        ['I', 'Ida'],
        ['L', 'Lõuna'],
        ['K', 'Keskus'],
    ]) {
        const zone = document.createElement('div');
        const damaged = game.faults && ['P', 'I'].includes(id);
        const recovered = game.saved && id === 'P';
        zone.className = `zone${recovered ? ' saved' : damaged ? ' broken' : ''}${game.location === 'Põhi' && id === 'P' && !recovered ? ' selected' : ''}`;
        const status = recovered
            ? 'Veevarustus taastatud'
            : !game.faults
              ? 'Skannimata'
              : damaged
                ? 'Kastmine häiritud'
                : 'Töökorras';
        zone.innerHTML = `<span class="zone-symbol" aria-hidden="true">${recovered ? '✓' : damaged ? '⚠' : '✳'}</span><div><strong>${name} · ${id}</strong><small>${status}</small></div>`;
        $('map').append(zone);
    }
    try {
        const inventory =
            database.player.exec('SELECT item_id, qty FROM inventory ORDER BY item_id')[0]?.values || [];
        const names = { TOOL: 'mutrivõti', CAP: 'kaitsekork', A17: 'A17 liitmik' };
        $('inventory').textContent =
            `Varustus: ${inventory.map(([id, qty]) => `${names[id] || id} ×${qty}`).join(' · ') || 'tühi'}`;
    } catch (_error) {
        $('inventory').textContent = 'Varustus: tabel pole saadaval';
    }
    $('event-log').textContent = game.event;
}

function renderStage() {
    game.accepted = false;
    game.wrong.clear();
    const stage = stages[game.step];
    if (stage.change) database.applyReference(stage.change);
    $('step-number').textContent = `ETAPP ${String(game.step + 1).padStart(2, '0')} / 06`;
    $('step-tag').textContent = stage.tag;
    $('task-title').textContent = stage.title;
    $('task-text').textContent = stage.text;
    $('objective').replaceChildren();
    const label = document.createElement('strong');
    label.textContent = 'SINU ÜLESANNE';
    $('objective').append(label, document.createTextNode(stage.goal));
    $('schema').replaceChildren();
    for (const table of stage.tables) {
        const card = document.createElement('div');
        card.className = 'table-schema';
        const heading = document.createElement('strong');
        heading.textContent = table;
        card.append(heading);
        for (const [column, description] of schema[table]) {
            const row = document.createElement('span');
            const note = document.createElement('em');
            note.textContent = ` · ${description}`;
            row.append(column, note);
            card.append(row);
        }
        $('schema').append(card);
    }
    $('relation').textContent = stage.relation;
    $('hint-text').textContent = stage.hint;
    $('hint').open = false;
    $('hint').hidden = false;
    $('choices').hidden = true;
    $('next').hidden = true;
    $('next').textContent = game.step === stages.length - 1 ? 'Lõpeta missioon →' : 'Jätka →';
    $('sql').value = '';
    $('results').replaceChildren();
    $('result-count').textContent = 'Päringut pole tehtud';
    showFeedback('Käivita päring, et näha andmeid ja saada missiooni tagasisidet.', 'neutral');
    renderStatus();
}

function showFeedback(message, style) {
    $('feedback').textContent = message;
    $('feedback').className = `feedback ${style}`;
}

function showResults(results, changes) {
    $('results').replaceChildren();
    $('result-count').textContent = results.length
        ? `${results.reduce((total, result) => total + result.values.length, 0)} rida`
        : 'SQL käivitatud';
    for (const result of results) {
        const table = document.createElement('table');
        const header = table.createTHead().insertRow();
        for (const column of result.columns) {
            const cell = document.createElement('th');
            cell.textContent = column;
            cell.scope = 'col';
            header.append(cell);
        }
        const body = table.createTBody();
        for (const row of result.values) {
            const tr = body.insertRow();
            for (const value of row) tr.insertCell().textContent = value === null ? 'NULL' : String(value);
        }
        if (!result.values.length) table.createCaption().textContent = 'Tulemus on tühi.';
        $('results').append(table);
    }
    if (!results.length) $('result-count').textContent = `Viimati muudetud ridu: ${changes}`;
}

function showChoices(stage) {
    $('choices').replaceChildren();
    const label = document.createElement('p');
    label.textContent = game.step === 1 ? 'Kuhu suundud?' : 'Millise varuosa võtad?';
    $('choices').append(label);
    for (const [value, name] of stage.choices) {
        const button = document.createElement('button');
        button.textContent = name;
        button.className = 'secondary';
        button.disabled = game.wrong.has(value);
        button.addEventListener('click', () => makeChoice(stage, value));
        $('choices').append(button);
    }
    $('choices').hidden = false;
}

function makeChoice(stage, value) {
    if (!game.accepted || game.finished || game.failed) return;
    if (value !== stage.correct) {
        game.energy--;
        game.wrong.add(value);
        game.event = 'Vale valik kulutas ühe akupunkti.';
        if (game.energy < stage.cost) return finish(false);
        showFeedback(
            'See ei sobi päringu tulemusega. Kaotasid 1 akupunkti. Vaata tulemust ja vali uuesti.',
            'bad',
        );
        showChoices(stage);
        renderStatus();
        return;
    }
    if (game.energy < stage.cost) return finish(false);
    game.energy -= stage.cost;
    game.location = game.step === 1 ? 'Põhi' : 'Varuosade kapp';
    game.event = game.step === 1 ? 'Varupump suunatud Põhja. Akukulu 2.' : 'Valitud A17. Akukulu 1.';
    advance();
}

function allGameTablesMatch() {
    return Object.keys(schema).every((table) => database.tableMatches(`SELECT * FROM ${table}`));
}

function runSql() {
    if (game.finished || game.failed || !database.player) return;
    const sql = $('sql').value.trim();
    if (!sql) return showFeedback('Kirjuta enne käivitamist SQL-päring.', 'bad');
    hideSuggestions();
    const stage = stages[game.step];
    try {
        const { results, changes } = database.execute(sql);
        const correct = stage.expected
            ? database.matches(results[results.length - 1], stage.expected)
            : allGameTablesMatch();
        showResults(stage.change && !results.length ? database.player.exec(stage.inspect) : results, changes);
        game.accepted = correct;
        $('next').hidden = !correct || Boolean(stage.choices);
        $('choices').hidden = !correct || !stage.choices;
        if (correct) {
            showFeedback(stage.success, 'good');
            if (game.step === 0) game.faults = true;
            if (game.step >= 4) game.saved = true;
            if (stage.choices) showChoices(stage);
        } else {
            showFeedback(
                stage.change
                    ? 'SQL käivitus, kuid mänguandmed ei vasta veel ülesandele. Kontrolli sihtrida ja ülejäänud andmeid.'
                    : 'Päring käivitus. Tulemuse read või veerud ei vasta veel eesmärgile. Uuri andmeid või proovi teist päringut.',
                'neutral',
            );
            if (game.step === 4) game.saved = false;
        }
    } catch (error) {
        game.accepted = false;
        $('next').hidden = true;
        $('choices').hidden = true;
        $('results').replaceChildren();
        $('result-count').textContent = 'SQLite’i viga';
        showFeedback(`SQLite: ${error.message}. Paranda päring ja proovi uuesti.`, 'bad');
    }
    renderStatus();
}

function advance() {
    if (!game.accepted) return;
    game.step++;
    if (game.step === stages.length) return finish(true);
    if (game.step === 4 || game.step === 5) game.location = 'Põhi';
    renderStage();
}

function finish(success) {
    game.finished = success;
    game.failed = !success;
    document.body.classList.toggle('complete', success);
    $('mission-title').textContent = success
        ? 'Missioon täidetud. Klaasmaja on päästetud!'
        : 'Aku ei jätku missiooni lõpetamiseks';
    $('mission-description').textContent = success
        ? 'Taastasid Põhja kastmissüsteemi ja päästsid neli taimekasti. Ida ootab järgmist remonti. Hädaabipump töötab!'
        : 'Varupump ei jõua sihtkohta. Alusta uuesti ning kasuta päringute tulemusi aku säästmiseks.';
    $('step-number').textContent = success ? '6 / 6 ETAPPI LÄBITUD' : 'MISSIOON KATKES';
    $('task-title').textContent = success ? '✓ Päästemissioon õnnestus' : 'Missioon ebaõnnestus';
    $('task-text').textContent = success
        ? `Päästetud: 4 taimekasti. Taastatud veevajadus: 52 liitrit. Alles on ${game.energy} akupunkti.`
        : 'Proovi uuesti. Iga vale valik maksab ühe akupunkti.';
    $('objective').textContent = success
        ? 'Kõik kuus ülesannet on täidetud.'
        : 'Uuesti alustamiseks vajuta ülal nuppu.';
    $('hint').hidden = true;
    $('choices').hidden = true;
    $('next').hidden = true;
    $('run').disabled = true;
    $('sql').readOnly = true;
    $('clear').disabled = true;
    game.event = success ? 'Remont lõpetatud. Hädaabipump töötab.' : 'Missioon katkes.';
    renderStatus();
}

function resetGame() {
    if (!database.player) return;
    database.reset();
    Object.assign(game, {
        step: 0,
        energy: 6,
        accepted: false,
        location: 'Juhtimiskeskus',
        faults: false,
        saved: false,
        finished: false,
        failed: false,
        event: 'Side loodud. Ootan andurite analüüsi.',
    });
    document.body.classList.remove('complete');
    $('mission-title').textContent = 'Päästa kõige enam vett vajav kahjustatud ala';
    $('mission-description').textContent =
        'Torm rikkus kastmissüsteemi. Sul on üks varupump ja piiratud aku. Uuri andmebaasi, vali õige ala ning taasta veevarustus enne taimede närbumist.';
    $('run').disabled = false;
    $('clear').disabled = false;
    $('sql').readOnly = false;
    renderStage();
}

const hideSuggestions = enableAutocomplete($('sql'), $('suggestions'), runSql);
$('run').addEventListener('click', runSql);
$('next').addEventListener('click', advance);
$('clear').addEventListener('click', () => {
    $('sql').value = '';
    hideSuggestions();
    $('sql').focus();
});
$('reset').addEventListener('click', resetGame);

database
    .load()
    .then(() => {
        $('db-status').textContent =
            `SQLite ${database.player.exec('SELECT sqlite_version()')[0].values[0][0]} ühendatud`;
        $('run').disabled = false;
        renderStage();
    })
    .catch((error) => {
        $('db-status').textContent = 'Ühendus puudub';
        showFeedback(
            `Andmebaasi ei saanud avada: ${error.message}. Ava mäng veebiserveri kaudu ja värskenda lehte.`,
            'bad',
        );
    });
