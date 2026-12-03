// Run with Node and CHROME_BIN pointing to a Chromium headless shell.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { promisify } from 'node:util';

const root = new URL('../', import.meta.url);
const template = await readFile(new URL('resources/views/builder.blade.php', root), 'utf8');
const build = {
    race: 'Elf', subrace: 'Wood Elf', classes: [{ id: 'Ranger', sub: 'Gloom Stalker', level: 5 }],
    feats: { 'Ranger:4': 'Mobile' }, gear: { 'ring-1': 'Crusher’s Ring', ranged: 'Gontr Mael' },
};

function verifyConditions() {
    function choose(id, text) {
        document.getElementById(id).click();
        const button = [...document.querySelectorAll('#picker-list button')].find(el =>
            (el.querySelector('strong') ?? el).textContent === text);
        if (!button) throw Error('Missing option: ' + text);
        button.click();
    }
    function check(speed, ac, action, reactions) {
        const actual = [
            document.querySelector('.movement-total').textContent,
            document.querySelector('#derived-stats strong').textContent,
            document.querySelector('#resources .resource').textContent,
            [...document.querySelectorAll('#resources .resource')].find(el => el.textContent.startsWith('Реакция')).textContent,
        ];
        const expected = [speed, String(ac), action, 'Реакция' + reactions];
        if (actual.some((value, i) => value !== expected[i])) throw Error(JSON.stringify({actual, expected}));
    }
    try {
        document.getElementById('gear-head').click();
        const search = document.getElementById('picker-search');
        const visibleNames = () => [...document.querySelectorAll('#picker-list .option-copy strong')].map(el => el.textContent);
        const allNames = visibleNames();
        if (search.value || allNames.length !== 102) throw Error('Incomplete head slot');
        for (const query of ['балд', 'baldur', 'несуществующийпредмет', '']) {
            search.value = query;
            search.dispatchEvent(new Event('input', { bubbles: true }));
            const names = visibleNames();
            if (!query && names.join('|') !== allNames.join('|')) throw Error('Clearing search lost items');
            if (query === 'несуществующийпредмет' && names.length) throw Error('Unexpected results');
            if (['балд', 'baldur'].includes(query) && !names.includes('Шлем Балдурана')) throw Error('Partial search failed');
        }
        document.getElementById('close-picker').click();
        check('16,5 м', 10, 'Действие1', 1);
        choose('movement-effect', 'Ускорение');
        check('25,5 м', 12, 'Действие2', 1);
        choose('movement-effect', 'Замедление');
        check('8,25 м', 8, 'Действие или бонусное действие1', 0);
        choose('movement-effect', 'Убрать временный эффект');
        check('16,5 м', 10, 'Действие1', 1);
        choose('movement-effect', 'Небесное ускорение');
        check('25,5 м', 12, 'Действие2', 1);
        choose('gear-ranged', 'Снять предмет');
        check('16,5 м', 10, 'Действие1', 1);
        choose('class-0', 'Волшебник');
        choose('subclass-0', 'Песнь клинка');
        choose('gear-main', 'Фалар Алуве');
        choose('movement-effect', 'Песнь клинка');
        check('16,5 м', 13, 'Действие1', 1);
        document.getElementById('decrease-0').click();
        check('16,5 м', 12, 'Действие1', 1);
        for (let level = 4; level < 9; level++) document.getElementById('increase-0').click();
        check('16,5 м', 14, 'Действие1', 1);
        choose('gear-off', 'Щит');
        check('13,5 м', 12, 'Действие1', 1);
        choose('gear-hands', 'Перчатки ловкости');
        function checkSpellBonus(value) {
            const bonuses = [...document.querySelectorAll('#resources .resource')].map(el => el.textContent);
            if (!bonuses.includes('Атаки заклинаниями+' + value)) throw Error('Incorrect spell attack bonus: ' + bonuses);
        }
        checkSpellBonus(1);
        choose('gear-main', 'Маркохешкир');
        checkSpellBonus(2);
        choose('gear-hands', 'Снять предмет');
        checkSpellBonus(1);
        document.getElementById('gear-head').click();
        const shadow = [...document.querySelectorAll('#picker-list .option-copy')].find(el => el.querySelector('strong').textContent === 'Тень Мензоберранзана');
        if (!shadow?.textContent.includes('невидимым')) throw Error('Missing picker description');
        shadow.closest('button').click();
        if (!document.getElementById('item-detail').textContent.includes('невидимым')) throw Error('Missing equipped description');
        choose('gear-head', 'Обруч теневых чар');
        if (!document.getElementById('item-detail').textContent.includes('в затенении')) throw Error('Missing Shadespell condition');
        choose('gear-cloak', 'Мантия Святого Воина');
        const card = document.querySelector('#item-detail .ability-card');
        if (!card?.querySelector('img') || !['Заклинание', '1d4', '9 м', 'Цена: Действие', 'Откат: Короткий отдых'].every(text => card.textContent.includes(text))) throw Error('Incomplete item ability card');
        choose('gear-amulet', 'Амулет туманного шага');
        const teleport = document.querySelector('#item-detail .ability-card');
        if (!teleport?.textContent.includes('Бонусное действие') || !teleport.textContent.includes('выбранную точку')) throw Error('Incorrect teleport card');
        document.body.textContent = 'CONDITIONS_PASS';
    } catch (error) {
        document.body.textContent = 'CONDITIONS_FAIL ' + error.message;
    }
}

const html = template.replace('</head>', () => `<script>
    localStorage.setItem('bg3-builder.v1', JSON.stringify(${JSON.stringify(build)}));
    document.addEventListener('DOMContentLoaded', ${verifyConditions.toString()});
</script></head>`);
const server = createServer(async (req, res) => {
    if (req.url === '/') return res.end(html);
    if (/^\/assets\/[\w-]+\.(js|css)$/.test(req.url)) {
        try {
            const bytes = await readFile(new URL('public' + req.url, root));
            res.setHeader('Content-Type', req.url.endsWith('.js') ? 'text/javascript' : 'text/css');
            return res.end(bytes);
        } catch { /* Report a missing asset as HTTP 404. */ }
    }
    res.writeHead(404).end();
});
assert.ok(process.env.CHROME_BIN, 'Set CHROME_BIN to the headless shell executable');
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
    const { stdout } = await promisify(execFile)(process.env.CHROME_BIN, ['--headless', '--disable-gpu', ...process.argv.slice(2),
        '--host-resolver-rules=MAP bg3.wiki ~NOTFOUND', '--dump-dom', 'http://127.0.0.1:' + server.address().port],
        { timeout: 30000, windowsHide: true });
    assert.match(stdout, /<body>CONDITIONS_PASS<\/body>/, stdout.match(/<body>CONDITIONS_FAIL[^<]*/)?.[0]);
    console.log('Condition previews passed.');
} finally {
    server.close();
}
