'use strict';

const equipmentEffects = {
    'Mantle of the Holy Warrior': { resources: [['Мантия крестоносца', 'Заклинание 3-го уровня · действие · короткий отдых · концентрация до 10 ходов']] },
    'Haste Helm': { traits: [['Импульс', 'В начале боя на 3 хода. +1,5 м скорости за каждый оставшийся ход.']] },
    'Diadem of Arcane Synergy': { traits: [['Магическая синергия', 'На 2 хода после наложения состояния. Добавляет модификатор заклинательной характеристики к урону оружия.']] },
    'Birthright': { increases: [[5, 2, 22]] },
    'Cloak of Protection': { ac: 1, saves: 1 },
    'Cloak of Displacement': { traits: [['Смещение', 'Помеха атакам по владельцу до первого полученного урона. Возвращается в начале хода.']] },
    'Leather Armour': { armour: { base: 11, kind: 'light' } },
    'Armour of Agility': { armour: { base: 17, kind: 'medium', fullDex: true }, saves: 2, traits: [['Особый материал', 'Полный модификатор Ловкости к КБ. Без помехи скрытности.']] },
    'Helldusk Armour': { armour: { base: 21, kind: 'heavy' }, damageReduction: 3,
        resources: [['Полёт', 'Бонусное действие · долгий отдых']],
        traits: [['Защита адского сумрака', 'Сопротивление огню, иммунитет к горению и владение этим доспехом. При успешном спасброске может поджечь заклинателя.']] },
    'The Graceful Cloth': { increases: [[1, 2, 20]], dexSaves: 1, jump: 1.5,
        traits: [['Кошачья грация', 'Преимущество на проверки Ловкости и половина урона от падений.']] },
    'Gloves of Dexterity': { minimums: [[1, 18]], attack: 1 },
    'Gloves of Missile Snaring': { resources: [['Ловля снарядов', 'Реакция · уменьшает урон на 1d10 + модификатор Ловкости']] },
    'Disintegrating Night Walkers': { resources: [['Туманный шаг', 'Бонусное действие · короткий отдых']],
        traits: [['Ночной ходок', 'Защита от опутывания, ловушек, паутины и скольжения по льду или жиру.']] },
    'Boots of Speed': { resources: [['Щелчок каблуками', 'Бонусное действие · удваивает скорость на 1 ход']] },
    'Amulet of Greater Health': { minimums: [[2, 23]], traits: [['Великое здоровье', 'Преимущество на спасброски Телосложения.']] },
    'Amulet of Misty Step': { resources: [['Туманный шаг', 'Бонусное действие · короткий отдых']] },
    'Spellcrux Amulet': { resources: [['Восстановление ячейки', 'Бонусное действие · долгий отдых · возвращает потраченную ячейку любого уровня']] },
    'Ring of Protection': { ac: 1, saves: 1 },
    'Caustic Band': { weaponDamage: 2, traits: [['Едкие удары', '+2 урона кислотой при попадании оружием.']] },
    'Risky Ring': { traits: [['Рискованная атака', 'Преимущество на броски атаки и помеха на спасброски.']] },
    'Crusher’s Ring': { movement: 3 },
    'Phalar Aluve': { weapon: { dice: '1d8', twoHandDice: '1d10', enchant: 1, ability: 'finesse' },
        resources: [['Мелодия Фалар Алуве', 'Действие · короткий отдых']],
        traits: [['Выступление', '+1 к проверкам Выступления.']] },
    'Blood of Lathander': { weapon: { dice: '1d6', enchant: 3, ability: 'strength' },
        resources: [['Солнечный луч', 'Действие · долгий отдых'], ['Благословение Латандера', 'При падении до 0 ОЗ · долгий отдых']],
        traits: [['Свет Латандера', 'Освещает пространство и может ослеплять исчадий и нежить поблизости.']] },
    'Markoheshkir': { weapon: { dice: '1d6', twoHandDice: '1d8', enchant: 2, ability: 'strength' }, spellAttack: 1, spellDc: 1,
        resources: [['Дар Керески', 'Действие · короткий отдых'], ['Магическая батарея', 'Долгий отдых · следующее заклинание без расхода ячейки']] },
    'Greatsword': { weapon: { dice: '2d6', enchant: 0, ability: 'strength' } },
    'Dagger': { weapon: { dice: '1d4', enchant: 0, ability: 'finesse' } },
    'Shortsword': { weapon: { dice: '1d6', enchant: 0, ability: 'finesse' } },
    'Knife of the Undermountain King': { weapon: { dice: '1d6', enchant: 2, ability: 'finesse' }, critical: 1,
        traits: [['Рассекатель органов', 'Переброс низкого урона. Преимущество на атаки этим клинком по целям в тени.']] },
    'Shield': { shield: 2 },
    'Sentinel Shield': { shield: 2, initiative: 3, resources: [['Удар щитом', 'Реакция · при попадании в ближнем бою']],
        traits: [['Бдительность', 'Преимущество при проверках Восприятия.']] },
    'Shield of Devotion': { shield: 2, firstLevelSlots: 1,
        resources: [['Помощь щита', 'Действие · долгий отдых · +10 к максимуму ОЗ после применения'], ['Удар щитом', 'Реакция · при попадании в ближнем бою']] },
    'Viconia’s Walking Fortress': { shield: 3,
        resources: [['Отражающий панцирь', 'Бонусное действие · короткий отдых'], ['Оберегающая связь', 'Действие · долгий отдых'], ['Отпор могучим', 'Реакция · при попадании в ближнем бою']],
        traits: [['Защита от заклинаний', 'Преимущество на спасброски против заклинаний. Помеха атакам заклинаниями по владельцу.']] },
    'Longbow': { weapon: { dice: '1d8', enchant: 0, ability: 'dexterity' } },
    'Titanstring Bow': { weapon: { dice: '1d8', enchant: 1, ability: 'dexterity', addStrength: true },
        resources: [['Толкающая стрела', 'Действие · короткий отдых']] },
    'Gontr Mael': { weapon: { dice: '1d8', enchant: 3, ability: 'dexterity' },
        resources: [['Небесное ускорение', 'Действие · долгий отдых'], ['Стрела небесного света', 'Действие · короткий отдых']],
        traits: [['Обещанная победа', 'Попадание может наложить эффект Направляющего снаряда.']] },
};

function equipmentAdjustments(equipment) {
    const effects = Object.values(equipment).map(id => equipmentEffects[id]).filter(Boolean);
    const sum = key => effects.reduce((amount, effect) => amount + (effect[key] ?? 0), 0);
    const body = equipmentEffects[equipment.body] ?? {};
    const slots = ['main', 'off', 'ranged'];
    const weapons = slots.flatMap(slot => {
        const weapon = equipmentEffects[equipment[slot]]?.weapon;
        return weapon ? [[slot, weapon]] : [];
    });
    return { sum, armour: body.armour, weapons, effects };
}

function scoresWithEquipment(base, effects) {
    const scores = [...base];
    for (const effect of effects) {
        for (const [index, increase, limit] of effect.increases ?? []) {
            scores[index] = Math.max(scores[index], Math.min(limit, scores[index] + increase));
        }
    }
    for (const effect of effects) {
        for (const [index, minimum] of effect.minimums ?? []) {
            scores[index] = Math.max(scores[index], minimum);
        }
    }
    return scores;
}
