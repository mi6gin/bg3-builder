'use strict';

const portraitMarks = {
    axe: 'M12 27L29 10M17 7Q25 11 29 4L36 14Q25 21 17 7Z',
    lute: 'M17 20L29 7L34 10L22 24M17 20C9 16 4 25 9 31S22 34 24 26L22 24M15 26L17 24',
    sun: 'M20 2V8M20 32V38M2 20H8M32 20H38M7 7L11 11M29 29L33 33M33 7L29 11M11 29L7 33M29 20A9 9 0 1 1 11 20A9 9 0 1 1 29 20',
    branch: 'M9 35Q24 24 29 6M21 24Q8 24 10 13Q22 14 21 24M24 19Q33 20 35 11Q25 10 24 19M29 9Q23 10 24 3Q29 3 29 9',
    sword: 'M9 31L27 9L36 4L32 14L14 35M7 26L19 36M6 34L10 38',
    beads: 'M8 9C2 17 8 33 19 33S37 17 31 9C25 5 14 5 8 9ZM19 33V39M12 12H13M27 12H28M9 20H10M29 20H30M15 27H16M23 27H24',
    shield: 'M20 5L32 10V22Q30 30 20 35Q10 30 8 22V10ZM20 12V27M13 19H27',
    bow: 'M10 33Q35 33 32 7ZM18 21L29 31M24 32L29 31L29 26',
    dagger: 'M11 28L29 7L32 7L31 12L17 34M9 24L21 33M7 32L11 36',
    flame: 'M20 35C6 34 7 23 13 14Q13 22 18 21Q22 14 20 5Q32 14 32 24C32 31 26 35 20 35ZM20 32Q15 26 22 22Q28 28 20 32',
    eye: 'M3 20Q20 1 37 20Q20 39 3 20ZM25 20A5 5 0 1 1 15 20A5 5 0 1 1 25 20Z',
    book: 'M20 13Q12 6 4 9V30Q13 27 20 33Q27 27 36 30V9Q28 6 20 13V33M8 15L15 17M25 17L32 15M8 20L15 22M25 22L32 20',
    paw: 'M15 24Q20 15 25 24Q34 31 27 34Q24 36 20 33Q15 37 11 34Q7 30 15 24ZM7 19Q2 10 9 10Q14 12 13 18Q12 23 7 19ZM16 15Q10 5 17 4Q22 4 21 13Q20 18 16 15ZM24 15Q22 5 28 5Q34 6 30 14Q28 19 24 15ZM32 18Q33 10 38 13Q41 18 35 22Q31 24 32 18Z',
    spiral: 'M34 16C35 4 14 1 7 13C-3 30 21 40 30 29C38 20 24 10 18 16C12 23 22 28 24 22',
    mountain: 'M3 33L15 13L22 24L27 8L37 33ZM11 20L15 23L19 21M24 17L27 20L31 16',
    flower: 'M20 16C5 7 16 0 20 10C24 0 35 7 23 17C38 14 37 28 25 24C34 34 20 40 20 27C20 40 6 34 15 24C3 28 2 14 17 17ZM18 21Q21 17 23 21Q21 25 18 21Z',
    heart: 'M20 34L5 20C-1 10 11 4 20 14C29 4 41 10 35 20Z',
    mask: 'M5 10Q20 15 35 10L33 22Q29 29 20 22Q10 28 7 22ZM10 17L16 19M24 19L30 17',
    bolt: 'M21 3L8 23H18L16 37L33 17H23Z',
    skull: 'M9 28V23Q4 19 7 12Q11 4 20 4Q29 4 33 12Q36 19 31 23V28L25 32H15ZM13 16H15M25 16H27M20 20L19 23H21ZM17 28V32M23 28V32',
    moon: 'M29 6Q12 6 12 20Q12 32 27 34Q17 38 9 30Q1 22 6 14Q13 3 29 6Z',
    mushroom: 'M6 21Q8 7 20 7Q32 7 34 21Q20 25 6 21ZM17 24L15 33Q20 37 25 33L23 24M14 16H15M25 14H27',
    constellation: 'M6 31L15 13L26 21L34 6M4 31H8M6 29V33M13 13H17M15 11V15M24 21H28M26 19V23M31 6H37M34 3V9',
    dice: 'M20 4L35 12V28L20 36L5 28V12ZM20 4L11 27H29ZM5 28L11 27M29 27L35 28M20 36V27',
    wand: 'M7 34L27 14M24 8L29 10L34 5L32 12L37 16L30 16L27 22L27 16L21 13M8 15H16M12 11V19',
    laurel: 'M17 34Q6 30 7 15M23 34Q34 30 33 15M11 25L4 20M10 22L14 15M14 30L6 29M29 25L36 20M30 22L26 15M26 30L34 29',
    palm: 'M15 34Q9 31 7 20Q8 17 11 20L14 23L13 10Q14 7 16 9L18 18L18 5Q20 3 22 5L23 17L24 7Q26 5 28 8L27 20L30 13Q33 11 34 15L31 29Q28 36 15 34Z',
    elements: 'M20 3L37 20L20 37L3 20ZM20 3V37M3 20H37',
    flask: 'M14 5H26M16 5V15L8 29Q6 35 12 36H28Q34 35 32 29L24 15V5M12 26Q19 22 28 26',
    crown: 'M6 11L15 18L20 7L25 18L34 11L31 31H9ZM10 25H30',
    broken: 'M9 32L16 24L17 27L33 11L35 5L29 7L21 15L24 16L14 22M9 26L16 34M6 33L10 37',
    target: 'M33 20A13 13 0 1 1 7 20A13 13 0 1 1 33 20ZM25 20A5 5 0 1 1 15 20A5 5 0 1 1 25 20ZM20 3V9M20 31V37M3 20H9M31 20H37',
    swarm: 'M8 14L15 10L22 14V22L15 26L8 22ZM22 19L29 15L36 19V27L29 31L22 27ZM8 29L13 26L18 29V35L13 38L8 35',
    key: 'M21 15A7 7 0 1 1 7 15A7 7 0 1 1 21 15ZM19 20L34 35M25 27L29 23M29 32L34 27',
    rapier: 'M4 35L34 5M10 25Q18 25 15 32Q11 38 7 30M16 21L21 26',
    scale: 'M20 5L34 14L30 28L20 36L10 28L6 14ZM20 14L27 19L20 28L13 19Z',
    eclipse: 'M29 13A12 12 0 1 1 11 27Q28 31 29 13ZM20 3V6M36 19H39M20 34V37M2 19H5',
    tentacle: 'M13 34Q9 24 22 20Q34 16 28 8Q24 3 18 8Q16 11 20 12M19 35Q17 30 23 28Q37 24 36 15M25 29H26M30 26H31',
    portal: 'M31 20C31 3 8 5 8 23C8 40 34 38 35 22M26 17C22 8 13 14 14 23C15 30 24 30 26 24',
    star: 'M20 3L24 15L37 20L24 24L20 37L16 24L3 20L16 15Z',
    spider: 'M24 16A4 4 0 1 1 16 16A4 4 0 1 1 24 16ZM26 24A6 6 0 1 1 14 24A6 6 0 1 1 26 24ZM15 18L8 14L6 8M25 18L32 14L34 8M15 22L7 20L3 24M25 22L33 20L37 24M15 26L9 28L6 34M25 26L31 28L34 34',
};

function paintPortrait(canvas, { race, subrace, gender, classId, subclass }) {
    const context = canvas.getContext('2d');
    if (!context) return;

    const ancestry = { ...portraitLineages[race || 'Human'], ...portraitLineages[subrace] };
    const [classColour, trim, outfit, emblem] = portraitClasses[classId];
    const [coat, insignia] = portraitSubclasses[subclass] ?? [classColour, ''];
    const female = gender === 'female';
    const ink = '#422d30';
    context.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
    context.lineJoin = context.lineCap = 'round';

    const shape = (path, fill, stroke = ink, width = 2) => {
        const outline = new Path2D(path);
        if (fill) {
            context.fillStyle = fill;
            context.fill(outline);
        }
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = width;
            context.stroke(outline);
        }
    };
    const oval = (x, y, rx, ry, color, tilt = 0, stroke) => {
        context.beginPath();
        context.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI);
        context.fillStyle = color;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 1.5;
            context.stroke();
        }
    };
    const mark = (id, x, y, scale, colour) => {
        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        shape(portraitMarks[id], null, colour, 2.2);
        context.restore();
    };

    // A small margin, patterned print and muted backdrop keep this closer to a sketchbook than a game render.
    context.fillStyle = '#d6ba98';
    context.fillRect(0, 0, 360, 280);
    shape('M10 12H350V268H10Z', null, '#ad8b70', 1);
    shape('M25 44V27H42M318 27H335V44M25 237V253H42M318 253H335V237', null, '#856052', 1.3);
    oval(180, 132, 103, 104, '#c3a48f', 0, '#a58270');
    oval(180, 132, 93, 94, '#b89888');
    context.globalAlpha = .30;
    oval(180, 132, 93, 94, coat);
    context.globalAlpha = 1;
    for (let index = 0; index < 92; index++) {
        const x = 15 + ((index * 109) % 329);
        const y = 17 + ((index * 59) % 248);
        oval(x, y, .65, .8, index % 2 ? '#ead0ac' : '#b49377');
    }
    shape('M42 72L49 79L42 86L35 79ZM307 58L313 64L307 70L301 64ZM307 189L312 194L307 199L302 194Z', null, '#9b715e', 1.15);
    oval(51, 113, 22, 22, '#765a5b', 0, '#614448');
    mark(emblem, 37, 99, .70, '#f4d6a3');
    if (insignia) {
        shape('M288 84H332V145L310 156L288 145Z', coat, '#694d4e', 1.4);
        shape('M284 84H336M294 91H326V140L310 148L294 140Z', null, '#dbb797', 1);
        mark(insignia, 297, 99, .65, '#f8dfad');
    }

    // Keep the face and the class silhouette independently composable.
    const { skin, shade, hair, eyes, ears } = ancestry;
    const descent = ancestry.small ? 15 : ancestry.short ? 10 : 0;
    const width = ancestry.broad ? 1.13 : female ? .93 : 1;
    const cut = ancestry.cut?.trim();
    context.save();
    context.translate(180, descent);
    context.scale(width, 1);
    context.translate(-180, 0);
    if (ancestry.horns) {
        const horns = {
            arc: 'M155 78Q112 81 107 40Q123 62 157 56ZM205 78Q248 81 253 40Q237 62 203 56Z',
            swept: 'M155 78Q118 68 119 31Q134 43 163 58ZM205 78Q242 68 241 31Q226 43 197 58Z',
            straight: 'M150 78L123 34Q152 42 167 64ZM210 78L237 34Q208 42 193 64Z',
        };
        shape(horns[ancestry.horns], ancestry.dragon ? hair : '#796163');
        shape('M137 53L145 68M223 53L215 68', null, '#a58a77', 1.3);
    }
    if (!ancestry.dragon && (female || cut === 'flowing' || cut === 'braid')) {
        const longHair = cut === 'braid'
            ? 'M144 103Q126 143 132 181L148 197L158 153L212 154L220 184Q234 155 216 103Z'
            : 'M144 99Q122 128 126 179Q143 195 165 172L202 173Q219 196 234 183Q240 146 216 100Z';
        shape(longHair, hair);
    }
    context.restore();

    const shoulders = ancestry.small ? 83 : ancestry.broad ? 126 : female ? 106 : 116;
    const left = 180 - shoulders;
    const right = 180 + shoulders;
    const collar = 165 + Math.round(descent * .36);
    shape(`M${left} 280Q${left + 1} ${collar + 42} ${left + 34} ${collar + 29}L154 ${collar + 7}H206L${right - 34} ${collar + 29}Q${right - 1} ${collar + 42} ${right} 280Z`, coat);
    shape('M170 146H194L200 173L180 194L160 173Z', shade);

    context.save();
    context.translate(0, Math.round(descent * .36));
    const garment = {
        fur: 'M151 168L112 179L96 203L105 201L106 219L119 210L120 226L134 213L138 227L153 211L158 222L181 192L199 216L208 211L225 225L226 213L241 218L239 203L251 205L234 182L208 169L180 187Z',
        doublet: 'M151 169L122 190L137 218L154 210L151 280H209L206 210L223 218L238 190L209 169L180 193Z',
        vestment: 'M154 168L138 175L146 280H166V196L180 206L194 196V280H214L222 175L206 168L180 191Z',
        plate: 'M139 177L114 182L101 201L107 224L142 212L147 264L180 280L213 264L218 212L253 224L259 201L246 182L221 177L205 172L180 198L155 172Z',
        wrap: 'M153 172L136 180L179 230L154 280H183L223 183L206 172L188 209Z',
        leather: 'M150 168L124 179L101 207L115 226L160 202L213 244L220 278H233L222 231L191 199L218 185L209 168L180 188Z',
    };
    shape(garment[outfit], outfit === 'plate' ? '#acaa9f' : trim);
    if (outfit === 'plate') {
        shape('M147 235L180 249L213 235M150 248L180 262L210 248M105 200L134 192M226 192L255 200', null, '#777071', 1.7);
        shape('M150 180L180 203L210 180L194 210L180 218L166 210Z', trim);
    }
    if (outfit === 'doublet' || outfit === 'leather') {
        shape('M140 205L207 272L217 261L149 197Z', '#70514c', ink, 1.4);
        shape('M168 237L177 228L186 237L177 246Z', '#dfbc87', ink, 1.4);
    }
    const clasp = insignia || emblem;
    oval(180, 218, 12, 12, coat, 0, ink);
    mark(clasp, 173, 211, .35, '#f5d7a4');
    context.restore();

    context.save();
    context.translate(180, descent);
    context.scale(width, ancestry.small ? .96 : 1);
    context.translate(-180, 0);
    if (ancestry.dragon) {
        shape('M137 95L146 75L162 68L180 72L198 68L214 75L223 95L224 128L211 152L191 164H169L149 152L136 128Z', skin);
        shape('M137 96L156 99L165 113L156 128L147 136L136 128ZM223 96L204 99L195 113L204 128L213 136L224 128Z', shade, null);
        shape(female ? 'M153 128L164 116L180 111L196 116L207 128L201 142L180 151L159 142Z'
            : 'M151 130L162 118L180 113L198 118L209 130L206 147L180 154L154 147Z', skin);
        shape('M155 143L173 145L180 149L188 145L205 143M161 130L169 133M199 130L191 133M169 82L180 88L191 82', null, ink, 1.5);
        shape('M146 106L166 109L161 116L150 114ZM214 106L194 109L199 116L210 114Z', eyes, ink, 1.5);
        shape('M157 109V114M203 109V114', null, ink, 1.4);
        shape(female ? 'M144 83L138 67L154 72M216 83L222 67L206 72' : 'M144 84L130 76L153 76M216 84L230 76L207 76', shade);
        shape('M177 96L181 100L185 96M170 153L180 158L190 153', null, shade, 1.3);
    } else {
        const earShape = ears === 'long' ? 'M143 102L111 90Q117 114 141 128ZM217 102L249 90Q243 114 219 128Z'
            : ears === 'pointed' ? 'M143 105L124 99Q124 118 143 128ZM217 105L236 99Q236 118 217 128Z'
                : 'M145 104Q128 94 132 116Q134 126 145 126ZM215 104Q232 94 228 116Q226 126 215 126Z';
        shape(earShape, skin);
        const face = female || ancestry.small
            ? 'M141 96Q143 67 180 65Q217 67 219 96L216 123Q210 145 180 159Q150 145 144 123Z'
            : 'M141 96Q143 67 180 65Q217 67 219 96L216 130L203 151L180 159L157 151L144 130Z';
        shape(face, skin);
        shape('M144 118Q153 141 180 151Q202 151 215 125L216 129Q209 150 180 158Q154 149 145 130Z', shade, null);
        const hairline = {
            flowing: 'M139 114Q131 89 139 76Q149 57 181 57Q222 57 222 99L217 116L211 85Q190 84 176 73Q163 92 146 97Z',
            swept: 'M139 111Q131 92 142 74Q153 57 190 57Q213 60 220 80L220 105L211 93Q189 91 177 77Q162 92 145 93Z',
            curly: 'M138 109Q126 101 132 92Q126 80 138 75Q135 66 148 64Q151 55 163 59Q174 52 183 58Q195 53 201 61Q214 57 218 69Q231 70 226 85Q232 95 220 108L214 94Q207 91 207 84Q199 87 191 79Q185 87 172 82Q166 91 153 87Q151 98 145 96Z',
            braid: 'M139 109Q132 87 144 73Q163 55 191 58Q222 61 220 104L212 92Q201 88 192 74Q178 86 145 96Z',
            cropped: 'M141 98Q132 82 150 70Q173 55 202 66Q217 72 220 96L210 90L209 81Q185 87 162 80L145 92Z',
            mohawk: 'M138 96Q143 76 157 75L164 56Q178 47 201 58L214 76L220 95L207 88Q179 75 146 94Z',
        };
        shape(hairline[cut], hair);
        shape(female ? 'M149 104Q157 99 169 103M191 103Q201 99 211 104' : 'M149 104L166 101M194 101L211 104', null, ink, 1.5);
        oval(160, 111, 6, 3.2, '#f3dfc7', .09);
        oval(200, 111, 6, 3.2, '#f3dfc7', -.09);
        oval(161, 111, 2.8, 2.8, eyes);
        oval(199, 111, 2.8, 2.8, eyes);
        oval(161, 111, 1.05, 1.4, ink);
        oval(199, 111, 1.05, 1.4, ink);
        shape(ancestry.gith ? 'M177 120L180 116L183 120' : 'M181 113L176 126Q180 128 185 124', null, ink, 1.2);
        if (ancestry.beard && !female) {
            shape('M146 123Q161 134 176 130H185Q198 133 214 123Q209 153 196 165L180 177L164 165Q151 151 146 123Z', hair);
            shape('M167 142L173 158M192 143L187 160M175 153L180 166L185 153', null, '#c19779', 1.1);
        }
        shape(female ? 'M170 135Q180 139 190 134' : 'M171 136Q180 133 189 136', null, ink, 1.5);
        if (ancestry.tusks) shape('M158 134L163 124L166 137ZM194 137L197 124L202 134Z', '#f0ddba', ink, 1.2);
        if (ancestry.gith || ancestry.small || female) {
            for (const [x, y] of [[151, 118], [157, 121], [163, 118], [197, 118], [203, 121], [209, 118]]) {
                oval(x, y, .9, .8, shade);
            }
        }
        if (cut === 'braid' || female) {
            shape('M214 101Q207 127 217 146L211 168L222 183L230 166L224 146Q227 121 223 106Z', hair, ink, 1.7);
            shape('M217 152L224 157L216 164L224 170M215 173L225 173', null, '#b1876b', 1.1);
        }
        const ornament = ancestry.ornament;
        if (ornament === 'earring' || ornament === 'ring') {
            shape('M137 121Q131 132 138 133Q143 132 142 126', null, '#f0c488', 2.4);
        } else if (ornament === 'goggles') {
            shape('M145 86L214 85', null, '#c39669', 4);
            oval(157, 85, 9, 6, '#8daaa6', -.2, ink);
            oval(201, 84, 9, 6, '#8daaa6', .2, ink);
        } else if (ornament) {
            shape('M146 86Q167 91 180 98Q193 91 214 86', null, '#d7ac76', 1.3);
            if (ornament === 'brooch' || ornament === 'circlet') {
                shape('M180 90L186 97L180 103L174 97Z', '#e2b877', ink, 1);
            } else {
                mark(ornament === 'leaf' ? 'branch' : ornament, 174, 89, .30, '#f5d79a');
            }
        }
    }
    context.restore();
}
