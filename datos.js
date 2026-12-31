// Datos, cuentas y guardado
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const S = {jobs: {}, exp: {}, extras: {}, people: {}, work: {}, shop: {}, rem: {}, inv: {}, quo: {}, cli: {}, old: {}, pre: {}, tr: {}, set: {}};
const PAIS = {ES: {n: ['España', 'Spagna', 'Spain', 'Spania'], iva: [21, 10, 4], cur: 'EUR'}, IT: {n: ['Italia', 'Italia', 'Italy', 'Italia'], iva: [22, 10, 5, 4], cur: 'EUR'}, UK: {n: ['Reino Unido', 'Regno Unito', 'United Kingdom', 'Marea Britanie'], iva: [20, 5, 0], cur: 'GBP'}, OT: {n: ['Otro país', 'Altro Paese', 'Other country', 'Altă țară'], iva: [20], cur: 'EUR'}};
const conf = () => ({id: 'main', lang: 'es', country: 'ES', rates: [21, 10, 4], cur: 'EUR', reclaim: true, voice: true, guide: true, mascot: true, seen: {}, co: {}, ...S.set.main});
const LANGS = [['es', 'Español'], ['it', 'Italiano'], ['en', 'English'], ['ro', 'Română']];
const LI = () => LANGS.findIndex(x => x[0] === conf().lang);
const L = (...a) => a[LI()] ?? a[Math.max(0, ['ES', 'IT', 'UK'].indexOf(conf().country))] ?? a[0];                       // L(español, italiano, inglés)
window.L_ = (...a) => L(...a);
const LOC = () => ({es: 'es-ES', it: 'it-IT', en: 'en-GB', ro: 'ro-RO'}[conf().lang]);
const money = (n, sign) => (sign && n > 0.004 ? '+' : '') + new Intl.NumberFormat(LOC(), {style: 'currency', currency: conf().cur, currencyDisplay: 'narrowSymbol', useGrouping: 'always', minimumFractionDigits: Math.abs(n % 1) > .004 ? 2 : 0, maximumFractionDigits: 2}).format(Math.abs(n) < .005 ? 0 : n);
const fdate = (d, o = {day: 'numeric', month: 'short'}) => { const x = new Date(d + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString(LOC(), o); };
const num = s => {                                          // «1.200,50», «1,200.50», «40.5»
  if (typeof s === 'number') return isFinite(s) ? s : 0;
  s = String(s ?? '').replace(/[^\d.,-]/g, ''); const c = s.lastIndexOf(','), p = s.lastIndexOf('.'), uk = conf().country === 'UK';
  if (c > -1 && p > -1) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c > -1) s = uk && /^-?\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  else if (!uk && /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s) || 0;
};
const all = c => Object.values(S[c]);
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const neto = (t, v) => r2(t / (1 + (v || 0) / 100));
const val = (t, v) => conf().reclaim ? neto(t, v) : t;      // importe que cuenta en la ganancia
const jobs = st => all('jobs').filter(j => !st || j.status === st).sort((a, b) => (b.start || '').localeCompare(a.start || '') || b.id.localeCompare(a.id));
const jname = id => id === 'general' ? L('Gasto general', 'Spesa generale', 'General expense', 'Cheltuială generală') : S.jobs[id]?.name || L('Sin obra', 'Senza cantiere', 'No job', 'Fără lucrare');
const jexp = id => all('exp').filter(e => e.ok && e.job === id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
const evat = e => conf().reclaim ? +e.vat || 0 : 0;                // exento: el IVA no aparece
const rems = () => all('rem').filter(m => !m.done).sort((a, b) => (a.at || '9').localeCompare(b.at || '9'));
const now = () => iso() + 'T' + new Date().toTimeString().slice(0, 5);
const sname = s => (s.qty && s.qty !== 1 || s.unit ? String(s.qty || 1).replace('.', conf().country === 'UK' ? '.' : ',') + ' ' + (s.unit ? s.unit + ' · ' : '') : '') + s.name;
const pend = () => all('exp').filter(e => !e.ok);
// Pagos del cliente: lista con fecha y nota; j.paid es el formato antiguo
const pays = j => [...(j.paid ? [{id: 'old', amount: j.paid, date: '', note: ''}] : []), ...(j.pays || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const addPay = (id, amount, date, note, off = 0) => { const p = {id: uid(), amount: r2(amount), date: date || iso(), note: note || '', ...(off ? {off} : {})}; put('jobs', {...S.jobs[id], pays: [...(S.jobs[id].pays || []), p]}); return p.id; };
// Cada obra tiene su color; verde, naranja y rojo quedan para decir cómo va el dinero
const PAL = ['#5aa9ff', '#b18cff', '#2fd3e6', '#ff86c3', '#8f9bff', '#d9b38c'];
const jcol = id => PAL[Math.max(0, all('jobs').map(j => j.id).sort().indexOf(id)) % PAL.length];
function calc(j) {
  const ex = all('extras').filter(e => e.job === j.id), ap = ex.filter(e => e.status === 'approved'), wa = ex.filter(e => e.status === 'sent' || e.status === 'draft');
  const sum = (a, f) => r2(a.reduce((n, x) => n + f(x), 0));
  const extras = sum(ap, e => val(e.total, e.vat)), income = r2(val(j.budget || 0, j.vat) + extras);
  const mat = sum(jexp(j.id), e => val(e.total, e.vat)), lab = sum(all('work').filter(w => w.job === j.id), w => w.cost);
  const miss = all('shop').filter(s => s.job === j.id && !s.done), missing = sum(miss, s => val(s.est || 0, conf().rates[0]));
  const toMat = Math.max(missing, r2((j.plan?.mat || 0) - mat)), toLab = Math.max(0, r2((j.plan?.lab || 0) - lab)); // lo que falta según el presupuesto
  const left = r2(income - mat - lab), fore = r2(left - toMat - toLab), pct = income > 0 ? (mat + lab) / income : mat + lab > 0 ? 1.01 : 0;
  const bill = r2((j.budget || 0) + sum(ap, e => e.total)), paid = r2(pays(j).reduce((n, p) => n + p.amount, 0));
  return {income, extras, wait: sum(wa, e => e.total), mat, lab, missing, toMat, toLab, nmiss: miss.length, left, fore, pct, bill, paid, owed: r2(bill - paid - pays(j).reduce((n, p) => n + (p.off || 0), 0)), cls: left < 0 ? 'r' : pct >= .8 || fore < 0 ? 'o' : 'g'};
}
const COL = {g: 'var(--g)', o: 'var(--o)', r: 'var(--r)'};

// Guardado: nube privada de la página si existe; si no, el propio navegador
const store = {db: null, path: '', local: 'siteai-v1', queue: {},
  async start(onData) {
    try { const c = window.claude?.use && await Promise.race([Promise.all([claude.use('db'), claude.use('user')]), new Promise(r => setTimeout(() => r([]), 12000))]);
      if (c?.[0] && c[1]) { const id = await c[1].id(); if (id) { this.db = c[0]; this.path = 'data/users/' + id; } } } catch (e) {}
    if (!this.db) { try { const d = JSON.parse(localStorage.getItem(this.local) || '{}'); for (const k in S) Object.assign(S[k], d[k]); } catch (e) {} return onData(true); }
    let first = true; const slow = setTimeout(() => first && onData(false), 10000);
    this.db.collection(this.path).limit(1000).onSnapshot(q => {
      if (q.metadata.fromCache && first && q.empty) return;
      for (const c of q.docChanges()) { const d = c.doc.data(); if (!d?.c || !S[d.c] || !d.v) continue; if (c.type === 'removed') delete S[d.c][d.v.id]; else if (!this.queue[c.doc.id]) S[d.c][d.v.id] = structuredClone(d.v); }
      if (q.metadata.fromCache && first) return;
      clearTimeout(slow); first = false; onData(true);
    }, e => { clearTimeout(slow); onData(false, e); });
  },
  write(c, id, v) {                                        // una escritura a la vez por documento
    if (!this.db) { try { localStorage.setItem(this.local, JSON.stringify(S)); } catch (e) { toast(L('No queda espacio para guardar', 'Spazio esaurito', 'Storage is full', 'Spațiu plin')); } return; }
    const key = c + '_' + id, q = this.queue[key]; if (q) { q.next = {v}; return; }
    const run = async v => { this.queue[key] = {}; try { const r = this.db.doc(this.path + '/' + key); v ? await r.set({c, v: JSON.parse(JSON.stringify(v))}) : await r.delete(); } catch (e) { toast(L('No se ha podido guardar. Revisa la conexión.', 'Non sono riuscito a salvare. Controlla la connessione.', 'Could not save. Check your connection.', 'Nu am reușit să salvez. Verifică internetul.')); }
      const n = this.queue[key].next; delete this.queue[key]; if (n) run(n.v); };
    run(v);
  }};
const put = (c, o) => { S[c][o.id] = o; store.write(c, o.id, o); return o; };
const del = (c, id) => { const o = S[c][id]; delete S[c][id]; store.write(c, id, null); return o; };
const setConf = o => put('set', {...conf(), ...o});

// Fotos
const fotos = {as: undefined, idb: null,
  async api() { if (this.as === undefined) try { this.as = window.claude?.use ? await claude.use('assets') : null; } catch (e) { this.as = null; } return this.as; },
  base() { return this.idb ||= new Promise((ok, no) => { const r = indexedDB.open('siteai-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = no; }); },
  async save(blob) { const a = await this.api(); if (a) return (await a.upload(blob)).id; const id = 'l:' + uid(), d = await this.base(); await new Promise((ok, no) => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = ok; t.onerror = no; }); return id; },
  async url(id) { if (!id.startsWith('l:')) return '/_blob/' + id; const d = await this.base(); return new Promise(ok => { const r = d.transaction('f').objectStore('f').get(id); r.onsuccess = () => ok(r.result ? URL.createObjectURL(r.result) : ''); r.onerror = () => ok(''); }); },
  async shrink(file, max = 1500) {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('img')), 'image/jpeg', .78)); }};

function demo() {
  const D = (n, k = -n) => { const d = new Date(); d.setDate(d.getDate() + k); return iso(d); }, a = (c, id, o) => put(c, {id: 'demo-' + id, demo: 1, ...o}), v = conf().rates[0], P = 'demo-p', C = 'demo-c', M = 'demo-m';
  a('jobs', 'p', {name: L('Baño · Pippo', 'Bagno · Pippo', 'Bathroom · Pippo', 'Baie · Pippo'), client: 'Pippo Martí', phone: '', address: 'C/ Sant Roc 8', budget: 3600, vat: v, start: D(19), status: 'active', terms: L('40 % al empezar, 40 % a mitad y 20 % al terminar', '40% all\'inizio, 40% a metà e 20% alla fine', '40% to start, 40% halfway, 20% at the end', '40% la început, 40% la jumătate și 20% la final'), pays: [{id: 'demo1', amount: 1500, date: D(18), note: L('Primer pago, al empezar', 'Primo pagamento, all\'inizio', 'First payment, to start', 'Prima plată, la început')}]});
  a('jobs', 'c', {name: L('Cocina · Verónica', 'Cucina · Veronica', 'Kitchen · Veronica', 'Bucătărie · Veronica'), client: 'Verónica Ruiz', phone: '', address: 'Av. del Mar 41', budget: 7900, vat: v, start: D(12), status: 'active', paid: 3000});
  a('jobs', 'm', {name: L('Reforma · C/ Mayor 12', 'Ristrutturazione · C/ Mayor 12', 'Refurb · 12 High St', 'Renovare · C/ Mayor 12'), client: 'Carmen Gil', phone: '', address: 'C/ Mayor 12', budget: 4200, vat: v, start: D(30), status: 'active', paid: 4200});
  [['p', 'Azulejos Castelló', L('Azulejo y suelo', 'Piastrelle', 'Tiles', 'Gresie și faianță'), 1120, 6], ['p', 'Fontanería Castelló', L('Tubería y desagüe', 'Tubi e scarico', 'Pipes', 'Țevi și scurgere'), 342, 5], ['p', 'Leroy Merlin', L('Cemento cola, junta', 'Colla, stucco', 'Adhesive, grout', 'Adeziv, chit'), 23.5, 0], ['c', 'Muebles Vila', L('Muebles de cocina', 'Mobili cucina', 'Kitchen units', 'Mobilă de bucătărie'), 2950, 4], ['m', 'Materiales Mar', L('Material de obra', 'Materiale edile', 'Building materials', 'Materiale de construcții'), 2650, 9]].forEach((e, i) => a('exp', 'e' + i, {job: 'demo-' + e[0], supplier: e[1], desc: e[2], total: e[3], vat: v, date: D(e[4]), ok: true}));
  a('people', 'j', {name: 'Juan', role: L('Fontanero', 'Idraulico', 'Plumber', 'Instalator'), pay: 'h', rate: 15}); a('people', 'l', {name: 'Luis', role: L('Albañil', 'Muratore', 'Builder', 'Zidar'), pay: 'd', rate: 110});
  [1, 2, 3].forEach(n => { a('work', 'wj' + n, {person: 'demo-j', job: P, date: D(n), qty: 8, pay: 'h', rate: 15, cost: 120}); a('work', 'wl' + n, {person: 'demo-l', job: n < 3 ? P : M, date: D(n), qty: 1, pay: 'd', rate: 110, cost: 110}); });
  a('work', 'wm', {person: 'demo-l', job: M, date: D(10), qty: 13, pay: 'd', rate: 110, cost: 1430, paid: true});
  a('extras', 'x1', {job: P, title: L('Cambiar tubería rota', 'Cambio tubo rotto', 'Replace broken pipe', 'Înlocuire țeavă spartă'), desc: L('Abrir la pared, cambiar el tramo de tubería y cerrar.', 'Apertura della parete, cambio del tubo e chiusura.', 'Open the wall, replace the pipe section and close.', 'Deschiderea peretelui, schimbarea țevii și închidere.'), total: 300, vat: v, status: 'sent', sentAt: D(1), date: D(1)});
  a('extras', 'x2', {job: C, title: L('3 enchufes más', '3 prese in più', '3 extra sockets', '3 prize în plus'), desc: '', total: 270, vat: v, status: 'approved', date: D(5), signedAt: D(4)});
  a('quo', 'q1', {num: 'P-DEMO', made: D(4) + 'T08:00:00', date: D(4), status: 'sent', sentAt: D(4), title: L('Pintar piso · Marta', 'Pittura casa · Marta', 'Painting · Marta', 'Zugrăvit casă · Marta'), cl: {name: 'Marta Soler', phone: '', address: 'C/ Colón 5'}, vat: v, rate: 110, terms: '', valid: 30, duration: 5, low: 1500, high: 2300, mkt: '', intro: L('Tu casa quedará limpia y luminosa, lista para entrar.', 'La tua casa sarà pulita e luminosa, pronta da vivere.', 'Your home will be clean and bright, ready to live in.', 'Casa ta va fi curată și luminoasă, gata de locuit.'), incl: [L('Proteger suelos y muebles', 'Protezione di pavimenti e mobili', 'Floors and furniture protected', 'Protejarea pardoselii și a mobilei'), L('Limpieza final', 'Pulizia finale', 'Final clean', 'Curățenie la final')], excl: [L('Mover muebles grandes', 'Spostare mobili grandi', 'Moving large furniture', 'Mutarea mobilei mari')], cmp: [], tips: [], asks: [], measures: [], shop: [], parts: [{id: 'a', n: L('Preparar paredes y techos', 'Preparazione di pareti e soffitti', 'Prepare walls and ceilings', 'Pregătirea pereților și tavanelor'), d: L('Tapar grietas y lijar, 80 m² de casa', 'Stuccatura e carteggio, casa di 80 m²', 'Fill cracks and sand, 80 m² home', 'Gletuit și șlefuit, casă de 80 m²'), price: 800, mat: 90, days: 4}, {id: 'b', n: L('Dos manos de pintura', 'Due mani di pittura', 'Two coats of paint', 'Două straturi de vopsea'), d: L('Pintura lavable blanca', 'Pittura lavabile bianca', 'White washable paint', 'Vopsea lavabilă albă'), price: 1500, mat: 380, days: 6}]});
  [[L('Mampara de ducha', 'Box doccia', 'Shower screen', 'Cabină de duș'), 290], [L('Grifo termostático', 'Miscelatore', 'Thermostatic tap', 'Baterie'), 95]].forEach((s, i) => a('shop', 's' + i, {job: P, name: s[0], est: s[1], done: false}));
}
