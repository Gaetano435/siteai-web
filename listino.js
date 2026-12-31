// Precios de materiales: referencia para empezar (IVA incluido, calidad media) y, encima, los precios de verdad del usuario
// id | es | it | en | unidad | España € | Italia € | Reino Unido £ | otras palabras
const LISTF = '2026-12', LRAW = `
#obra
o1|Cemento, saco 25 kg|Cemento, sacco 25 kg|Cement, 25 kg bag|s|6.5|6.5|7.5|portland
o2|Mortero seco, saco 25 kg|Malta pronta, sacco 25 kg|Ready-mix mortar, 25 kg bag|s|3|5|6|albañileria muratura
o3|Arena, saco 25 kg|Sabbia, sacco 25 kg|Sand, 25 kg bag|s|2.5|3|3.2|
o4|Ladrillo hueco para tabique|Forato per tramezzo|Brick or block for partition|m|7.5|9|18|hueco doble laterizio
o5|Bloque Ytong 7 cm|Blocco Ytong 7 cm|Aircrete block 75 mm|m|15.5|20|20|hormigon celular gasbeton siporex thermalite
o6|Bloque Ytong 10 cm|Blocco Ytong 10 cm|Aircrete block 100 mm|m|25|26|24|hormigon celular gasbeton siporex thermalite
o7|Bloque Ytong 15 cm|Blocco Ytong 15 cm|Aircrete block 150 mm|m|34|35|35|hormigon celular gasbeton siporex thermalite
o8|Bloque Ytong 20 cm|Blocco Ytong 20 cm|Aircrete block 200 mm|m|41|46|46|hormigon celular gasbeton siporex thermalite
o9|Mortero cola Ytong, saco 25 kg|Colla Ytong, sacco 25 kg|Thin-joint mortar, 25 kg bag|s|20|18|15|gasbeton celular pegamento
o10|Dintel para puerta|Architrave per porta|Lintel for door|u|23|25|24|
o11|Yeso, saco 20 kg|Gesso o rasante, sacco 25 kg|Finishing plaster, 25 kg bag|s|5.5|9|13|enlucido scagliola multifinish
o12|Hormigón seco, saco 25 kg|Calcestruzzo pronto, sacco 25 kg|Ready-mix concrete, 25 kg bag|s|4|5|6|
o13|Autonivelante, saco 25 kg|Autolivellante, sacco 25 kg|Self-levelling compound, 25 kg bag|s|13|19|22|pasta niveladora
o14|Impermeabilizante para ducha|Impermeabilizzante per doccia|Shower waterproofing|m|12|14|15|guaina tanking lamina
o15|Aislante lana mineral 5 cm|Isolante lana minerale 5 cm|Mineral wool insulation 50 mm|m|6|6.5|6|lana roca vetro
o16|Contenedor de escombros|Cassone per macerie|Rubble skip|u|220|350|290|contenedor nolo rifiuti
o17|Saca de escombros|Sacco grande per macerie|Rubble bulk bag|u|10|10|12|big bag
#alicatado
a1|Cemento cola flexible, saco 25 kg|Colla piastrelle flessibile, sacco 25 kg|Flexible tile adhesive, 20 kg bag|s|9.5|14|17|c2te pegamento azulejo
a2|Cemento cola gran formato, saco 25 kg|Colla grandi formati, sacco 25 kg|Large-format tile adhesive, 20 kg bag|s|13|20|24|s1
a3|Azulejo de pared|Piastrelle da rivestimento|Wall tiles|m|16|20|20|ceramica alicatado
a4|Porcelánico|Gres porcellanato|Porcelain tiles|m|22|25|26|baldosa pavimento suelo piastrelle floor
a5|Porcelánico gran formato|Gres grande formato|Large-format porcelain tiles|m|35|38|40|
a6|Junta para azulejo, 5 kg|Stucco per fughe, 5 kg|Tile grout, 5 kg|u|8|10|12|borada lechada fuga
a7|Cantonera para azulejo, 2,5 m|Profilo per piastrelle, 2,5 m|Tile trim, 2.5 m|u|10|10|10|perfil esquina angolare
a8|Crucetas y niveladores|Crocette e livellatori|Tile spacers and levellers|u|10|10|10|
a9|Rodapié cerámico|Battiscopa in gres|Tile skirting|l|5|6|6|
#pladur
p1|Placa de yeso 13 mm|Cartongesso 12,5 mm|Plasterboard 12.5 mm|m|4.2|3.6|4.2|pladur lastra
p2|Placa de yeso hidrófuga|Cartongesso idrofugo|Moisture-resistant plasterboard|m|6.5|6.5|7|pladur verde lastra bagno
p3|Perfil para pladur|Profilo per cartongesso|Metal stud or track|l|1.6|1.6|1.9|montante canal guida
p4|Pasta de juntas, saco 20 kg|Stucco per cartongesso, sacco 20 kg|Jointing compound, 20 kg|s|15|16|24|
p5|Cinta de juntas|Nastro per giunti|Jointing tape|r|4|4|4|
p6|Tornillos pladur, caja 1000|Viti cartongesso, scatola 1000|Drywall screws, box of 1000|u|11|12|11|
#pintura
i1|Pintura plástica blanca, 15 L|Pittura bianca lavabile, 14 L|White matt emulsion, 10 L|u|45|50|38|bote latta
i2|Pintura lavable de color, 15 L|Pittura lavabile colorata, 14 L|Coloured durable emulsion, 10 L|u|75|85|70|
i3|Imprimación o fijador, 5 L|Fissativo o primer, 5 L|Primer or sealer, 5 L|u|25|25|25|
i4|Esmalte, 0,75 L|Smalto, 0,75 L|Gloss or satin paint, 0.75 L|u|17|17|18|
i5|Masilla para paredes, 15 kg|Stucco per pareti, 15 kg|Wall filler, 10 kg|u|14|16|16|plaste
i6|Cinta y plástico de protección|Nastro e teli di protezione|Masking tape and sheeting|u|12|12|12|
i7|Silicona|Silicone|Silicone sealant|u|5|6|6.5|cartucho cartuccia sellador
i8|Espuma de poliuretano|Schiuma poliuretanica|Expanding foam|u|7|8|7.5|
#baño
b1|Plato de ducha de resina 120x80|Piatto doccia in resina 120x80|Stone resin shower tray 1200x800|u|200|220|185|
b2|Plato de ducha acrílico 120x80|Piatto doccia acrilico 120x80|Acrylic shower tray 1200x800|u|110|115|120|
b3|Mampara corredera 120|Box doccia scorrevole 120|Sliding shower door 1200|u|300|320|280|vidrio cristallo
b4|Mampara fija|Parete doccia fissa|Fixed shower screen|u|220|220|190|walk in
b5|Inodoro completo|WC completo|Toilet, complete|u|190|190|200|water sanitario vater
b6|Inodoro suspendido con cisterna|WC sospeso con cassetta|Wall-hung toilet with cistern|u|420|420|450|geberit
b7|Mueble de baño con lavabo 80|Mobile bagno con lavabo 80|Vanity unit with basin 800|u|280|300|290|
b8|Lavabo|Lavabo|Basin|u|80|80|85|lavandino
b9|Grifo de lavabo|Miscelatore lavabo|Basin tap|u|60|65|65|rubinetto
b10|Conjunto de ducha termostático|Colonna doccia termostatica|Thermostatic shower set|u|170|180|190|columna
b11|Grifo de ducha monomando|Miscelatore doccia|Shower mixer|u|70|75|85|
b12|Bañera 170|Vasca 170|Bath 1700|u|200|220|200|
b13|Espejo con luz|Specchio con luce|Mirror with light|u|110|110|110|
b14|Radiador toallero|Termoarredo|Heated towel rail|u|120|120|110|
b15|Extractor de baño|Aspiratore bagno|Bathroom extractor fan|u|45|45|45|
b16|Bidé|Bidet|Bidet|u|95|100|120|
#fontanería
f1|Tubo multicapa 16-20|Tubo multistrato 16-20|Multilayer or PEX pipe 15-22 mm|l|2.2|2.5|2.6|agua acqua
f2|Tubo desagüe 40-50|Tubo scarico 40-50|Waste pipe 40-50 mm|l|3|3.5|4|pvc
f3|Tubo desagüe 110|Tubo scarico 110|Soil pipe 110 mm|l|6|7|9|pvc
f4|Racor o accesorio|Raccordo|Pipe fitting|u|5|5|5|codo te gomito
f5|Llave de escuadra|Rubinetto sottolavabo|Isolation valve|u|7|7|6|llave paso
f6|Sifón|Sifone|Trap|u|10|10|9|
f7|Válvula de desagüe para ducha|Piletta doccia|Shower waste|u|28|28|25|
f8|Termo eléctrico 80 L|Scaldabagno elettrico 80 L|Electric water heater 80 L|u|190|180|320|calentador boiler
#electricidad
e1|Cable 1,5 mm, rollo 100 m|Cavo 1,5 mm, rotolo 100 m|1.5 mm twin and earth, 100 m|r|32|35|58|
e2|Cable 2,5 mm, rollo 100 m|Cavo 2,5 mm, rotolo 100 m|2.5 mm twin and earth, 100 m|r|50|55|85|
e3|Tubo corrugado 20, rollo 100 m|Corrugato 20, rotolo 100 m|20 mm flexible conduit, 100 m|r|22|25|35|
e4|Enchufe completo|Presa completa|Socket, complete|u|8|10|5|mecanismo
e5|Interruptor completo|Interruttore completo|Light switch, complete|u|8|10|4.5|
e6|Caja de empotrar|Scatola da incasso|Back box|u|1|1|1.5|
e7|Foco LED empotrable|Faretto LED da incasso|LED downlight|u|9|9|9|downlight
e8|Cuadro eléctrico completo|Quadro elettrico completo|Consumer unit, complete|u|160|180|170|
#suelos
s1|Suelo laminado AC5|Laminato AC5|Laminate flooring AC5|m|17|18|18|tarima parquet
s2|Suelo vinílico click|Pavimento vinilico click|Click vinyl flooring|m|25|26|25|lvt spc
s3|Base aislante para suelo|Tappetino per laminato|Flooring underlay|m|3|3|3|manta materassino
s4|Rodapié|Battiscopa|Skirting board|l|4.5|4.5|4.5|zocalo
s5|Perfil de transición|Profilo di giunzione|Threshold strip|u|14|14|13|
s6|Tarima de madera|Parquet in legno|Engineered wood flooring|m|45|45|48|
#puertas
d1|Puerta de paso con marco|Porta interna con telaio|Internal door with frame|u|190|200|160|
d2|Manilla de puerta|Maniglia per porta|Door handle set|u|20|20|20|
d3|Armazón para puerta corredera|Controtelaio porta scorrevole|Pocket door frame|u|230|250|210|scrigno
d4|Ventana PVC con vidrio doble|Finestra PVC doppio vetro|uPVC double-glazed window|m|320|330|350|
#cocina
c1|Muebles de cocina altos y bajos, gama media|Mobili cucina alti e bassi, fascia media|Kitchen wall and base units, mid range|l|400|450|390|
c2|Muebles de cocina bajos, gama media|Mobili cucina bassi, fascia media|Kitchen base units, mid range|l|230|260|230|
c3|Encimera laminada|Piano cucina laminato|Laminate worktop|l|60|65|60|
c4|Encimera de cuarzo|Piano cucina in quarzo|Quartz worktop|l|320|330|350|silestone compac
c5|Encimera porcelánica|Piano cucina in gres|Porcelain worktop|l|430|440|460|dekton neolith
c6|Fregadero|Lavello cucina|Kitchen sink|u|110|110|110|
c7|Grifo de cocina|Miscelatore cucina|Kitchen tap|u|70|75|75|
c8|Campana|Cappa cucina|Cooker hood|u|180|180|170|
c9|Placa de inducción|Piano a induzione|Induction hob|u|280|280|270|
c10|Horno|Forno|Oven|u|280|280|280|
c11|Zócalo o copete de cocina|Zoccolo o alzatina cucina|Kitchen plinth or upstand|l|12|12|13|
c12|Lavavajillas|Lavastoviglie|Dishwasher|u|400|400|380|
c13|Frigorífico|Frigorifero|Fridge freezer|u|600|600|500|nevera
#otros
x1|Tornillos y tacos, caja|Viti e tasselli, scatola|Screws and plugs, box|u|10|10|10|
x2|Adhesivo de montaje|Colla di montaggio|Grab adhesive|u|6|6|6|
x3|Protección para suelo, rollo|Protezione pavimento, rotolo|Floor protection, roll|r|15|15|18|carton
x4|Disco de corte|Disco da taglio|Cutting disc|u|10|10|10|diamante
`;
const LRO = `o1 Ciment, sac 25 kg|o2 Mortar uscat, sac 25 kg|o3 Nisip, sac 25 kg|o4 Cărămidă pentru perete despărțitor|o5 BCA Ytong 7 cm|o6 BCA Ytong 10 cm|o7 BCA Ytong 15 cm|o8 BCA Ytong 20 cm|o9 Adeziv BCA, sac 25 kg|o10 Buiandrug pentru ușă|o11 Ipsos sau glet, sac 20 kg|o12 Beton uscat, sac 25 kg|o13 Șapă autonivelantă, sac 25 kg|o14 Hidroizolație pentru duș|o15 Vată minerală 5 cm|o16 Container pentru moloz|o17 Sac mare pentru moloz|a1 Adeziv flexibil gresie, sac 25 kg|a2 Adeziv plăci mari, sac 25 kg|a3 Faianță de perete|a4 Gresie porțelanată|a5 Gresie porțelanată format mare|a6 Chit de rosturi, 5 kg|a7 Profil pentru faianță, 2,5 m|a8 Distanțiere și nivelatoare|a9 Plintă din gresie|p1 Placă de rigips 12,5 mm|p2 Rigips verde, rezistent la umezeală|p3 Profil pentru rigips|p4 Chit pentru rigips, sac 20 kg|p5 Bandă de rosturi|p6 Șuruburi rigips, cutie 1000|i1 Vopsea lavabilă albă, 15 L|i2 Vopsea lavabilă colorată, 15 L|i3 Amorsă, 5 L|i4 Email, 0,75 L|i5 Glet pentru pereți, 15 kg|i6 Bandă și folie de protecție|i7 Silicon|i8 Spumă poliuretanică|b1 Cădiță de duș din rășină 120x80|b2 Cădiță de duș acrilică 120x80|b3 Ușă de duș glisantă 120|b4 Perete de duș fix|b5 Vas WC complet|b6 WC suspendat cu rezervor|b7 Mobilier baie cu lavoar 80|b8 Lavoar|b9 Baterie lavoar|b10 Set de duș termostatic|b11 Baterie de duș|b12 Cadă 170|b13 Oglindă cu lumină|b14 Radiator portprosop|b15 Ventilator de baie|b16 Bideu|f1 Țeavă multistrat 16-20|f2 Țeavă scurgere 40-50|f3 Țeavă scurgere 110|f4 Fiting|f5 Robinet colțar|f6 Sifon|f7 Sifon pentru duș|f8 Boiler electric 80 L|e1 Cablu 1,5 mm, rolă 100 m|e2 Cablu 2,5 mm, rolă 100 m|e3 Tub copex 20, rolă 100 m|e4 Priză completă|e5 Întrerupător complet|e6 Doză de perete|e7 Spot LED încastrat|e8 Tablou electric complet|s1 Parchet laminat AC5|s2 Pardoseală vinil click|s3 Folie pentru parchet|s4 Plintă|s5 Profil de trecere|s6 Parchet din lemn|d1 Ușă de interior cu toc|d2 Mâner de ușă|d3 Casetă pentru ușă glisantă|d4 Fereastră PVC cu geam dublu|c1 Mobilă de bucătărie sus și jos, gamă medie|c2 Mobilă de bucătărie jos, gamă medie|c3 Blat laminat|c4 Blat de cuarț|c5 Blat ceramic|c6 Chiuvetă de bucătărie|c7 Baterie de bucătărie|c8 Hotă|c9 Plită cu inducție|c10 Cuptor|c11 Plintă sau bordură de bucătărie|c12 Mașină de spălat vase|c13 Frigider|x1 Șuruburi și dibluri, cutie|x2 Adeziv de montaj|x3 Protecție pardoseală, rolă|x4 Disc de tăiere`.split('|').reduce((o, x) => { const i = x.indexOf(' '); o[x.slice(0, i)] = x.slice(i + 1); return o; }, {});
const LCAT = {obra: ['Obra', 'Muratura', 'Building', 'Zidărie'], alicatado: ['Azulejos', 'Piastrelle', 'Tiling', 'Gresie și faianță'], pladur: ['Pladur', 'Cartongesso', 'Drylining', 'Rigips'], pintura: ['Pintura', 'Pittura', 'Painting', 'Zugrăvit'], 'baño': ['Baño', 'Bagno', 'Bathroom', 'Baie'], 'fontanería': ['Fontanería', 'Idraulica', 'Plumbing', 'Instalații sanitare'], electricidad: ['Electricidad', 'Elettricità', 'Electrics', 'Electrice'], suelos: ['Suelos', 'Pavimenti', 'Flooring', 'Pardoseli'], puertas: ['Puertas y ventanas', 'Porte e finestre', 'Doors and windows', 'Uși și ferestre'], cocina: ['Cocina', 'Cucina', 'Kitchen', 'Bucătărie'], otros: ['Otros', 'Altro', 'Other', 'Altele']};
const LU = {s: ['sacos', 'sacchi', 'bags', 'saci'], m: ['m²', 'm²', 'm²', 'm²'], l: ['m', 'm', 'm', 'm'], u: ['ud', 'pz', 'pcs', 'buc'], r: ['rollos', 'rotoli', 'rolls', 'role']};
const LREF = (() => { let c = ''; return LRAW.trim().split('\n').flatMap(r => { if (r[0] === '#') { c = r.slice(1); return []; } const [id, es, it, en, u, a, b, k, w] = r.split('|'); return [{id, c, N: [es, it, en, LRO[id]], u, P: {ES: +a, IT: +b, UK: +k}, w, K: [es, it, en, LRO[id]].map(n => ckey(n)), T: ckey(w) + '-' + [es, it, en, LRO[id]].map(n => ckey(n)).join('-')}]; }); })();
// Lista del país con lo que el usuario ha puesto o pagado por encima. src: mio = suyo, ref = referencia, ia = estimación
function plist() {
  const M = matMem(), c = conf().country, used = new Set(), R = LREF.filter(r => r.P[c]).map(r => { const m = M.find(x => x.rid === r.id && x.up) || M.find(x => x.up && r.K.includes(ckey(x.n))); if (m) used.add(m); return {id: r.id, c: r.c, n: r.N[LI()], unit: LU[r.u][LI()], ref: r.P[c], up: m ? m.up : r.P[c], src: m ? 'mio' : 'ref', d: m?.d || '', s: m?.s || '', T: r.T}; });
  return [...R, ...M.filter(m => m.up && !used.has(m)).map(m => ({id: 'k-' + ckey(m.n), c: 'mio', n: m.n, unit: m.unit, ref: 0, up: m.up, src: 'mio', d: m.d, s: m.s || '', T: ckey(m.n)}))];
}
const usame = (a, b) => { const k = u => { u = ckey(u).replace(/^(m-|mq|m2|metros?-cuadrados?|metri-quadr[ai]|sqm)$/, 'm2'); return LUK[u] || u; }; return k(a) === k(b); };
const LUK = Object.fromEntries([['s', 'saco sacos sacco sacchi bag bags sac saci'], ['u', 'ud uds unidad unidades pz pezzo pezzi pc pcs piece pieces each buc bucata bucati'], ['l', 'm ml metro metros metri metre metres meter meters metru metri'], ['r', 'rollo rollos rotolo rotoli roll rolls rola role']].flatMap(([k, v]) => v.split(' ').map(x => [x, k])));
LUK.m2 = 'q'; ckey('m²');
// Precio para un nombre escrito o dicho; solo si la unidad encaja
function precio(n, unit = '', X = plist()) {
  const k = ckey(n); if (!k) return null; let p = X.find(x => ckey(x.n) === k) || X.find(x => LREF.find(r => r.id === x.id)?.K.includes(k));
  if (!p) { const w = k.split('-').filter(x => x.length > 2 || /\d/.test(x)); if (w.length > 1) { const c = X.filter(x => w.every(y => ('-' + x.T).includes('-' + y.slice(0, Math.max(4, y.length - 2))))).sort((a, b) => a.n.length - b.n.length); p = c[0]; } }
  if (!p) return null; if (unit && p.unit && !usame(unit, p.unit)) return null; if (!unit && p.src === 'ref' && /^m/.test(p.unit)) return null; return p;
}
const pSrc = l => ({mio: L('tu precio', 'il tuo prezzo', 'your price', 'prețul tău'), ref: L('referencia', 'riferimento', 'reference', 'referință'), ia: L('estimación', 'stima', 'estimate', 'estimare')}[l.src] || '');
const pSrcD = p => p.src !== 'mio' ? pSrc(p) : [pSrc(p), p.s, p.d ? fdate(p.d, {day: 'numeric', month: 'short'}) : ''].filter(Boolean).join(' · ');
// Lo que ve la IA: id, nombre, unidad y precio
const pforAI = () => plist().filter(p => p.src === 'mio' || p.ref).slice(0, 170).map(p => [p.id, p.n, p.unit, r2(p.up), ...(p.src === 'mio' ? ['HIS'] : [])]);
const PRULE = () => `PRICE LIST [id, material, unit, price of one unit incl. VAT, HIS = what he really pays]: ${JSON.stringify(pforAI())}`;
// La IA dice qué material es; el precio lo pone la app, siempre el mismo
function putPrices(shop, raw) {
  const X = plist(), R = new Map((Array.isArray(raw) ? raw : []).filter(s => s?.n).map(s => [ckey(s.n), s]));
  return shop.map(l => { if (l.other || l.src === 'mio') return l; const s = R.get(ckey(l.n)); if (!s) return l; if (s.said === true && l.up) return {...l, src: 'mio'}; const p = X.find(x => x.id === String(s.r || '')); if (!p) return {...l, src: 'ia'};
    const est = r2(l.qty * p.up), k = l.est ? est / l.est : 1; if (p.unit && l.unit && !usame(p.unit, l.unit) || k < .2 || k > 5) return {...l, src: 'ia'}; return {...l, unit: p.unit || l.unit, up: p.up, est, src: p.src, rid: p.id}; });
}
// Pantalla: todos los precios, buscar y cambiar
let LQ = '', LC = '';
const pfind = () => { const w = ckey(LQ).split('-').filter(Boolean); return plist().filter(p => (!LC || (LC === 'mio' ? p.src === 'mio' : p.c === LC)) && w.every(y => ('-' + p.T).includes('-' + y) || ckey(p.n).includes(y))); };
const prow = p => `<button class="it" data-a="preEdit" data-x="${esc(p.id)}"><span class="grow"><b>${esc(p.n)}</b><span class="m">${esc(pSrcD(p))}</span></span><b class="${p.src === 'mio' ? 'cg' : ''}" style="white-space:nowrap">${upt(p.up, p.unit)}</b></button>`;
const plistH = () => { const X = pfind(); return X.map(prow).join('') || `<p class="m">${L('No lo tengo. Añádelo con su precio.', 'Non ce l\'ho. Aggiungilo con il suo prezzo.', 'I do not have it. Add it with its price.', 'Nu îl am. Adaugă-l cu prețul lui.')}</p>`; };
const chipsL = () => { const mine = plist().some(p => p.src === 'mio'); return [['', L('Todos', 'Tutti', 'All', 'Toate')], ...(mine ? [['mio', L('Tus precios', 'I tuoi prezzi', 'Your prices', 'Prețurile tale')]] : []), ...Object.entries(LCAT).map(([k, v]) => [k, v[LI()]])].map(([k, t]) => `<button data-a="preCat" data-x="${esc(k)}" class="${k === LC ? 'on' : ''}" aria-pressed="${k === LC}" style="flex:none">${esc(t)}</button>`).join(''); };
V.precios = () => top_(L('Precios de materiales', 'Prezzi dei materiali', 'Material prices', 'Prețuri materiale')) + `<p style="margin:0">${L('Empiezas con precios de referencia, IVA incluido. Toca uno y pon el tuyo: lo uso en los próximos presupuestos.', 'Parti con prezzi di riferimento, IVA inclusa. Toccane uno e metti il tuo: lo uso nei prossimi preventivi.', 'You start with reference prices, VAT included. Tap one and set yours: I use it in your next quotes.', 'Pornești cu prețuri de referință, TVA inclus. Apasă pe unul și pune-l pe al tău: îl folosesc la devizele următoare.')}</p><label class="f"><span class="vh">${L('Buscar', 'Cerca', 'Search', 'Caută')}</span><input id="pq" value="${esc(LQ)}" placeholder="${L('Buscar un material', 'Cerca un materiale', 'Search a material', 'Caută un material')}" autocomplete="off" type="search"></label><div class="ch" id="pc" style="flex-wrap:nowrap;overflow-x:auto;margin:0 -18px;padding:2px 18px;scrollbar-width:none">${chipsL()}</div>${btn(L('Añadir un material', 'Aggiungi un materiale', 'Add a material', 'Adaugă un material'), 'preEdit', '', '', 'plus')}<div id="pl" class="col" style="gap:8px">${plistH()}</div><p class="m">${L('Referencia: precios medios de tienda de diciembre de 2026, para orientarte. Cambian según la zona, la marca y tu proveedor. Cuando fotografías un ticket, aprendo lo que pagas tú.', 'Riferimento: prezzi medi di negozio di dicembre 2026, per orientarti. Cambiano con la zona, la marca e il fornitore. Quando fotografi uno scontrino, imparo quanto paghi tu.', 'Reference: average shop prices from December 2026, as a guide. They change with area, brand and supplier. When you photograph a receipt, I learn what you pay.', 'Referință: prețuri medii din magazine, decembrie 2026, ca orientare. Se schimbă după zonă, marcă și furnizor. Când faci poză unui bon, învăț cât plătești tu.')}</p>`;
NODOCK.push('precios');
const gosee = n => `https://www.google.com/search?udm=28&q=${encodeURIComponent(n + (conf().co?.city ? ' ' + conf().co.city : ''))}`;
const seeA = n => `<a class="b" target="_blank" rel="noopener" href="${esc(gosee(n))}">${I('cam')}${L('Ver fotos y tiendas en Google', 'Vedi foto e negozi su Google', 'See photos and shops on Google', 'Vezi poze și magazine pe Google')}</a>`;
Object.assign(A, {
  preCat: k => { LC = k; $('#pc').innerHTML = chipsL(); $('#pl').innerHTML = plistH(); },
  preEdit: id => { const p = plist().find(x => x.id === id) || {n: LQ, unit: '', up: 0}, own = all('pre').find(x => x.rid === id || 'k-' + ckey(x.n) === id); sheet(`<p class="t">${esc(p.id ? p.n : L('Material nuevo', 'Materiale nuovo', 'New material', 'Material nou'))}</p><form data-f="pre" data-x="${esc(p.id || '')}" class="col" style="gap:12px">${p.id ? '' : `<label class="f">${L('Material', 'Materiale', 'Material', 'Material')}<input name="n" value="${esc(p.n)}" required autocomplete="off"></label>`}<div class="g2"><label class="f">${iv(L('Precio de uno', 'Prezzo di uno', 'Price of one', 'Prețul unei unități'), conIVA())}<input name="up" ${NUM} required value="${p.up ? inp(r2(p.up)) : ''}" placeholder="0" autocomplete="off"></label><label class="f">${L('Unidad', 'Unità', 'Unit', 'Unitate')}<input name="unit" value="${esc(sing(p.unit || ''))}" ${p.ref ? 'readonly' : ''} placeholder="${L('saco, m²…', 'sacco, m²…', 'bag, m²…', 'sac, m²…')}" autocomplete="off"></label></div>${p.ref ? `<p class="m">${L('Referencia: ', 'Riferimento: ', 'Reference: ', 'Referință: ')}${upt(p.ref, p.unit)}${p.src === 'mio' ? '. ' + esc(pSrcD(p)) : ''}</p>` : ''}${save()}</form>${p.id ? seeA(p.n) : ''}<div class="bs">${own ? btn(p.ref ? L('Quitar mi precio', 'Togli il mio prezzo', 'Remove my price', 'Scoate prețul meu') : L('Eliminar', 'Elimina', 'Delete', 'Șterge'), 'preDel', own.id, 'x') : ''}${btn(L('Cancelar', 'Annulla', 'Cancel', 'Anulează'), 'close')}</div>`); },
  preDel: id => { del('pre', id); closeSheet(); prePaint(); }
});
const prePaint = () => { if (cur()[0] === 'precios') { $('#pc').innerHTML = chipsL(); $('#pl').innerHTML = plistH(); } };
F.pre = (d, id) => { const up = r2(num(d.up)); if (!(up > 0)) return toast(L('Pon el precio', 'Metti il prezzo', 'Set the price', 'Pune prețul')); const p = plist().find(x => x.id === id), n = p ? p.n : d.n.trim(), rid = p?.ref ? p.id : '', o = all('pre').find(x => rid ? x.rid === rid : ckey(x.n) === ckey(n)); put('pre', {id: o?.id || uid(), n, rid, unit: p?.unit || d.unit.trim(), up, d: iso()}); closeSheet(); dirty = false; prePaint(); toast(L('Guardado: lo uso desde ahora', 'Salvato: lo uso da adesso', 'Saved: I use it from now on', 'Salvat: îl folosesc de acum')); };
document.addEventListener('input', e => { if (e.target.id === 'pq') { LQ = e.target.value; $('#pl').innerHTML = plistH(); } });
