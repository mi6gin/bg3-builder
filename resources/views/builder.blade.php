<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#141115">
    <title>BG3 Билдер — конструктор персонажа</title>
    <link rel="stylesheet" href="assets/builder.css">
    <script src="assets/catalog.js" defer></script>
    <script src="assets/equipment-thumbnails.js" defer></script>
    <script src="assets/equipment.js" defer></script>
    <script src="assets/wiki-equipment.js" defer></script>
    <script src="assets/portrait-presets.js" defer></script>
    <script src="assets/portrait.js" defer></script>
    <script src="assets/builder.js" defer></script>
</head>
<body>
    <header class="topbar">
        <div class="shell bar-inner">
            <div class="brand"><span class="sigil" aria-hidden="true">✦</span><span>BG3 <b>Билдер</b></span></div>
            <a class="wiki-link" href="https://bg3.wiki/" target="_blank" rel="noopener">BG3 Wiki</a>
        </div>
    </header>
    <main class="shell">
        <div class="page-title">
            <div><h1>Конструктор персонажа</h1><p>Baldur’s Gate 3</p></div>
            <div class="page-actions"><span id="save-status" role="status">Сохранение в браузере</span><button class="quiet" id="reset" type="button">Сбросить билд</button></div>
        </div>
        <div class="workspace">
            <aside class="character">
                <section class="panel profile" aria-labelledby="character-title">
                    <h2 class="sr-only" id="character-title">Персонаж</h2>
                    <div class="level-row">
                        <div><span class="label">Общий уровень</span><div class="level-number"><strong id="total-level">1</strong><span> / 12</span></div></div>
                        <div class="ladder" id="level-ladder" aria-hidden="true"></div>
                    </div>
                    <div class="portrait"><canvas id="portrait-art" width="720" height="560" role="img" aria-label="Иллюстрация персонажа"></canvas></div>
                    <div class="lineage"><div><span class="label">Раса</span><div id="race-picker"></div></div><div><span class="label">Подраса</span><div id="subrace-picker"></div></div></div>
                    <div class="appearance">
                        <fieldset class="portrait-gender">
                            <legend class="label">Пол</legend>
                            <div class="gender-options">
                                <label><input name="portrait-gender" id="gender-male" type="radio" value="male"><span>Мужской</span></label>
                                <label><input name="portrait-gender" id="gender-female" type="radio" value="female"><span>Женский</span></label>
                            </div>
                        </fieldset>
                        <div id="portrait-looks" hidden></div>
                    </div>
                </section>
                <section class="panel" aria-labelledby="abilities-title">
                    <div class="section-head"><h2 id="abilities-title"><span aria-hidden="true">◇</span> Характеристики</h2><span class="count">База → итог</span></div>
                    <div class="scores" id="scores"></div>
                    <div class="derived" id="derived-stats"></div>
                </section>
            </aside>
            <div class="details">
                <section class="panel" aria-labelledby="gear-title">
                    <div class="section-head"><h2 id="gear-title"><span aria-hidden="true">✧</span> Экипировка</h2><span class="count" id="gear-count"></span></div>
                    <div class="gear-grid" id="gear"></div>
                    <div class="item-detail" id="item-detail" hidden></div>
                </section>
                <section class="panel" aria-labelledby="classes-title">
                    <div class="section-head"><h2 id="classes-title"><span aria-hidden="true">⚔</span> Классы и подклассы</h2><button class="quiet add" id="add-class" type="button">＋ Класс</button></div>
                    <div class="classes" id="classes"></div>
                </section>
                <section class="panel" aria-labelledby="feats-title">
                    <div class="section-head"><h2 id="feats-title"><span aria-hidden="true">✶</span> Черты</h2><span class="count" id="feat-count"></span></div>
                    <div id="feats"></div>
                </section>
                <section class="panel" aria-labelledby="resources-title">
                    <div class="section-head"><h2 id="resources-title"><span aria-hidden="true">✦</span> Ресурсы</h2></div>
                    <div id="resources"></div>
                </section>
                <section class="panel" aria-labelledby="bonuses-title">
                    <div class="section-head"><h2 id="bonuses-title"><span aria-hidden="true">☾</span> Расовые бонусы</h2></div>
                    <div id="bonuses"></div>
                </section>
            </div>
        </div>
        <footer>Игровые данные и миниатюры · <a href="https://bg3.wiki/" target="_blank" rel="noopener">BG3 Wiki</a></footer>
    </main>
    <dialog id="picker" aria-labelledby="picker-title">
        <div class="dialog-head"><h2 id="picker-title"></h2><button type="button" id="close-picker" class="icon-button" aria-label="Закрыть">×</button></div>
        <label class="sr-only" for="picker-search">Поиск по названию или свойству</label>
        <input id="picker-search" type="search" placeholder="Поиск по названию или свойству…" autocomplete="off">
        <div class="picker-list" id="picker-list"></div>
    </dialog>
    <dialog id="reset-dialog" aria-labelledby="reset-title">
        <form method="dialog"><div class="dialog-head"><h2 id="reset-title">Сбросить билд?</h2></div><p>Текущий билд в этом браузере будет удалён.</p><div class="dialog-actions"><button class="quiet" value="cancel" autofocus>Отмена</button><button class="primary" value="reset">Сбросить</button></div></form>
    </dialog>
</body>
</html>
