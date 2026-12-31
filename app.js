// Navegación, acciones y formularios
let stack = [['home']], chat = [], loaded = false, aiRun = 0, toastT, pdfjsP, sigDirty = false;
const NODOCK = ['install', 'prova', 'problem', 'crash', 'lang', 'country', 'guia1', 'guia2', 'guia3', 'chat', 'loading', 'sign', 'expense', 'jobEdit', 'extraEdit', 'workEdit', 'personEdit', 'remEdit', 'inv', 'invEdit', 'invNew', 'company', 'country', 'mats', 'shop', 'quo', 'quoView', 'quoNew', 'quoEdit', 'quoSign', 'pro'];
const cur = () => stack.at(-1);
let chatJob = '';
// Obra en la que está el usuario: dentro de ella no se pregunta ni se enseñan las demás
const ctxJob = () => { for (let i = stack.length - 1; i > 0; i--) { const [n, a] = stack[i]; if (n === 'sort' || n === 'team' || n === 'report') return ''; if (['job', 'expenses', 'works', 'shop', 'extras', 'close', 'paid', 'invoices'].includes(n) && S.jobs[a]) return a; } return ''; };
const typing = () => { const a = document.activeElement; return !!$('#app form') && (dirty || a?.closest('#app') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); };
let dirty = false, draft = null;

function render(keep) {
  const [n, ...a] = cur(), y = scrollY, o_ = $('#foot #say'), key = cur().join(), hold = o_ && render.k === key ? [o_.value, document.activeElement === o_] : null; render.k = key; document.documentElement.lang = conf().lang; dirty = false;
  TQ.clear(); let h; try { h = V[n](...a); } catch (e) { bug(e, 'Schermata ' + n); h = V.crash(); } $('#app').innerHTML = h;
  $('#foot').innerHTML = n === 'chat' ? `<form id="ask" data-f="ask"><textarea class="say" id="say" rows="1" aria-label="${L('Tu pregunta', 'La tua domanda', 'Your question', 'Întrebarea ta')}" placeholder="${ia.canHear() ? L('Habla o escribe…', 'Parla o scrivi…', 'Talk or type…', 'Vorbește sau scrie…') : L('Escribe aquí…', 'Scrivi qui…', 'Type here…', 'Scrie aici…')}"></textarea>${ia.canHear() ? `<button type="button" id="mic" data-a="mic" aria-label="${L('Hablar', 'Parla', 'Talk', 'Vorbește')}">${I('mic')}</button>` : ''}<button id="snd" aria-label="${L('Enviar', 'Invia', 'Send', 'Trimite')}">${I('send')}</button></form>` :
    BAR.includes(n) && barOn() ? barH() : NODOCK.includes(n) ? '' : `<nav id="dock">${camera('d-cam', `<span>${I('cam')}</span>${L('Ticket', 'Scontrino', 'Receipt', 'Bon')}`)}<button class="mic" data-a="talk" aria-label="${L('Toca y habla', 'Tocca e parla', 'Tap and talk', 'Apasă și vorbește')}"><span>${I('mic')}</span>${L('Toca y habla', 'Tocca e parla', 'Tap and talk', 'Apasă și vorbește')}</button>${ctxJob() ? `<button data-a="go" data-x="extraEdit"><span>${I('plus')}</span>${L('Extra', 'Extra', 'Extra', 'Extra')}</button>` : `<button data-a="quoNew"><span>${I('quo')}</span>${L('Presup.', 'Preventivo', 'Quote', 'Deviz')}</button>`}</nav>`;
  if (hold && $('#say')) { $('#say').value = hold[0]; if (hold[1]) $('#say').focus({preventScroll: true}); }
  if (n === 'chat') { scrollTo(0, document.body.scrollHeight); } else scrollTo(0, keep ? y : 0);
  document.querySelectorAll('[data-ph]').forEach(async im => { try { const u = await fotos.url(im.dataset.ph); if (u) im.src = u; else im.remove(); } catch (e) { im.remove(); } });
  if (ia.live && (!$('#mic') || ia.scr !== n)) ia.stop(false); micUI(); if (mEl()) matLive(); if (n === 'quoEdit') { QE = {hand: !!Q(cur()[1])?.fixp, cost: 0}; quoLive(''); } if (n === 'sign' || n === 'quoSign') setupSig(); crewUI();
  if (draft) { for (const [k, v] of Object.entries(draft)) document.querySelectorAll(`#app form [name="${k}"]`).forEach(e => { if (e.type === 'radio') e.checked = e.value === v; else if (!/file|checkbox|hidden/.test(e.type)) e.value = v; }); draft = null; dirty = true; }
  invUI(); if (TQ.size) trGo();
}
const HK = {job: 'job', expense: 'ticket', sort: 'sort', extraEdit: 'extra', team: 'team', shop: 'shop', inv: 'inv'};
function go(n, ...a) {
  $('#toast').innerHTML = ''; uso.hit(n);
  while (a.length && (a.at(-1) === '' || a.at(-1) == null)) a.pop();
  if (cur()[0] === 'loading') stack.pop(); if (n === 'home') stack = [['home']]; else if (cur()[0] !== n || cur().join() !== [n, ...a].join()) stack.push([n, ...a]);
  render(); const h = HK[n], c = conf();
  if (h && c.guide && c.done && !c.seen[h] && !(n === 'expense' && (!a[0] || S.exp[a[0]]?.ok)) && !(n === 'sort' && !pend().length)) { setConf({seen: {...c.seen, [h]: 1}}); help(h); }
}
function back() { if (cur()[0] === 'chat') { if (ia.live) ia.stop(false); vox.hush(); } if (stack.length > 1) stack.pop(); else stack = [['home']]; while (stack.length > 1 && cur()[0] === 'loading') stack.pop(); render(); }
const pop = () => { if (stack.length > 1) stack.pop(); };
const refresh = () => { if (loaded && !typing()) render(true); };

function toast(t) { clearTimeout(toastT); $('#toast').innerHTML = `<div><b class="grow">${esc(t)}</b></div>`; toastT = setTimeout(() => { $('#toast').innerHTML = ''; }, 2600); }
let sheetBack;
function sheet(h) { sheetBack = document.activeElement; $('#sheet').innerHTML = `<div>${h}</div>`; $('#sheet').hidden = false; $('#sheet button')?.focus(); }
function closeSheet() { if (!$('#sheet').hidden) vox.hush(); $('#sheet').hidden = true; audio.pause(); sheetBack?.isConnected && sheetBack.focus(); }
function help(k) { sheet(`<div class="row"><span class="cy">${I('vol')}</span><span class="grow"></span></div><p class="t">${esc(htxt(k))}</p><div class="bs">${btn(L('Escuchar', 'Ascolta', 'Listen', 'Ascultă'), 'play', k, '', 'play')}${btn(L('Entendido', 'Capito', 'Got it', 'Am înțeles'), 'close', '', 'p')}</div>`); guia(HELP[k][0]); }
let yes; function ask(t, s, b, fn) { yes = fn; sheet(`<p class="t">${esc(t)}</p><p class="m">${esc(s)}</p><div class="bs">${btn(L('Cancelar', 'Annulla', 'Cancel', 'Anulează'), 'close')}${btn(b, 'yes', '', 'x')}</div>`); }

// Asistente
async function sendAsk() {
  if (cur()[0] === 'quoNew') return prepTalk(); if (cur()[0] === 'past') return pastTalk(); if (cur()[0] === 'quoAsk') return askTalk(); if (cur()[0] === 'cli') return cliTalk(); if (cur()[0] === 'posta') return ptTalk(); if (BAR.includes(cur()[0])) return ctxTalk(); if (cur()[0] !== 'chat') return;
  const el = $('#say'), t = (el?.value || '').trim(); if (!t) return; if (ia.live) { ia.stop(); return; } if (chat.at(-1)?.wait) return;
  if (window.speechSynthesis && conf().voice) try { speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch (e) {}
  const hist = chat.slice(-14).map(m => m.me ? {user: m.me} : {you: m.ai, actions: m.acts?.length ? (m.done === 'no' ? 'refused' : m.done ? 'confirmed' : 'pending') : undefined});
  chatOutcome(t); chat.forEach(m => { if (m.acts?.length && !m.done) m.done = 'no'; }); el.value = ''; chat.push({me: t}, {wait: 1}); const mine = chat.at(-1); ia.base = ''; render();
  let m; try { const p = assistant(t, hist, S.jobs[chatJob] ? chatJob : ''), rid = ia.rid, r = await p; m = {rid, t: Date.now(), ai: String(r?.reply || L('No te he entendido.', 'Non ho capito.', 'I did not get that.', 'Nu am înțeles.')), acts: (Array.isArray(r?.actions) ? r.actions : []).filter(okAct).slice(0, 12)};
    // Persona nueva sin tarifa: se pregunta, no se da por apuntada
    const nw = (Array.isArray(r?.actions) ? r.actions : []).find(a => a?.type === 'work' && a.person && S.jobs[a.job] && !okAct(a)); if (nw) { const p = S.people[nw.person]?.name || nw.person; m.ai = L(`¿Cuánto cobra ${p} al día?`, `Quanto prende ${p} al giorno?`, `How much does ${p} earn per day?`, `Cât ia ${p} pe zi?`); }
    // Pago y factura del mismo pago: una sola cosa
    m.acts = m.acts.filter(a => { if (a.type !== 'invoice') return true; const p = m.acts.find(b => b.type === 'clientpaid' && b.job === a.job && (!num(a.amount) || Math.abs(num(a.amount) - num(b.amount)) < .01)); if (p) p.invoice = true; return !p; }).map(a => INV() ? a : {...a, invoice: a.type === 'clientpaid' ? false : a.invoice}); } catch (e) { m = {ai: ia.why(e)}; }
  // Nunca apuntar el trabajo a alguien que el usuario no ha nombrado
  if (m.acts?.some(a => a.type === 'work')) { const heard = [t, ...chat.slice(-6).map(x => x.me || '')].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean), group = /tod[oa]s|equipo|cuadrilla|ambos|tutt|squadra|entramb|everyone|everybody|all|both|crew|team|they|loro|ellos/i.test(t);
    const near = (a, b) => { const d = Array.from({length: a.length + 1}, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length] <= (a.length > 4 ? 2 : 1); };
    const bad = m.acts.filter(a => a.type === 'work' && S.people[a.person] && !group && !S.people[a.person].name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean).some(w => heard.some(h => near(w, h)))); if (bad.length) { m.acts = m.acts.filter(a => !bad.includes(a)); m.ai = L('No tengo a esa persona en el equipo. ¿Cómo se llama y cuánto cobra al día?', 'Non ho questa persona in squadra. Come si chiama e quanto prende al giorno?', 'I do not have that person in the crew. What is the name and the day rate?', 'Nu am persoana asta în echipă. Cum o cheamă și cât ia pe zi?'); } }
  if (m.acts) { const said = words(t), rec = words(chat.filter(x => x.saved).slice(-2).flatMap(x => x.saved).flatMap(a => a.items ? a.items.map(i => i.n) : [a.nm || '']).join(' ')), hit = (n, W) => [...words(n)].some(w => [...W].some(x => x.slice(0, 5) === w.slice(0, 5)));
    m.acts = m.acts.filter(a => !/^shop(edit|del)$/.test(a.type) || hit(S.shop[a.id].name, said) || hit(S.shop[a.id].name, rec) || /todo|tutt|all|lista|list/i.test(t) && a.type === 'shopdel').map(a => a.type === 'shopedit' ? {...a, nm: S.shop[a.id].name} : a); }
  const qa = m.acts?.find(a => a.type === 'quote'); if (qa) m.acts = m.acts.filter(a => a !== qa);
  const qc = m.acts?.find(a => a.type === 'quotechange'); if (qc) m.acts = m.acts.filter(a => a !== qc);
  const op = m.acts?.find(a => a.type === 'open'); if (op) m.acts = m.acts.filter(a => a.type !== 'open');
  if (op && !m.acts.length) { const v = {job: ['job', op.id], extra: ['extra', op.id], expenses: ['expenses', op.id || 'all'], shop: ['shop', op.id], team: ['team'], report: S.jobs[op.id] ? ['rep', op.id] : ['report'], clientupdate: S.jobs[op.id] ? ['cli', op.id] : null, reminders: ['rems'], sort: ['sort'], extras: ['extras'], newjob: ['newJob'], settings: ['settings'], company: ['company'], invoices: ['invoices', S.jobs[op.id] ? op.id : ''], invoice: ['inv', op.id], quotes: ['quotes'], quote: ['quo', op.id], clients: ['clients'], whychooseme: ['pro']}[op.screen]; if (v && !(['job', 'shop'].includes(v[0]) && !S.jobs[v[1]]) && !(v[0] === 'extra' && !S.extras[v[1]]) && !(v[0] === 'quo' && !S.quo[v[1]]) && !(/^inv/.test(v[0]) && !INV()) && !(v[0] === 'inv' && !S.inv[v[1]])) m.open = v.join('|'); }
  const AUTO = ['shop', 'shopedit', 'shopdel', 'bought', 'reminder', 'note', 'start'], au = (m.acts || []).filter(a => AUTO.includes(a.type));
  if (chat.at(-1) !== mine) return; if (au.length) { doActs(au); m.saved = au; m.acts = m.acts.filter(a => !au.includes(a)); }
  chat[chat.length - 1] = m; if (cur()[0] === 'chat') { render(); ia.say(m.ai); if (qc) setTimeout(() => { if (cur()[0] !== 'chat') return; go('quo', qc.id); $('#say').value = String(qc.text); sendAsk(); }, 700); else if (qa) { TK.new = []; qn = {text: String(qa.text), pics: [], plan: [], cl: qa.client ? {name: String(qa.client), ...(clients().find(c => c.id === ckey(qa.client)) ? (({phone, address}) => ({phone, address}))(clients().find(c => c.id === ckey(qa.client))) : {})} : undefined}; setTimeout(() => { if (cur()[0] === 'chat') makeQuo(); }, 900); } }
}
const remAt = a => /^\d{4}-\d\d-\d\d$/.test(a.date || '') ? a.date + 'T' + (/^\d\d:\d\d$/.test(a.time || '') ? a.time : '08:00') : '';
const okAct = a => { if (!a || typeof a !== 'object') return false; const j = S.jobs[a.job]; switch (a.type) { case 'open': return true; case 'job': return !!a.name; case 'expense': return (j || a.job === 'general') && num(a.total) > 0; case 'work': return j && a.person && wcost(a) > 0; case 'extra': return j && a.title && num(a.total) > 0; case 'shop': return j && a.items?.length; case 'bought': return j && a.names?.length; case 'shopedit': case 'shopdel': return !!S.shop[a.id]; case 'reminder': return !!a.text; case 'quote': return !!a.text; case 'quotechange': return !!(S.quo[a.id] && a.text); case 'start': return !!(j || S.quo[a.job]) && /^\d{4}-\d\d-\d\d$/.test(a.date || ''); case 'note': return !!(a.client && a.text); case 'clientpaid': return j && num(a.amount) > 0; case 'invoice': return INV() && j && (num(a.amount) > 0 || left2inv(j) > .004); } return false; };
const dok = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(new Date(d + 'T12:00')) ? d : iso();
function doActs(acts) {
  const add = (c, o) => put(c, o), chg = (c, id, o) => put(c, {...S[c][id], ...o});
  let last;
  for (const a of acts) switch (a.type) {
    case 'job': last = add('jobs', {id: uid(), name: a.name, client: a.client || '', phone: a.phone || '', address: a.address || '', budget: num(a.budget), vat: +(a.vat ?? conf().rates[0]), start: iso(), status: 'active', paid: 0, parts: (Array.isArray(a.parts) ? a.parts : []).filter(p => p?.n).map(p => ({n: String(p.n), v: num(p.v)}))}); break;
    case 'expense': add('exp', {id: uid(), job: a.job, supplier: a.supplier || '', desc: a.desc || '', total: r2(num(a.total)), vat: +(a.vat ?? conf().rates[0]), date: dok(a.date), ok: true}); break;
    case 'work': { let p = S.people[a.person] || all('people').find(p => p.name.toLowerCase() === String(a.person).toLowerCase()); const pay = ['h', 'd', 'f'].includes(a.pay) ? a.pay : p?.pay || 'h'; if (!p) p = add('people', {id: uid(), name: String(a.person), role: '', pay, rate: num(a.rate)}); add('work', {id: uid(), person: p.id, pname: p.name, job: a.job, date: dok(a.date), qty: num(a.qty) || 1, pay, rate: num(a.rate), cost: wcost({...a, pay})}); break; }
    case 'extra': last = add('extras', {id: uid(), job: a.job, title: a.title, desc: a.desc || '', total: r2(num(a.total)), vat: +(a.vat ?? conf().rates[0]), status: 'draft', date: iso()}); break;
    case 'shop': for (const x of a.items) if (x?.n) { const said = num(x.up) || (num(x.est) ? num(x.est) / (num(x.qty) || 1) : 0), k = said ? null : precio(x.n, x.unit), qty = num(x.qty) || 1, up = said || k?.up || 0; add('shop', {id: uid(), job: a.job, name: String(x.n), qty, unit: String(x.unit || k?.unit || ''), up, est: r2(qty * up), src: said ? 'mio' : k?.src || '', rid: k?.id || '', d: iso(), done: false}); } break;
    case 'start': setStart(S.quo[a.job] ? 'quo' : 'job', a.job, a.date); break;
    case 'shopedit': { const o = S.shop[a.id], qty = num(a.qty) || o.qty || 1, up = num(a.up) || o.up || (o.est ? o.est / (o.qty || 1) : 0); chg('shop', a.id, {qty, up, est: r2(qty * up), ...(a.name ? {name: String(a.name)} : {})}); } break;
    case 'shopdel': del('shop', a.id); break;
    case 'reminder': { const o = a.shop && all('rem').find(m => !m.done && m.shop && m.job === a.job), v = {text: String(a.text), job: S.jobs[a.job] ? a.job : '', shop: !!a.shop, at: remAt(a), told: false, done: false}; o ? chg('rem', o.id, v) : add('rem', {id: uid(), ...v}); break; }
    case 'bought': for (const n of a.names) { const s = all('shop').find(s => s.job === a.job && !s.done && s.name.toLowerCase() === String(n).toLowerCase()); if (s) chg('shop', s.id, {done: true}); } break;
    case 'clientpaid': { const p = addPay(a.job, num(a.amount), dok(a.date), String(a.note || '')); if (a.invoice === true && INV()) last = draftInv(a.job, {amount: num(a.amount), pay: p, date: dok(a.date)}); break; }
    case 'note': setCli(a.client, {note: [clients().find(c => c.id === ckey(a.client))?.note, String(a.text)].filter(Boolean).join('\n'), ...(a.phone ? {phone: String(a.phone)} : {})}); break;
    case 'invoice': last = draftInv(a.job, {amount: num(a.amount), desc: String(a.desc || '')}); break;
  }
  return last;
}

// Tickets
async function photos(files) {
  const F = [...files].filter(f => f.type.startsWith('image/') || /\.(heic|jpe?g|png)$/i.test(f.name)); if (!F.length) return;
  const one = F.length === 1, my = ++aiRun, todo = [], ctx = ctxJob();
  if (one) go('loading', L('Leyendo el ticket…', 'Leggo lo scontrino…', 'Reading the receipt…', 'Citesc bonul…'));
  for (const file of F) { let blob; try { blob = await fotos.shrink(file); } catch (e) { toast(L('No puedo abrir esa foto. Prueba con otra.', 'Non riesco ad aprire questa foto. Provane un\'altra.', 'I cannot open that photo. Try another.', 'Nu pot deschide poza asta. Încearcă alta.')); continue; }
    let photo = ''; try { photo = await fotos.save(blob); } catch (e) { toast(L('La foto no se ha guardado, pero sigo leyéndola.', 'La foto non è stata salvata, ma la leggo lo stesso.', 'The photo was not saved, but I am still reading it.', 'Poza nu s-a salvat, dar o citesc oricum.')); }
    const e = put('exp', {id: uid(), ok: false, reading: true, photo, date: iso(), total: 0, vat: conf().rates[0], job: ctx, fix: !!ctx, supplier: '', desc: ''}); todo.push([e, blob]); }
  if (!todo.length) { if (one) back(); return; }
  if (!one) go('sort');
  for (const [e, blob] of todo) {
    let r, rid = ''; try { const p = readTicket(blob, ctx); rid = ia.rid; r = await p; if (r.readable === false || !(num(r.total) > 0)) bug({message: 'Scontrino non letto'}, 'IA'); } catch (x) { r = {readable: false}; rid = ''; toast(ia.why(x)); }
    if (!S.exp[e.id]) continue; const A = jobs('active'), good = r.readable !== false && num(r.total) > 0, j = ctx || S.jobs[r.job] ? ctx || r.job : A.length === 1 ? A[0].id : '';
    const rd = put('exp', {...S.exp[e.id], rid, reading: false, bad: !good, total: good ? r2(num(r.total)) : 0, vat: r.vat != null && isFinite(+r.vat) ? +r.vat : conf().rates[0], supplier: String(r.supplier || ''), desc: String(r.desc || ''), date: dok(r.date), lines: (Array.isArray(r.lines) ? r.lines : []).slice(0, 40).map(l => { const f = LREF.find(x => x.id === l?.r), pr = f?.P[conf().country], ru = num(l?.ru); return {n: String(l?.n || ''), q: num(l?.q), p: num(l?.p), ...(l?.u ? {u: String(l.u).slice(0, 14)} : {}), ...(pr && ru > pr * .3 && ru < pr * 3.5 ? {r: f.id, ru: r2(ru)} : {})}; }), job: j, match: (Array.isArray(r.match) ? r.match : []).filter(m => S.shop[m?.id]).map(m => ({id: m.id, qty: num(m.qty)})), why: ctx ? '' : S.jobs[r.job] ? String(r.why || '') : j ? L('Es tu única obra activa.', 'È il tuo unico cantiere attivo.', 'It is your only active job.', 'E singura ta lucrare activă.') : ''});
    rd.read = {total: rd.total, date: rd.date, supplier: rd.supplier, vat: rd.vat, job: rd.job}; put('exp', rd);
    if (one) { if (my === aiRun && cur()[0] === 'loading') { go('expense', e.id); const x = missing(S.exp[e.id]); if (x) ia.say(missTxt(x)); } } else refresh();
  }
}
function tick(e) { if (!e.job || !e.lines) return []; const w = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(x => x.length > 3), T = new Set(w((e.lines || []).map(l => l.n).join(' ') + ' ' + e.desc)); return all('shop').filter(s => s.job === e.job && !s.done && w(s.name).length && w(s.name).slice(0, 2).every(x => [...T].some(t => t.startsWith(x.slice(0, 5))))); }
function afterExp(e) { const M = (e.match || []).filter(m => S.shop[m.id]?.job === e.job && !S.shop[m.id].done), X = M.length ? M.map(m => S.shop[m.id]) : tick(e);
  X.forEach(s => { const g = M.find(m => m.id === s.id)?.qty, q = s.qty || 1; put('shop', g && g < q ? {...s, qty: r2(q - g), est: r2((s.est || 0) * (q - g) / q)} : {...s, done: true}); });
  if (X.length && !all('shop').some(s => s.job === e.job && !s.done)) all('rem').filter(m => m.shop && !m.done && m.job === e.job).forEach(m => put('rem', {...m, done: true})); toast(`${L('Guardado', 'Salvato', 'Saved', 'Salvat')}: ${money(e.total)} · ${jname(e.job)}`); }

// Presupuesto en PDF o foto
const lib = (src, g) => window[g] ? Promise.resolve(window[g]) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[g]); s.onerror = no; document.head.append(s); });
async function fileIn(file) { let inp;
    if (/pdf/.test(file.type) || /\.pdf$/i.test(file.name)) { const B = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', pj = await lib(B + 'pdf.min.js', 'pdfjsLib'); pj.GlobalWorkerOptions.workerSrc = B + 'pdf.worker.min.js'; const d = await pj.getDocument({data: await file.arrayBuffer()}).promise; let text = ''; for (let i = 1; i <= Math.min(d.numPages, 12); i++) text += (await (await d.getPage(i)).getTextContent()).items.map(x => x.str).join(' ') + '\n';
      if (text.trim().length > 80) inp = {text}; else { const images = []; for (let i = 1; i <= Math.min(d.numPages, 4); i++) { const pg = await d.getPage(i), v = pg.getViewport({scale: 1.6}), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await pg.render({canvasContext: c.getContext('2d'), viewport: v}).promise; images.push(await new Promise(r => c.toBlob(r, 'image/jpeg', .8))); } inp = {images}; } }
    else inp = {images: [await fotos.shrink(file, 1800)]};
  return inp;
}
async function quote(file) {
  const my = ++aiRun; go('loading', L('Leyendo el presupuesto…', 'Leggo il preventivo…', 'Reading the quote…', 'Citesc devizul…'));
  try { const inp = await fileIn(file);
    const r = await readBudget(inp); if (my !== aiRun || cur()[0] !== 'loading') return; const A = x => Array.isArray(x) ? x : [];
    newDraft = {name: String(r.name || ''), client: String(r.client || ''), phone: String(r.phone || ''), address: String(r.address || ''), terms: String(r.terms || ''), budget: r2(num(r.budget)), vat: r.vat ?? conf().rates[0], parts: A(r.parts).slice(0, 40).map(p => ({n: String(p?.n || ''), v: num(p?.v)})), shop: A(r.shop).slice(0, 25).filter(s => s?.n).map(s => ({n: String(s.n), qty: num(s.qty) || 1, est: num(s.est)}))};
    stack.pop(); stack.push(['jobEdit', '', newDraft]); render();
  } catch (e) { if (my === aiRun) { back(); toast(ia.why(e)); } }
}
let newDraft = null;

// Archivos
async function saveFile(filename, data) { try { const d = window.claude?.use ? await claude.use('downloads') : null; if (d) { await d.save({filename, data}); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); } catch (e) { if (e?.code !== 'dismissed') toast(L('No se ha podido descargar.', 'Non è stato possibile scaricare.', 'Could not download.', 'Nu s-a putut descărca.')); } }
async function pdf(id) {
  const g = DOCL(), L = (a, b, c) => LD(g, a, b, c), e = eIn(S.extras[id], g), j = S.jobs[e.job] || {}, c = conf().co; let J; try { J = await lib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'jspdf'); } catch (x) { return toast(window.L_('Sin conexión no puedo crear el PDF.', 'Senza connessione non posso creare il PDF.', 'I cannot create the PDF offline.', 'Fără internet nu pot crea PDF-ul.')); }
  const d = new J.jsPDF(), M = n => new Intl.NumberFormat(dloc(g), {minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always'}).format(n).replace(/[\u00a0\u202f]/g, ' ') + ' ' + conf().cur, T = (t, x, y, s = 11, b = 0, o) => { d.setFontSize(s); d.setFont('helvetica', b ? 'bold' : 'normal'); d.text(Array.isArray(t) ? t.map(latin) : latin(t), x, y, o); }, n = neto(e.total, e.vat);
  T(c.name || '', 20, 22, 15, 1); T([c.tax, c.address, c.phone, c.mail].filter(Boolean), 190, 18, 9, 0, {align: 'right'}); d.setFillColor(255, 194, 14); d.rect(20, 34, 170, 1.6, 'F');
  T(L('Presupuesto de trabajo extra', 'Preventivo lavoro extra', 'Quote for extra work', 'Deviz lucrare suplimentară'), 20, 48, 18, 1); T([new Date(e.date + 'T12:00').toLocaleDateString(dloc(g), {day: 'numeric', month: 'long', year: 'numeric'}), j.client, j.address].filter(Boolean).join(' - '), 20, 56, 10); let y = 72; T(e.title, 20, y, 13, 1); y += 8; const ls = d.setFont('helvetica', 'normal').setFontSize(11).splitTextToSize(e.desc || '', 170); if (ls.length && e.desc) { T(ls, 20, y); y += ls.length * 5.4 + 6; }
  d.line(20, y, 190, y); y += 9; const kvp = (a, b, s, w) => { T(a, 20, y, s, w); T(b, 190, y, s, w, {align: 'right'}); y += 8; }; if (evat(e)) { kvp(L('Base', 'Imponibile', 'Net', 'Bază fără TVA'), M(n)); kvp(`${L('IVA', 'IVA', 'VAT', 'TVA')} ${e.vat} %`, M(r2(e.total - n))); } kvp(L('Total', 'Totale', 'Total', 'Total'), M(e.total), 15, 1);
  y += 16; T(L('Firma del cliente', 'Firma del cliente', 'Client signature', 'Semnătura clientului'), 20, y, 10); if (e.sign) { d.addImage(e.sign, 'JPEG', 20, y + 3, 70, 26); T(`${e.signName} - ${e.signedAt.slice(0, 16).replace('T', ' ')}`, 20, y + 36, 9); } else d.line(20, y + 26, 90, y + 26); T(c.foot || '', 20, 280, 9);
  await saveFile(`Extra - ${e.title}`.replace(/[^\p{L}\d ._-]/gu, '').slice(0, 60) + '.pdf', d.output('blob'));
}
function csvOut(name, H, R) { const sep = conf().country === 'UK' ? ',' : ';', q = s => { s = String(s ?? ''); if (/^[=+@\t\r]|^-(?![\d.,]+$)/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }; saveFile(name, new Blob(['\ufeff' + [H, ...R].map(r => r.map(q).join(sep)).join('\r\n')], {type: 'text/csv'})); }
function csv() { const n = x => r2(x).toFixed(2).replace('.', conf().country === 'UK' ? '.' : ','), H = L(['Fecha', 'Tipo', 'Obra', 'Proveedor o persona', 'Concepto', 'Base', 'IVA %', 'IVA', 'Total', 'Foto'], ['Data', 'Tipo', 'Cantiere', 'Fornitore o persona', 'Descrizione', 'Imponibile', 'IVA %', 'IVA', 'Totale', 'Foto'], ['Date', 'Type', 'Job', 'Supplier or person', 'Description', 'Net', 'VAT %', 'VAT', 'Total', 'Photo']);
  const R = [...all('exp').filter(e => e.ok).map(e => { const b = neto(e.total, e.vat); return [e.date, L('Gasto', 'Spesa', 'Expense', 'Cheltuială'), jname(e.job), e.supplier, e.desc, n(b), e.vat, n(e.total - b), n(e.total), e.photo ? 'x' : '']; }), ...all('work').map(w => [w.date, L('Mano de obra', 'Manodopera', 'Labour', 'Manoperă'), jname(w.job), S.people[w.person]?.name || w.pname, qtxt(w), n(w.cost), '', '', n(w.cost), ''])].sort((a, b) => a[0].localeCompare(b[0])); csvOut(`SiteAI ${iso()}.csv`, H, R); }

// Firma
function setupSig() { const c = $('#sig'), x = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * k; c.height = c.clientHeight * k; x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.lineWidth = 2.4; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#18181b'; sigDirty = false; let on = false; const p = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = e => { on = true; x.beginPath(); x.moveTo(...p(e)); }; c.onpointermove = e => { if (!on) return; x.lineTo(...p(e)); x.stroke(); sigDirty = true; }; c.onpointerup = c.onpointerleave = c.onpointercancel = () => { on = false; }; }

const crewDate = el => { const v = el.day.value, t = new Date(); if (v === 'x') return el.date.value || iso(); t.setDate(t.getDate() - +v); return iso(t); };
const crewRows = el => [...el.querySelectorAll('[name=who]:checked')].map(x => S.people[x.value]).filter(Boolean).map(p => { const t = el.time.value, h = t === 'x' ? num(el.hours.value) : t * 8, fix = p.pay === 'f', rate = fix ? num(el.querySelector(`[data-fx="${p.id}"]`)?.value) : p.rate || 0, qty = fix ? 1 : p.pay === 'h' ? h : r2(h / 8); return {p, qty, rate, cost: r2(qty * rate)}; });
function crewUI() { const el = $('#crew'); if (!el) return; $('#hx').hidden = el.time.value !== 'x'; $('#dx').hidden = el.day.value !== 'x'; const F = crewRows(el).filter(x => x.p.pay === 'f'), k = F.map(x => x.p.id).join(), b = $('#fx'); if (b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = F.map(x => `<label class="f">${esc(L('Precio cerrado de ', 'Prezzo a corpo di ', 'Fixed price for ', 'Preț fix de la ') + x.p.name)}<input data-fx="${x.p.id}" id="fx-${x.p.id}" ${NUM}></label>`).join(''); } $('#ctot').textContent = money(r2(crewRows(el).reduce((n, x) => n + x.cost, 0))); }
const clean = (id, c, n) => ask(L('¿Eliminarlo?', 'Eliminarlo?', 'Delete it?', 'Îl ștergi?'), L('No se puede recuperar.', 'Non si può recuperare.', 'It cannot be recovered.', 'Nu se mai poate recupera.'), L('Eliminar', 'Elimina', 'Delete', 'Șterge'), () => { if (c === 'extras') { stack = stack.filter(s => s[1] !== id); stack.push(['x']); } del(c, id); pop(); render(); toast(n || L('Eliminado', 'Eliminato', 'Deleted', 'Șters')); });
const A = {
  go: x => { if (!$('#sheet').hidden) closeSheet(); go(...x.split('|')); }, home: () => go('home'), back, close: closeSheet, help, play: k => guia(HELP[k][0]), yes: () => { closeSheet(); yes?.(); },
  lang: x => { draft = Object.fromEntries([...document.querySelectorAll('#app form input[name=uname]')].map(e => [e.name, e.value])); setConf({lang: x}); render(true); },
  theme: x => { mem.set('siteai-theme', x); applyTheme(); render(true); },
  skip: () => { audio.pause(); vox.hush(); setConf({done: true}); stack = [['home']]; render(); }, reguide: () => { setConf({seen: {}, done: false}); go(jobs('active').length ? 'guia2' : 'guia1'); guia(HELP[jobs('active').length ? 'guia2' : 'guia1'][0]); },
  talk: x => { const c = ctxJob(); if (c !== chatJob) { chat = []; chatJob = c; } go('chat'); if (x) $('#say').value = x; ia.hear(); if (x) ia.base = x; }, mic: () => ia.live ? ia.stop() : ia.hear(), ask: x => { $('#say').value = x; sendAsk(); },
  actNo: i => { chat[i].done = 'no'; outcome(chat[i].rid, 'refused'); render(); },
  actYes: i => { const m = chat[i]; if (m.done) return; m.done = 'yes'; outcome(m.rid, 'confirmed'); const last = doActs(m.acts), a = m.acts[0]; if (!conf().done && m.acts.some(a => a.type === 'job')) { chat = []; stack = [['guia2']]; render(); guia(HELP.guia2[0]); return; }
    if (m.acts.length === 1 && a.type === 'extra') { pop(); go('extra', last.id); return; } if (last && S.inv[last.id]) { pop(); go('inv', last.id); return; } m.job = a.type === 'job' ? last.id : a.job; render(); },
  cancelAI: () => { aiRun++; back(); },
  demo: () => { demo(); setConf({done: true}); go('home'); }, undemo: () => ask(L('¿Borrar los ejemplos?', 'Cancellare gli esempi?', 'Delete the samples?', 'Ștergi exemplele?'), L('Tus obras no se tocan.', 'I tuoi cantieri non si toccano.', 'Your own jobs stay.', 'Lucrările tale rămân neatinse.'), L('Borrar', 'Cancella', 'Delete', 'Șterge'), () => { for (const c of ['exp', 'extras', 'work', 'shop', 'rem', 'inv', 'quo', 'people', 'jobs']) all(c).filter(o => o.demo || S.jobs[o.job]?.demo).forEach(o => del(c, o.id)); go('home'); }),
  assign: x => { const [id, job] = x.split('|'), old = S.exp[id], e = put('exp', {...old, job, ok: true}); ticketOutcome(old, e); render(true); afterExp(e, old); },
  crew: () => { const c = lastCrew().map(w => put('work', {...w, id: uid(), date: iso(), paid: false, demo: undefined})); render(true); toast(L('Mano de obra registrada', 'Manodopera registrata', 'Labour logged', 'Manoperă înregistrată')); },
  crewAll: () => { const b = [...document.querySelectorAll('#crew [name=who]')].filter(x => S.people[x.value]?.pay !== 'f'), v = b.some(x => !x.checked); b.forEach(x => { x.checked = v; }); dirty = true; crewUI(); },
  delPay: x => { const [id, p] = x.split('|'); ask(L('¿Eliminar este pago?', 'Eliminare questo pagamento?', 'Delete this payment?', 'Ștergi plata asta?'), L('No se puede recuperar.', 'Non si può recuperare.', 'It cannot be recovered.', 'Nu se mai poate recupera.'), L('Eliminar', 'Elimina', 'Delete', 'Șterge'), () => { const j = S.jobs[id]; put('jobs', p === 'old' ? {...j, paid: 0} : {...j, pays: j.pays.filter(q => q.id !== p)}); render(true); }); },
  delExp: id => clean(id, 'exp'), delWork: id => clean(id, 'work'), delExtra: id => clean(id, 'extras'), delRem: id => clean(id, 'rem'), remDone: id => { put('rem', {...S.rem[id], done: true}); if (!$('#sheet').hidden) closeSheet(); render(true); }, delShop: id => { del('shop', id); render(true); toast(L('Eliminado', 'Eliminato', 'Deleted', 'Șters')); },
  delPerson: id => ask(L(`¿Eliminar a ${S.people[id].name}?`, `Eliminare ${S.people[id].name}?`, `Delete ${S.people[id].name}?`, `Ștergi ${S.people[id].name}?`), L('Sus días de trabajo siguen contando en las obras.', 'Le sue giornate restano nei conti dei cantieri.', 'Their logged days still count on the jobs.', 'Zilele lucrate rămân în conturile lucrărilor.'), L('Eliminar', 'Elimina', 'Delete', 'Șterge'), () => { all('work').filter(w => w.person === id).forEach(w => put('work', {...w, pname: S.people[id].name})); del('people', id); stack = [['home'], ['team']]; render(); }),
  delJob: id => ask(L('¿Eliminar la obra y todo lo que contiene?', 'Eliminare il cantiere e tutto il contenuto?', 'Delete this job and everything in it?', 'Ștergi lucrarea și tot ce conține?'), L('Se borran sus gastos, extras y días de trabajo. No se puede deshacer.', 'Si cancellano spese, extra e giornate. Non si può annullare.', 'Its expenses, extras and work days are deleted. This cannot be undone.', 'Se șterg cheltuielile, extra și zilele lucrate. Nu se poate anula.'), L('Eliminar', 'Elimina', 'Delete', 'Șterge'), () => { for (const c of ['exp', 'extras', 'work', 'shop', 'rem']) all(c).filter(o => o.job === id).forEach(o => del(c, o.id)); del('jobs', id); go('home'); }),
  finish: id => { saveReal(id); put('jobs', {...S.jobs[id], status: 'done', end: iso()}); go('home'); toast(L('Obra archivada', 'Cantiere archiviato', 'Job archived', 'Lucrare arhivată')); }, reopen: id => { put('jobs', {...S.jobs[id], status: 'active'}); stack = [['home'], ['job', id]]; render(); },
  fullpaid: id => { const o = S.jobs[id]; addPay(id, calc(o).owed, iso(), L('Pago final', 'Saldo finale', 'Final payment', 'Plata finală')); render(true); toast(L('Pago registrado', 'Pagamento registrato', 'Payment saved', 'Plată înregistrată')); },
  paywork: id => { const W = all('work').filter(w => w.person === id && !w.paid); W.forEach(w => put('work', {...w, paid: true})); render(true); toast(L('Marcado como pagado', 'Segnato come pagato', 'Marked as paid', 'Marcat ca plătit')); },
  exst: x => { const [id, st] = x.split('|'), o = S.extras[id]; put('extras', {...o, status: st, signedAt: st === 'approved' ? iso() + 'T' + new Date().toTimeString().slice(0, 5) : '', ...(st === 'sent' ? {sign: '', signName: '', sentAt: o.sentAt || iso()} : {})}); render(true); toast(est(st)); },
  clearSig: () => setupSig(), pdf, csv
};
const F = {
  hello: d => { setConf({uname: d.uname.trim()}); go('country'); },
  country: (d, x) => { const p = PAIS[d.country], c = conf(); setConf({country: d.country, reclaim: d.reclaim === '1', ...(d.country !== c.country ? {rates: p.iva, cur: p.cur} : {})}); if (x) { pop(); render(); return; } stack = [['guia1']]; render(); guia(HELP.guia1[0]); },
  rates: d => { const r = d.rates.split(/[\s;/]+/).map(x => parseFloat(x.replace(',', '.'))).filter(x => x >= 0 && x < 100); if (r.length) { setConf({rates: r}); toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); } render(true); },
  company: d => { setConf({co: d}); back(); toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); },
  job: (d, id) => { const o = S.jobs[id], nd = o ? null : newDraft && cur()[2] ? newDraft : null, j = put('jobs', {status: 'active', paid: 0, parts: nd?.parts, terms: nd?.terms, ...o, id: id || uid(), name: d.name.trim(), budget: r2(num(d.budget)), vat: +d.vat, client: d.client.trim(), phone: d.phone.trim(), address: d.address.trim(), start: d.start, ask: false}); syncStart(j.id); nd?.shop?.forEach(s => put('shop', {id: uid(), job: j.id, name: s.n, qty: s.qty, est: s.est, done: false})); newDraft = null;
    if (!conf().done) { stack = [['guia2']]; render(); guia(HELP.guia2[0]); return; } if (o) back(); else { stack = [['home']]; go('job', j.id); } toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); },
  paid: (d, id) => { if (!(num(d.amount) > 0)) return toast(L('Escribe el importe', "Scrivi l'importo", 'Type the amount', 'Scrie suma')); const p = addPay(id, num(d.amount), d.date, d.note.trim()); if (INV() && !!d.mk !== !!conf().mkinv) setConf({mkinv: !!d.mk}); if (d.mk && INV()) return go('inv', draftInv(id, {amount: num(d.amount), pay: p, date: d.date}).id); render(true); toast(L('Pago apuntado', 'Pagamento segnato', 'Payment logged', 'Plată notată')); },
  terms: (d, id) => { put('jobs', {...S.jobs[id], terms: d.terms.trim()}); render(true); toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); },
  people: d => { let n = 0; for (const l of d.many.split(/[\n;]+/)) { const m = l.trim().match(/^(.+?)[\s,:-]*(\d[\d.,]*)?\s*(?:€|£|euros?)?$/i); if (m && m[1].trim()) { put('people', {id: uid() + n, name: m[1].trim(), role: '', pay: 'd', rate: num(m[2])}); n++; } } render(); },
  crew: d => { const el = $('#crew'), R = crewRows(el); if (!R.length) return toast(L('Toca al menos a una persona', 'Tocca almeno una persona', 'Tap at least one person', 'Alege cel puțin o persoană')); if (!d.job) return toast(L('Elige la obra', 'Scegli il cantiere', 'Pick the job', 'Alege lucrarea')); const z = R.find(x => !(x.cost > 0)); if (z) return toast(L(`Falta el precio o las horas de ${z.p.name}`, `Mancano il prezzo o le ore di ${z.p.name}`, `Price or hours missing for ${z.p.name}`, `Lipsesc prețul sau orele pentru ${z.p.name}`));
    const date = crewDate(el), dup = R.filter(x => all('work').some(w => w.person === x.p.id && w.date === date && w.job === d.job)), go_ = () => { R.forEach((x, i) => put('work', {id: uid() + i, person: x.p.id, pname: x.p.name, job: d.job, date, pay: x.p.pay, qty: x.qty, rate: x.rate, cost: x.cost})); if (cur()[0] === 'works') render(true); else back(); toast(`${R.map(x => x.p.name).join(', ')} · ${money(r2(R.reduce((n, x) => n + x.cost, 0)))}`); };
    dup.length ? ask(L(`${dup.map(x => x.p.name).join(', ')} ya está apuntado ese día`, `${dup.map(x => x.p.name).join(', ')}: già segnato quel giorno`, `${dup.map(x => x.p.name).join(', ')} already logged that day`, `${dup.map(x => x.p.name).join(', ')}: deja notat în ziua aceea`), L('¿Lo apunto otra vez?', 'Lo segno di nuovo?', 'Log it again?', 'Îl notez din nou?'), L('Sí, otra vez', 'Sì, di nuovo', 'Yes, again', 'Da, din nou'), go_) : go_(); },
  expense: (d, id) => { if (!d.job) return toast(L('Elige la obra', 'Scegli il cantiere', 'Pick the job', 'Alege lucrarea')); if (!(num(d.total) > 0)) return toast(L('Escribe el importe', "Scrivi l'importo", 'Type the amount', 'Scrie suma')); const old = S.exp[id], e = put('exp', {...old, id: id || uid(), ok: true, bad: false, job: d.job, total: r2(num(d.total)), vat: +d.vat, supplier: d.supplier.trim(), desc: d.desc.trim(), date: d.date || iso()}); ticketOutcome(old, e);
    if (!conf().done) { stack = [['guia3']]; setConf({done: true}); render(); guia(HELP.guia3[0]); return; } back(); if (old?.ok) toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); else afterExp(e, old); },
  extra: (d, id) => { if (!d.job) return toast(L('Elige la obra', 'Scegli il cantiere', 'Pick the job', 'Alege lucrarea')); const o = S.extras[id], e = put('extras', {status: 'draft', date: iso(), ...o, id: id || uid(), job: d.job, title: d.title.trim(), desc: d.desc.trim(), total: r2(num(d.total)), vat: +d.vat}); if (o) back(); else { pop(); go('extra', e.id); } },
  sign: (d, id) => { if (!sigDirty) return toast(L('Falta la firma', 'Manca la firma', 'Signature missing', 'Lipsește semnătura')); const c = $('#sig'), s = document.createElement('canvas'); s.width = 420; s.height = Math.round(420 * c.height / c.width); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); const o = S.extras[id]; put('extras', {...o, status: 'approved', sign: s.toDataURL('image/jpeg', .8), signName: d.who.trim(), signedAt: iso() + 'T' + new Date().toTimeString().slice(0, 5)}); back(); toast(L('Firmado y sumado a la obra', 'Firmato e aggiunto al cantiere', 'Signed and added to the job', 'Semnat și adăugat la lucrare')); },
  person: (d, id) => { put('people', {...S.people[id], id: id || uid(), name: d.name.trim(), role: d.role.trim(), pay: d.pay, rate: num(d.rate)}); back(); toast(L('Guardado', 'Salvato', 'Saved', 'Salvat')); },
  work: (d, id) => { if (!d.job) return toast(L('Elige la obra', 'Scegli il cantiere', 'Pick the job', 'Alege lucrarea')); const o = S.work[id], w = put('work', {...o, id: id || uid(), person: d.person, pname: S.people[d.person]?.name, job: d.job, date: d.date, pay: d.pay, qty: d.pay === 'f' ? 1 : num(d.qty), rate: num(d.rate), cost: wcost(d)}); back(); toast(`${w.pname} · ${money(w.cost)}`); },
  rem: (d, id) => { put('rem', {done: false, ...S.rem[id], id: id || uid(), text: d.text.trim(), job: d.job, shop: !!d.shop, at: d.date ? d.date + 'T' + (d.time || '08:00') : '', told: false}); back(); toast(L('Te lo recordaré', 'Te lo ricorderò', 'I will remind you', 'Îți voi aminti')); },
  shop: (d, id) => { put('shop', {id: uid(), job: id, name: d.name.trim(), qty: num(d.qty) || 1, est: num(d.est), done: false}); render(true); $('#i-name')?.focus(); },
  ask: () => sendAsk()
};
document.addEventListener('click', e => { const a = e.target.closest('[data-sent]'); if (a) { const o = S.extras[a.dataset.sent]; if (o?.status === 'draft') { put('extras', {...o, status: 'sent', sentAt: iso()}); setTimeout(() => render(true), 600); } return; }
  if (e.target.id === 'sheet') return closeSheet(); const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); A[b.dataset.a]?.(b.dataset.x, b); } });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; F[f.dataset.f]?.(Object.fromEntries(new FormData(f)), f.dataset.x); });
document.addEventListener('input', e => { if (e.target.closest('#crew')) crewUI(); if (e.target.closest('#invf')) invUI(); if (e.target.closest('#app form')) dirty = true; });
document.addEventListener('change', e => { const t = e.target;
  if (t.dataset.c === 'photo') { const f = [...t.files]; t.value = ''; photos(f); } else if (t.dataset.c === 'quote') { const f = t.files[0]; t.value = ''; if (f) quote(f); } else if (t.dataset.c === 'logo' || t.dataset.c === 'cofile') { const f = t.files[0]; t.value = ''; if (f) (t.dataset.c === 'logo' ? setLogo : readCompany)(f); }
  else if (t.dataset.c === 'shop') { const s = S.shop[t.dataset.x]; put('shop', {...s, done: t.checked}); render(true); } else if (t.dataset.c === 'set') setConf({[t.name]: t.checked});
  else if (t.name === 'person' && t.closest('[data-f=work]') && !t.closest('form').dataset.x) { const job = t.closest('form').querySelector('[name=job]:checked')?.value; draft = null; stack[stack.length - 1] = ['workEdit', '', t.value, job]; render(true); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); } if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'say') { e.preventDefault(); sendAsk(); } if (e.key === 'Tab' && !$('#sheet').hidden) { const b = [...$('#sheet').querySelectorAll('button')]; if (!b.length) return; const i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
// Con la app abierta, avisa a la hora
setInterval(() => { if (!loaded || !$('#sheet').hidden || document.hidden) return; const m = rems().find(m => m.at && m.at <= now() && !m.told); if (!m) return; put('rem', {...m, told: true}); sheet(`<div class="row"><span class="cy">${I('bell')}</span><b>${L('Recordatorio', 'Promemoria', 'Reminder', 'Memento')}</b></div>${remCard(m).replace('<section class="c y"', '<section class="c"')}${btn(L('Cerrar', 'Chiudi', 'Close', 'Închide'), 'close')}`); ia.say(m.text); }, 20000);
addEventListener('offline', () => toast(L('Sin conexión. Puedes seguir apuntando a mano.', 'Sei senza rete. Puoi continuare a segnare a mano.', 'You are offline. You can keep logging by hand.', 'Nu ai internet. Poți nota în continuare de mână.')));

function start(saved) {
  try { window.claude?.hot?.snapshot(() => ({stack: stack.filter(s => s[0] !== 'loading' && !s[2]?.shop), draft: dirty ? Object.fromEntries([...new FormData($('#app form'))].filter(x => typeof x[1] === 'string')) : null, chat: chat.filter(m => !m.wait)})); } catch (e) {}
  store.start((ok, err) => {
    if (!ok) { if (!loaded) $('#app').innerHTML = `<div class="mid" style="padding-top:28vh"><h2>${L('No puedo cargar tus datos', 'Non riesco a caricare i tuoi dati', 'I cannot load your data', 'Nu pot încărca datele tale')}</h2><p class="m">${L('Revisa la conexión. En cuanto vuelva, los verás aquí.', 'Controlla la connessione. Appena torna, li vedrai qui.', 'Check your connection. They will show up here when it is back.', 'Verifică internetul. Când revine, le vezi aici.')}</p></div>`; return; }
    if (loaded) return refresh(); loaded = true; if (!S.set.main) { const n = navigator.language?.slice(0, 2); S.set.main = {...conf(), lang: LANGS.some(x => x[0] === n) ? n : 'es'}; }
    if (saved?.stack?.length && conf().done) { stack = saved.stack; chat = saved.chat || []; draft = saved.draft; } else stack = [[conf().done ? 'home' : conf().uname != null ? (jobs('active').length ? 'guia2' : 'guia1') : 'lang']];
    if (firstScreen()) stack = [[firstScreen()]];
    all('exp').filter(e => e.reading).forEach(e => put('exp', {...e, reading: false, bad: true})); render();
  });
  ia.init().then(() => { if (cur()[0] === 'chat' && !$('#say')?.value) render(true); });
}

