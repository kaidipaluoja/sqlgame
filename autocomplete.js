function enableAutocomplete(editor, menu, run) {
    const starters = [
        'SELECT',
        'INSERT INTO',
        'UPDATE',
        'DELETE FROM',
        'WITH',
        'PRAGMA',
        'EXPLAIN',
        'CREATE',
        'ALTER',
        'DROP',
        'BEGIN',
        'COMMIT',
        'ROLLBACK',
    ];
    const terms = [
        'SELECT',
        'FROM',
        'DISTINCT',
        'WHERE',
        'AND',
        'OR',
        'IN',
        'LIKE',
        'ORDER BY',
        'ASC',
        'DESC',
        'LIMIT',
        'INNER JOIN',
        'JOIN',
        'ON',
        'COUNT()',
        'SUM()',
        'GROUP BY',
        'HAVING',
        'AS',
        'VALUES',
        'SET',
        'INSERT INTO',
        'UPDATE',
        'DELETE FROM',
        'NOT',
        'NULL',
        'IS',
        'BETWEEN',
        'UNION',
        'RETURNING',
        'zones',
        'sensors',
        'trays',
        'part_models',
        'parts',
        'inventory',
        'valves',
        'id',
        'zone_id',
        'name',
        'pressure',
        'status',
        'plant',
        'water_l',
        'kind',
        'diameter_mm',
        'model_id',
        'label',
        'stock',
        'item_id',
        'qty',
        'state',
    ];
    let active = 0;
    let options = [];
    let start = 0;
    let end = 0;

    function hide() {
        menu.hidden = true;
        options = [];
    }

    function highlight() {
        [...menu.children].forEach((button, index) => {
            button.setAttribute('aria-selected', String(index === active));
        });
    }

    function choose(index) {
        const option = options[index];
        if (!option) return;
        const suffix = option.endsWith('()') ? '' : ' ';
        editor.setRangeText(option + suffix, start, end, 'end');
        if (option.endsWith('()'))
            editor.setSelectionRange(editor.selectionStart - 1, editor.selectionStart - 1);
        hide();
        editor.focus();
    }

    function show() {
        const before = editor.value.slice(0, editor.selectionStart);
        // Paku märksõnu ainult väljaspool ülakomadega tekstiväärtusi.
        if ((before.match(/'/g) || []).length % 2 !== 0) return hide();
        const prefix = before.match(/[a-z_][a-z_0-9]*$/i)?.[0] || '';
        if (!prefix) return hide();
        start = editor.selectionStart - prefix.length;
        end = editor.selectionStart;
        const atStatementStart = !before.slice(0, start).split(';').pop().trim();
        options = (atStatementStart ? starters : terms)
            .filter(
                (word) =>
                    word.toLowerCase().startsWith(prefix.toLowerCase()) &&
                    word.toLowerCase() !== prefix.toLowerCase(),
            )
            .slice(0, 7);
        if (!options.length) return hide();
        active = 0;
        menu.replaceChildren();
        options.forEach((option, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('role', 'option');
            button.textContent = option;
            button.addEventListener('mousedown', (event) => event.preventDefault());
            button.addEventListener('click', () => choose(index));
            menu.append(button);
        });
        menu.hidden = false;
        highlight();
    }

    editor.addEventListener('input', show);
    editor.addEventListener('blur', hide);
    editor.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === 'Enter') {
            event.preventDefault();
            hide();
            run();
            return;
        }
        if (menu.hidden) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            active = (active + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
            highlight();
        } else if (event.key === 'Tab' || event.key === 'Enter') {
            event.preventDefault();
            choose(active);
        } else if (event.key === 'Escape') hide();
    });
    return hide;
}
