// Turns the supplier's YML/XML stock feed into a compact tree:
// brand -> model -> variant (years / body / seats) -> material -> colors in stock.
// Everything in the homepage stock picker comes from here.

const MATERIALS = {
  e: 'Eco piele',
  r: 'Eco piele Romb',
  a: 'Alcantara',
  ar: 'Alcantara Romb',
  v: 'Eco piele + Velur',
  lm: 'Modul turnat (eco piele)',
  lma: 'Modul turnat (alcantara)',
  u: 'Universale',
};
// Nappa (vendor suffix 'n') is not sold: offers with materials missing here are skipped
const MATERIAL_ORDER = ['e', 'r', 'a', 'ar', 'v', 'lm', 'lma', 'u'];

const BRAND_NAMES = {
  AUDI: 'Audi', BELGEE: 'Belgee', BMW: 'BMW', BRILLIANCE: 'Brilliance', BYD: 'BYD',
  CHANGAN: 'Changan', CHERY: 'Chery', CHEVROLET: 'Chevrolet', CHRYSLER: 'Chrysler',
  CITROEN: 'Citroën', DAEWOO: 'Daewoo', DATSUN: 'Datsun', DODGE: 'Dodge',
  DONGFENG: 'Dongfeng', EVOLUTE: 'Evolute', FAW: 'FAW', FIAT: 'Fiat', FORD: 'Ford',
  FOTON: 'Foton', GEELY: 'Geely', 'GREAT WALL': 'Great Wall', HAVAL: 'Haval',
  HONDA: 'Honda', HYUNDAI: 'Hyundai', IVECO: 'Iveco', JAC: 'JAC',
  'JAECOO / JELAND': 'Jaecoo', JETOUR: 'Jetour', JETTA: 'Jetta', KAIYI: 'Kaiyi',
  KIA: 'Kia', LADA: 'Lada', 'LAND ROVER': 'Land Rover', LEXUS: 'Lexus', LIFAN: 'Lifan',
  MAZDA: 'Mazda', MERCEDES: 'Mercedes-Benz', MINI: 'MINI', MITSUBISHI: 'Mitsubishi',
  NISSAN: 'Nissan', OMODA: 'Omoda', OPEL: 'Opel', PEUGEOT: 'Peugeot', RAVON: 'Ravon',
  RENAULT: 'Renault', SEAT: 'SEAT', SKODA: 'Škoda', SMART: 'Smart', SOLARIS: 'Solaris',
  SOLLERS: 'Sollers', SSANGYONG: 'SsangYong', SUBARU: 'Subaru', SUZUKI: 'Suzuki',
  TANK: 'Tank', TENET: 'Tenet', TESLA: 'Tesla', TOYOTA: 'Toyota', UAZ: 'UAZ',
  VOLKSWAGEN: 'Volkswagen', VOLVO: 'Volvo', XCITE: 'Xcite',
  'ГАЗ': 'GAZ', 'ГАЗель': 'GAZelle', 'МОСКВИЧ': 'Moskvich', 'ТагАЗ': 'TagAZ',
  'Грузовой автотранспорт': 'Camioane',
};
const SKIP_ROOTS = ['Заказные позиции'];
const UNIVERSAL_ROOT = /универсальн/i;

// words a segment may start with -> brand display name
const BRAND_PREFIXES = [
  ['land rover', 'Land Rover'], ['great wall', 'Great Wall'], ['mercedes-benz', 'Mercedes-Benz'],
  ['mercedes', 'Mercedes-Benz'], ['vw', 'Volkswagen'], ['volkswagen', 'Volkswagen'],
  ['citroën', 'Citroën'], ['citroen', 'Citroën'], ['skoda', 'Škoda'], ['jaecoo', 'Jaecoo'],
  ['газель', 'GAZelle'], ['газ', 'GAZ'], ['москвич', 'Moskvich'], ['тагаз', 'TagAZ'],
];
for (const [k, v] of Object.entries(BRAND_NAMES)) {
  if (/^[A-Z ]+$/.test(k)) BRAND_PREFIXES.push([k.toLowerCase(), v]);
}
BRAND_PREFIXES.sort((a, b) => b[0].length - a[0].length);

const LOOKALIKE = { 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'Т': 'T', 'Х': 'X', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x' };
const latinize = (s) => s.replace(/[АВСЕКМНОРТХаеорсх]/g, (ch) => LOOKALIKE[ch]);
const hasCyr = (s) => /[А-Яа-яЁё]/.test(s);
// a token that is Latin once look-alike Cyrillic letters are swapped (e.g. "А6", "Х250")
// lower-case Russian words made only of look-alike letters ("со", "с") are not Latin
const latinToken = (t) => {
  if (hasCyr(t) && !/[А-ЯЁ]/.test(t) && !/\d/.test(t)) return null;
  const l = latinize(t); return hasCyr(l) ? null : l;
};
// split "A / B" on slashes that are not inside parentheses
function splitSegments(s) {
  const out = []; let depth = 0; let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && s.startsWith(' / ', i)) { out.push(cur.trim()); cur = ''; i += 2; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean);
}

// photos go out as our own address (/poza/<id>.jpg, served by api/image.js), never the supplier's
const ownPhoto = (url) => {
  const m = (url || '').match(/([0-9a-f]{32})\.jpg$/);
  return m ? `/poza/${m[1]}.jpg` : '';
};

// number of seats from the category name: "(3 места)" -> 3, not written -> 5, "8-11 мест" -> 0 (unclear)
function seatsOf(name) {
  const m = name.match(/(?:(\d+)\s*[-/]\s*)?(\d+)\s*мест/i);
  if (!m) return 5;
  return m[1] ? 0 : +m[2];
}

const decode = (s) => s
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();

const ROMAN = /^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$/;
const BODY = {
  sd: 'Sedan', hb: 'Hatchback', wag: 'Combi', coupe: 'Coupé', cabrio: 'Cabrio',
  van: 'Van', lb: 'Liftback', sw: 'Combi',
};

function yearsOf(text) {
  // "с 11-18г.", "c 2011-2016г.", "94-01г.", "с 23г.", "до 11г."
  const re = /(с|c|до|от)?\s*((?:19|20)?\d{2})\s*(?:-\s*((?:19|20)?\d{2}))?\s*г/g;
  let m;
  while ((m = re.exec(text))) {
    const full = (y) => { const n = +y; return y.length === 4 ? n : (n >= 50 ? 1900 + n : 2000 + n); };
    const a = full(m[2]);
    const b = m[3] ? full(m[3]) : null;
    if (a < 1950 || a > 2035) continue;
    if (m[1] === 'до') return { from: null, to: a };
    return { from: a, to: b };
  }
  return { from: null, to: null };
}

function yearsLabel(y) {
  if (y.from && y.to) return `${y.from}–${y.to}`;
  if (y.from) return `din ${y.from}`;
  if (y.to) return `până în ${y.to}`;
  return 'Toți anii';
}

// Romanian details from the Russian description (generation, body, seats ...)
function details(rest) {
  const out = [];
  const add = (s) => {
    if (!s) return;
    const low = s.toLowerCase();
    if (out.some((o) => o.toLowerCase() === low || o.toLowerCase().split(/[\s/]+/).includes(low))) return;
    out.push(s);
  };
  let t = ' ' + rest + ' ';

  // parenthesised Latin codes like (B5), (8U), (W210), (Active)
  t = t.replace(/\(([^()]*)\)/g, (all, inner) => {
    const l = latinToken(inner.trim().replace(/\s+/g, ' ').replace(/ \/ /g, '/'));
    if (l && l.length <= 24 && !/^\d+\/\d+$/.test(l)) { add(l); return ' '; }
    return ' ' + inner + ' ';
  });

  const rules = [
    [/до\s+рестайлинга/i, 'înainte de facelift'],
    [/(?<!до\s)рестайлинг\s*(\d)/i, (m) => `facelift ${m[1]}`],
    [/(?<!до\s)рестайл(?!инга)/i, 'facelift'],
    [/(\d+)\s*-?\s*(?:х|ти)?\s*дв(?:ерн)?\.?/i, (m) => `${m[1]} uși`],
    [/(\d+)\s*мест/i, (m) => `${m[1]} locuri`],
    [/40\/60/, 'spătar 40/60'],
    [/сплошн/i, 'spătar întreg'],
    [/без\s+(?:задн(?:его|\.)?\s*)?подлокотник/i, 'fără cotieră spate'],
    [/с\s+(?:задн(?:им|\.)?\s*)?подлокотник/i, 'cu cotieră spate'],
    [/без\s+подголовник/i, 'fără tetiere'],
    [/без\s+столик/i, 'fără măsuțe'],
    [/подушками\s+безопасности/i, 'cu airbag în spătare'],
    [/отдельных\s+кресл/i, 'scaune separate'],
    [/китайская\s+сборка/i, 'asamblare China'],
    [/комплектаци[яи]\s+([A-Za-z][A-Za-z0-9+-]*(?:\s*\/\s*[A-Za-z][A-Za-z0-9+-]*)*)/i, (m) => `echipare ${m[1].replace(/\s+/g, '')}`],
    [/(?:кроссовер)/i, 'crossover'],
    [/(?:седан)/i, 'Sedan'],
    [/(?:удлиненн)/i, 'versiune lungă'],
  ];
  for (const [re, val] of rules) {
    const m = t.match(re);
    if (m) add(typeof val === 'function' ? val(m) : val);
  }

  for (const raw of t.split(/\s+/)) {
    if (!raw) continue;
    const tok = raw.replace(/[.,;]+$/, '');
    const l = latinToken(tok);
    if (!l) continue;
    if (/^\d{2,4}(-\d{2,4})?г?$/.test(l) || /^(c|c\d)$/i.test(l) || l === '/' || l === '-') continue;
    if (/^\d+\/\d+$/.test(l)) continue;
    if (/^\d+$/.test(l)) continue;
    const parts = l.split('/');
    if (parts.every((p) => BODY[p.toLowerCase()])) { add(parts.map((p) => BODY[p.toLowerCase()]).join(' / ')); continue; }
    if (ROMAN.test(l)) { add(l); continue; }
    if (/^[A-Za-z][A-Za-z0-9+\-]*$/.test(l) && l.length > 1) add(l);
    else if (parts.length > 1 && parts.every((p) => /^[A-Za-z][A-Za-z0-9+\-]*$/.test(p))) { // trims: Ambiente/Trend
      const key = parts.join('/').toLowerCase();
      if (!out.some((o) => o.toLowerCase().replace(/^echipare\s+/, '').replace(/\s+/g, '') === key))
        add(parts.map((p) => p[0].toUpperCase() + p.slice(1)).join(' / '));
    }
  }
  return out;
}

// what the supplier's category name does not say, but the cover depends on
const FIT_NOTES = [
  [/Ford Focus III Ambiente\/Trend/i, 'fără cotieră spate'],
  [/Ford Focus III Sport\/Titanium/i, 'cu cotieră spate'],
];

const STOP = (tok) => {
  if (!tok) return true;
  if (tok.startsWith('(') || tok === '/' || tok === '-') return true;
  const l = latinToken(tok.replace(/[.,]+$/, ''));
  if (!l) return true;                                // Russian word
  if (/^c$/i.test(l)) return true;                    // "с 11-18г."
  if (/^\d{2}(-\d{2})?г/.test(tok) || /^\d{2}-\d{2}/.test(l)) return true; // years
  if (ROMAN.test(l)) return true;                     // generation
  if (/^\d+\/\d+$/.test(l)) return true;              // 40/60
  if (l.split('/').every((p) => BODY[p.toLowerCase()])) return true;
  return false;
};

function normModel(name) {
  return name
    .replace(/[-\s]?(klasse|класс|klass)\b/i, '-Class')
    .replace(/[-\s]?class\b/i, '-Class')
    .replace(/\s+/g, ' ')
    .trim();
}

function brandOfSegment(seg) {
  const low = seg.toLowerCase();
  for (const [p, name] of BRAND_PREFIXES) {
    if (low.startsWith(p + ' ') || low === p) return { brand: name, rest: seg.slice(p.length).trim() };
  }
  return null;
}

function parseSegment(seg, brandName) {
  const b = brandOfSegment(seg);
  let rest = (b ? b.rest : seg).replace(/[-\s]?(?:Класс|класс|Klasse|klasse)/g, '-Class');
  // "KIA KIA Rio" / "LADA LADA 2107"
  const again = brandOfSegment(rest);
  if (again && again.brand === (b ? b.brand : brandName)) rest = again.rest;
  const toks = rest.split(/\s+/).filter(Boolean);
  const modelToks = [];
  let i = 0;
  for (; i < toks.length; i++) {
    if (STOP(toks[i])) break;
    modelToks.push(latinToken(toks[i].replace(/[.,]+$/, '')));
  }
  let model = normModel(modelToks.join(' '));
  if (!model) model = toks[0] ? latinize(toks[0]) : 'Altele';
  return { brand: b ? b.brand : brandName, model, rest: toks.slice(modelToks.length ? i : 1).join(' ') };
}

function parse(xml) {
  const updated = (xml.match(/<yml_catalog date="([^"]+)"/) || [])[1] || null;

  const cats = new Map();
  const catRe = /<category id="(\d+)"\s*(?:parentId="(\d+)")?\s*>([^<]*)<\/category>/g;
  let m;
  while ((m = catRe.exec(xml))) cats.set(m[1], { id: m[1], parent: m[2] || null, name: decode(m[3]) });

  // offers
  const byCat = new Map();
  const pics = {};          // material -> picture -> count
  const offerRe = /<offer id="(\d+)"([^>]*)>([\s\S]*?)<\/offer>/g;
  const tag = (b, t) => { const r = b.match(new RegExp('<' + t + '>([^<]*)</' + t + '>')); return r ? decode(r[1]) : ''; };
  const offers = [];
  while ((m = offerRe.exec(xml))) {
    const body = m[3];
    if (/available="false"/.test(m[2])) continue;
    const qty = parseInt(tag(body, 'quantity'), 10) || 0;
    if (qty <= 0) continue;
    const code = tag(body, 'vendorCode');
    const parts = code.split('-');
    const mat = parts[parts.length - 1];
    if (!MATERIALS[mat]) continue;
    const color = parts.length >= 2 ? parts[parts.length - 2] : '';
    const pic = tag(body, 'picture');
    const catId = tag(body, 'categoryId');
    offers.push({ catId, mat, color, pic, qty, code });
    pics[mat] = pics[mat] || {};
    pics[mat][pic] = (pics[mat][pic] || 0) + 1;
  }

  // palette per material: colors keyed by picture (each picture = one colour);
  // materials that reuse one picture for every colour are keyed by colour code.
  // The supplier sometimes puts a stray picture on a single cover (a phone photo from a car,
  // a near-duplicate render, or none at all): such covers take the usual picture of their
  // colour code, and colours seen on only one or two covers are flagged (x) so they are
  // shown only for the cars that have them, not as grey tiles everywhere.
  const RARE = 3;
  const mats = [];
  const keyOf = {};
  for (const k of MATERIAL_ORDER) {
    if (!pics[k]) continue;
    const byPic = Object.keys(pics[k]).length > 1;
    const mainPic = {};
    if (byPic) {
      const perCode = {};
      for (const o of offers) {
        if (o.mat !== k || !o.pic) continue;
        const c = (perCode[o.color] = perCode[o.color] || {});
        c[o.pic] = (c[o.pic] || 0) + 1;
      }
      for (const [code, c] of Object.entries(perCode)) {
        const [pic, n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
        if (n >= RARE) mainPic[code] = pic;
      }
    }
    const counts = {};
    const offersPer = {};
    const sample = {};
    for (const o of offers) {
      if (o.mat !== k) continue;
      const key = byPic ? (o.key = mainPic[o.color] || o.pic) : o.color;
      counts[key] = (counts[key] || 0) + o.qty;
      offersPer[key] = (offersPer[key] || 0) + 1;
      sample[key] = sample[key] || o.pic;
    }
    const rare = (key) => byPic && (!key || offersPer[key] < RARE);
    const keys = Object.keys(counts).sort((a, b) => rare(a) - rare(b) || counts[b] - counts[a]);
    keyOf[k] = { byPic, index: new Map(keys.map((key, i) => [key, i])) };
    const x = keys.map((key, i) => (rare(key) ? i : -1)).filter((i) => i >= 0);
    mats.push({ k, n: MATERIALS[k], shared: !byPic, c: keys.map((key) => ownPhoto(byPic ? key : sample[key])), ...(x.length ? { x } : {}) });
  }

  for (const o of offers) {
    const ko = keyOf[o.mat];
    const ci = ko.index.get(ko.byPic ? o.key : o.color);
    if (!byCat.has(o.catId)) byCat.set(o.catId, {});
    const s = byCat.get(o.catId);
    (s[o.mat] = s[o.mat] || []).push([ci, o.qty, o.code]);
  }

  // "(смотрите раздел Opel Mokka ...)" -> borrow stock from that section
  const borrowed = new Map();
  const norm = (s) => latinize(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const allCats = [...cats.values()];
  for (const c of allCats) {
    if (byCat.has(c.id)) continue;
    const ref = c.name.match(/смотрите\s+раздел\s+([^)]+)\)/i);
    if (!ref) continue;
    const want = norm(ref[1]);
    const hit = allCats.find((x) => byCat.has(x.id) && norm(x.name).includes(want))
      || allCats.find((x) => byCat.has(x.id) && norm(x.name).startsWith(want.split(' ').slice(0, 3).join(' ')));
    if (hit) { byCat.set(c.id, byCat.get(hit.id)); borrowed.set(c.id, hit.name); }
  }

  const brands = new Map();
  const addVariant = (brand, model, v) => {
    if (!brands.has(brand)) brands.set(brand, new Map());
    const ms = brands.get(brand);
    const key = model.toLowerCase();
    if (!ms.has(key)) ms.set(key, { n: model, v: [] });
    const list = ms.get(key).v;
    if (list.some((x) => x.id === v.id || (x.s === v.s && Object.keys(v.s).length && x.y === v.y && x.d === v.d))) return;
    list.push(v);
  };

  for (const c of allCats) {
    if (!c.parent) continue;
    const root = cats.get(c.parent);
    if (!root || SKIP_ROOTS.includes(root.name)) continue;
    const stock = byCat.get(c.id) || {};
    const seats = seatsOf(/мест/i.test(c.name) ? c.name : (borrowed.get(c.id) || ''));

    const clean = c.name.replace(/\(смотрите раздел[^)]*\)/i, '').replace(/\s+/g, ' ').trim();
    const rootBrand = UNIVERSAL_ROOT.test(root.name) ? 'Universale' : (BRAND_NAMES[root.name] || root.name);
    const wholeYears = yearsOf(clean);

    if (rootBrand === 'Universale' || rootBrand === 'Camioane') {
      const y = yearsOf(clean);
      const dd = details(clean);
      const name = rootBrand === 'Universale' ? (dd[0] || 'Universale') : latinize(clean).split(/\s+\(/)[0].slice(0, 40);
      addVariant(rootBrand, name, { id: c.id, y: yearsLabel(y), f: y.from || 0, d: dd.join(' · '), o: c.name, l: seats, s: stock });
      continue;
    }

    const segs = splitSegments(clean);
    let lastBrand = rootBrand;
    segs.forEach((seg, i) => {
      const own = brandOfSegment(seg);
      if (i > 0 && !own) return; // "Vesta SW Cross" style continuations stay in the first entry
      const p = parseSegment(seg, own ? own.brand : lastBrand);
      lastBrand = p.brand;
      let y = yearsOf(seg);
      if (!y.from && !y.to) y = wholeYears;
      const d = details(p.rest);
      if (i === 0) for (const [re, note] of FIT_NOTES) if (re.test(c.name) && !d.includes(note)) d.push(note);
      if (i === 0 && segs.length > 1) {
        // mention the other cars this cover also fits
        const also = segs.slice(1)
          .map((s) => latinize(s).replace(/\(.*?\)/g, '').replace(/[()]/g, '').replace(/\s[сc]\s*\d.*$/i, '').replace(/\s+/g, ' ').trim())
          .filter((s) => s.length > 2 && !hasCyr(s) && !ROMAN.test(s));
        for (const s of segs.slice(1)) {
          if (brandOfSegment(s)) continue;
          for (const x of details(s)) if (!ROMAN.test(x) && !d.includes(x)) d.push(x);
        }
        if (also.length) d.push('se potrivește și: ' + also.join(', '));
      }
      addVariant(p.brand, p.model, { id: c.id, y: yearsLabel(y), f: y.from || 0, d: d.join(' · '), o: c.name, l: seats, s: stock });
    });
  }

  const coll = new Intl.Collator('ro', { numeric: true, sensitivity: 'base' });
  const out = [...brands.entries()]
    .map(([n, ms]) => ({
      n,
      m: [...ms.values()]
        .map((mm) => ({ n: mm.n, v: mm.v.sort((a, b) => (a.f - b.f) || coll.compare(a.d, b.d)) }))
        .sort((a, b) => coll.compare(a.n, b.n)),
    }))
    .sort((a, b) => {
      const end = (x) => (x === 'Universale' || x === 'Camioane' ? 1 : 0);
      return (end(a.n) - end(b.n)) || coll.compare(a.n, b.n);
    });

  return { updated, mats, brands: out };
}

module.exports = { parse };
