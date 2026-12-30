/* Đọc phụ đề của YouTube và tách thành câu. Không đụng tới trang, nên kiểm tra riêng được. */
const ytId = u => { u = String(u || '').trim(); if (/^[\w-]{11}$/.test(u)) return u;
  const m = u.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})(?![\w-])/i); return m ? m[1] : '' };

const NOISE = /\[[^\]]*\]|\((?:music|laughs?|laughter|laughing|applause|cheering|cheers|sighs?|gasps?)[^)]*\)|[♪♫]+/gi;
/* Đổi phụ đề thành danh sách từ [chữ, bắt đầu, kết thúc, đọc rời], đơn vị giây */
function readWords(raw) {
  let ev;
  if (/^\s*\{/.test(raw)) ev = (JSON.parse(raw).events || []).filter(e => e.segs && !e.aAppend).map(e => ({ s: (e.tStartMs || 0) / 1000, d: (e.dDurationMs || 0) / 1000, segs: e.segs.map(x => [x.utf8 || '', x.tOffsetMs == null ? null : x.tOffsetMs / 1000]) }));
  else ev = [...raw.matchAll(/<text start="([\d.]+)"(?: dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g)].map(m => ({ s: +m[1], d: +m[2] || 2, segs: [[m[3].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]+>/g, ''), null]] }));
  const out = [];
  ev.forEach((e, k) => {
    const end = Math.min(e.s + (e.d || 2), Math.max(e.s + .3, ev[k + 1]?.s ?? Infinity)), timed = e.segs.some(x => x[1] > 0);
    if (timed) { const all = e.segs.map(x => x[0]).join(''); if (!all.replace(NOISE, '').trim()) return;
      e.segs.forEach(([t, o], i) => { t = t.replace(NOISE, ' ').replace(/^\s*>>/, '').trim(); if (!t || /^[\[\]>]+$/.test(t)) return; const s = e.s + (o || 0), nx = e.segs.slice(i + 1).find(x => x[1] != null && x[0].trim());
        const ws = t.split(/\s+/), to = nx ? e.s + nx[1] : Math.min(end, s + .25 + .07 * t.length); ws.forEach((w, j) => out.push([w, s + (to - s) * j / ws.length, s + (to - s) * (j + 1) / ws.length])) }) }
    else { const t = e.segs.map(x => x[0]).join('').replace(NOISE, ' ').replace(/(^|\n)\s*(?:-|–|>>)\s*/g, ' ').replace(/\s+/g, ' ').trim(); if (!t) return;
      const ws = t.split(' '), n = ws.reduce((a, w) => a + w.length + 2, 0); let c = 0;            // không có mốc từng từ thì chia theo độ dài chữ
      ws.forEach(w => { const a = e.s + (end - e.s) * c / n; c += w.length + 2; out.push([w, a, e.s + (end - e.s) * c / n]) }) }
  });
  out.sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < out.length - 1; i++) if (out[i][2] > out[i + 1][1]) out[i][2] = Math.max(out[i][1] + .05, out[i + 1][1]);
  return out.filter(w => /[\p{L}\p{N}]/u.test(w[0]) || out.length < 2);
}
const ABBR = /^(mr|mrs|ms|dr|prof|st|vs|jr|sr|e\.g|i\.e|u\.s|a\.m|p\.m|no|inc)\.$/i, JOIN = /^(and|but|so|because|which|who|when|while|if|then|or|where|although|since|until|after|before)$/i, OPEN = /^(i|i'm|i've|you|you're|we|we're|they|he|she|it|it's|there|this|what|how|why|well|now|okay|yeah)$/i, CLING = /^(a|an|the|to|of|in|on|at|for|with|my|your|his|her|our|their|and|but|or|so|because|is|are|was|were|very|i|i'm|we|they|he|she|it's|that|if|not|don't|can|will|would|be|just|like|really|so)$/i;
const isEnd = w => /[.!?…]["”’')\]]*$/.test(w) && !ABBR.test(w.replace(/["”’')\]]+$/, '')) && !/^\p{Lu}\.$/u.test(w);
const MAX = 15, MIN = 4;
/* Một câu dài hoặc không có dấu chấm: cắt ở chỗ ngừng lâu, sau dấu phẩy, hoặc trước từ nối */
function cut(ws) {
  if (ws.length <= MAX) return [ws];
  let best = -1, top = -1e9;
  for (let i = MIN; i <= ws.length - MIN; i++) {
    if (i > MAX + 1) break;
    const gap = Math.max(0, ws[i][1] - ws[i - 1][2]), lead = ws[i][0].toLowerCase(), last = ws[i - 1][0].toLowerCase();
    const v = Math.min(gap, 1.5) * 6 + (/[,;:—–]$/.test(last) ? 4 : 0) + (JOIN.test(lead) ? 2 : OPEN.test(lead) ? 1 : 0) - (CLING.test(last) ? 5 : 0) - Math.abs(i - Math.min(10, ws.length / 2)) * .25;
    if (v > top) { top = v; best = i }
  }
  return [ws.slice(0, best), ...cut(ws.slice(best))];
}
function sentences(ws) {
  if (!ws.length) return [];
  const dots = ws.filter(w => isEnd(w[0])).length, marked = dots >= Math.max(1, ws.length / 45), out = []; let cur = [];
  ws.forEach((w, i) => { cur.push(w); const nx = ws[i + 1], gap = nx ? nx[1] - w[2] : 9; if (!nx || (marked ? isEnd(w[0]) || gap > 2.5 : gap > .8 && cur.length >= 3 && !CLING.test(w[0]) || gap > 2.5)) { out.push(cur); cur = [] } });
  const long = out.flatMap(cut), all = [];
  for (const s of long) {                                      // mẩu quá ngắn dính vào câu trước nếu nói liền
    const p = all.at(-1); if (p && s.length < 3 && p.length + s.length <= MAX && s[0][1] - p.at(-1)[2] < .6 && !(marked && isEnd(p.at(-1)[0]))) p.push(...s); else all.push([...s]);
  }
  const r = x => Math.round(x * 100) / 100;
  return all.map((s, i) => { const nx = all[i + 1]?.[0][1] ?? Infinity, a = Math.max(0, s[0][1] - .08), b = Math.min(s.at(-1)[2] + .25, Math.max(s.at(-1)[2], nx - .02));
    return { t: s.map(w => w[0]).join(' '), a: r(a), b: r(Math.max(b, a + .5)), w: s.map(w => r(w[1])) } });
}

/* Lời thoại dán từ YouTube (hoặc file .srt, .vtt): đổi thành [{at, t}], at = null nếu không có mốc giờ */
const STAMP = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?(?=\D|$)/;
const LABEL = /^\s*(?:1\s*(?:hour|minute|second)|\d+\s*(?:hours|minutes|seconds|giờ|phút|giây))(?:,?\s*(?:1\s*(?:hour|minute|second)|\d+\s*(?:hours|minutes|seconds|giờ|phút|giây)))*/;      // chữ "3 seconds" YouTube kèm cho người dùng máy đọc màn hình
function parsePaste(raw) {
  const rows = [], head = /^(?:transcript|bản chép lời|chép lời thoại|search (?:in video|transcript)|tìm (?:kiếm )?(?:trong|bản).*|webvtt.*|(?:sync to video time|english(?: \(.*\))?|tiếng anh.*))$/i; let cur = null, timed = false, exact = false;
  for (let l of String(raw).replace(/\r/g, '').replace(/(\d:[0-5]\d)(?=\d+\s*(?:hour|minute|second|giờ|phút|giây))/g, '$1 ').split('\n')) {
    l = l.trim(); if (!l || head.test(l)) continue;
    const m = l.match(STAMP);
    if (m) { timed = true; if (m[4]) exact = true; cur = { at: (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] + +('.' + (m[4] || 0)), t: '' }; rows.push(cur); l = l.slice(m[0].length).replace(/^\s*-->\s*[\d:.,]+.*$/, ''); const u = l.replace(LABEL, ''); l = u.trim(); if (!l) continue }
    else if (/^\d+$/.test(l)) continue;                                                     // số thứ tự trong file .srt
    else if (cur && !cur.t && l.replace(LABEL, '').trim() === '') continue;
    if (/^chapter \d+:/i.test(l)) continue;
    l = l.replace(/<[^>]+>/g, '');
    if (cur) cur.t += (cur.t ? ' ' : '') + l; else rows.push({ at: null, t: l });
  }
  const out = rows.filter(r => r.t.trim() && !(timed && r.at === null));                     // chữ nằm trước mốc giờ đầu tiên là tiêu đề
  return { timed, exact, rows: out };
}
const looksEnglish = s => { const w = s.toLowerCase().match(/[\p{L}']+/gu) || []; if (w.length < 6) return /^[\x00-\x7f’‘“”–—…]*$/.test(s);
  const k = w.filter(x => /^(the|to|and|you|of|is|i|it|that|we|this|for|are|was|my|have|with|but|not|what|it's|i'm|she|they|your|at|just|like|if|can)$/.test(x)).length; return k / w.length > .12 && (s.match(/[^\x00-\x7f’‘“”–—…♪\s]/g) || []).length / s.length < .04 };
function fromPaste(raw) {
  const { timed, exact, rows } = parsePaste(raw); if (!rows.length) throw 'EMPTY'; const all = rows.map(r => r.t).join(' '); if (!looksEnglish(all)) throw 'NOTEN'; if (!timed) throw 'NOTIME';
  const events = rows.map((r, i) => { const n = r.t.split(/\s+/).length, nx = rows[i + 1]?.at ?? r.at + n * .4 + 1; return { tStartMs: r.at * 1000, dDurationMs: Math.max(.4, Math.min(nx - r.at, n * .6 + 1.5)) * 1000, segs: [{ utf8: r.t }] } });
  const l = sentences(readWords(JSON.stringify({ events }))); if (!l.length) throw 'EMPTY'; const r = x => Math.round(x * 100) / 100;
  /* YouTube chỉ ghi mốc tới giây (bỏ phần lẻ), nên chừa dư ở cuối câu để không bị cắt chữ */
  return l.map((x, i) => { const a = x.a ? x.a + .08 : 0, nx = l[i + 1]?.a ?? Infinity; return exact ? { t: x.t, a: r(Math.max(0, a - .1)), b: r(x.b) } : { t: x.t, a: r(a), b: r(Math.max(a + 1, Math.min(nx + .7, x.b + .9))) } });
}

/* ---------- chấm: so chữ máy nghe được với câu gốc ---------- */
const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100 };
const LONG = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "that's": 'that is', "he's": 'he is', "she's": 'she is', "what's": 'what is', "there's": 'there is', "here's": 'here is', "let's": 'let us', "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "it'll": 'it will', "i'd": 'i would', "you'd": 'you would', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "can't": 'can not', cannot: 'can not', "won't": 'will not', "wouldn't": 'would not', "couldn't": 'could not', "shouldn't": 'should not', "haven't": 'have not', gonna: 'going to', wanna: 'want to', gotta: 'got to', kinda: 'kind of', okay: 'ok', "'cause": 'because', cuz: 'because' };
const bits = w => { const x = w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '').replace(/^'(?!cause)|'$/g, ''); if (!x) return []; return (LONG[x] || String(NUM[x] ?? x)).split(' ') };
/* Trả về từng từ của câu gốc kèm đúng/sai, tỉ lệ từ đúng, và số từ thừa */
function matchWords(line, heard) {
  const src = [], A = []; line.split(/\s+/).filter(Boolean).forEach(w => { const b = w.split(/[-–—]/).flatMap(bits), k = src.length; src.push({ w, n: b.length, ok: 0 }); b.forEach(x => A.push([x, k])) });
  const B = heard.split(/[\s–—-]+/).flatMap(bits), n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i][0] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (A[i][0] === B[j]) { src[A[i][1]].ok++; i++; j++ } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  return { words: src.map(x => [x.w, x.ok >= x.n]), right: n ? T[0][0] / n : 0, extra: m - T[0][0] };
}
/* 70% từ đúng, 30% nhịp. mine và orig là thời gian nói, đơn vị giây; không đo được thì chỉ tính từ */
function grade(line, heard, mine, orig) {
  const m = matchWords(line, heard), words = Math.max(0, m.right - Math.max(0, m.extra - 1) * .03), ratio = mine > .2 && orig > .2 ? mine / orig : 0;
  const pace = !ratio ? null : ratio > 1.25 ? Math.max(0, 1 - (ratio - 1.25) / 1.25) : ratio < .75 ? Math.max(0, 1 - (.75 - ratio) * 2) : 1;
  return { score: Math.round(100 * (pace === null || !m.right ? words : words * (.7 + .3 * pace))), words: m.words, right: Math.round(m.right * 100), ratio };
}
if (typeof module !== 'undefined') module.exports = { ytId, fromPaste, parsePaste, matchWords, grade };
