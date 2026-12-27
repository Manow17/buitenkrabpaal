// Alle maten in mm, overgenomen uit het 3D-model (paal 85 x 85 x 1220, vloer op 850, planken 28).
// x = links/rechts, y = voor(-)/achter(+), z = hoogte boven de grond.
const paal0 = 48, paalKop = paal0 + 1220, vloer = 850, plank = 28;
const dragerZ = 702, regelZ = 752, nokZ = regelZ + 412, katTop = paalKop + 355;
const TOUW = { d: 8, onder: [370, 40], boven: [860, 17] };
const rad = g => g * Math.PI / 180;

// Tekent op de breedte van het scherm, zodat maatgetallen overal leesbaar blijven.
class Tek {
  constructor(svg, [x0, y0, x1, y1], [l, r, t, b], maxH) {
    const W = svg.clientWidth || 340;
    this.s = Math.min((W - l - r) / (x1 - x0), (maxH - t - b) / (y1 - y0));
    this.ox = l + ((W - l - r) - (x1 - x0) * this.s) / 2 - x0 * this.s;
    this.H = t + b + (y1 - y0) * this.s;
    this.oy = t + y1 * this.s;
    this.svg = svg; this.uit = []; this.W = W;
  }
  X(x) { return +(this.ox + x * this.s).toFixed(1); }
  Y(y) { return +(this.oy - y * this.s).toFixed(1); }
  p(pts) { return pts.map(([x, y]) => this.X(x) + ',' + this.Y(y)).join(' '); }
  poly(pts, c = 'hout') { this.uit.push(`<polygon class="${c}" points="${this.p(pts)}"/>`); }
  rect(x0, y0, x1, y1, c = 'hout') { this.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c); }
  lijn(x0, y0, x1, y1, c = 'dun') { this.uit.push(`<line class="${c}" x1="${this.X(x0)}" y1="${this.Y(y0)}" x2="${this.X(x1)}" y2="${this.Y(y1)}"/>`); }
  gat(x, y, d) { this.uit.push(`<circle class="gat" cx="${this.X(x)}" cy="${this.Y(y)}" r="${Math.max(2.4, d / 2 * this.s).toFixed(1)}"/>`); }
  tekst(x, y, t, { a = 'middle', dx = 0, dy = 5, c = '' } = {}) { this.uit.push(`<text class="${c}" text-anchor="${a}" x="${this.X(x) + dx}" y="${this.Y(y) + dy}">${t}</text>`); }
  // maatlijn liggend; o = afstand in px onder (+) of boven (-) y
  h(x0, x1, y, o, t) {
    const a = this.X(x0), b = this.X(x1), v = this.Y(y), w = v + o, k = Math.sign(o);
    this.uit.push(`<path class="maat" d="M${a} ${v + 3 * k}V${w + 5 * k}M${b} ${v + 3 * k}V${w + 5 * k}M${a} ${w}H${b}M${a - 4} ${w + 4}l8 -8M${b - 4} ${w + 4}l8 -8"/><text text-anchor="middle" x="${(a + b) / 2}" y="${w + (k > 0 ? 17 : -6)}">${t ?? Math.round(Math.abs(x1 - x0))}</text>`);
  }
  // maatlijn staand; o = afstand in px rechts (+) of links (-) van x
  v(y0, y1, x, o, t) {
    const a = this.Y(y0), b = this.Y(y1), u = this.X(x), w = u + o, k = Math.sign(o), m = (a + b) / 2, tx = w + (k > 0 ? 17 : -7);
    this.uit.push(`<path class="maat" d="M${u + 3 * k} ${a}H${w + 5 * k}M${u + 3 * k} ${b}H${w + 5 * k}M${w} ${a}V${b}M${w - 4} ${a + 4}l8 -8M${w - 4} ${b + 4}l8 -8"/><text text-anchor="middle" transform="translate(${tx} ${m}) rotate(-90)">${t ?? Math.round(Math.abs(y1 - y0))}</text>`);
  }
  klaar() { this.svg.setAttribute('viewBox', `0 0 ${this.W} ${this.H.toFixed(0)}`); this.svg.style.height = this.H.toFixed(0) + 'px'; this.svg.innerHTML = this.uit.join(''); }
}

// vloeiende lijn door punten
const boog = (pts, n = 10) => {
  const uit = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      uit.push([0, 1].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * (t ** 3))));
    }
  }
  return [...uit, pts.at(-1)];
};
// kat: 0,0 = midden, bovenkant van de paal
const katDelen = () => {
  const romp = [...boog([[95, 0], [112, 45], [102, 105], [74, 165], [50, 230]]), ...boog([[-50, 230], [-74, 165], [-102, 105], [-112, 45], [-95, 0]])];
  const c = Math.cos(rad(-6)), s = Math.sin(rad(-6));
  const draai = p => p.map(([x, y]) => [x * c - y * s, x * s + y * c + 262]);
  const hoofd = draai(Array.from({ length: 48 }, (_, i) => [80 * Math.cos(i * Math.PI / 24), 62 * Math.sin(i * Math.PI / 24)]));
  const oor = [[-76, 8], [-14, 52], [-64, 90], [-69, 90]];
  const staartlijn = boog([[60, 20], [120, 19], [163, 55], [162, 110], [132, 152], [138, 198]]);
  const L = [], R = [];
  staartlijn.forEach(([x, y], i) => {
    const [ax, ay] = staartlijn[Math.max(0, i - 1)], [bx, by] = staartlijn[Math.min(staartlijn.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l * 16, ny = (bx - ax) / l * 16;
    L.push([x + nx, y + ny]); R.unshift([x - nx, y - ny]);
  });
  // hout dat tussen staart en lijf blijft staan, zodat er geen poot in vastraakt
  const tussen = [[60, 12], [120, 19], [163, 55], [162, 110], [132, 152], [138, 198], [147.4, 211], [76, 262], [40, 220]];
  const punt = Array.from({ length: 24 }, (_, i) => [138 + 16 * Math.cos(i * Math.PI / 12), 198 + 16 * Math.sin(i * Math.PI / 12)]);
  const bord = [[-75, -120], [-65, -130], [65, -130], [75, -120], [75, 0], [65, 10], [-65, 10], [-75, 0]];
  return { bord, tussen, rest: [romp, hoofd, draai(oor), draai(oor.map(([x, y]) => [-x, y])), [...L, ...R], punt] };
};
// eerst alle randen, dan alle vlakken: zo zie je alleen de buitenlijn
const kat = (t, dx, dy, vul, vulBord) => {
  const { bord, tussen, rest } = katDelen(), sch = p => p.map(([x, y]) => [x + dx, y + dy]);
  for (const d of [bord, tussen, ...rest]) t.uit.push(`<polygon points="${t.p(sch(d))}" fill="none" stroke="var(--lijn)" stroke-width="3" stroke-linejoin="round"/>`);
  for (const d of [bord, tussen]) t.uit.push(`<polygon points="${t.p(sch(d))}" fill="${vulBord}"/>`);
  for (const d of rest) t.uit.push(`<polygon points="${t.p(sch(d))}" fill="${vul}"/>`);
};
// plank met de twee onderste hoeken rond
const rond = (b, h, r) => {
  const hoek = (cx, a0) => Array.from({ length: 9 }, (_, i) => [cx + r * Math.cos(rad(a0 + i * 11.25)), r + r * Math.sin(rad(a0 + i * 11.25))]);
  return [[0, h], ...hoek(r, 180), ...hoek(b - r, 270), [b, h]];
};
// zijwand: x van achter (0) naar voor (325), y vanaf de onderkant
const wandVorm = [[0, 0], [0, 328.1], [180, 412], [325, 344.4], [325, 40], [321, 22], [313, 12], [303, 4], [285, 0]];
const kattenkop = (() => {
  const u = [], cx = 165, cy = 220;
  const hoek = (x, y) => Math.atan2(y, x);
  const vanaf = hoek(96, 10), oorIn = hoek(5, 100);
  u.push([cx + 96, cy + 10], [cx + 76, cy + 117], [cx + 71, cy + 118], [cx + 28, cy + 95]);
  for (let a = rad(74); a < rad(106); a += .06) u.push([cx + 100 * Math.cos(a), cy + 100 * Math.sin(a)]);
  u.push([cx - 28, cy + 95], [cx - 71, cy + 118], [cx - 76, cy + 117], [cx - 96, cy + 10]);
  for (let a = Math.PI - vanaf; a < 2 * Math.PI + vanaf; a += .1) u.push([cx + 100 * Math.cos(a), cy + 100 * Math.sin(a)]);
  return u;
})();

const tekeningen = {
  voor(svg) {
    const t = new Tek(svg, [-320, -480, 320, katTop], [8, 46, 14, 34], 900);
    fundering(t, -150, 150);
    houderVoor(t);
    t.rect(-42.5, paal0, 42.5, paalKop);
    touw(t, -50.5, 50.5, ...TOUW.onder);
    for (const k of [-1, 1]) { t.rect(k * 42.5, dragerZ, k * 87.5, 822); t.rect(k * 215, regelZ, k * 260, 822); }
    touw(t, -50.5, 50.5, ...TOUW.boven);
    t.rect(-260, 1015, 260, 1085);
    t.rect(-260, vloer - plank, 260, vloer);
    for (const k of [-1, 1]) t.rect(k * 260, regelZ, k * 278, 1100, 'groen');
    t.rect(-320, 1087, 320, 1195);
    t.rect(-97.5, paalKop, 97.5, paalKop + 28);
    kat(t, 0, paalKop, 'var(--ink)', 'var(--groen)');
    t.lijn(-320, 0, 320, 0, 'grond');
    t.h(-320, 320, -480, 12, '640');
    t.v(0, katTop, 320, 14, katTop + ' totaal');
    t.v(-480, 0, 320, 14, '480 diep');
    t.klaar();
  },
  zij(svg) {
    const t = new Tek(svg, [-320, -480, 320, katTop], [46, 46, 14, 34], 900);
    fundering(t, -32.5, 267.5);
    t.rect(87.5, -252, 147.5, 20, 'streep');
    t.poly([[75, paal0], [160, paal0], [160, paalKop - 15], [75, paalKop]]);
    t.rect(87.5, 20, 147.5, 348, 'stil');
    t.gat(117.5, 118, 17); t.gat(117.5, 318, 17);
    touw(t, 67, 168, ...TOUW.onder); touw(t, 67, 168, ...TOUW.boven);
    t.poly([[205, 702], [-10, 702], [-300, 762], [-300, 822], [205, 822]]);
    t.gat(137.5, 732, 17); t.gat(97.5, 792, 17);
    t.rect(-320, vloer - plank, -125, vloer); t.rect(-120, vloer - plank, 75, vloer);
    t.poly(wandVorm.map(([a, h]) => [75 - a, regelZ + h]), 'groen');
    t.poly(kattenkop.map(([a, h]) => [75 - a, regelZ + h]), 'leeg');
    const c = Math.cos(rad(25)), s = Math.sin(rad(25));
    for (const k of [-1, 1]) t.poly([[0, 0], [13, 28], [-182, 28], [-182, 0]].map(([a, h]) => [-105 - k * (a * c - h * s), nokZ + a * s + h * c]));
    t.poly([[75, paalKop], [188, paalKop - 20], [193, paalKop + 8], [80, paalKop + 28]]);
    t.rect(57, paalKop - 130, 75, katTop, 'gat');
    t.lijn(-320, 0, 320, 0, 'grond');
    t.v(0, vloer, -320, -14, vloer + ' tot de vloer');
    t.v(0, paalKop, 320, 14, paalKop + ' tot de poten');
    t.h(-32.5, 267.5, -480, 12, '300');
    t.tekst(-320, 0, 'grond', { a: 'start', dy: 18 });
    t.klaar();
  },
  houder(svg) {
    const t = new Tek(svg, [-240, -480, 200, 348], [8, 44, 34, 34], 560);
    t.rect(-150, -480, 150, 20, 'stil');
    houderVoor(t);
    t.lijn(-240, 0, -150, 0, 'grond'); t.lijn(150, 0, 200, 0, 'grond');
    for (const z of [118, 318]) for (const x of [-48, 48]) t.lijn(x - 14, z, x + 14, z);
    t.v(paal0, 118, 48, 30, '70'); t.v(118, 318, 48, 30, '200');
    t.v(paal0, 348, -50.5, -26, '300'); t.v(-252, paal0, -50.5, -26, '300');
    t.v(20, paal0, -22, 10, '28');
    t.v(-480, 20, 150, 46, '500'); t.h(-45.5, 45.5, 348, -14, '91'); t.h(-150, 150, -480, 12);
    t.tekst(-240, 0, 'grond', { a: 'start', dy: 18 });
    t.klaar();
  },
  paal(svg) {
    const t = new Tek(svg, [0, 0, 1220, 85], [10, 14, 66, 70], 320);
    t.rect(0, 0, 1220, 85);
    t.lijn(1205, 0, 1205, 85);
    t.rect(322, 0, 642, 85, 'stil'); t.rect(812, 0, 948, 85, 'stil');
    for (const g of [327, 638, 817, 942]) { t.gat(g, 42.5, 12); t.h(g, g, 85, -14, g); }
    t.tekst(0, 85, 'touwgaten 12 mm, 50 diep, gemeten van onderen', { a: 'start', dy: -48 });
    t.lijn(654, 0, 654, 85, 'grond');
    t.h(0, 654, 0, 14); t.h(0, 1220, 0, 44);
    t.klaar();
  },
  drager(svg) {
    const t = new Tek(svg, [0, 0, 505, 120], [36, 40, 44, 70], 330);
    t.poly([[0, 0], [215, 0], [505, 60], [505, 120], [0, 120]]);
    for (const [x, y] of [[67.5, 30], [107.5, 90]]) t.gat(x, y, 10.5);
    t.h(0, 67.5, 0, 14, '67,5'); t.h(67.5, 215, 0, 14, '147,5'); t.h(0, 505, 0, 44);
    t.h(0, 107.5, 120, -14, '107,5');
    t.v(0, 120, 0, -12); t.v(60, 120, 505, 12); t.v(0, 30, 67.5, 14, '30'); t.v(90, 120, 107.5, 14, '30');
    t.tekst(0, 60, 'achter', { a: 'start', dx: 8 }); t.tekst(505, 88, 'voor', { a: 'end', dx: -8 });
    t.klaar();
  },
  dak(svg) {
    const t = new Tek(svg, [0, 0, 640, 195], [14, 40, 44, 40], 330);
    t.poly(rond(640, 195, 20)); t.tekst(320, 0, 'twee hoeken rond, straal 20', { dy: -10 });
    for (const x of [51, 589]) for (const y of [147, 57]) t.gat(x, y, 11);
    t.h(0, 51, 195, -14); t.h(51, 589, 195, -14); t.h(589, 640, 195, -14);
    t.h(0, 640, 0, 14);
    t.v(147, 195, 640, 12); t.v(57, 147, 640, 12); t.v(0, 57, 640, 12);
    t.tekst(320, 195, 'nokkant', { dy: 20 });
    t.klaar();
  },
  verstek(svg) {
    const t = new Tek(svg, [0, 0, 195, 28], [14, 44, 34, 34], 150);
    t.poly([[0, 0], [182, 0], [195, 28], [0, 28]]);
    t.h(0, 195, 28, -12, 'bovenkant 195'); t.h(0, 182, 0, 12, 'onderkant 182'); t.v(0, 28, 195, 12);
    t.tekst(165, 14, '25°', { a: 'end' });
    t.klaar();
  },
  vloer(svg) {
    const t = new Tek(svg, [0, 0, 520, 195], [14, 40, 44, 40], 330);
    t.poly(rond(520, 195, 20)); t.tekst(260, 0, 'voorkant: twee hoeken rond, straal 20', { dy: -10 });
    for (const x of [22.5, 195, 325, 497.5]) for (const y of [45, 150]) t.gat(x, y, 11);
    t.h(0, 195, 195, -14); t.h(195, 325, 195, -14); t.h(325, 520, 195, -14);
    t.h(0, 520, 0, 14);
    t.v(0, 45, 520, 12); t.v(45, 150, 520, 12); t.v(150, 195, 520, 12);
    t.tekst(22.5, 97, '22,5 uit de kant', { a: 'start', dx: -10 });
    t.klaar();
  },
  regen(svg) {
    const t = new Tek(svg, [0, 0, 195, 115], [14, 40, 44, 40], 230);
    t.poly(rond(195, 115, 15));
    for (const x of [72.5, 122.5]) t.gat(x, 67, 11);
    t.h(72.5, 122.5, 115, -14); t.h(0, 195, 0, 14); t.v(0, 115, 195, 12);
    t.v(67, 115, 122.5, 14, '48');
    t.tekst(0, 115, 'katkant', { a: 'start', dx: 6, dy: 18 });
    t.klaar();
  },
  achter(svg) {
    const t = new Tek(svg, [0, 0, 520, 70], [14, 40, 44, 40], 200);
    t.rect(0, 0, 520, 70);
    for (const x of [235, 285]) t.gat(x, 35, 13);
    t.h(0, 235, 70, -14); t.h(235, 285, 70, -14); t.h(285, 520, 70, -14); t.h(0, 520, 0, 14); t.v(0, 70, 520, 12);
    t.klaar();
  },
  wand(svg) {
    const t = new Tek(svg, [0, 0, 325, 412], [44, 44, 16, 70], 520);
    t.poly(wandVorm, 'hout'); t.poly(kattenkop, 'stil');
    for (const [x, y] of [[95, 35], [195, 35], [295, 35], [22.5, 281], [22.5, 311]]) t.gat(x, y, 11);
    t.h(0, 95, 0, 14); t.h(95, 195, 0, 14); t.h(195, 295, 0, 14); t.h(0, 325, 0, 44);
    t.v(0, 328, 0, -14); t.v(0, 344, 325, 14);
    t.lijn(180, 412, 180, 345, 'maat'); t.tekst(180, 356, 'nok 412', { dy: 0 });
    t.tekst(165, 220, 'rond 200', { c: 'n' }); t.tekst(165, 190, 'midden: 165 en 220');
    t.lijn(165, 214, 165, 226); t.tekst(0, 140, 'achter', { a: 'start', dx: 8 }); t.tekst(325, 140, 'voor', { a: 'end', dx: -8 });
    t.klaar();
  },
  kat(svg) {
    const t = new Tek(svg, [-150, -150, 200, 400], [30, 8, 8, 24], 620);
    kat(t, 0, 0, 'var(--hout)', 'var(--hout)');
    for (let x = -150; x <= 200; x += 50) { t.lijn(x, -150, x, 400, 'raster'); t.tekst(x, -150, x, { dy: 18 }); }
    for (let y = -150; y <= 400; y += 50) { t.lijn(-150, y, 200, y, y ? 'raster' : 'streep'); t.tekst(-150, y, y, { a: 'end', dx: -5 }); }
    for (const x of [-25, 25]) t.gat(x, -100, 8.5);
    t.tekst(0, 0, 'bovenkant paal', { dy: -7 });
    t.klaar();
  },
  zPaal: s => balk(s, 2400, 85, [['A', 1220]]),
  zBalk: s => balk(s, 3000, 120, [['B', 505], ['B', 505], ['bekisting', 345], ['', 345], ['', 345], ['', 345]]),
  zRegel: s => balk(s, 2500, 70, [['C', 375], ['C', 375], ['D', 520]]),
  zPlank: s => balk(s, 2500, 195, [['E', 640], ['E', 640], ['F', 520], ['F', 520], ['G', 115]]),
  zPlaat(svg) {
    const t = new Tek(svg, [0, 0, 1220, 610], [6, 44, 10, 40], 420);
    t.rect(0, 0, 1220, 610, 'rest');
    [30, 385].forEach(x => {
      t.poly(wandVorm.map(([a, h]) => [x + (x > 100 ? 325 - a : a), 60 + h]));
      t.poly(kattenkop.map(([a, h]) => [x + (x > 100 ? 325 - a : a), 60 + h]), 'stil');
      t.tekst(x + 163, 280, 'H', { c: 'n' });
    });
    kat(t, 870, 180, 'var(--hout)', 'var(--hout)');
    t.tekst(870, 290, 'K', { c: 'n' });
    t.h(0, 1220, 0, 12); t.v(0, 610, 1220, 12);
    t.klaar();
  },
};
function touw(t, x0, x1, z0, n) {
  t.rect(x0, z0, x1, z0 + n * TOUW.d, 'stil');
  for (let i = 1; i < n; i++) t.lijn(x0, z0 + i * TOUW.d, x1, z0 + i * TOUW.d);
}
function fundering(t, x0, x1) { t.rect(x0, -480, x1, 20, 'streep'); }
// H-paalhouder van voren: twee strippen met twee dwarsplaten
function houderVoor(t) {
  for (const k of [-1, 1]) t.rect(k * 45.5, -252, k * 50.5, 348, 'gat');
  t.rect(-48, 43, 48, 48, 'gat'); t.rect(-48, -134.5, 48, -129.5, 'gat');
}
function balk(svg, lang, hoog, stukken) {
  const t = new Tek(svg, [0, 0, lang, hoog], [6, 8, 8, 36], 170);
  t.rect(0, 0, lang, hoog, 'rest');
  let x = 0;
  for (const [naam, l] of stukken) {
    t.rect(x, 0, x + l, hoog);
    if (naam.length === 1) t.tekst(x + l / 2, hoog / 2, naam, { c: 'n' });
    x += l + 3;
  }
  t.h(0, lang, 0, 12);
  t.klaar();
}
{
  const teken = svg => tekeningen[svg.dataset.tek]?.(svg);
  const ro = new ResizeObserver(r => r.forEach(e => {
    const b = Math.round(e.contentRect.width);
    if (b && e.target.dataset.b !== String(b)) { e.target.dataset.b = b; teken(e.target); }
  }));
  document.querySelectorAll('svg[data-tek]').forEach(s => ro.observe(s));
}
