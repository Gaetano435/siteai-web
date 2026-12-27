// El asistente dentro de cada pantalla: ya sabe de qué presupuesto u obra se habla, hace los cambios en el momento y se pueden deshacer
const BAR = ['quo', 'mats', 'quoEdit', 'quoView', 'shop', 'quoNew'], TK = {};
const tkey = () => { const [n, a] = cur(); return n === 'cli' ? 'cli|' + a : n === 'past' ? 'past' : n === 'quoNew' ? 'new' : (n === 'shop' ? 'job|' : 'quo|') + a; };
const barOn = () => { const [n, a] = cur(); return n === 'quoNew' || n === 'past' || (n === 'cli' && !!S.jobs[a]) || (n === 'shop' ? !!S.jobs[a] : BAR.includes(n) && !!Q(a)); };
const barPh = () => ({cli: L('Ya hemos terminado…', 'Abbiamo finito…', 'We have finished…'), quoAsk: L('Escribe la respuesta…', 'Scrivi la risposta…', 'Type your answer…'), past: L('Cuéntame…', 'Raccontami…', 'Tell me…'), quoNew: L('Cuéntame…', 'Raccontami…', 'Tell me…'), shop: L('¿Qué necesitas?', 'Cosa ti serve?', 'What do you need?'), mats: L('Añade o cambia…', 'Aggiungi o cambia…', 'Add or change…')}[cur()[0]] || L('Dime qué cambio…', 'Dimmi cosa cambio…', 'Tell me a change…'));
const barH = () => `<div id="aib"><div id="aipw">${panel()}</div><div id="ms"></div><form id="ask" data-f="ask"><textarea class="say" id="say" rows="1" aria-label="${barPh()}" placeholder="${barPh()}"></textarea>${ia.canHear() ? `<button type="button" id="mic" data-a="mic" aria-label="${L('Hablar', 'Parla', 'Talk')}">${I('mic')}</button>` : ''}<button id="snd" aria-label="${L('Enviar', 'Invia', 'Send')}">${I('send')}</button></form></div>`;
function panel() {
  const k = tkey(), M = TK[k] || [], i = M.length - 1, m = M[i]; if (!m || k === 'new' && !m.wait || m.hide || !m.wait && m.scr !== cur()[0]) return '';
  if (m.wait) return `<div class="aip" role="status"><div class="row">${lvWait(m.step ? 'scrive' : 'pensa')}<b>${m.step || L('Un momento…', 'Un attimo…', 'One moment…')}</b></div></div>`;
  return `<div class="aip" role="status"><div class="row" style="align-items:flex-start"><b class="grow">${esc(m.ai)}</b><button class="rb" data-a="aiHide" aria-label="${L('Cerrar', 'Chiudi', 'Close')}">${I('x')}</button></div>${(m.ch || []).slice(0, 7).map(x => `<span class="ch_">${esc(x)}</span>`).join('')}${m.ch?.length > 7 ? `<span class="m">${L(`y ${m.ch.length - 7} cambios más`, `e altre ${m.ch.length - 7} modifiche`, `and ${m.ch.length - 7} more changes`)}</span>` : ''}${m.res ? `<b ${m.cls ? `class="c${m.cls}"` : ''}>${esc(m.res)}</b>` : ''}${m.note ? `<span class="co">${esc(m.note)}</span>` : ''}${m.undone ? `<span class="m">${L('Deshecho', 'Annullato', 'Undone')}</span>` : m.try ? `<div class="bs">${btn(L('Hazlo así', 'Fai così', 'Do it'), 'aiDo', i, 'p', 'ok')}</div>` : m.undo && sj(snap(...k.split('|'))) === m.after ? `<div class="bs">${btn(L('Deshacer', 'Annulla', 'Undo'), 'aiUndo', i, '', 'undo')}</div>` : ''}</div>`;
}
const barUI = () => { const p = $('#aipw'); if (p) { p.innerHTML = panel(); p.hidden = !!mEl()?.value.trim(); } };
// Copia para deshacer, comparada sin mirar el orden de los campos
const sj = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);
const snap = (c, id) => c === 'quo' ? S.quo[id] : all('shop').filter(s => s.job === id).sort((a, b) => a.id < b.id ? -1 : 1);

// Lo que se entiende sin IA: solo nombres de material con cantidad o precio, sin órdenes ni preguntas
const CMD = new Set('togli togliere leva levare elimina cancella rimuovi cambia cambiare modifica metti mettere mettila mettilo mettile mettili porta portala aggiungi aumenta diminuisci riduci raddoppia dimezza abbassa alza sposta sostituisci correggi invece anzi non quanto quanta quanti quante quale quali perche cosa come quando posso puoi voglio vorrei devo serve servono costa costano manca mancano prezzo sconto tutti tutte ricordami comprato comprati preso presi ho abbiamo mi ci quita quitar saca borra pon poner ponlo ponla ponme anade sube baja reduce sustituye corrige no cuanto cuanta cuantos cuantas cual como cuando puedo puedes quiero necesito falta faltan cuesta cuestan precio descuento todos todas recuerdame comprado tengo he hemos me remove delete change add increase decrease raise lower replace instead not dont how what which why when can could want need needs cost costs price discount remind bought have i we should actually se faccio fai fare facciamo fammi lascia lascialo tieni tienilo arrotonda chiudi inizio iniziamo inizia comincio comincia parto finisco giornata giornate giorni giorno settimana domani oggi margine guadagno guadagnare cliente preventivo ricarico si hago haz hacemos hazme hazlo deja dejalo redondea empiezo empezamos empieza dias dia semana manana hoy margen gano ganar presupuesto if do leave keep round start begin days day week tomorrow today margin profit client customer quote give us it is are'.split(' '));
const plain = t => { if (/[?¿!]/.test(t) || /^\s*(set|put|take|make|double|halve|porta|get)\s+(the|all|it|out|off|la|il|lo|le|i|gli)\s/i.test(t)) return false; const W = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean); if (W.some(w => CMD.has(w) && w !== 'porta')) return false; const P = parseMats(t); return P.length > 0 && P.every(p => p.n.split(' ').length <= 7); };

const OPS = `{"op":"mat+","n":"material without the quantity","qty":1,"unit":"rolls, bags, m2... in LANG or empty","up":0,"est":false}  (up = price of ONE unit incl. VAT. If he gives a total, divide by qty. If he gives no price use KNOWN PRICES, else your honest estimate with est:true)
{"op":"mat","id":"m1","n":"","qty":0,"add":0,"unit":"","up":0}  (change a material: send only what changes. qty = new quantity when he says the final one ("make it 8"). add = how many more or fewer when he says a difference ("two more" -> 2, "one less" -> -1, "two more, no, three" -> 3): never add them up yourself)
{"op":"mat-","id":"m1"}`;
async function ctxAsk(c, id, text, hist) {
  const job = c === 'job', q = job ? null : Q(id), k = q && calcQ(q), X = mget(c, id), today = `Today is ${new Date().toLocaleDateString('en-GB', {weekday: 'long'})} ${iso()}.`, on = q && ['draft', 'sent'].includes(q.status);
  const data = {materials: X.map((l, i) => ({id: 'm' + (i + 1), n: l.n, qty: l.qty, unit: l.unit || undefined, up: r2(l.up || 0), total: l.est, bought: l.done || undefined})), ...(job ? {job: jname(id), start: S.jobs[id].ask ? 'not decided' : S.jobs[id].start} : {title: q.title, client: q.cl, status: q.status, start: q.start || 'not decided', daysOnSite: q.duration, peopleOnSite: men(q), town: zoneOf(q) || 'not said', pricesFoundOnline: q.web?.X?.map(p => [p.n, p.low, p.high, p.unit, p.site]), paymentTerms: q.terms, validDays: q.valid,
    items: q.parts.map((p, i) => ({id: 'i' + (i + 1), n: p.n, d: p.d, personDays: p.days, price: p.price})), figures: {priceInclVat: k.tot, vatPercent: q.vat, materialsExclVat: Math.round(k.mat), personDays: k.days, costPerPersonDay: q.rate, labourCost: Math.round(k.lab), heKeeps: Math.round(k.left), heKeepsPercent: Math.round(k.pct * 100), breakEvenPriceInclVat: k.floor, suggestedPriceInclVat: k.adv, usualMarketRangeInclVat: k.high ? [k.low, k.high] : undefined}, whatMovesThePrice: q.mkt || undefined, measures: q.measures, questionsStillOpen: q.asks, clientIntro: q.intro, included: q.incl, notIncluded: q.excl, tips: q.tips})};
  return ia.json(`You are SiteAI, the assistant inside ${job ? `the MATERIALS LIST of the job "${jname(id)}"` : `one QUOTE ("${q.title}")${cur()[0] === 'mats' ? ', on its materials screen' : cur()[0] === 'quoView' ? ', on the document the client will see' : ''}`} of a small renovation contractor who hates typing. Everything he says is about this ${job ? 'list' : 'quote'}: never ask which one. He speaks fast and corrects himself: the last thing he says wins. ${today} Currency ${conf().cur}. ${conf().reclaim ? 'All prices he says include VAT.' : 'Never mention VAT.'}
DATA: ${JSON.stringify(data)}
KNOWN PRICES (what he paid or used before, per unit): ${JSON.stringify(matMem().filter(m => m.up).slice(0, 40).map(m => [m.n, r2(m.up), m.unit]))}
LAST MESSAGES: ${JSON.stringify(hist)}
HE SAYS: ${JSON.stringify(text)}

Return ONLY JSON {"reply":"","try":false,"ops":[]}.
reply = ONE short spoken sentence in ${LN()}, plain trade words. The app applies the ops at once, lists every change and shows the new price and what he keeps: so never write resulting totals or repeat the figures; say it is done in a few words. For a question, answer from DATA and leave ops empty. Never invent figures or calculate results yourself.
try = true when he only wonders ("what if", "how much would I keep at 4000"): send the ops for that case, the app works out the result without saving it, and reply is just a few words such as "${L('Quedaría así:', 'Verrebbe così:', 'It would look like this:')}".
Match materials and items by meaning, also when he uses another word. If two match and it matters, ask which one and send no ops. If what he wants to change is not there, say so.
OPS:
${OPS.replace('LANG', LN())}
${job ? `{"op":"bought","id":"m1"}
{"op":"start","date":"YYYY-MM-DD"}  (the day the work starts)` : `{"op":"item+","n":"what the client gets, max 8 words","d":"one sentence for the client","how":"quantity ÷ output = days","days":0,"price":0}  (a new item of work. price only if he says it: otherwise 0 and the app works it out from days and materials. Add its materials with mat+. If he only adds a material for a piece of work that no item covers, end the reply asking if you should add the fitting too)
{"op":"item","id":"i1","n":"","d":"","days":0,"price":0}  (send only what changes; days = person-days)
{"op":"item-","id":"i1"}  (also remove the materials used only by it with mat-)
{"op":"total","v":0}  (he fixes the final price for the client)  {"op":"pct","v":-5}  (discount or increase in percent)  {"op":"keep","pct":0,"eur":0}  (he says how much he wants to keep: one of the two)  {"op":"auto"}  (go back to the suggested price)
{"op":"set","title":"","client":"","phone":"","address":"","start":"YYYY-MM-DD","duration":0,"men":0,"zone":"","rate":0,"terms":"","valid":0,"intro":"","incl":[],"excl":[]}  (send only the fields that change; men = people on site; duration = days on site, only if he fixes it; zone = town of the job; rate = cost per person per day; incl and excl = the whole new list; intro, incl and excl in ${LNQ()}, never promising guarantees or dates he did not mention)
{"op":"redo"}  (alone, only when he gives a measure, answers one of the questions still open or changes the kind of work or quality, so that quantities, days and materials of several items must be estimated again)
${NORMS}`}
{"op":"main"}  (alone, when it is about something else: other jobs, receipts, hours worked, payments, reminders)${job || on ? '' : `
The quote is already ${q.status === 'won' ? 'ACCEPTED' : 'closed'}: items and price cannot change. If he asks for that, say so${q.status === 'won' ? ' and suggest an extra in the job' : ''}.`}`, [], {kind: 'edit', q: text});
}

// Aplica los cambios sobre una copia; las cuentas las hace la app
function opsQuo(q, ops) {
  const base = calcQ(q), open = ['draft', 'sent'].includes(q.status), r = base.cost && base.tot && base.left > 0 ? base.tot / base.cost : (1 + qv(q) / 100) / (1 - (conf().mg || 25) / 100), nn = v => num(v) > 0 ? num(v) : 0, mats = qmat(q), pid = s => q.parts[+String(s || '').replace(/\D/g, '') - 1]?.id;
  const n = {...q, cl: {...q.cl}}; n.shop = opsMat(mats, ops); if (sj(n.shop) !== sj(mats)) { n.ml = n.mh = true; } else n.shop = q.shop;
  let P = q.parts.map(p => ({...p})), hand = false; const fresh = [], fix = {}, set = {};
  for (const o of ops) { const s = k => String(o[k] || '').trim();
    if (o.op === 'set') { for (const k of ['title', 'terms', 'intro']) if (s(k)) n[k] = s(k); if (s('client')) n.cl.name = s('client'); for (const k of ['phone', 'address']) if (s(k)) n.cl[k] = s(k); if (/^\d{4}-\d\d-\d\d$/.test(o.start || '')) n.start = o.start; if (nn(o.men)) n.men = Math.min(9, Math.round(num(o.men))); if (s('zone')) n.zone = s('zone'); if (nn(o.duration)) { n.duration = Math.round(num(o.duration)); n.durm = true; } if (nn(o.valid)) n.valid = Math.round(num(o.valid)); if (nn(o.rate)) n.rate = r2(num(o.rate)); for (const k of ['incl', 'excl']) if (Array.isArray(o[k]) && o[k].length) n[k] = strs(o[k], 10); }
    if (!open) continue; const p = P.find(x => x.id === pid(o.id));
    if (o.op === 'item' && p) { if (s('n')) p.n = s('n'); if (s('d')) p.d = s('d'); if (nn(o.days) && Math.abs(num(o.days) - p.days) > .01) { p.price = r2(p.price + (num(o.days) - (p.days || 0)) * n.rate * r); p.days = num(o.days); p.how = ''; } if (nn(o.price)) fix[p.id] = r2(num(o.price)); }
    else if (o.op === 'item-' && p) P = P.filter(x => x !== p);
    else if (o.op === 'item+' && s('n')) { const x = {id: uid() + P.length, n: s('n'), d: s('d'), how: s('how'), days: nn(o.days), mat: 0, price: 0, chk: false}; P.push(x); fresh.push(x); if (nn(o.price)) fix[x.id] = r2(num(o.price)); }
    else if (['total', 'pct', 'keep', 'auto'].includes(o.op)) set.o = o; }
  // Partidas nuevas: cuestan sus días y los materiales que llegan con ellas
  const dm = Math.max(0, val(msum(qmat(n)) - msum(mats), stdv())); fresh.forEach(x => { x.price = Math.round((x.days * n.rate + dm / fresh.length) * r); });
  n.parts = P; const moved = () => Math.abs(calcQ(n).cost - base.cost) >= .5;
  if (moved() && !Object.keys(fix).length && q.status === 'draft' && !q.fixp && P.length && base.cost) { const t = Math.round(calcQ(n).cost * r / 5) * 5; if (t > 0) n.parts = P = scaleQ(P, t); }
  for (const p of P) if (fix[p.id]) { p.price = fix[p.id]; hand = true; }
  const o = set.o; if (o && P.length) { const k = calcQ({...n, parts: P}), up = v => v * (1 + qv(n) / 100), t = o.op === 'total' ? num(o.v) : o.op === 'pct' ? k.tot * (1 + num(o.v) / 100) : o.op === 'auto' ? k.adv : nn(o.eur) ? up(k.cost + num(o.eur)) : nn(o.pct) && num(o.pct) < 90 ? up(k.cost / (1 - num(o.pct) / 100)) : 0; if (t > 0) { P = scaleQ(P, o.op === 'total' ? r2(t) : Math.round(t)); hand = o.op !== 'auto'; if (!hand) n.fixp = false; } }
  n.parts = P; if (hand) n.fixp = true; return fixDur(n);
}
function opsMat(X, ops) {
  const mid = s => X[+String(s || '').replace(/\D/g, '') - 1]?.id; let Y = X.map(l => ({...l}));
  for (const o of ops) { const l = Y.find(x => x.id === mid(o.id));
    if (o.op === 'mat+' && String(o.n || '').trim()) { const qty = num(o.qty) || 1, k = matMem().find(m => ckey(m.n) === ckey(o.n)), up = num(o.up) || k?.up || 0; Y.push({id: uid() + Y.length, n: String(o.n).trim(), qty, unit: String(o.unit || k?.unit || ''), up, est: r2(qty * up), ...(o.est && !k ? {ai: 1} : {})}); }
    else if (o.op === 'mat-' && l) Y = Y.filter(x => x !== l); else if (o.op === 'bought' && l) l.done = true;
    else if (o.op === 'mat' && l) { if (String(o.n || '').trim()) { l.n = String(o.n).trim(); l.other = false; } if (o.unit) l.unit = String(o.unit); if (num(o.add) && !(num(o.qty) > 0)) o.qty = Math.max(0, r2(l.qty + num(o.add))); const a = num(o.qty) > 0 && num(o.qty) !== l.qty, b = num(o.up) > 0 && Math.abs(num(o.up) - l.up) > .004; if (a) l.qty = num(o.qty); if (b) { l.up = num(o.up); delete l.ai; } if (a || b) l.est = r2(l.qty * (l.up || 0)); } }
  return Y;
}
const qtyT = l => `${dnum(l.qty, conf().lang)}${l.unit ? ' ' + l.unit : ''}`;
function diffMat(a, b) { const o = []; for (const l of b) { const x = a.find(y => y.id === l.id), n = x ? x.n : l.n; if (!x) o.push(`+ ${l.n}${mline(l) ? ' · ' + mline(l) : ''}${l.est ? ` = ${money(l.est)}` : ''}${l.ai ? L(' (precio estimado)', ' (prezzo stimato)', ' (estimated price)') : ''}`); else { if (x.n !== l.n) o.push(`${x.n} → ${l.n}`); if (x.qty !== l.qty || (x.unit || '') !== (l.unit || '')) o.push(`${n}: ${qtyT(x)} → ${qtyT(l)}`); if (Math.abs((x.up || 0) - (l.up || 0)) > .004) o.push(`${n}: ${x.up ? upt(x.up, l.unit) : L('sin precio', 'senza prezzo', 'no price')} → ${upt(l.up, l.unit)}`); if (l.done && !x.done) o.push(`✓ ${n}: ${L('comprado', 'comprato', 'bought')}`); } } for (const x of a) if (!b.some(l => l.id === x.id)) o.push(`− ${x.n}`); return o; }
function diffQuo(a, b) {
  const o = [], gg = L('días', 'giornate', 'days'), d = n => dnum(n, conf().lang), one = (t, x, y) => x !== y && o.push(`${t}: ${y}`);
  for (const p of b.parts) { const x = a.parts.find(y => y.id === p.id); if (!x) o.push(`+ ${p.n}${p.days ? ` · ${d(p.days)} ${gg}` : ''} · ${money(p.price)}`); else { if (x.n !== p.n) o.push(`${x.n} → ${p.n}`); if (Math.abs((x.days || 0) - (p.days || 0)) > .01) o.push(`${p.n}: ${d(x.days || 0)} → ${d(p.days || 0)} ${gg}`); if (x.d !== p.d && x.n === p.n) o.push(`${p.n}: ${L('texto cambiado', 'testo cambiato', 'text changed')}`); } } for (const x of a.parts) if (!b.parts.some(p => p.id === x.id)) o.push(`− ${x.n}`);
  o.push(...diffMat(qmat(a), qmat(b)));
  one(L('Trabajo', 'Lavoro', 'Job'), a.title, b.title); one(L('Cliente', 'Cliente', 'Client'), a.cl.name, b.cl.name); one('WhatsApp', a.cl.phone, b.cl.phone); one(L('Dirección', 'Indirizzo', 'Address'), a.cl.address, b.cl.address); if ((a.start || '') !== (b.start || '')) o.push(`${L('Empieza', 'Inizio', 'Start')}: ${longd(b.start)}`); one(L('Días en obra', 'Giorni in cantiere', 'Days on site'), a.duration, b.duration); one(L('Personas', 'Persone', 'People'), men(a), men(b)); one(L('Zona', 'Zona', 'Area'), a.zone || '', b.zone || ''); if (a.rate !== b.rate) o.push(`${L('Coste por persona', 'Costo a persona', 'Cost per person')}: ${money(a.rate)} → ${money(b.rate)}`); one(L('Pago', 'Pagamento', 'Payment'), a.terms, b.terms); one(L('Válido', 'Valido', 'Valid'), a.valid, b.valid); one(L('Presentación', 'Presentazione', 'Introduction'), a.intro, b.intro);
  for (const [k, t] of [['incl', L('Incluido', 'Incluso', 'Included')], ['excl', L('No incluido', 'Non incluso', 'Not included')]]) { const A_ = a[k] || [], B = b[k] || []; B.filter(x => !A_.includes(x)).forEach(x => o.push(`${t}: + ${x}`)); A_.filter(x => !B.includes(x)).forEach(x => o.push(`${t}: − ${x}`)); }
  return o;
}
// Resultado en dinero, siempre calculado aquí
function moneyRes(a, b, force) { const x = calcQ(a), y = calcQ(b), p = Math.abs(x.tot - y.tot) > .5, l = Math.abs(x.left - y.left) > .5; if (!p && !l && !force) return {}; const left = `${y.left < 0 ? L('pierdes', 'perdi', 'you lose') : L('te quedan', 'ti restano', 'you keep')} ${money(Math.abs(Math.round(y.left)))} (${Math.round(y.pct * 100)} %)`; return {res: `${L('Precio', 'Prezzo', 'Price')} ${p ? money(x.tot) + ' → ' : ''}${money(y.tot)}, ${left}`, cls: y.left < 0 ? 'r' : y.cls === 'o' ? 'o' : ''}; }
function saveCtx(c, id, ops, nq) {
  const was = structuredClone(snap(c, id)); let ch, m = {};
  if (c === 'quo') { const n = nq || opsQuo(was, ops); ch = diffQuo(was, n); m = moneyRes(was, n); const st = (n.start || '') !== (was.start || ''); if (ch.length || m.res) { put('quo', n); if (st) setStart('quo', id, n.start); } if (m.res && was.status === 'sent' && calcQ(was).tot !== calcQ(n).tot) m.note = L('El cliente tiene la versión anterior: vuelve a enviársela.', 'Il cliente ha la versione di prima: rimandagliela.', 'The client has the old version: send it again.'); else if (m.res && Math.abs(calcQ(was).cost - calcQ(n).cost) > .5 && calcQ(was).tot === calcQ(n).tot && ['draft', 'sent'].includes(n.status)) m.note = L('El precio lo habías fijado tú y no lo he tocado.', 'Il prezzo lo avevi fissato tu e non l\'ho toccato.', 'You had fixed the price, so I left it.'); }
  else { const X = mget('job', id), Y = opsMat(X, ops), st = ops.find(o => /^\d{4}-\d\d-\d\d$/.test(o.op === 'start' && o.date || '')); ch = diffMat(X, Y); for (const l of X) if (!Y.some(y => y.id === l.id)) del('shop', l.id); for (const l of Y) { const x = X.find(y => y.id === l.id); if (!x || sj(x) !== sj(l)) put('shop', {...S.shop[l.id], id: l.id, job: id, name: l.n, qty: l.qty, unit: l.unit || '', up: l.up || 0, est: l.est || 0, done: !!l.done, d: iso()}); } if (st) { setStart('job', id, st.date); ch.push(`${L('Empieza', 'Inizio', 'Start')}: ${longd(st.date)}`); } }
  return {...m, ch, ok: !!(ch.length || m.res), undo: was, after: sj(snap(c, id))};
}
async function ctxTalk() {
  const el = $('#say'), t = (el?.value || '').trim(), scr = cur()[0]; if (ia.live) { ia.stop(); return; } if (!t) return;
  const k = tkey(), [c, id] = k.split('|'), M = TK[k] ||= []; if (M.at(-1)?.wait) return; if ((scr === 'mats' || scr === 'shop') && plain(t)) return A.matAdd();
  if (scr === 'quoEdit' && dirty) { F.quoEdit(Object.fromEntries(new FormData($('form[data-f=quoEdit]'))), id, true); dirty = false; }
  const last = M.at(-1); if (last?.rid && last.undo && !last.undone && Date.now() - last.t < 6e4) outcome(last.rid, 'corrected', t);
  const hist = M.slice(-6).map(m => m.me ? {he: m.me} : {you: m.ai, changed: m.undone ? 'undone' : m.try ? 'only shown' : m.ch?.slice(0, 6)}), wait = {wait: 1}; el.value = ''; el.style.height = ''; ia.base = ''; M.push({me: t}, wait); if (mEl()) matLive(); barUI();
  let m, main, redo, rid; const talk = conf().voice;
  try { const p = ctxAsk(c, id, t, hist); rid = ia.rid; const r = await p, ops = (Array.isArray(r?.ops) ? r.ops : []).filter(o => o && typeof o === 'object').slice(0, 60); if (!snap(c, id)) return; let ai = String(r?.reply || L('No te he entendido.', 'Non ho capito.', 'I did not get that.'));
    if (ops.some(o => o.op === 'main')) main = true;
    else if (c === 'quo' && ops.some(o => o.op === 'redo') && ['draft', 'sent'].includes(Q(id).status)) { redo = true; wait.step = L('Rehago las cuentas…', 'Rifaccio i conti…', 'Working it out again…'); barUI(); const q = Q(id), prev = hist.at(-1)?.you, z = await askQuo({text: (prev && /\?/.test(prev) ? `(You had asked: ${prev}) ` : '') + t, q}); if (!Array.isArray(z?.parts) || !z.parts.length) throw {code: 'empty'}; m = {ai, ...saveCtx(c, id, [], normQ(z, Q(id)))}; }
    else if (r.try === true && c === 'quo' && ops.length) { const q = Q(id), n = opsQuo(structuredClone(q), ops); m = {ai, try: true, ops, ch: diffQuo(q, n), ...moneyRes(q, n, true)}; }
    else if (ops.length) { m = {ai, ...saveCtx(c, id, ops)}; if (!m.ok) m = {ai: /\?\s*$/.test(ai) ? ai : L('No he cambiado nada: dime el nombre exacto y el valor nuevo.', 'Non ho cambiato niente: dimmi il nome esatto e il valore nuovo.', 'I changed nothing: tell me the exact name and the new value.')}; }
    else m = {ai};
  } catch (e) { m = {ai: ia.why(e), err: 1}; const s = $('#say'); if (s && tkey() === k && !s.value) s.value = t; }
  if (main) { TK[k] = M.filter(x => x !== wait).slice(0, -1); if (tkey() !== k || cur()[0] === 'loading') return; chat = []; chatJob = c === 'job' ? id : ''; go('chat'); $('#say').value = t; return sendAsk(); }
  const here = cur()[0] !== 'quoNew' && barOn() && tkey() === k; M[M.indexOf(wait)] = {...m, rid, t: Date.now(), scr: here ? cur()[0] : scr}; TK[k] = M.slice(-14);
  if (here) { if (!dirty || !$('#app form')) render(true); else barUI(); } else toast(m.ai); if (c === 'quo' && (redo || m.ch?.some(x => x.startsWith(L('Zona', 'Zona', 'Area'))))) zoneWeb(id); if (talk) ia.say(m.ai + (m.res ? '. ' + m.res : ''));
}

// Preparar un presupuesto hablando: va juntando lo que dices y pregunta solo lo que cambia el precio
const qmsgs = () => TK.new ||= [];
const takeQn = () => { const s = $('#say'); if (s && cur()[0] === 'quoNew' && s.value.trim()) { qmsgs().push({me: s.value.trim()}); s.value = ''; ia.base = ''; } };
const qtext = () => [qn.text, ...qmsgs().filter(m => !m.wait && !m.err).map(m => m.me ? m.me : m.q ? `(question: ${m.q})` : '')].filter(Boolean).join('\n');
const said1 = () => !!(qn.text || qmsgs().some(m => m.me));
async function prepTalk() {
  if (ia.live) { ia.stop(); return; } const M = qmsgs(); if (M.at(-1)?.wait || !$('#say')?.value.trim()) return; takeQn(); const wait = {wait: 1}; M.push(wait); render();
  let m, goOn, rid; try { const p = ia.json(`You are SiteAI, helping a small renovation contractor in ${PAIS[conf().country].n[2]} tell you about a job so that a quote can be prepared. He talks, he hates typing and forms. Today ${iso()}.
WHAT HE HAS SAID SO FAR (with your questions): ${JSON.stringify(qtext())}
CLIENT ALREADY CHOSEN: ${JSON.stringify(qn.cl?.name || '')}. IMAGES ADDED: ${qn.pics.length} photos, ${qn.plan.length} plans or scans (they give sizes: do not ask for them).${seeTxt()}
THINGS YOU ALREADY SPOTTED: ${JSON.stringify((qn.miss || []).map(x => [x.t, x.q]))}
QUESTIONS ALREADY ASKED: ${M.filter(x => x.q).length}
Return ONLY JSON {"got":["what you understood, max 6 words each, up to 8, in ${LN()} only, with sizes and names, calling the contractor \"you\""],"reply":"a few spoken words in ${LN()} showing you understood, never a question","ask":"","go":false,"miss":[{"t":"","q":""}]}
The speaker is the contractor: "I buy", "lo compro io", "lo pongo yo" = the CONTRACTOR supplies it, not the client.
ask = if the town of the job is unknown and no client address is given, ask where it is FIRST (prices change by area). Otherwise only if the kind of work or its main size is unknown, or something that would change the price a lot is truly unclear: ONE short question. Small details (wall condition, tile height, finish) are never asked: the quote assumes them and says so. Empty if 2 questions were already asked. Never ask for prices, costs or VAT: the app works them out. Never state a price.
go = true whenever ask is empty: he asks to prepare it or says go ahead in any way, he does not know the answer, or the kind of work, main sizes and town are known. If go is true ask is empty and reply says you are preparing it.
miss = ONLY when go is true, else empty: 0 to 4 ${MISSR()}. Keep the spotted ones that still apply and drop those he has already covered. For a small simple job it is normally empty. Never put here something you ask in ask. In ${LN()}.`, [], {kind: 'prep', q: M.filter(x => x.me).at(-1)?.me}); rid = ia.rid; const r = await p; m = {ai: String(r?.reply || '').trim(), q: String(r?.ask || '').trim(), got: strs(r?.got, 8), rid}; if (m.q && m.ai.includes(m.q)) m.ai = m.ai.replace(m.q, '').trim(); goOn = r?.go === true || /(^|[^\p{L}])(vai|prepara|preparalo|procedi|dale|adelante|prepáralo|go ahead|prepare it)([^\p{L}]|$)/iu.test(M.filter(x => x.me).at(-1)?.me || '') || M.filter(x => x.q).length >= 2; if (goOn) { m.q = ''; if (Array.isArray(r?.miss) && !qn.missOk) qn.miss = missIn(r.miss); } } catch (e) { m = {ai: ia.why(e), err: 1}; }
  if (M.indexOf(wait) < 0 || TK.new !== M) return; M[M.indexOf(wait)] = m; if (cur()[0] !== 'quoNew') return; render(); if (!goOn || !missOpen().length) ia.say([m.ai, m.q].filter(Boolean).join(' ')); if (goOn) setTimeout(() => { if (cur()[0] === 'quoNew' && !$('#say')?.value.trim() && !ia.live) quoReady(); }, missOpen().length ? 200 : 900);
}
const prepH = () => { const M = [...(qn.text ? [{me: qn.text}] : []), ...qmsgs()], got = M.filter(m => m.got?.length).at(-1)?.got, me = M.filter(m => m.me), a = M.at(-1), t = [a?.ai, a?.q].filter(Boolean).join(' '); return (got ? `<section class="c"><h2>${L('Lo que tengo', 'Quello che ho', 'What I have')}</h2>${got.map(x => `<span class="row" style="gap:8px"><span class="cg">${I('ok')}</span>${esc(x)}</span>`).join('')}</section>` : '') + (got && me.length > 1 ? me.slice(-1) : me).map(m => `<div class="me">${esc(m.me)}</div>`).join('') + (t ? `<p style="font-size:18px;font-weight:600">${esc(t)}</p>` : ''); };

Object.assign(A, {
  aiHide: () => { const m = TK[tkey()]?.at(-1); if (m) m.hide = true; barUI(); }, aiFocus: () => $('#say')?.focus(),
  aiDo: i => { const k = tkey(), [c, id] = k.split('|'), m = TK[k][i], r = saveCtx(c, id, m.ops); Object.assign(m, r, {try: false, ai: L('Hecho.', 'Fatto.', 'Done.')}); outcome(m.rid, 'confirmed'); dirty = false; render(true); },
  aiUndo: i => { const k = tkey(), [c, id] = k.split('|'), m = TK[k][i]; if (c === 'quo') { const st = Q(id).start !== m.undo.start; put('quo', m.undo); if (st) setStart('quo', id, m.undo.start || ''); } else { const X = m.undo, now_ = snap(c, id); now_.filter(s => !X.some(x => x.id === s.id)).forEach(s => del('shop', s.id)); X.forEach(x => { if (sj(S.shop[x.id]) !== sj(x)) put('shop', x); }); } m.undone = true; outcome(m.rid, 'refused', 'annullato'); dirty = false; render(true); }
});
