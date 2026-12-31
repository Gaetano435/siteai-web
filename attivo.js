// La pantalla no se apaga mientras hablas, mientras la IA trabaja o mientras Livello contesta
const awake = {w: null, asking: false, till: 0, told: false,
  need() { return !!(ia.live || ia.busy || ia.asking || document.body.classList.contains('dice') || cur()[0] === 'loading' || $('.liv.lv-pensa, .liv.lv-scrive')); },
  async on() { this.till = Date.now() + 6e4; if (this.w || this.asking || document.hidden || !navigator.wakeLock) return; this.asking = true; try { const w = await navigator.wakeLock.request('screen'); this.w = w; w.addEventListener('release', () => { if (this.w === w) this.w = null; }); } catch (e) { if (!this.told && !document.hidden) { this.told = true; bug('blocco schermo ' + (e?.name || e), 'schermo'); } } this.asking = false; },
  off() { const w = this.w; this.w = null; w?.release?.().catch(() => {}); },
  tick() { if (this.need()) this.on(); else if (this.w && Date.now() > this.till) this.off(); }};
setInterval(() => { try { awake.tick(); } catch (e) {} }, 1500);
document.addEventListener('visibilitychange', () => { if (!document.hidden && awake.need()) awake.on(); });
// Si falla la red al final de una explicación larga, la grabación no se pierde
A.micAgain = () => { closeSheet(); const l = ia.lost; if (l) ia.tx(l.b, l.sec, false); };
A.micDrop = () => { ia.lost = null; closeSheet(); };
// Nombre del cliente: se escribe donde se necesita y nada es obligatorio
const headIn = (k, l, v, o = '') => `<label class="f">${l}<input data-hd="${k}" value="${esc(v || '')}" autocomplete="off" ${o}></label>`;
const headNames = () => `<datalist id="hdn">${clients().slice(0, 40).map(c => `<option value="${esc(c.name)}">`).join('')}</datalist>`;
const headCard = q => `<section class="c" data-hq="${q.id}"><h2>${L('A nombre de', 'Intestato a', 'Made out to', 'Pe numele')}</h2>${headIn('name', L('Nombre del cliente (si quieres)', 'Nome del cliente (se vuoi)', 'Client name (optional)', 'Numele clientului (dacă vrei)'), q.cl.name, 'list="hdn" autocapitalize="words" style="font-size:19px;font-weight:600"')}<details ${q.cl.phone || q.cl.address ? 'open' : ''}><summary>${L('Teléfono y dirección', 'Telefono e indirizzo', 'Phone and address', 'Telefon și adresă')}</summary><div class="col" style="gap:12px;padding-top:12px">${headIn('phone', L('WhatsApp (con prefijo, +34…)', 'WhatsApp (con prefisso, +39…)', 'WhatsApp (with +44…)', 'WhatsApp (cu prefix, +40…)'), q.cl.phone, 'inputmode="tel"')}${headIn('address', L('Dirección', 'Indirizzo', 'Address', 'Adresă'), q.cl.address)}</div></details>${headNames()}</section>`;
const headNew = () => `<section class="c" data-hq="new">${headIn('name', L('¿Para quién es? (si quieres)', 'Per chi è? (se vuoi)', 'Who is it for? (optional)', 'Pentru cine e? (dacă vrei)'), qn.cl?.name, 'list="hdn" autocapitalize="words"')}${headNames()}</section>`;
document.addEventListener('input', e => { const k = e.target.dataset?.hd; if (!k) return; const id = e.target.closest('[data-hq]').dataset.hq, v = e.target.value.trimStart(); if (id === 'new') { qn.cl = {...(qn.cl || {}), [k]: v}; if (!v.trim()) delete qn.cl; } });
document.addEventListener('change', e => { const k = e.target.dataset?.hd; if (!k) return; const box = e.target.closest('[data-hq]'), id = box.dataset.hq, v = e.target.value.trim(), c = k === 'name' && v ? clients().find(x => x.id === ckey(v)) : null;
  if (id === 'new') { qn.cl = v ? {name: v, ...(c?.phone ? {phone: c.phone} : {}), ...(c?.address ? {address: c.address} : {})} : undefined; return; }
  const q = Q(id); if (!q) return; const cl = {...q.cl, [k]: v}; if (c) for (const x of ['phone', 'address']) if (!cl[x] && c[x]) { cl[x] = c[x]; const i = box.querySelector(`[data-hd=${x}]`); if (i) i.value = c[x]; } put('quo', {...q, cl}); const p = $('#app .paper'); if (p && cur()[0] === 'quoView') p.outerHTML = qPaper(Q(id)); });
