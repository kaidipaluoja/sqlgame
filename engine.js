/* Kõik päringud käivitatakse mängija enda SQLite'i andmebaasis. */
const database = {
    SQLite: null,
    seed: '',
    player: null,
    reference: null,

    async load() {
        const [SQLite, response] = await Promise.all([
            initSqlJs({ locateFile: (filename) => `vendor/${filename}` }),
            fetch('andmed.sql'),
        ]);
        if (!response.ok) throw new Error('Algandmete laadimine ebaõnnestus.');
        this.SQLite = SQLite;
        this.seed = await response.text();
        this.reset();
    },

    reset() {
        this.player?.close();
        this.reference?.close();
        this.player = new this.SQLite.Database();
        this.reference = new this.SQLite.Database();
        this.player.run(this.seed);
        this.reference.run(this.seed);
    },

    execute(sql) {
        const results = [];
        for (const statement of this.player.iterateStatements(sql)) {
            const values = [];
            while (statement.step()) values.push(statement.get());
            const columns = statement.getColumnNames();
            if (columns.length) results.push({ columns, values });
        }
        return { results, changes: this.player.getRowsModified() };
    },

    // Veergude pealkirjad võivad erineda. Võrdleme väärtusi koos kordustega.
    sameRows(actual, expected) {
        const normalized = (result) => result.values.map((row) => JSON.stringify(row)).sort();
        return Boolean(
            actual &&
            expected &&
            actual.columns.length === expected.columns.length &&
            JSON.stringify(normalized(actual)) === JSON.stringify(normalized(expected)),
        );
    },

    matches(result, sql) {
        return this.sameRows(result, this.reference.exec(sql)[0]);
    },

    tableMatches(sql, referenceSql = sql) {
        try {
            return this.sameRows(this.player.exec(sql)[0], this.reference.exec(referenceSql)[0]);
        } catch (_error) {
            return false;
        }
    },

    applyReference(sql) {
        this.reference.run(sql);
    },
};
