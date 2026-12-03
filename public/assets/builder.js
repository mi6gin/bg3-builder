'use strict';

const abilities = ['Сила', 'Ловкость', 'Телосложение', 'Интеллект', 'Мудрость', 'Харизма'];
const equipmentThumbnails = Object.create(null);
const twoHanded = new Set();
const commonHandWeapons = new Set();
const sideWeapons = new Set();
const bladesongWeapons = new Set();
for (const record of wikiEquipment) {
    const { id, slot, source, name, properties, description, image, weapon, armour, shield, ac } = record;
    const category = catalog.gear.find(category => category.id === slot);
    let item = category.items.find(item => item.id === id);
    if (!item) {
        item = { id, source, name, properties, description };
        category.items.push(item);
    }
    item.abilities = record.abilities;
    equipmentThumbnails[id] ??= image;
    equipmentEffects[id] = { weapon, armour, shield, ac, ...equipmentEffects[id] };
    if (slot !== 'main') continue;
    if (record.hand === 'two-handed') twoHanded.add(id);
    if (record.common) commonHandWeapons.add(id);
    if (record.light) sideWeapons.add(id);
    if (['Daggers', 'Longswords', 'Rapiers', 'Scimitars', 'Shortswords', 'Sickles'].includes(record.type)) bladesongWeapons.add(id);
}
const allSlots = catalog.gear.flatMap(slot => slot.id === 'ring'
    ? [1, 2].map(number => ({ ...slot, id: 'ring-' + number, name: 'Кольцо ' + number }))
    : [slot]);
const byId = (items, id) => items.find(item => item.id === id);
const storageName = 'bg3-builder.v1';
const maxLevel = 12;
const integer = (value, low, high) => Math.min(high, Math.max(low, Math.trunc(Number(value))));
const fullCasters = new Set(['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Wizard']);
const regularSlots = [[], [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1],
    [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1]];
const hitDice = {
    Barbarian: [12, 7], Fighter: [10, 6], Paladin: [10, 6], Ranger: [10, 6],
    Bard: [8, 5], Cleric: [8, 5], Druid: [8, 5], Monk: [8, 5], Rogue: [8, 5], Warlock: [8, 5],
    Sorcerer: [6, 4], Wizard: [6, 4],
};

function freshBuild() {
    return { race: '', subrace: '', classes: [{ id: 'Fighter', sub: '', level: 1 }],
        gender: 'male', portraitClass: '', lateMulticlass: false, gear: {}, feats: {}, featPoints: {}, scores: [10, 10, 10, 10, 10, 10] };
}

const featAbilities = {
    'Ability Improvement': [0, 1, 2, 3, 4, 5],
    Athlete: [0, 1],
    'Tavern Brawler': [0, 2],
};

function scoresWithFeats(build) {
    const scores = [...build.scores];
    for (const [key, feat] of Object.entries(build.feats)) {
        const points = build.featPoints[key] ?? (feat === 'Actor' ? [5] : []);
        for (const index of points) {
            if (Number.isInteger(index) && scores[index] < 20) scores[index]++;
        }
    }
    return scores;
}

function restore() {
    const build = freshBuild();
    try {
        const saved = JSON.parse(localStorage.getItem(storageName));
        if (!saved) return build;
        const race = byId(catalog.races, saved.race);
        build.race = race?.id ?? '';
        build.subrace = byId(race?.subs ?? [], saved.subrace)?.id ?? '';
        const classes = [];
        let remaining = maxLevel;
        for (const row of Array.isArray(saved.classes) ? saved.classes : []) {
            const definition = byId(catalog.classes, row?.id);
            if (!definition || byId(classes, row.id) || !remaining || !Number.isFinite(row.level)) continue;
            const level = integer(row.level, 1, remaining);
            const sub = level >= definition.unlock ? byId(definition.subs, row.sub)?.id ?? '' : '';
            classes.push({ id: row.id, level, sub });
            remaining -= level;
        }
        if (classes.length) build.classes = classes;
        build.lateMulticlass = saved.lateMulticlass === true && canChooseTricksterOrder(build);
        if (saved.gender === 'female') build.gender = 'female';
        build.portraitClass = byId(build.classes, saved.portraitClass)?.id ?? '';
        for (const { key } of featSlots(build)) {
            const id = saved.feats?.[key];
            if (byId(catalog.feats, id) && (id === 'Ability Improvement' || !Object.values(build.feats).includes(id))) {
                build.feats[key] = id;
                // Earlier saves recorded the final manually entered score, without a feat allocation.
                if (id === 'Actor' && (!saved.featPoints || Array.isArray(saved.featPoints[key]))) {
                    build.featPoints[key] = [];
                }
                const allowed = featAbilities[id];
                if (allowed && Array.isArray(saved.featPoints?.[key])) {
                    build.featPoints[key] = saved.featPoints[key].slice(0, id === 'Ability Improvement' ? 2 : 1)
                        .map(index => allowed.includes(index) ? index : null);
                }
            }
        }
        for (const slot of allSlots) {
            const id = saved.gear?.[slot.id];
            if (byId(slotItems(slot, build), id) && canEquipCopy(build, id)) build.gear[slot.id] = id;
        }
        validateOffHand(build);
        build.scores = build.scores.map((base, index) =>
            Number.isFinite(saved.scores?.[index]) ? integer(saved.scores[index], 1, 30) : base);
    } catch {
        return freshBuild();
    }
    return build;
}

function canEquipCopy(build, id) {
    return commonHandWeapons.has(id) || !Object.values(build.gear).includes(id);
}

function slotItems(slot, build = state) {
    if (slot.id !== 'off') return slot.items;
    const main = build.gear.main;
    if (twoHanded.has(main)) return [];
    const dual = Object.values(build.feats).includes('Dual Wielder');
    const weapons = catalog.gear.find(entry => entry.id === 'main').items.filter(item =>
        main && (item.id !== main || commonHandWeapons.has(main)) && !twoHanded.has(item.id) &&
        (dual || (sideWeapons.has(main) && sideWeapons.has(item.id))));
    return [...slot.items, ...weapons];
}

function validateOffHand(build) {
    const off = build.gear.off;
    if (off && !byId(slotItems(byId(allSlots, 'off'), build), off)) {
        delete build.gear.off;
        return off;
    }
}

function featSlots(build) {
    return build.classes.flatMap(row => {
        const thresholds = row.id === 'Fighter' ? [4, 6, 8, 12] : row.id === 'Rogue' ? [4, 8, 10, 12] : [4, 8, 12];
        return thresholds.filter(level => level <= row.level).map(level => ({ key: row.id + ':' + level, row, level }));
    });
}

function canChooseTricksterOrder(build) {
    const first = build.classes[0];
    return build.classes.length > 1 && first.sub === 'Arcane Trickster' && first.level >= 10;
}

let state = restore();
let selectedGear = Object.keys(state.gear)[0] ?? '';
let pickerState;
let movementEffect = '';
const $ = id => document.getElementById(id);
const total = () => state.classes.reduce((sum, row) => sum + row.level, 0);
const mod = score => Math.floor((score - 10) / 2);
const signed = value => value < 0 ? '−' + Math.abs(value) : '+' + value;

function save() {
    try {
        localStorage.setItem(storageName, JSON.stringify(state));
        $('save-status').textContent = 'Билд сохранён';
    } catch {
        $('save-status').textContent = 'Сохранение недоступно';
    }
}

function apply(change) {
    const focusId = document.activeElement?.id;
    change();
    if (!canChooseTricksterOrder(state)) state.lateMulticlass = false;
    const removed = validateOffHand(state);
    save();
    if (removed) {
        const item = catalog.gear.flatMap(slot => slot.items).find(entry => entry.id === removed);
        $('save-status').textContent += ' · Снят предмет из второй руки: ' + item.name;
    }
    render();
    if (focusId && document.activeElement === document.body) $(focusId)?.focus({ preventScroll: true });
}

function node(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
}

function wiki(entry, label = 'BG3 Wiki') {
    const link = node('a', '', label);
    link.href = 'https://bg3.wiki/wiki/' + encodeURIComponent((entry.source || entry.id).replaceAll(' ', '_'));
    if (entry.section) link.hash = entry.section.replaceAll(' ', '_');
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', label + ': ' + entry.name);
    return link;
}

function button(text, className, action, id) {
    const element = node('button', className, text);
    element.type = 'button';
    if (id) element.id = id;
    if (action) element.addEventListener('click', action);
    return element;
}

function itemIcon(item, symbol) {
    const frame = node('span', 'gear-icon');
    frame.setAttribute('aria-hidden', 'true');
    const fallback = node('span', '', symbol);
    frame.append(fallback);
    const url = equipmentThumbnails[item?.id];
    if (url) {
        const image = node('img', 'gear-thumb');
        image.alt = '';
        image.decoding = 'async';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('load', () => { fallback.hidden = true; });
        image.addEventListener('error', () => { image.remove(); });
        image.src = url;
        frame.append(image);
    }
    return frame;
}

function pickButton(id, choice, placeholder, options, action, settings = {}) {
    const trigger = button(choice?.name ?? placeholder, 'pick-button' + (choice ? '' : ' is-empty'),
        () => openPicker(trigger, settings.title ?? placeholder, options, choice?.id, action, settings.clear), id);
    trigger.append(node('span', 'chevron'));
    trigger.disabled = !options.length;
    trigger.setAttribute('aria-label', settings.label || (choice ? placeholder + ': ' + choice.name : placeholder));
    if (options.length) trigger.setAttribute('aria-haspopup', 'dialog');
    return trigger;
}

function normalized(text) {
    return text.toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/[’'_-]/g, ' ');
}

function openPicker(trigger, title, options, selected, action, clear, available) {
    pickerState = { trigger, options, selected, action, clear, available };
    $('picker-title').textContent = title;
    $('picker-search').value = '';
    renderOptions();
    $('picker').showModal();
    $('picker-search').focus();
}

function choose(id) {
    const { trigger, action } = pickerState;
    $('picker').close();
    trigger.focus({ preventScroll: true });
    apply(() => action(id));
    const next = $(trigger.id);
    if (next && !next.disabled) next.focus({ preventScroll: true });
}

function abilityCards(item, collapsible = false) {
    const group = node(collapsible ? 'details' : 'div', 'ability-cards');
    if (!item.abilities?.length) return group;
    if (collapsible) group.append(node('summary', '', 'Способности предмета (' + item.abilities.length + ')'));
    for (const ability of item.abilities) {
        const card = node('div', 'ability-card');
        const heading = node('div', 'ability-heading');
        if (ability.icon) {
            const icon = node('img');
            icon.alt = '';
            icon.loading = 'lazy';
            icon.src = ability.icon;
            icon.addEventListener('error', () => icon.remove());
            heading.append(icon);
        }
        heading.append(node('strong', '', ability.name), node('span', '', ability.kind +
            (ability.level && ability.level !== '0' ? ' · ур. ' + ability.level : '')));
        card.append(heading, node('p', '', ability.effect), node('p', '', 'Цель: ' + ability.target +
            (ability.range ? ' · Дальность: ' + ability.range + ' м' : '')),
            node('p', '', 'Цена: ' + ability.cost + ' · Откат: ' + ability.recharge), wiki({id: ability.source, name: ability.name}));
        group.append(card);
    }
    return group;
}

function renderOptions() {
    const search = normalized($('picker-search').value).trim().split(/\s+/).filter(Boolean);
    const { options, selected, clear, available } = pickerState;
    const matches = options.filter(item => {
        const searchable = normalized([item.name, item.id, item.properties, item.description].join(' '));
        return search.every(word => searchable.includes(word));
    });
    const rows = matches.map(item => {
        const row = node('div', 'option' + (item.id === selected ? ' selected' : ''));
        const select = button('', '', () => choose(item.id));
        if (available && !available.has(item.id)) {
            select.disabled = true;
            select.title = 'Предмет уже надет или несовместим с текущим оружием';
        }
        const details = node('span', 'option-copy');
        details.append(node('strong', '', item.name));
        if (item.properties) details.append(node('span', 'description', item.properties));
        if (item.description) details.append(node('span', 'description', item.description));
        if (equipmentThumbnails[item.id]) {
            select.classList.add('with-thumb');
            select.append(itemIcon(item, '◇'));
        }
        select.append(details);
        if (item.id === selected) select.setAttribute('aria-current', 'true');
        row.append(select, wiki(item, 'Wiki'));
        if (item.abilities?.length) row.append(abilityCards(item, true));
        return row;
    });
    if (clear && selected && !search.length) {
        const clearRow = node('div', 'option');
        clearRow.append(button(clear, '', () => choose('')));
        rows.unshift(clearRow);
    }
    $('picker-list').replaceChildren(...(rows.length ? rows : [node('p', 'empty', 'Ничего не найдено.')]));
    $('picker-list').scrollTop = 0;
}

function labelControl(label, control) {
    const group = node('div');
    group.append(node('span', 'label', label), control);
    return group;
}

function renderCharacter() {
    $('total-level').textContent = total();
    $('level-ladder').replaceChildren(...Array.from({ length: maxLevel }, (_, index) =>
        node('span', index < total() ? 'lit' : '')));
    const race = byId(catalog.races, state.race);
    const subs = race?.subs ?? [];
    const sub = byId(subs, state.subrace);
    renderPortrait(race, sub);
    $('race-picker').replaceChildren(pickButton('pick-race', race, 'Выбрать расу', catalog.races, id => {
        if (state.race !== id) state.subrace = '';
        state.race = id;
    }, { clear: 'Убрать расу' }));
    const subPlaceholder = race && !subs.length ? 'Нет подрас' : 'Выбрать подрасу';
    $('subrace-picker').replaceChildren(pickButton('pick-subrace', sub, subPlaceholder, subs,
        id => { state.subrace = id; }, { clear: 'Убрать подрасу' }));
    const bonuses = node('div', 'bonuses');
    if (race) {
        const detail = node('p');
        detail.append(node('strong', '', race.name + ' · ' + (sub?.speed ?? race.speed).toLocaleString('ru') + ' м. '),
            race.description);
        bonuses.append(detail);
        if (sub) {
            const subDetail = node('p');
            subDetail.append(node('strong', '', sub.name + '. '), sub.description);
            bonuses.append(subDetail);
        }
    } else {
        bonuses.append(node('p', 'empty', 'Выбери расу, чтобы увидеть её особенности.'));
    }
    $('bonuses').replaceChildren(bonuses);
}

function renderPortrait(race, subrace) {
    const chosen = byId(state.classes, state.portraitClass) ?? state.classes[0];
    const classInfo = byId(catalog.classes, chosen.id);
    const specialization = byId(classInfo.subs, chosen.sub);
    const canvas = $('portrait-art');
    const titleParts = [subrace?.name ?? race?.name, state.gender === 'female' ? 'женский образ' : 'мужской образ',
        classInfo.name, specialization?.name];
    canvas.setAttribute('aria-label', titleParts.filter(Boolean).join(' · '));
    paintPortrait(canvas, { race: race?.id, subrace: subrace?.id, gender: state.gender, classId: chosen.id, subclass: chosen.sub });
    $('gender-' + state.gender).checked = true;
    const section = $('portrait-looks');
    section.hidden = state.classes.length < 2;
    if (section.hidden) {
        section.replaceChildren();
        return;
    }
    const options = state.classes.map(row => {
        const definition = byId(catalog.classes, row.id);
        const sub = byId(definition.subs, row.sub);
        return { id: row.id, name: definition.name, description: sub?.name, source: sub?.id };
    });
    const toggle = pickButton('portrait-look', byId(options, chosen.id), 'Выбрать образ класса', options,
        id => { state.portraitClass = id; }, { label: 'Образ класса: ' + classInfo.name });
    section.replaceChildren(labelControl('Образ класса', toggle));
}

function renderScores() {
    $('scores').replaceChildren(...abilities.map((name, index) => {
        const label = node('label', 'score');
        const input = node('input');
        const modifier = node('span', 'modifier');
        modifier.id = 'modifier-' + index;
        const effective = node('span', 'effective');
        effective.id = 'effective-' + index;
        input.type = 'number';
        input.min = '1';
        input.max = '30';
        input.value = state.scores[index];
        input.setAttribute('aria-label', name);
        modifier.setAttribute('aria-label', 'Модификатор');
        input.addEventListener('input', () => {
            if (input.value === '') return;
            state.scores[index] = integer(input.value, 1, 30);
            save();
            renderStats();
            renderResources();
        });
        input.addEventListener('change', () => { input.value = state.scores[index]; });
        const value = node('span', 'score-value');
        value.append(input, effective);
        label.append(node('span', 'score-name', name), value, modifier);
        return label;
    }));
}

function characterStats(scores, adjustments) {
    const { sum, armour } = adjustments;
    const dexterity = mod(scores[1]);
    const constitution = mod(scores[2]);
    const hasClass = id => Boolean(byId(state.classes, id));
    const hasSubclass = id => state.classes.some(row => row.sub === id);
    const hasFeat = id => Object.values(state.feats).includes(id);
    const first = state.classes[0];
    const classHitPoints = state.classes.reduce((sum, row) => {
        const [starting, later] = hitDice[row.id];
        const gain = Math.max(1, later + constitution);
        return sum + (row === first ? Math.max(1, starting + constitution) + (row.level - 1) * gain : row.level * gain);
    }, 0);
    const draconic = hasSubclass('Draconic Bloodline') ? byId(state.classes, 'Sorcerer').level : 0;
    const health = classHitPoints + draconic + total() * (Number(state.subrace === 'Gold Dwarf') + (hasFeat('Tough') ? 2 : 0));
    let armourDex = dexterity;
    if (armour?.kind === 'heavy') armourDex = 0;
    if (armour?.kind === 'medium' && !armour.fullDex) armourDex = Math.min(2, dexterity);
    let ac = armour ? armour.base + armourDex : 10 + dexterity;
    if (!armour) {
        if (hasClass('Barbarian')) ac = Math.max(ac, 10 + dexterity + constitution);
        if (hasClass('Monk') && !sum('shield')) ac = Math.max(ac, 10 + dexterity + mod(scores[4]));
        if (hasSubclass('Draconic Bloodline')) ac = Math.max(ac, 13 + dexterity);
    }
    const initiative = dexterity + sum('initiative') + (hasFeat('Alert') ? 5 : 0) +
        (hasSubclass('Gloom Stalker') ? 3 : 0) + ((byId(state.classes, 'Barbarian')?.level ?? 0) >= 7 ? 3 : 0);
    const paired = adjustments.weapons.some(([slot]) => slot === 'main') && adjustments.weapons.some(([slot]) => slot === 'off');
    return { health, ac: ac + sum('shield') + sum('ac') + Number(paired && hasFeat('Dual Wielder')), initiative };
}

const metres = value => value.toLocaleString('ru') + ' м';
const standardMovement = 9;

function movementOptions() {
    const { head, body, feet, main, off, ranged } = state.gear;
    const haste = { add: 9, ac: 2, actions: 1,
        description: '+9 м, +2 к классу брони, дополнительное действие и преимущество на спасброски Ловкости.' };
    const options = [
        { id: 'longstrider', name: 'Скороход', source: 'Longstrider (condition)', description: '+3 м к перемещению.', add: 3 },
        { id: 'haste', name: 'Ускорение', source: 'Hastened (condition)', ...haste },
        { id: 'slow', name: 'Замедление', source: 'Slowed (condition)', multiplier: .5, ac: -2,
            description: 'Половина скорости, −2 к классу брони и спасброскам Ловкости. Действие или бонусное действие на выбор. Реакция недоступна.' },
        { id: 'frost', name: 'Луч холода', source: 'Ray of Frost', description: '−3 м к перемещению.', add: -3 },
    ];
    if (head === 'Haste Helm') {
        for (const turns of [3, 2, 1]) {
            options.push({ id: 'momentum-' + turns, name: 'Импульс · ' + turns + (turns === 1 ? ' ход' : ' хода'),
                source: 'Haste Helm', description: 'Шлем спешки: +1,5 м за каждый оставшийся ход.', add: turns * 1.5 });
        }
    }
    if (feet === 'Boots of Speed') options.push({ id: 'heels', name: 'Щелчок каблуками', source: 'Click Heels',
        description: 'Сапоги скорости удваивают перемещение на этот ход.', multiplier: 2 });
    if (ranged === 'Gontr Mael') options.push({ id: 'celestial', name: 'Небесное ускорение', source: 'Celestial Haste',
        ...haste });
    if (byId(state.classes, 'Ranger')?.sub === 'Gloom Stalker') {
        options.push({ id: 'ambush', name: 'Ужасная засада', source: 'Dread Ambusher',
            description: 'Сумрачный охотник получает +3 м в первый ход боя.', add: 3 });
    }
    const armour = equipmentEffects[body]?.armour;
    const blade = bladesongWeapons.has(main);
    const wizard = byId(state.classes, 'Wizard');
    if (wizard?.sub === 'Bladesinging' && blade && !equipmentEffects[off]?.shield &&
        (!armour || armour.kind === 'light')) {
        const bonus = wizard.level >= 9 ? 4 : wizard.level >= 5 ? 3 : 2;
        options.push({ id: 'bladesong', name: 'Песнь клинка', source: 'Bladesong',
            description: '+3 м, +' + bonus + ' к классу брони и спасброскам Телосложения, преимущество на Акробатику.', add: 3, ac: bonus });
    }
    return options;
}

function movementSpeed(gear, effect) {
    const race = byId(catalog.races, state.race);
    const subrace = byId(race?.subs ?? [], state.subrace);
    const racialSpeed = subrace?.speed ?? race?.speed ?? standardMovement;
    const changes = [];
    if (racialSpeed !== standardMovement) changes.push([subrace?.name ?? race.name, racialSpeed - standardMovement]);
    if (Object.values(state.feats).includes('Mobile')) changes.push(['Черта «Подвижный»', 3]);

    const armour = equipmentEffects[gear.body]?.armour;
    if ((byId(state.classes, 'Barbarian')?.level ?? 0) >= 5) {
        changes.push(armour?.kind === 'heavy' ? ['Быстрое движение · тяжёлая броня', 0] : ['Быстрое движение · варвар', 3]);
    }
    const monk = byId(state.classes, 'Monk')?.level ?? 0;
    if (monk >= 2) {
        const shield = equipmentEffects[gear.off]?.shield;
        const wearingArmour = armour && gear.body !== 'Helldusk Armour';
        const blockedBy = wearingArmour && shield ? 'броня и щит' : wearingArmour ? 'броня' : shield ? 'щит' : '';
        changes.push(blockedBy ? ['Движение без доспехов · ' + blockedBy, 0]
            : ['Движение без доспехов · монах', monk >= 10 ? 6 : monk >= 6 ? 4.5 : 3]);
    }
    for (const slot of allSlots) {
        const item = byId(slotItems(slot), gear[slot.id]);
        const movement = equipmentEffects[item?.id]?.movement;
        if (movement) changes.push([item.name, movement]);
    }
    const permanent = changes.reduce((speed, [, amount]) => speed + amount, standardMovement);
    const total = Math.max(0, (permanent + (effect?.add ?? 0)) * (effect?.multiplier ?? 1));
    if (effect) changes.push([effect.name, total - permanent]);
    return { changes, total };
}

function renderStats() {
    const adjustments = equipmentAdjustments(state.gear);
    const trained = scoresWithFeats(state);
    const scores = scoresWithEquipment(trained, adjustments.effects);
    scores.forEach((score, index) => {
        const effective = $('effective-' + index);
        const changed = score !== state.scores[index];
        effective.hidden = !changed;
        effective.textContent = '→ ' + score;
        effective.title = 'Итог с учётом черт и экипировки';
        $('modifier-' + index).textContent = signed(mod(score));
    });
    const base = characterStats(trained, equipmentAdjustments({}));
    const current = characterStats(scores, adjustments);
    const effect = byId(movementOptions(), movementEffect);
    current.ac += effect?.ac ?? 0;
    base.movement = movementSpeed({}, null).total;
    current.movement = movementSpeed(state.gear, effect).total;
    const rows = [
        ['Класс брони', 'ac', String], ['Макс. ОЗ', 'health', String],
        ['Инициатива', 'initiative', signed], ['Скорость', 'movement', metres],
    ];
    $('derived-stats').replaceChildren(...rows.map(([name, key, format]) => {
        const row = node('div', 'derived-row');
        const display = node('strong', current[key] === base[key] ? '' : 'derived-changed', format(current[key]));
        if (current[key] !== base[key]) {
            display.title = key === 'movement' ? 'Подробный расчёт в разделе «Ресурсы»' : 'Без экипировки и временного эффекта: ' + format(base[key]);
        }
        row.append(node('span', '', name), display);
        return row;
    }));
}

function renderGear() {
    const equipped = allSlots.filter(slot => state.gear[slot.id]);
    $('gear-count').textContent = equipped.length + ' / ' + allSlots.length;
    $('gear').replaceChildren(...allSlots.map(slot => {
        const items = slotItems(slot);
        const selection = byId(items, state.gear[slot.id]);
        const trigger = button('', 'gear-button' + (selection ? ' equipped' : '') +
            (selection && slot.id === selectedGear ? ' active' : ''), () => {
            const available = slot.id.startsWith('ring-') || slot.id === 'off' || slot.id === 'main'
                ? items.filter(item => item.id === selection?.id || canEquipCopy(state, item.id)) : items;
            const category = slot.id === 'off'
                ? [...slot.items, ...byId(catalog.gear, 'main').items.filter(item => !twoHanded.has(item.id))]
                : items;
            openPicker(trigger, slot.name, category, selection?.id, id => {
                if (id) state.gear[slot.id] = id;
                else delete state.gear[slot.id];
                selectedGear = id ? slot.id : '';
            }, 'Снять предмет', new Set(available.map(item => item.id)));
        }, 'gear-' + slot.id);
        trigger.append(itemIcon(selection, slot.icon), node('span', 'gear-name', selection?.name ?? slot.name));
        trigger.setAttribute('aria-label', slot.name + (selection ? ': ' + selection.name : ' — выбрать предмет'));
        trigger.setAttribute('aria-haspopup', 'dialog');
        if (selection) trigger.title = selection.name;
        return trigger;
    }));
    const detail = $('item-detail');
    const slot = byId(allSlots, selectedGear);
    const item = slot ? byId(slotItems(slot), state.gear[slot.id]) : null;
    detail.hidden = !item;
    if (item) {
        const title = node('div', 'item-title');
        title.append(itemIcon(item, slot.icon), node('strong', '', item.name + ' · ' + item.properties));
        detail.replaceChildren(title, node('p', '', item.description), wiki(item));
        if (item.abilities?.length) detail.append(abilityCards(item));
    }
}

function pruneFeats() {
    const available = new Set(featSlots(state).map(slot => slot.key));
    for (const key of Object.keys(state.feats)) {
        if (!available.has(key)) {
            delete state.feats[key];
            delete state.featPoints[key];
        }
    }
}

function renderClasses() {
    $('add-class').disabled = total() >= maxLevel;
    $('classes').replaceChildren(...state.classes.map((row, index) => {
        const definition = byId(catalog.classes, row.id);
        const subclass = byId(definition.subs, row.sub);
        const eligible = catalog.classes.filter(entry => entry.id === row.id || !byId(state.classes, entry.id));
        const classControl = pickButton('class-' + index, definition, 'Выбрать класс', eligible, id => {
            if (row.id === id) return;
            row.id = id;
            row.sub = '';
            state.portraitClass = id;
            pruneFeats();
        });
        const subControl = pickButton('subclass-' + index, subclass,
            row.level >= definition.unlock ? 'Выбрать подкласс' : 'С ' + definition.unlock + '-го уровня',
            row.level >= definition.unlock ? definition.subs : [], id => {
                row.sub = id;
                state.portraitClass = row.id;
            },
            { clear: 'Убрать подкласс', label: subclass ? 'Подкласс: ' + subclass.name : undefined });
        const part = node('div', 'class-info');
        const line = node('div', 'class-row');
        const controls = node('div', 'class-controls');
        const decrease = button('−', 'icon-button', () => apply(() => {
            row.level--;
            if (row.level < definition.unlock) row.sub = '';
            pruneFeats();
        }), 'decrease-' + index);
        const increase = button('+', 'icon-button', () => apply(() => { row.level++; }), 'increase-' + index);
        decrease.disabled = row.level <= 1;
        increase.disabled = total() >= maxLevel;
        decrease.setAttribute('aria-label', 'Понизить уровень: ' + definition.name);
        increase.setAttribute('aria-label', 'Повысить уровень: ' + definition.name);
        controls.append(decrease, node('output', '', row.level), increase);
        if (state.classes.length > 1) {
            const remove = button('×', 'icon-button remove-class', () => {
                apply(() => {
                    state.classes.splice(index, 1);
                    if (state.portraitClass === row.id) state.portraitClass = '';
                    pruneFeats();
                });
                $('add-class').focus();
            });
            remove.setAttribute('aria-label', 'Убрать класс: ' + definition.name);
            controls.append(remove);
        }
        line.append(labelControl('Класс', classControl), labelControl('Подкласс', subControl),
            labelControl('Уровень', controls));
        part.append(line);
        if (subclass) part.append(node('p', 'class-notes', subclass.description));
        return part;
    }));
}

function renderFeats() {
    const choices = featSlots(state);
    $('feat-count').textContent = Object.keys(state.feats).length + ' / ' + choices.length;
    const grid = node('div', 'feat-grid');
    for (const slot of choices) {
        const definition = byId(catalog.classes, slot.row.id);
        const options = catalog.feats.filter(feat => feat.id === 'Ability Improvement' || feat.id === state.feats[slot.key] ||
            !Object.values(state.feats).includes(feat.id));
        const feat = byId(options, state.feats[slot.key]);
        const control = pickButton('feat-' + slot.row.id + '-' + slot.level, feat, 'Выбрать черту', options, id => {
            if (id !== state.feats[slot.key]) delete state.featPoints[slot.key];
            if (id) state.feats[slot.key] = id;
            else delete state.feats[slot.key];
        }, { clear: 'Убрать черту' });
        const group = labelControl(definition.name + ' · ' + slot.level + ' ур.', control);
        if (feat?.id === 'Actor' && state.featPoints[slot.key]) {
            group.append(node('p', 'class-notes', 'Старый билд сохранил введённую Харизму. Если в ней уже учтён «Актёр», вычтите это очко из базы перед включением бонуса.'));
            group.append(button('Учитывать +1 к Харизме', 'quiet', () => apply(() => {
                delete state.featPoints[slot.key];
            })));
        }
        const allowed = featAbilities[feat?.id];
        if (allowed) {
            const count = feat.id === 'Ability Improvement' ? 2 : 1;
            for (let point = 0; point < count; point++) {
                const select = node('select', 'pick-button');
                select.id = control.id + '-point-' + point;
                select.setAttribute('aria-label', feat.name + ' · очко ' + (point + 1));
                select.add(new Option('+1 к характеристике…', ''));
                for (const index of allowed) select.add(new Option('+1 · ' + abilities[index], String(index)));
                select.value = String(state.featPoints[slot.key]?.[point] ?? '');
                select.addEventListener('change', () => apply(() => {
                    const points = state.featPoints[slot.key] ??= [];
                    points[point] = select.value === '' ? null : Number(select.value);
                }));
                group.append(select);
            }
        }
        grid.append(group);
    }
    $('feats').replaceChildren(choices.length ? grid : node('p', 'empty', 'Первая черта открывается на 4-м уровне класса.'));
}

function resourceGrid(items) {
    const grid = node('div', 'resource-grid');
    for (const [name, value] of items) {
        const badge = node('div', 'resource', name);
        badge.append(node('strong', '', value));
        grid.append(badge);
    }
    return grid;
}

function slotGroup(title, items) {
    const group = node('div', 'slots');
    group.append(node('h3', '', title), resourceGrid(items));
    return group;
}

function renderMovement(options, effect) {
    const movement = movementSpeed(state.gear, effect);
    const group = node('section', 'movement');
    group.setAttribute('aria-labelledby', 'movement-title');
    const title = node('h3', '', 'Перемещение за ход');
    title.id = 'movement-title';
    const head = node('div', 'movement-head');
    const value = node('strong', 'movement-total', metres(movement.total));
    value.setAttribute('aria-live', 'polite');
    head.append(title, value);
    const list = node('dl', 'movement-breakdown');
    const breakdown = [['Стандартная скорость', metres(standardMovement), '']];
    for (const [name, delta] of movement.changes) {
        const value = delta ? (delta > 0 ? '+' : '−') + metres(Math.abs(delta)) : 'Бонус отключён';
        breakdown.push([name, value, delta > 0 ? 'positive' : delta < 0 ? 'negative' : '']);
    }
    for (const [name, value, emphasis] of breakdown) {
        const row = node('div', 'movement-modifier');
        row.append(node('dt', '', name), node('dd', emphasis, value));
        list.append(row);
    }
    const control = pickButton('movement-effect', effect, 'Проверить временный эффект', options, id => {
        movementEffect = id;
    }, { clear: 'Убрать временный эффект' });
    group.append(head, list, control);
    if (effect) group.append(node('p', 'class-notes', effect.description));
    return group;
}

function equipmentResources(adjustments) {
    const { sum, weapons } = adjustments;
    const items = allSlots.flatMap(slot => {
        const item = byId(slotItems(slot), state.gear[slot.id]);
        const effects = equipmentEffects[item?.id];
        if (!effects) return [];
        return [...(effects.resources ?? []), ...(effects.traits ?? [])].map(([name, detail]) => ({ item, name, detail }));
    });
    const scores = scoresWithEquipment(scoresWithFeats(state), adjustments.effects);
    const strength = mod(scores[0]);
    const dexterity = mod(scores[1]);
    const armourBonuses = [
        ['Все броски атаки', sum('attack'), signed],
        ['Атаки заклинаниями', sum('spellAttack') + sum('attack'), signed],
        ['Сл заклинаний', sum('spellDc'), signed],
        ['Все спасброски', sum('saves'), signed],
        ['Спасброски Ловкости', sum('dexSaves'), signed],
        ['Дальность прыжка', sum('jump'), value => '+' + metres(value)],
        ['Снижение входящего урона', sum('damageReduction'), String],
        ['Порог критического попадания', sum('critical'), value => '−' + value],
    ].filter(([, value]) => value).map(([name, value, format]) => [name, format(value)]);
    const weaponRolls = weapons.map(([slot, weapon]) => {
        const byAbility = weapon.ability === 'finesse' ? Math.max(strength, dexterity) : weapon.ability === 'dexterity' ? dexterity : strength;
        const damage = weapon.enchant + (slot === 'off' ? Math.min(0, byAbility) : byAbility) + (weapon.addStrength ? Math.max(1, strength) : 0);
        const dice = slot === 'main' && !state.gear.off && weapon.twoHandDice ? weapon.twoHandDice : weapon.dice;
        const acid = sum('weaponDamage') ? ' + ' + sum('weaponDamage') + ' кислотой' : '';
        return [byId(allSlots, slot).name, dice + (damage ? ' ' + signed(damage) : '') + acid];
    });
    const groups = [];
    if (armourBonuses.length) groups.push(slotGroup('Бонусы экипировки', armourBonuses));
    if (weaponRolls.length) groups.push(slotGroup('Урон оружия', weaponRolls));
    if (items.length) {
        const group = node('div', 'slots');
        group.append(node('h3', '', 'Умения и эффекты предметов'));
        const list = node('ul', 'equipment-effects');
        for (const { item, name, detail } of items) {
            const row = node('li');
            row.append(node('strong', '', name), node('span', '', detail), wiki(item, item.name));
            list.append(row);
        }
        group.append(list);
        groups.push(group);
    }
    return groups;
}

function renderResources() {
    const classes = state.classes;
    const level = id => byId(classes, id)?.level ?? 0;
    const effects = movementOptions();
    const effect = byId(effects, movementEffect);
    if (!effect) movementEffect = '';
    const options = effect?.id === 'slow'
        ? [['Действие или бонусное действие', 1], ['Реакция', 0]]
        : [['Действие', 1 + (effect?.actions ?? 0)], ['Бонусное действие', byId(classes, 'Rogue')?.sub === 'Thief' ? 2 : 1], ['Реакция', 1]];
    if (level('Barbarian')) {
        const barbarian = level('Barbarian');
        options.push(['Заряды ярости', barbarian >= 12 ? 5 : barbarian >= 6 ? 4 : barbarian >= 3 ? 3 : 2]);
    }
    if (level('Fighter') >= 2) options.push(['Всплеск действий', 1]);
    if (level('Monk')) options.push(['Очки ци', level('Monk') + 1]);
    if (level('Sorcerer') >= 2) options.push(['Очки чародейства', level('Sorcerer')]);
    if (level('Druid') >= 2) options.push(['Дикий облик', 2]);
    if (level('Cleric') >= 2) options.push(['Проведение божественной энергии', level('Cleric') >= 6 ? 2 : 1]);
    if (Object.values(state.feats).includes('Lucky')) options.push(['Очки удачи', 3]);

    const groups = [resourceGrid(options), renderMovement(effects, effect)];
    const casters = classes.flatMap(row => {
        if (fullCasters.has(row.id)) return [row.level * 6];
        if (row.level >= 2 && ['Ranger', 'Paladin'].includes(row.id)) return [row.level * 3];
        if (['Eldritch Knight', 'Arcane Trickster'].includes(row.sub)) return [row.level * 2];
        return [];
    });
    const rawCasterLevel = casters.reduce((sum, amount) => sum + amount, 0) / 6;
    const casterLevel = casters.length === 1 ? Math.ceil(rawCasterLevel) : Math.floor(rawCasterLevel);
    const spellSlots = [...regularSlots[casterLevel]];
    const trickster = byId(classes, 'Rogue');
    if (canChooseTricksterOrder(state)) {
        const label = node('label', 'class-notes');
        const toggle = node('input');
        toggle.type = 'checkbox';
        toggle.id = 'late-multiclass';
        toggle.checked = state.lateMulticlass;
        toggle.addEventListener('change', () => apply(() => { state.lateMulticlass = toggle.checked; }));
        label.append(toggle, ' Второй класс взят после 10-го уровня плута');
        groups.push(label);
    }
    if (trickster?.sub === 'Arcane Trickster' && trickster.level >= 10 &&
        (classes.length === 1 || state.lateMulticlass)) {
        spellSlots[0] = 6;
        spellSlots[1] = 2;
    }
    const adjustments = equipmentAdjustments(state.gear);
    const extraSlots = adjustments.sum('firstLevelSlots');
    if (extraSlots) spellSlots[0] = (spellSlots[0] ?? 0) + extraSlots;
    if (spellSlots.length) {
        groups.push(slotGroup('Ячейки заклинаний', spellSlots.map((amount, index) => [index + 1 + ' уровень', amount])));
    }
    const warlock = level('Warlock');
    if (warlock) {
        const rank = Math.min(5, Math.ceil(warlock / 2));
        groups.push(slotGroup('Ячейки договора', [[rank + ' уровень', warlock >= 11 ? 3 : warlock >= 2 ? 2 : 1]]));
    }
    $('resources').replaceChildren(...groups, ...equipmentResources(adjustments));
}

function render() {
    renderCharacter();
    renderGear();
    renderClasses();
    renderFeats();
    renderStats();
    renderResources();
}

$('picker-search').addEventListener('input', renderOptions);
$('close-picker').addEventListener('click', () => $('picker').close());
$('gender-male').addEventListener('change', () => apply(() => { state.gender = 'male'; }));
$('gender-female').addEventListener('change', () => apply(() => { state.gender = 'female'; }));
$('add-class').addEventListener('click', event => {
    openPicker(event.currentTarget, 'Добавить класс',
        catalog.classes.filter(entry => !byId(state.classes, entry.id)), '', id => {
            state.classes.push({ id, sub: '', level: 1 });
            state.portraitClass = id;
        });
});
$('reset').addEventListener('click', () => {
    $('reset-dialog').returnValue = '';
    $('reset-dialog').showModal();
});
$('reset-dialog').addEventListener('close', () => {
    if ($('reset-dialog').returnValue !== 'reset') return;
    apply(() => {
        state = freshBuild();
        selectedGear = '';
        movementEffect = '';
        renderScores();
    });
});

renderScores();
render();
