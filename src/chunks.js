/* Chia câu thành cụm đọc liền một hơi (phrase chunking). Quy tắc: ngắt ở dấu câu, trước liên từ, giới từ, mệnh đề mới;
   không tách từ chức năng khỏi từ nó đi cùng, không cắt ngang cụm quen thuộc trong PHRASES; mỗi cụm chừng 2 đến 5 từ. */
const setOf = s => new Set(s.split(' ')), CK = {
  conj: setOf("and but or so because if when while although though since unless until whether as than once"),
  wh: setOf("that which who whom whose where why how what"),
  prep: setOf("in on at for with from into about by after before during without through over under between around against like toward towards across behind near within to of"),
  part: setOf("up out off down back away along together apart"),
  det: setOf("the a an my your his her its our their this these those some any no every each another such very really so too pretty quite just more most less"),
  aux: setOf("am is are was were be been being do does did have has had will would can could should might must may not don't doesn't didn't won't wouldn't can't couldn't shouldn't isn't aren't wasn't weren't haven't hasn't hadn't gonna wanna gotta never always"),
  subj: setOf("i you he she it we they i'm you're he's she's it's we're they're i've you've we've they've i'll you'll he'll she'll it'll we'll they'll i'd you'd he'd she'd we'd they'd there's there that's here's let's nobody everybody everyone someone") };
/* it, you đứng sau những động từ này là tân ngữ, không mở cụm mới */
const OBJ = setOf("let show tell told give gave ask asked help make made want see saw thank call get got do did love like hate need take took put keep find found know believe say said try");
const TOV = setOf("going have has had need needs want wants wanted like love used able got trying try tried supposed about how what where"), OFW = setOf("kind sort lot lots couple bunch type types one some most all part instead because out");
const LEN = [0, 2.6, .5, 0, 0, .7, 2.2, 5, 9];
function chunks(line) {
  const ws = line.split(' '), w = ws.map(plainW), n = ws.length, is = (k, c) => k >= 0 && k < n && CK[c].has(w[k]), keep = new Array(n + 1).fill(false); if (n < 3) return [[0, n - 1]];
  for (const x of suggest([{ t: line }])) for (let k = x.a + 1; k <= x.b; k++) keep[k] = true;
  const gain = k => { const p = k - 1, stop = /[,.;:?!…—–]["'”’)]*$/.test(ws[p]) || /^[—–-]+$/.test(ws[k]); if (stop) return 12; if (keep[k]) return -20; if (is(k, 'part')) return -8;
    if (w[k] === 'to' && TOV.has(w[p]) || w[k] === 'of' && OFW.has(w[p])) return -8; const obj = /^(you|it)$/.test(w[k]) && (OBJ.has(w[p]) || /ing$/.test(w[p])); let g = obj ? -4 : is(k, 'conj') ? 4 : is(k, 'wh') ? 3 : w[k] === 'of' ? .3 : w[k] === 'to' ? 1.5 : is(k, 'prep') ? 2.6 : is(k, 'subj') ? 2.8 : is(k, 'det') ? .9 : is(k, 'aux') ? .7 : 0;
    if (is(p, 'conj') || is(p, 'wh') || is(p, 'prep')) g -= 6; if (is(p, 'det')) g -= 6; if (/ly$/.test(w[p])) g -= 3; if (is(p, 'aux')) g -= 4; if (is(p, 'subj') && !is(k, 'conj')) g -= is(k, 'prep') || is(k, 'subj') ? 1.5 : 5; return g - 1.2 };
  const best = [0], from = [0]; for (let e = 1; e <= n; e++) { best[e] = -1e9; for (let s = Math.max(0, e - 12); s < e; s++) { const v = best[s] + (s ? gain(s) : 0) - (LEN[e - s] ?? 9 + 4 * (e - s - 8)); if (v > best[e]) { best[e] = v; from[e] = s } } }
  const out = []; for (let e = n; e; e = from[e]) out.unshift([from[e], e - 1]); return out }
let ckOn = true; try { ckOn = localStorage.getItem('sn-ck') !== '0' } catch {}
const ckMemo = new Map(), chunksOf = t => { if (!ckMemo.has(t)) ckMemo.set(t, chunks(t)); return ckMemo.get(t) };
/* bọc các từ (đã thành HTML) theo cụm để gạch chung một vạch */
const ckWrap = (n, html, on = ckOn) => on ? chunksOf(cur.s[n].t).map(([a, b]) => `<span class="ck">${html.slice(a, b + 1).join(' ')}</span>`).join(' ') : html.join(' ');
const ckBtn = () => `<button type="button" class="link" data-a="ck" aria-pressed="${ckOn}">${ckOn ? 'Bỏ vạch nối cụm' : 'Hiện vạch nối cụm'}</button>`;
