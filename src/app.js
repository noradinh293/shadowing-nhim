/* Shadowing Nhím, trang tĩnh: không có máy chủ, mọi thứ lưu trong trình duyệt này. */
const $ = id => document.getElementById(id), main = $('main'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
let cur = null, i = 0, msg = '', draft = { link: '', text: '' }, check = null;
let toastT; function toast(t, label, fn) { const e = $('toast'); e.textContent = t; if (fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { e.hidden = true; fn() }; e.append(b) } e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, fn ? 9000 : 6000) }

const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };

/* ---------- thư viện: mỗi video một mục trong localStorage ---------- */
const KEY = 'sn-v-', okV = v => v && ytId(v.id) === v.id && Array.isArray(v.s) && v.s.length && v.s.every(s => typeof s?.t === 'string' && Number.isFinite(s.a) && Number.isFinite(s.b));
const nums = o => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k, n]) => /^\d+$/.test(k) && Number.isFinite(n))) : {};
const tidy = v => ({ id: v.id, title: String(v.title || 'Video YouTube').slice(0, 200), at: +v.at || 0, last: +v.last || 0, used: +v.used || 0, done: Array.isArray(v.done) ? v.done.filter(Number.isInteger) : [], sc: nums(v.sc), dc: nums(v.dc), gp: nums(v.gp), al: Object.fromEntries([1, 2, 3].filter(r => [v.al?.[r]?.z, v.al?.[r]?.a, v.al?.[r]?.b].every(Number.isFinite)).map(r => [r, { z: v.al[r].z, a: v.al[r].a, b: v.al[r].b }])), sg: Object.fromEntries(Object.entries(v.sg && typeof v.sg === 'object' ? v.sg : {}).filter(([k]) => /^\d+$/.test(k)).map(([k, x]) => [k, Object.fromEntries(['a', 'z'].filter(q => Number.isFinite(x?.[q])).map(q => [q, x[q]]))])), s: v.s.map(s => ({ t: s.t, a: s.a, b: s.b })), p: (Array.isArray(v.p) ? v.p : []).filter(p => typeof p?.t === 'string' && v.s[p.n] && Number.isInteger(p.a) && Number.isInteger(p.b) && p.a >= 0 && p.b >= p.a && p.b < v.s[p.n].t.split(' ').length).map(p => ({ n: p.n, a: p.a, b: p.b, t: p.t.slice(0, 200), m: String(p.m || '').slice(0, 300), lv: Math.max(0, Math.min(5, +p.lv || 0)), due: /^\d{4}-\d\d-\d\d$/.test(p.due) ? p.due : today() })) });
let lib = []; try { for (let k = 0; k < localStorage.length; k++) { const n = localStorage.key(k); if (n.startsWith(KEY)) try { const v = JSON.parse(localStorage.getItem(n)); if (okV(v)) lib.push(tidy(v)) } catch {} } lib.sort((a, b) => b.at - a.at) } catch {}
const save = v => { try { localStorage.setItem(KEY + v.id, JSON.stringify(v)); return true } catch { toast('Storage is full or private mode is on. Back up, then remove some videos.'); return false } };

/* ---------- giọng của bạn: IndexedDB, chỉ trên máy này ---------- */
const recs = new Map();
const idb = new Promise((ok, no) => { const r = indexedDB.open('nhim', 1); r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => ok(r.result); r.onerror = no }); idb.catch(() => {});
const recKey = n => cur.id + ':' + n;
const recPut = (k, b) => idb.then(d => d.transaction('rec', 'readwrite').objectStore('rec').put(b, k)).catch(() => {});
const recGet = k => recs.has(k) ? Promise.resolve(recs.get(k)) : idb.then(d => new Promise(ok => { const r = d.transaction('rec').objectStore('rec').get(k); r.onsuccess = () => { if (r.result) recs.set(k, r.result); ok(r.result) }; r.onerror = () => ok() })).catch(() => {});
const recDrop = id => { for (const k of recs.keys()) if (k.startsWith(id + ':')) recs.delete(k); idb.then(d => d.transaction('rec', 'readwrite').objectStore('rec').delete(IDBKeyRange.bound(id + ':', id + ':\uffff'))).catch(() => {}) };

/* ---------- trình phát YouTube nhúng ---------- */
let yt = null, ytReady = null, player = null, watch = 0, ended = null;
function loadYT() { return ytReady ??= new Promise((ok, no) => { const bad = () => { ytReady = null; no() }; window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = bad; document.head.append(s); setTimeout(() => window.YT?.Player || bad(), 15000) }) }
async function mount() {
  const v = cur, box = $('screen'); player = null; try { yt = await loadYT() } catch { return screenMsg('NOYT') }
  if (cur !== v || $('screen') !== box) return; const d = document.createElement('div'); box.replaceChildren(d);
  const p = new yt.Player(d, { width: '100%', height: '100%', videoId: v.id, playerVars: { playsinline: 1, rel: 0, start: Math.floor(v.s[i].a), origin: location.origin }, events: { onError: e => { if (cur === v && $('screen') === box) screenMsg({ 100: 'GONE', 101: 'EMBED', 150: 'EMBED', 153: 'REF' }[e.data] || 'PLAY') }, onReady: () => { if (cur === v && $('screen') === box) { player = p; if (view === 'review') original() } } } }) }
function screenMsg(k) { const w = WHY[k]; halt(); player = null; paint(); const box = $('screen'); if (!box) return;
  box.innerHTML = `<div class="err"><p><b>${w[0]}</b></p><p>${w[1]}</p><div class="row">${['EMBED', 'GONE'].includes(k) ? '<button data-a="home">Back to library</button><button class="alt" data-a="drop">Remove video</button>' : '<button data-a="retry">Try again</button>'}</div></div>` }
function stopLine() { clearInterval(watch); watch = 0; const f = ended; ended = null; f?.(false) }
function halt() { turn++; mode = ''; stopLine(); try { player?.pauseVideo?.() } catch {} voice?.pause(); voice = null }
function playLine(n = i, rate = 1, to = n) {                                       // phát đúng một câu; true nếu phát tới hết câu
  if (!player) { toast('The video is still loading.'); return Promise.resolve(false) }
  const s = { a: cur.s[n].a, b: cur.s[to].b }, p = player, at = p.getCurrentTime?.() ?? -9; if (p.rateNow !== rate) { p.setPlaybackRate?.(rate); p.rateNow = rate }
  if (p.getPlayerState?.() !== 2 || at < s.a - .5 || at > s.a + .15) p.seekTo(s.a, true); p.playVideo(); let seen = false;      // đang dừng đúng chỗ thì chạy tiếp, khỏi nạp lại
  return new Promise(ok => { ended = ok; const t0 = Date.now(); watch = setInterval(() => {
    const t = p.getCurrentTime?.() ?? 0, st = p.getPlayerState?.(); if (st === 1 && t >= s.a - .6 && t < s.b) seen = true; if (seen) way === 'all' ? allMark(t) : segMark(t);
    if (seen && (t >= s.b || st === 0)) { p.pauseVideo(); clearInterval(watch); watch = 0; ended = null; ok(true) }
    else if (seen && (t < s.a - 2 || st === 2) || Date.now() - t0 > 120000 + 2000 * (s.b - s.a) / rate) stopLine() }, 40) }) }

/* ---------- ghi âm, chấm điểm, so sánh ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let mr = null, withVideo = false, ear = null, voice = null, mode = '', turn = 0, arming = false, heard = false, marking = false, results = new Map(), noEar = '';
async function together() {                                      // nói đuổi: vừa phát vừa ghi, hết câu thì tự dừng
  if (!player) return toast('The video is still loading.'); await record(true); const m = mr; if (!m) return; const me = turn; await playLine(); if (me === turn && mr === m) setTimeout(() => mr === m && m.stop(), 900) }
async function openMic() { if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('This browser can’t record. Use Chrome or Edge.');
  try { return await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { toast(e?.name === 'NotFoundError' ? 'No microphone found. Connect one and try again.' : 'Microphone is blocked. Click the icon next to the address bar and allow it.') } }
async function record(along) {
  if (mr) return mr.stop(); if (arming || marking) return;
  halt(); arming = true; paint(); const st = await openMic(); if (!st) { arming = false; return paint() }
  arming = false; if (!cur) return st.getTracks().forEach(t => t.stop());
  const k = recKey(i), n = i, v = cur, parts = []; mr = new MediaRecorder(st); mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const listen = hearing();
  mr.onstop = async () => { stopLine(); try { player?.pauseVideo?.() } catch {} const b = new Blob(parts, { type: mr.mimeType }); mr = null; st.getTracks().forEach(t => t.stop());
    if (b.size < 400) { listen?.stop(); toast('Nothing was recorded. Try again.'); return paint() }
    recs.set(k, b); recPut(k, b); if (!v.done.includes(n)) v.done.push(n); results.delete(k); heard = false; marking = !!listen; save(v); paint();
    if (!listen) return; const said = await listen.stop(), mine = await spoken(b); marking = false;
    if (said) { const s = v.s[n], r = grade(s.t, said, mine, Math.max(.5, s.b - s.a - .7)); r.said = said; results.set(k, r); v.sc[n] = Math.max(v.sc[n] || 0, r.score); save(v) } else results.set(k, { none: noEar || 'quiet' });
    paint() };
  mr.start(); withVideo = along === true; paint() }
/* Nhận dạng giọng nói của trình duyệt chạy song song với ghi âm. Dừng thì đợi thêm một chút cho chữ cuối về */
function hearing() {
  if (!SR) return null; let kept = '', again = 0, done = '', open = '', over = false, fin = null; noEar = ''; const r = ear = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
  r.onresult = e => { done = ''; open = ''; for (const x of e.results) x.isFinal ? done += ' ' + x[0].transcript : open += ' ' + x[0].transcript };
  r.onerror = e => { if (!['no-speech', 'aborted'].includes(e.error)) noEar = e.error }; r.onend = () => { if (!fin && !noEar && again++ < 300) { kept += done + open + ' '; done = open = ''; try { return r.start() } catch {} } over = true; fin?.() };
  try { r.start() } catch { over = true; noEar = 'start' }
  return { stop: () => new Promise(ok => { let t = 0; const out = () => { clearTimeout(t); fin = null; ok((kept + done + open).trim()) }; if (over) return out(); fin = out; t = setTimeout(() => { try { r.abort() } catch {} out() }, 3000); try { r.stop() } catch { out() } }) } }
/* Thời gian thật sự nói trong bản ghi: bỏ khoảng lặng đầu và cuối */
async function spoken(b) { let c; try { c = new (window.AudioContext || window.webkitAudioContext)(); const d = await c.decodeAudioData(await b.arrayBuffer()), x = d.getChannelData(0), w = Math.floor(d.sampleRate / 50), e = [];
  for (let k = 0; k + w <= x.length; k += w) { let q = 0; for (let j = k; j < k + w; j++) q += x[j] * x[j]; e.push(Math.sqrt(q / w)) } const top = [...e].sort((p, q) => q - p)[Math.floor(e.length * .05)] || 0; if (top < .003) return 0; const on = e.map(q => q > top * .12), a = on.indexOf(true), z = on.lastIndexOf(true); return (z - a + 1) / 50 } catch { return 0 } finally { c?.close?.() } }
function playMine(b) { return new Promise(ok => { voice?.pause(); const a = voice = new Audio(URL.createObjectURL(b)); const f = r => { URL.revokeObjectURL(a.src); if (voice === a) voice = null; ok(r) }; a.onended = () => f(true); a.onerror = () => f(false); a.onpause = () => { if (!a.ended) f(false) }; a.play().catch(e => { if (e?.name === 'NotAllowedError') toast('Autoplay was blocked. Press “My recording”.'); f(false) }) }) }
async function listenLine() { halt(); mode = 'play'; const me = turn; paint(); await playLine(i, slow ? .75 : 1); if (me === turn) { mode = ''; paint() } }
async function compare() {                                       // original rồi tới your voice
  if (mode === 'cmp') { halt(); return paint() } if (mr) return; halt(); const me = turn, b = await recGet(recKey(i)); if (!b || me !== turn) return;
  mode = 'cmp'; paint('original'); const ok = await playLine(); if (me !== turn) return; if (!ok) { mode = ''; return paint() }
  await new Promise(r => setTimeout(r, 300)); if (me !== turn) return; paint('your voice'); await playMine(b); if (me === turn) { mode = ''; heard = true; paint() } }

/* ---------- thêm video ---------- */
const WHY = {
  LINK: ['This is not a YouTube link.', 'Copy the video address from YouTube and paste it again.', 'link'],
  EMBED: ['This video can’t be played outside YouTube.', 'Its owner has turned this off. Try another video.', 'link'],
  GONE: ['Video not found.', 'It may be private or deleted, or the link is incomplete.', 'link'],
  NOTEXT: ['The transcript is missing.', 'Copy it from YouTube with the three steps below.', 'text'],
  EMPTY: ['No sentences found.', 'Select the text as well as the times, then paste again.', 'text'],
  NOTEN: ['This transcript is not in English.', 'Switch the transcript to English on YouTube and copy it again. If English is not listed, choose another video.', 'text'],
  NOTIME: ['The times are missing.', 'Copy the time column (0:03) together with the text.', 'text'],
  NOYT: ['The YouTube player didn’t load.', 'Check your connection, turn off ad blockers for this page, then try again.'],
  REF: ['YouTube refused to play here (error 153).', 'Turn off tracking blockers, or use Chrome or Edge.'],
  PLAY: ['The YouTube player had an error.', 'Please try again.'] };
/* Hỏi YouTube tên video, và biết luôn video có cho nhúng không. Không hỏi được thì vẫn cho thêm */
async function look(id) { if (check?.id === id) return check.run; const c = check = { id, state: 'wait', title: '' }; showCheck();
  return c.run = (async () => { try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); if (r.ok) { c.title = String((await r.json()).title || ''); c.state = 'ok' } else c.state = r.status === 401 || r.status === 403 ? 'EMBED' : r.status === 404 || r.status === 400 ? 'GONE' : 'skip' } catch { c.state = 'skip' } if (check === c) showCheck(); return c })() }
function showCheck() { const e = $('chk'); if (!e) return; const c = check, id = ytId(draft.link); e.className = 'chk'; if (!id || c?.id !== id || c.state === 'skip') return e.textContent = ''; if (c.state === 'wait') return e.textContent = 'Checking video…'; if (c.state === 'ok') { e.classList.add('ok'); return e.textContent = 'Found: ' + c.title } e.classList.add('bad'); e.textContent = WHY[c.state].slice(0, 2).join(' ') }
async function add() {
  const id = ytId(draft.link), text = draft.text, fail = k => { msg = k; render(); $(WHY[k][2])?.focus() }; if (!id) return fail('LINK');
  if (lib.some(v => v.id === id)) { msg = ''; draft = { link: '', text: '' }; toast('This video is already in your library.'); return open(id) }
  const b = $('addb'); b.disabled = true; const c = await Promise.race([look(id), new Promise(r => setTimeout(r, 6000, { state: 'skip' }))]); b.disabled = false; if (cur || ytId(draft.link) !== id) return; if (WHY[c.state]) return fail(c.state);
  if (!text.trim()) return fail('NOTEXT'); let s; try { s = fromPaste(text) } catch (e) { return fail(WHY[e] ? e : 'EMPTY') }
  const v = { id, title: (c.title || s[0].t).slice(0, 200), at: Date.now(), last: 0, done: [], sc: {}, dc: {}, gp: {}, sg: {}, al: {}, s, p: [] }; lib.unshift(v); save(v); navigator.storage?.persist?.().catch(() => {}); msg = ''; draft = { link: '', text: '' }; open(id) }

/* ---------- cụm đáng học: chọn trong câu, theo gợi ý, hoặc dán từ Claude ---------- */
let sel = null, meaning = '', view = '', rev = null, tipFor = '', tipList = [];
const tips = () => { if (tipFor !== cur.id) { tipFor = cur.id; tipList = suggest(cur.s) } return tipList };
const same = (p, q) => p.n === q.n && p.a <= q.b && q.a <= p.b;
function keepPhrase(x, m) { if (cur.p.some(p => p.n === x.n && p.a === x.a && p.b === x.b)) return false; cur.p.push({ n: x.n, a: x.a, b: x.b, t: x.t, m: String(m || '').trim().slice(0, 300), lv: 0, due: today() }); return true }
function pickWord(n, k) { if (mr || arming || marking) return; if (sel && (sel.n !== n || sel.list)) sel = null; let r; if (sel && sel.a === sel.b && k !== sel.a) { r = clamp(n, sel.a, k); if (k < r[0] || k > r[1]) r = [k, k] } else if (sel && sel.a === sel.b) r = null; else r = [k, k];
  if (r) pickRange(n, ...r); else { sel = null; ex = null; meaning = ''; paint() } }
function phraseBox() { const e = $('box'); if (!e || !cur) return; if (way === 'all' || way === 'type' || way === 'gap' || way === 'seg' && segBlind()) return e.innerHTML = ''; const l = tips().filter(x => (way !== 'seg' || x.n >= seg.a && x.n <= seg.b) && !cur.p.some(p => same(p, x))), open = e.querySelector('details')?.open ?? (way === 'seg' && seg.step === 1), inP = x => way !== 'seg' || x.n >= seg.a && x.n <= seg.b, mine = cur.p.map((p, k) => [p, k]).filter(([p]) => inP(p)), more = e.querySelector('.ask2')?.open, keepT = $('paste')?.value || '';
  e.innerHTML = `<details class="pbox" ${open ? 'open' : ''}><summary><b>Phrases</b><span class="soft">${mine.length} in review, ${l.length} suggested</span></summary>
   ${mine.length ? `<ul>${mine.map(([p, k]) => `<li><button class="ph" data-a="pgo" data-n="${p.n}"><b lang="en">${esc(p.t)}</b><span>${esc(p.m || 'No meaning yet')}</span></button><button class="link" data-a="pdel" data-k="${k}" aria-label="Remove ${esc(p.t)}">Remove</button></li>`).join('')}</ul>` : ''}
   ${l.length ? `<p class="soft">Suggested</p><ul>${l.map(x => `<li><button class="ph" data-a="pgo" data-n="${x.n}"><b lang="en">${esc(x.t)}</b><span>${x.form ? 'Pattern: ' : ''}${esc(x.m)}</span></button><button class="alt" data-a="padd" data-n="${x.n}" data-k="${x.a}" aria-label="Add ${esc(x.t)} to review">Add</button></li>`).join('')}</ul>` : mine.length ? '' : '<p class="soft">No suggestions here. Select words in a sentence to save your own.</p>'}
   <details class="ask2" ${more ? 'open' : ''}><summary>Ask Claude for phrases</summary><ol><li><button class="link" data-a="ask">Copy the prompt</button> and paste it into Claude.</li><li>Paste Claude’s answer here.</li></ol><textarea id="paste" lang="en" spellcheck="false" aria-label="Claude’s answer" placeholder="figure it out | tìm ra">${esc(keepT)}</textarea><button data-a="ptake">Add phrases</button></details></details>` }
const askText = () => `I am practising shadowing with the transcript below. Choose the 8 to 12 phrases or sentence patterns most worth learning for daily life and work in the US (B1 to B2).\nCopy each one exactly as it appears, inside a single line. Answer only in this form, one per line, no numbers:\nEnglish phrase | short meaning and use in Vietnamese\n\nTranscript:\n${cur.s.map(s => s.t).join('\n')}`;
function takePaste() { const rows = $('paste').value.split('\n').map(l => l.replace(/^[\s>*•\-\d.)]+(?=[a-z'"“*])/i, '').replace(/\*\*|[“”"]/g, '').split('|')).filter(r => r.length > 1 && /[a-z]/i.test(r[0])); if (!rows.length) return toast('No lines like “phrase | meaning” found.');
  let n = 0; const lost = []; for (const [en, ...m] of rows) { const x = locate(cur.s, en); if (!x) lost.push(en.trim()); else if (keepPhrase(x, m.join('|'))) n++ } save(cur); $('paste').value = ''; phraseBox(); paint(); toast(`Added ${n} phrases.` + (lost.length ? ` Not in the transcript: ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '…' : ''}.` : '')) }

/* ---------- ôn tập ----------
   Mỗi cụm: tự nhớ và nói cả câu, rồi nói lặp cho quen miệng. Nhớ ngay thì 1 lượt; chưa nhớ thì 3 lượt: chậm có chữ, thường có chữ, che cụm.
   Ngày gặp lại giãn dần 1, 3, 7, 16, 35; quên thì lùi hai nấc và gặp lại ngay cuối lượt. */
const GAP = [1, 3, 7, 16, 35], allP = () => lib.flatMap(v => v.p.map(p => ({ v, p }))), dueP = () => allP().filter(x => x.p.due <= today()).sort((a, b) => a.p.due < b.p.due ? -1 : a.p.due > b.p.due ? 1 : 0);
function startReview() { ACT.home(); const q = dueP().slice(0, 10); rev = { q, total: q.length, at: 0, ok: 0, st: 'ask', said: '', res: null }; view = 'review'; card(); scrollTo(0, 0) }
function card() { player = null; const x = rev.q[rev.at]; cur = x ? x.v : null; i = x ? x.p.n : 0; Object.assign(rev, { st: 'ask', res: null, round: 0, rounds: 0, miss: 0, busy: false, ear: null }); review() }
function settle(good) { const x = rev.q[rev.at], p = x.p; if (good) { p.due = today(x.again ? 1 : GAP[Math.min(p.lv, 4)]); p.lv = x.again ? p.lv : Math.min(5, p.lv + 1); if (!x.again) rev.ok++ } else { if (!x.again) p.lv = Math.max(0, p.lv - 2); p.due = today(); if ((x.again || 0) < 2) rev.q.push({ v: x.v, p, again: (x.again || 0) + 1 }) } save(x.v);
  rev.st = 'drill'; rev.rounds = good ? 1 : 3; rev.round = 1; rev.miss = 0; review(); setTimeout(original, 500) }
const pace = () => rev.rounds === 3 && rev.round === 1 ? .75 : 1;
function original() { const e = $('screen'); if (view !== 'review' || rev?.st === 'ask' || rev?.ear || rev?.busy || !e) return; e.hidden = false; if (player) { halt(); playLine(i, pace()) } else if (!e.childElementCount) mount() }
function roundDone(good) { if (good) { rev.miss = 0; if (rev.round >= rev.rounds) rev.st = 'done'; else { rev.round++; setTimeout(original, 700) } } else rev.miss++; review() }
async function sayIt() { if (!rev.ear) { if (rev.busy) return; halt(); rev.ear = hearing(); if (!rev.ear) rev.manual = true; return review() }
  const h = rev.ear, x = rev.q[rev.at]; rev.ear = null; rev.busy = true; review(); const said = await h.stop(); if (!rev || rev.q[rev.at] !== x) return; rev.busy = false;
  if (!said) { if (noEar && noEar !== 'network') rev.manual = true; toast(NOEAR[noEar] || NOEAR.quiet); return review() }
  const g = matchWords(x.v.s[x.p.n].t, said), part = g.words.slice(x.p.a, x.p.b + 1), good = part.filter(w => w[1]).length >= part.length * (part.length > 5 ? .8 : 1), most = g.right >= .6; rev.res = { good, most, words: g.words, said };
  rev.st === 'ask' ? settle(good) : rev.st === 'drill' ? roundDone(good && most) : review() }
function review() { nav(); const x = rev.q[rev.at], all = allP();
  if (!x) { main.innerHTML = `<div class="band"><h2>${rev.total ? 'Round complete' : 'Nothing due today'}</h2></div><div class="wrap narrow"><p class="lead">${rev.total ? `${rev.ok} of ${rev.total} remembered. ` : ''}Phrases come back after 1, 3, 7, 16 and 35 days.</p>${dueP().length ? '<div class="row" style="margin-bottom:18px"><button data-a="review">Keep going</button></div>' : ''}
    <h3>All phrases (${all.length})</h3><ul class="plist">${all.map(({ v, p }) => `<li><div><b lang="en">${esc(p.t)}</b><p>${esc(p.m || 'No meaning yet')}</p><p class="soft">${esc(v.title)}</p></div><span class="soft">${p.due <= today() ? 'Today' : p.due.slice(8) + '/' + p.due.slice(5, 7)}</span></li>`).join('')}</ul></div>`; return }
  const { v, p } = x, ws = v.s[p.n].t.split(' '), st = rev.st, r = rev.res, on = !!rev.ear, hold = on || rev.busy, blind = st === 'ask' || st === 'drill' && rev.round === rev.rounds, free = st === 'done' || st === 'drill' && rev.miss > 1;
  const line = ws.map((w, k) => k < p.a || k > p.b ? esc(w) : blind ? k === p.a ? '<span class="gap" aria-label="missing phrase"></span>' : '' : `<mark>${esc(w)}</mark>`).filter(Boolean).join(' ');
  const task = st === 'ask' ? (p.m ? 'Say the whole sentence.' : 'Say the whole sentence.') : st === 'done' ? 'Done.' : `Round ${rev.round} of ${rev.rounds}: ` + (blind ? 'from memory' : rev.round === 1 ? 'slow, with text' : 'normal speed, with text');
  const heardIt = !r ? (st === 'ask' ? '' : `Answer: <b lang="en">${esc(p.t)}</b>`) : (r.good ? r.most ? '<b>Correct.</b>' : '<b>Right phrase, but the sentence is incomplete.</b>' : `<b>Not quite: “${esc(p.t)}”.</b>`) + ` Heard: <span lang="en">${esc(r.said)}</span>`;
  main.innerHTML = `<div class="band"><h2>Review ${rev.at + 1} of ${rev.q.length}</h2></div><div class="wrap narrow">
   <div class="now rv"><p class="soft">${task}</p>${p.m ? `<p class="mean">${esc(p.m)}</p>` : ''}<p class="t" lang="en">${line}</p>
   ${st === 'ask' ? '' : `<p class="dots" aria-hidden="true">${Array.from({ length: rev.rounds }, (_, k) => `<i class="${st === 'done' || k + 1 < rev.round ? 'on' : k + 1 === rev.round ? 'at' : ''}"></i>`).join('')}</p>`}${heardIt ? `<p class="say" role="status">${heardIt}</p>` : ''}
   <div class="keys ${st === 'done' ? 'done heard' : ''}"><button class="rb" data-a="orig" ${st === 'ask' || hold ? 'disabled' : ''}><i>${icon('ear')}</i>Listen</button><button class="rb mic ${on ? 'on' : ''}" data-a="say" ${SR && !rev.busy ? '' : 'disabled'}><i>${icon(on ? 'stop' : 'speak')}</i>${on ? 'Stop' : rev.busy ? 'Scoring…' : st === 'done' ? 'Try again' : 'Speak'}</button><button class="rb next" data-a="rnext" ${free && !hold ? '' : 'disabled'}><i>${icon('next')}</i>${rev.at + 1 < rev.q.length ? 'Next' : 'Finish'}</button></div>
   ${st === 'ask' ? '<p style="text-align:center"><button class="link" data-a="forgot">Show answer</button></p>' : ''}${!SR || rev.manual ? `<p class="soft" style="text-align:center">This browser can’t score speech. Say it aloud, then mark it yourself.</p>${st === 'done' ? '' : `<div class="cmp"><button data-a="knew">${st === 'ask' ? 'I got it' : 'Said it'}</button></div>`}` : ''}</div><div id="stage"></div></div>`;
  $('stage').replaceChildren(rev.box?.dataset.at === String(rev.at) ? rev.box : (rev.box = Object.assign(document.createElement('div'), { id: 'screen', className: 'screen', hidden: true }), rev.box.dataset.at = rev.at, rev.box)) }

/* ---------- sao lưu: một file .json, không gồm bản ghi âm ---------- */
function backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'shadowing-nhim', videos: lib, notes })], { type: 'application/json' })); const d = new Date(); a.download = `shadowing-nhim-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
async function restore(f) { let l, q; try { const j = JSON.parse(await f.text()); l = j.videos.filter(okV).map(tidy); q = (Array.isArray(j.notes) ? j.notes : []).filter(okN).map(tidyN) } catch { l = []; q = [] } if (!l.length && !q.length) return toast('This is not a backup file.');
  const nq = q.filter(x => !notes.some(y => y.id === x.id)); notes.push(...nq); notes.sort((a, b) => b.at - a.at); saveN();
  let n = 0; for (const v of l) { const o = lib.find(x => x.id === v.id); if (o) { v.done.forEach(k => o.done.includes(k) || o.done.push(k)); for (const k in v.sc) o.sc[k] = Math.max(o.sc[k] || 0, v.sc[k]); for (const k in v.sg) { const q = o.sg[k] ??= {}; q.a ??= v.sg[k].a; if (v.sg[k].z != null) q.z = Math.max(q.z || 0, v.sg[k].z) } for (const r in v.al) o.al[r] ??= v.al[r]; for (const c of ['dc', 'gp']) for (const k in v[c]) o[c][k] = Math.max(o[c][k] || 0, v[c][k]); v.p.forEach(p => o.s[p.n]?.t === v.s[p.n].t && !o.p.some(q => q.n === p.n && q.a === p.a && q.b === p.b) && o.p.push(p)); save(o) } else if (save(v)) { lib.push(v); n++ } } lib.sort((a, b) => b.at - a.at); render(); toast(n ? `Restored ${n} videos.` : nq.length ? `Restored ${nq.length} notes.` : 'Already in your library. Progress merged.') }

/* ---------- màn hình ---------- */
if (!ICONS.keys) ICONS.keys = ICONS.write;
function open(id) { halt(); seg = null; view = 'study'; rev = null; sel = null; cur = lib.find(v => v.id === id); if (!cur) return; cur.used = Date.now(); i = Math.max(0, Math.min(cur.last, cur.s.length - 1)); heard = false; if (way === 'seg') segAt(nextPart(cur)); all = null; if (way === 'all') allOpen(); render(); scrollTo(0, 0); mount() }
const avg = v => { const l = Object.values(v.sc); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null };
function lists() { const e = $('lib'); if (!e) return;
  const nd = dueP().length;
  const go = [...lib].filter(v => partsDone(v) < parts(v).length || !v.al[3]).sort((a, b) => (b.used || b.at) - (a.used || a.at))[0], whole = go && partsDone(go) >= parts(go).length, nk = go && nextPart(go);
  const nn = loose().length, jobs = [['Review', nd ? `${nd} phrase${nd > 1 ? 's' : ''} due` : 'Nothing due', nd && 'review', '', 'Start'],
    go ? [whole ? `Full video, round ${allNext(go)}` : `Passage ${nk + 1} of ${parts(go).length}`, esc(go.title), 'cont', go.id, 'Continue'] : ['Practice', 'All videos finished', '', '', ''], ['Notes', nn ? `${nn} to sort` : 'All sorted', nn && 'notes', '', 'Open']], first = jobs.findIndex(x => x[2]);
  $('today').innerHTML = lib.length ? `<section class="rvbar"><h2>Today</h2><ol>${jobs.map(([a, b, act, id, go], k) => `<li class="${k === first ? 'on' : act ? '' : 'off'}"><i>${k + 1}</i><p><b>${a}</b><span>${b}</span></p>${act ? `<button class="${k === first ? '' : 'ghost'}" data-a="${act}" data-id="${id}">${go}</button>` : `<em>${icon('check')}Done</em>`}</li>`).join('')}</ol></section>` : '';
  e.innerHTML = (lib.length ? `<div class="band"><h2>Library</h2></div><div class="wrap"><div class="lib">${lib.map(v => { const d = partsDone(v), n = parts(v).length; return `<article class="vid"><button class="cap" data-a="open" data-id="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy"><div class="tx"><h3>${esc(v.title)}</h3><div class="bar"><i style="width:${Math.round(100 * (d + [1, 2, 3].filter(r => v.al[r]).length) / (n + 3))}%"></i></div></div></button><div class="ft"><span class="soft">${d} of ${n} passages${avg(v) == null ? '' : ` · ${avg(v)}`}</span><button class="link" data-a="del" data-id="${v.id}" aria-label="Delete ${esc(v.title)}">Delete</button></div></article>` }).join('')}</div>` : '<div class="wrap">') +
  `<div class="foot"><p class="soft">Everything is saved in this browser only.</p>${lib.length || notes.length ? '<button class="link" data-a="backup">Back up</button>' : ''}<button class="link" data-a="pick">Restore</button><input type="file" id="file" accept=".json,application/json" hidden></div></div>` }
const step1 = id => id ? `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Open this video on YouTube</a>.` : 'Open the video on YouTube.';
function render() {
  nav(); if (cur && view === 'study') return study(); if (view === 'notes') return notesPage(); const w = WHY[msg];
  main.innerHTML = `<section class="hero"><div class="in"><div class="hi"><h1>Listen. <br>Shadow. <br>Speak up.</h1>
   <details class="addbox" ${lib.length && !w && !draft.link && !draft.text ? '' : 'open'}><summary>Add video</summary><form class="add" id="add" novalidate>${w ? `<div class="msg bad" role="alert"><p><b>${w[0]}</b></p><p>${w[1]}</p></div>` : ''}
    <div class="fld"><label for="link">YouTube link</label><input id="link" type="text" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/watch?v=…" value="${esc(draft.link)}"><p id="chk" class="chk" role="status"></p></div>
    <div class="fld"><label for="text">Transcript</label><ol><li id="s1">${step1(ytId(draft.link))}</li><li>Open the description and click <b>Show transcript</b>.</li><li>Copy all of it, with the times, and paste it here.</li></ol><textarea id="text" lang="en" spellcheck="false" placeholder="0:01&#10;So here is the thing…">${esc(draft.text)}</textarea></div>
    <div class="row"><button id="addb">Add to library</button></div></form></details></div>
   <div class="book" aria-hidden="true">${BOOK}${ket('joy', 3, 'cut')}${stk('star', 'left:-5%;bottom:-4%;width:27%')}${stk('flower', 'right:5%;top:5%;width:17%')}</div></div><div id="today"></div></section><div id="lib"></div>`; lists(); showCheck() }
/* thanh trên cùng: ba nơi chính, kèm số việc đang chờ */
function nav() { const b = $('brand'); if (!b.firstChild) b.innerHTML = ket('hi', 0) + '<span>Shadowing</span>'; document.body.className = view === 'study' || view === 'review' && rev?.q[rev.at] ? 'work' : view ? 'page' : 'front'; const nd = dueP().length, at = view === 'review' ? 'review' : view === 'notes' ? 'notes' : 'home'; $('nav').innerHTML = [['home', 'Library', 0], ['review', 'Review', nd], ['notes', 'Notes', loose().length]].map(([a, x, n]) => `<button data-a="${a}" ${a === 'notes' ? 'id="nbtn"' : ''} ${a === at ? 'aria-current="page"' : ''}>${x}${n ? `<b>${n}</b>` : ''}</button>`).join('') }
function study() {
  main.innerHTML = `<div class="band tools"><div class="in"><h2>${esc(cur.title)}</h2>${wayBar()}</div></div><div class="wrap">
   <div class="study${way === 'all' ? ' all' : ''}"><div class="left"><div class="screen" id="screen"></div><div class="now" id="now"></div></div><div class="side"><div id="box"></div><ol class="list" id="list">${cur.s.map((s, n) => `<li><button class="ln" data-a="line" data-i="${n}"><time>${mmss(s.a)}</time><span lang="en" class="${way === 'type' && hidden(n) ? 'soft' : ''}">${esc(rowText(n))}</span><b class="tags"></b></button></li>`).join('')}</ol></div></div></div>`; phraseBox(); paint(); show('auto') }
function show(b = 'smooth') { const l = $('list'), e = l?.querySelector('[aria-current]'); if (e && l.scrollHeight > l.clientHeight + 4) l.scrollTo({ top: e.offsetTop - l.offsetTop - l.clientHeight / 3, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : b }) }
const NOEAR = { 'not-allowed': 'Speech recognition is blocked, so there is no score.', 'service-not-allowed': 'No speech recognition here. Use Chrome or Edge to get a score.', network: 'Speech recognition is offline. Check your connection.', quiet: 'No words heard. Speak louder and closer to the mic.' };
function verdict(r) { if (marking) return '<div class="res"><p>Scoring…</p></div>'; if (!r) return SR ? '' : '<p class="soft" style="text-align:center;margin-top:12px">No scoring here. Use Chrome or Edge on a computer.</p>';
  if (r.none) return `<div class="res" style="grid-template-columns:1fr"><p>${NOEAR[r.none] || 'Not scored. Try again.'} Your recording is saved.</p></div>`;
  const miss = r.words.filter(w => !w[1]).length, pct = Math.round(Math.abs(r.ratio - 1) * 100), pace = !r.ratio ? '' : r.ratio > 1.25 ? ` ${pct}% slower than the original.` : r.ratio < .75 ? ` ${pct}% faster than the original.` : ' Pace matches.';
  return `<div class="res" role="status"><b class="n">${r.score}</b><p>${miss ? `${miss} missed.` : 'All words heard.'}${pace}</p><p class="soft">Heard: <span lang="en">${esc(r.said)}</span></p></div>` }
/* ---------- gõ chính tả: nghe, gõ lại, xem từ nào sót ---------- */
const sentence = (n, r) => `<p class="t" lang="en">${ckWrap(n, lineW(n).map((w, k) => wbtn(n, k, w, r?.words && !r.words[k]?.[1])))}</p>${pickBox(true) || `<p class="soft hint">${PICKTIP()}</p>`}${viBox(n)}`;
let slow = false, way = 'seg'; try { const w = localStorage.getItem('sn-way'); if (['all', 'say', 'type', 'gap'].includes(w)) way = w } catch {}
const typed = new Map(), dict = n => { const k = recKey(n); if (!typed.has(k)) typed.set(k, { text: '', res: null, hint: false, open: false }); return typed.get(k) };
const WAYS = [['Practice', [['seg', 'Passages'], ['all', 'Full video']]], ['Drills', [['say', 'Sentence'], ['type', 'Dictation'], ['gap', 'Fill in']]]];
const wayBar = () => `<div class="ways">${WAYS.map(([x, l]) => `<div class="way" role="group" aria-label="${x}">${l.map(([w, t]) => `<button data-a="way" data-w="${w}" aria-pressed="${way === w}">${t}</button>`).join('')}</div>`).join('')}</div>`;
/* Điền từ: ưu tiên cụm đã lưu và cụm gợi ý, rồi tới từ mang nghĩa; khoảng một phần tư câu */
const gaps = new Map(), SKIP = /^(the|and|that|this|with|have|from|they|them|then|than|were|been|will|would|could|should|your|you're|it's|that's|there|their|what|when|where|which|just|like|really|very|some|about|because|here|also|into|does|don't|didn't|i'm|yeah|okay|well)$/;
function blanks(n, seed) { const ws = cur.s[n].t.split(' '), w = ws.map(plainW), want = Math.max(1, Math.min(4, Math.round(w.length / 4))), rnd = k => { let h = 2166136261 ^ (seed * 7919 + n * 131 + k); h = Math.imul(h ^ (h >>> 13), 16777619); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const liked = [...cur.p, ...tips()].filter(x => x.n === n), pt = w.map((x, k) => !x || /\d/.test(ws[k]) ? -9 : rnd(k) + (liked.some(q => k >= q.a && k <= q.b) ? 1.1 : 0) + (x.length > 3 && !SKIP.test(x) ? 1 : 0));
  return w.map((_, k) => k).filter(k => pt[k] > -9).sort((x, y) => pt[y] - pt[x]).slice(0, want).sort((x, y) => x - y) }
const gap = n => { const k = recKey(n); if (!gaps.has(k)) gaps.set(k, { at: blanks(n, 0), seed: 0, val: {}, ok: null, score: null, open: false }); return gaps.get(k) };
const hidden = n => way === 'type' ? !dict(n).open : way === 'gap' ? !gap(n).open : way === 'seg' ? n >= seg.a && n <= seg.b && segBlind() : allHid(n);
const rowText = n => !hidden(n) ? cur.s[n].t : way !== 'gap' ? 'Sentence ' + (n + 1) : cur.s[n].t.split(' ').map((w, k) => gap(n).at.includes(k) ? '____' : w).join(' ');
const sameW = (x, y) => { const f = w => w.trim().split(/[\s-]+/).flatMap(bits).join(' '); return f(x) === f(y) };
/* Mỗi ô có đúng số chữ của từ. Dấu nháy, gạch nối tự thêm; đủ chữ thì sang ô sau (sau khi chấm: sang ô còn sai) */
const EDGE = /^([^\p{L}\p{N}']*)(.*?)([^\p{L}\p{N}']*)$/u, core = k => cur.s[i].t.split(' ')[k].match(EDGE)[2];
function fit(word, text) { const l = [...text.normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '')]; let out = ''; for (const c of word) { if (!l.length) break; out += /[\p{L}\p{N}]/u.test(c) ? l.shift() : c } return out }
function fillGap(e) { const g = gap(i), k = +e.dataset.g, w = core(k), old = g.val[k] || '', at = e.selectionStart, end = at === e.value.length, v = fit(w, e.value), more = [...e.value.normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '')].slice([...v.replace(/[^\p{L}\p{N}]/gu, '')].length).join('');
  if (e.value !== v) { e.value = v; if (!end) e.setSelectionRange(at, at) } g.val[k] = v;
  if (v.length < w.length || v === old && !more || !end || document.activeElement !== e) return; const nx = g.at.find(q => q > k && (g.ok ? !g.ok[q] : (g.val[q] || '').length < core(q).length)); if (nx == null) return;
  const x = $('g' + nx); x.focus({ preventScroll: true }); if (more) { x.value = (g.ok ? '' : x.value) + more; x.setSelectionRange(x.value.length, x.value.length); fillGap(x) } else g.ok ? x.select() : x.setSelectionRange(x.value.length, x.value.length) }
/* Bộ gõ tiếng Việt giữ chữ trong vùng soạn thảo. Chốt từng chữ để nó không ghép dấu và không nhồi quá ô */
const TOUCH = matchMedia('(pointer:coarse)').matches;
function typedGap(e) { const x = e.target; fillGap(x); if (e.isComposing && !TOUCH && document.activeElement === x) { x.blur(); x.focus({ preventScroll: true }); x.setSelectionRange(x.value.length, x.value.length) } }
function checkGaps() { const g = gap(i), ws = cur.s[i].t.split(' '); if (!g.at.some(k => g.val[k]?.trim())) return toast('Fill in at least one word.'); g.ok = Object.fromEntries(g.at.map(k => [k, sameW(g.val[k] || '', ws[k])])); const n = g.at.filter(k => g.ok[k]).length;
  if (g.score == null) { g.score = Math.round(100 * n / g.at.length); cur.gp[i] = Math.max(cur.gp[i] || 0, g.score); save(cur) } if (n === g.at.length) g.open = true; paint(); if (!g.open) setTimeout(() => { const e = $('now')?.querySelector('.gapin.bad'); e?.focus({ preventScroll: true }); e?.select() }, 60) }
function gapHtml(n) { const g = gap(n), ws = cur.s[n].t.split(' '), last = n + 1 >= cur.s.length, right = g.ok ? g.at.filter(k => g.ok[k]).length : 0;
  const line = ws.map((w, k) => { if (!g.at.includes(k)) return wbtn(n, k, w); const [, a, m, z] = w.match(EDGE); return esc(a) + `<input class="gapin${g.ok ? g.ok[k] ? ' good' : ' bad' : ''}" id="g${k}" data-g="${k}" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Blank ${g.at.indexOf(k) + 1}, ${m.length} letters" placeholder="${esc(m.replace(/[\p{L}\p{N}]/gu, '\u00a0'))}" style="--n:${m.length}" value="${esc(g.val[k] || '')}">` + esc(z) });
  return `<p class="soft">Sentence ${n + 1} of ${cur.s.length}</p>${g.open ? sentence(n, g.ok && { words: ws.map((w, k) => [w, !g.at.includes(k) || g.ok[k]]) }) : `<p class="t gaps" lang="en">${ckWrap(n, line)}</p>${pickBox(true)}${viBox(n)}`}
   <div class="keys ${g.open ? 'done heard' : ''}" role="group" aria-label="Listen, check, next"><button class="rb" data-a="play">${playFace()}</button><button class="rb mic" data-a="check" ${g.open ? 'disabled' : ''}><i>${icon('check')}</i>Check</button><button class="rb next" data-a="next" ${last ? 'disabled' : ''}><i>${icon('next')}</i>Next</button></div>
   ${g.ok ? `<div class="res" role="status"><b class="n">${g.score}</b><p>${right === g.at.length ? 'All correct.' : `${right} of ${g.at.length} correct.`}</p></div>` : ''}
   <div class="cmp">${g.open ? '' : '<button class="link" data-a="reveal">Show answer</button>'}<button class="link" data-a="regap">New blanks</button></div>` }
function rows() { document.querySelectorAll('.ln').forEach((x, j) => { const h = hidden(j), e = x.children[1], sc = (way === 'type' ? cur.dc : way === 'gap' ? cur.gp : cur.sc)[j]; (way === 'seg' ? j >= seg.a && j <= seg.b : j === i) ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); const tx = rowHtml(j); if (e.dataset.h !== tx) { e.innerHTML = e.dataset.h = tx; e.classList.toggle('soft', h && way !== 'gap') } const g = x.children[2], gh = sc != null ? `<span title="Best score">${sc}</span>` : way === 'say' && cur.done.includes(j) ? `<i title="Recorded">${icon('check')}</i>` : ''; if ((g.dataset.h || '') !== gh) g.innerHTML = g.dataset.h = gh }); listPick() }
function checkTyped() { const d = dict(i); if (!d.text.trim()) return toast('Type what you hear first.'); const m = matchWords(cur.s[i].t, d.text); d.res = { words: m.words, score: Math.round(100 * Math.max(0, m.right - m.extra * .03)), extra: m.extra }; if (!d.open) { cur.dc[i] = Math.max(cur.dc[i] || 0, d.res.score); save(cur) } d.open = true; paint() }
function dictHtml(n) { const d = dict(n), s = cur.s[n], r = d.res, miss = r ? r.words.filter(w => !w[1]).length : 0, last = n + 1 >= cur.s.length;
  return `<p class="soft">Sentence ${n + 1} of ${cur.s.length}</p>${d.open ? sentence(n, r) : `<p class="t soft" lang="en">${d.hint ? s.t.split(' ').map(w => esc(w.replace(/([\p{L}\p{N}])([\p{L}\p{N}'’]*)/gu, (m, a, z) => a + '_'.repeat(z.length)))).join(' ') : `${s.t.split(' ').length} words`}</p>${viBox(n)}`}
   <textarea id="dict" class="dict" lang="en" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Type what you hear" placeholder="Type what you hear">${esc(d.text)}</textarea>
   <div class="keys ${r ? 'done heard' : ''}" role="group" aria-label="Listen, check, next"><button class="rb" data-a="play">${playFace()}</button><button class="rb mic" data-a="check"><i>${icon('check')}</i>Check</button><button class="rb next" data-a="next" ${last ? 'disabled' : ''}><i>${icon('next')}</i>Next</button></div>
   ${r ? `<div class="res" role="status"><b class="n">${r.score}</b><p>${miss ? `${miss} missed.` : 'All correct.'}${r.extra ? ` ${r.extra} extra.` : ''}</p><p class="soft">You typed: <span lang="en">${esc(d.checked = d.text)}</span></p></div>` : ''}
   ${d.open ? '' : `<div class="cmp"><button class="link" data-a="hint">${d.hint ? 'Hide hint' : 'Hint'}</button><button class="link" data-a="reveal">Show answer</button></div>`}` }
const toField = () => { if (way === 'type' || way === 'gap') setTimeout(() => ($('dict') || $('now')?.querySelector('.gapin'))?.focus({ preventScroll: true }), 80) };
const playFace = () => `<i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Stop' : 'Listen'}`;
let phase = 0;
async function paint(p = 'original') { if (!cur || !$('now')) return; if (way === 'all') return allPaint(); if (way === 'seg') return segPaint(); const me = ++phase, n = i, s = cur.s[n], k = recKey(n), b = await recGet(k); if (me !== phase || !cur || !$('now')) return;
  rows();
  const act = document.activeElement?.closest?.('#now') && document.activeElement, f = act && (act.id === 'mean' ? '#mean' : act.id === 'dict' ? '#dict' : act.dataset.g ? '#' + act.id : act.dataset.a === 'w' ? `[data-a="w"][data-k="${act.dataset.k}"]` : act.dataset.a ? `[data-a="${act.dataset.a}"]` : ''), last = i + 1 >= cur.s.length, r = results.get(k), hold = mr || arming || marking, tune = $('now').querySelector('.tune')?.open;
  if (way === 'gap') { const g = gap(n), sig = ['gap', k, g.open, g.seed, JSON.stringify(g.ok), sel?.list ? '' : [sel?.n, sel?.a, sel?.b], cur.p.length].join(); if ($('now').dataset.sig === sig) { $('now').querySelector('[data-a=play]').innerHTML = playFace(); return } $('now').dataset.sig = sig; $('now').innerHTML = gapHtml(n); if (f) $('now').querySelector(f)?.focus({ preventScroll: true }); return }
  if (way === 'type') { const e = $('dict'), d = dict(n), sig = [k, d.open, d.hint, d.res?.score, sel?.list ? '' : [sel?.n, sel?.a, sel?.b], cur.p.length].join();
    if (e && $('now').dataset.sig === sig && (!d.res || d.checked === d.text || document.activeElement === e && mode)) { $('now').querySelector('[data-a=play]').innerHTML = playFace(); return }
    const at = e?.selectionStart; $('now').dataset.sig = sig; $('now').innerHTML = dictHtml(n); if (f) { const x = $('now').querySelector(f); x?.focus({ preventScroll: true }); if (f === '#dict' && at != null) x.setSelectionRange(at, at) } return }
  $('now').dataset.sig = '';
  $('now').innerHTML = `<p class="soft">Sentence ${i + 1} of ${cur.s.length}</p>${sentence(n, mr ? null : r)}
   <div class="keys ${b && !mr ? 'done' : ''} ${heard ? 'heard' : ''}" role="group" aria-label="Listen, record, next"><button class="rb" data-a="play" ${hold ? 'disabled' : ''}><i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Stop' : 'Listen'}</button><button class="rb mic ${mr ? 'on' : ''}" data-a="rec" ${marking ? 'disabled' : ''}><i>${icon(mr ? 'stop' : 'speak')}</i>${mr ? 'Stop' : arming ? 'Starting…' : b ? 'Try again' : 'Record'}</button><button class="rb next" data-a="next" ${hold || last ? 'disabled' : ''}><i>${icon('next')}</i>Next</button></div>
   <div class="cmp"><button class="main ${mode === 'cmp' ? 'play' : ''}" data-a="cmp" ${b && !hold ? '' : 'disabled'}>${icon(mode === 'cmp' ? 'stop' : 'play')}${mode === 'cmp' ? 'Playing: ' + p : 'Compare'}</button><button class="alt" data-a="mine" ${b && !hold && mode !== 'cmp' ? '' : 'disabled'}>${icon('play')}My recording</button><button class="alt" data-a="along" ${hold ? 'disabled' : ''}>${icon('speak')}Speak along</button></div>${mr && withVideo ? '<p class="soft" style="text-align:center;margin-top:8px">Use headphones.</p>' : ''}${verdict(r)}
   <details class="tune" ${tune ? 'open' : ''}><summary>Adjust timing</summary><div><button class="alt" data-a="t" data-k="a" data-d="-.4">Start earlier</button><button class="alt" data-a="t" data-k="a" data-d=".4">Start later</button><button class="alt" data-a="t" data-k="b" data-d="-.4">End earlier</button><button class="alt" data-a="t" data-k="b" data-d=".4">End later</button></div></details>`;
  if (f) $('now').querySelector(f)?.focus({ preventScroll: true }) }
function go(n) { vi = null; if (way === 'all') return n >= 0 && n < cur.s.length && allGo(n); if (mr || arming || marking) return toast('Finish this recording first.'); if (n < 0 || n >= cur.s.length) return; if (way === 'seg') { if (segBusy()) return toast('Finish this recording first.'); const k = segOf(n); if (k !== seg.k) { halt(); segAt(k); phraseBox() } segPaint(); return segShow() } halt(); i = n; heard = false; sel = null; cur.last = n; save(cur); listenLine(); toField();
  setTimeout(() => { show(); const l = $('now')?.getBoundingClientRect(); if (l && (l.top < 0 || l.bottom > innerHeight)) $('now').scrollIntoView({ block: 'nearest' }) }, 60) }
const ACT = { ...NOTE_ACT, ...ALL_ACT,
  home() { $('toast').hidden = true; if (mr) { if (seg) seg.cut = true; if (all) all.cut = true; mr.stop() } seg?.ear?.stop(); rev?.ear?.stop(); halt(); view = ''; rev = null; sel = null; cur = null; player = null; render(); scrollTo(0, 0) }, open: b => open(b.dataset.id), cont(b) { const v = lib.find(x => x.id === b.dataset.id); way = partsDone(v) >= parts(v).length ? 'all' : 'seg'; try { localStorage.setItem('sn-way', way) } catch {} open(b.dataset.id) },
  del(b) { const k = lib.findIndex(v => v.id === b.dataset.id), v = lib[k]; lib.splice(k, 1); localStorage.removeItem(KEY + v.id); render(); const t = setTimeout(() => recDrop(v.id), 9500); toast('Removed from library.', 'Undo', () => { clearTimeout(t); lib.splice(k, 0, v); save(v); if (!cur) render() }) },
  drop() { const id = cur.id; ACT.home(); ACT.del({ dataset: { id } }) }, retry() { mount() },
  t(b) { const s = cur.s[i], k = b.dataset.k, v = Math.round((s[k] + +b.dataset.d) * 100) / 100; if (k === 'a' ? v < 0 || v > s.b - .5 : v < s.a + .5) return toast('That is the limit.'); s[k] = v; save(cur); if (!mr && !arming) listenLine() },
  way(b) { if (b.dataset.w === way) return; if (mr || arming || marking || seg?.ear) return toast('Finish this recording first.'); halt(); $('toast').hidden = true; $('box').innerHTML = ''; sel = null; way = b.dataset.w; if (way === 'seg') segAt(segOf(i)); if (way === 'all') allOpen(); document.querySelector('.study')?.classList.toggle('all', way === 'all'); document.querySelector('.study')?.classList.remove('run'); try { localStorage.setItem('sn-way', way) } catch {} document.querySelectorAll('[data-a=way]').forEach(x => x.setAttribute('aria-pressed', x.dataset.w === way)); phraseBox(); paint(); toField(); show('auto') },
  check: () => way === 'gap' ? checkGaps() : checkTyped(), regap() { const g = gap(i), k = recKey(i), sd = g.seed + 1; gaps.set(k, { at: blanks(i, sd), seed: sd, val: {}, ok: null, score: null, open: false }); sel = null; paint(); toField() }, hint() { const d = dict(i); d.hint = !d.hint; paint() }, reveal() { if (way === 'gap') { const g = gap(i); g.open = true; g.score ??= 0; g.ok = Object.fromEntries(g.at.map(x => [x, sameW(g.val[x] || '', cur.s[i].t.split(' ')[x])])) } else dict(i).open = true; paint() },
  w(b) { if (way === 'seg' && segBusy()) return; pickWord(+b.dataset.n, +b.dataset.k) }, step: b => stepTo(+b.dataset.n), splay: () => segPlay('play'), ssay: segSay, snext: segNext, scmp: segCompare, srate() { seg.rate = segRate() === 1 ? .75 : 1; if (mode) halt(); segPaint() }, sseen() { halt(); seg.seen = true; segPaint(); phraseBox() }, unsel() { sel = null; paint() }, pgo: b => go(+b.dataset.n),
  padd(b) { const x = tips().find(q => q.n === +b.dataset.n && q.a === +b.dataset.k); if (x && keepPhrase(x, x.m)) { save(cur); phraseBox(); paint() } },
  pdel(b) { const [p] = cur.p.splice(+b.dataset.k, 1), v = cur; save(v); phraseBox(); paint(); toast('Phrase removed.', 'Undo', () => { v.p.push(p); save(v); if (cur === v) { phraseBox(); paint() } }) },
  ask() { navigator.clipboard.writeText(askText()).then(() => toast('Copied. Paste it into Claude.'), () => toast('Copy was blocked. Try again.')) }, ptake: takePaste,
  review: startReview, say: sayIt, rnext() { halt(); rev.at++; card(); scrollTo(0, 0) }, forgot() { rev.ear?.stop(); rev.ear = null; rev.res = null; settle(false) }, knew() { rev.st === 'ask' ? settle(true) : roundDone(true) },
  orig: original,
  line: b => go(+b.dataset.i), play() { if (mode === 'play') { halt(); return paint() } listenLine() }, rec: () => record(), along: together, next: () => go(i + 1), cmp: compare, backup, pick: () => $('file').click(),
  async mine() { halt(); paint(); const b = await recGet(recKey(i)); if (b) playMine(b) } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a]?.(b) });
let lookT; document.addEventListener('input', e => { if (e.target.dataset?.g && cur) typedGap(e); if (e.target.id === 'dict' && cur) dict(i).text = e.target.value; if (e.target.id === 'mean') { meaning = e.target.value; if (ex) ex.touched = true } if (e.target.id in draft) { draft[e.target.id] = e.target.value; if (e.target.id === 'link') { const id = ytId(draft.link); $('s1').innerHTML = step1(id); showCheck(); clearTimeout(lookT); if (id) lookT = setTimeout(look, 300, id) } } });
document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) restore(e.target.files[0]) });
document.addEventListener('compositionend', e => { if (e.target.dataset?.g && e.target.isConnected && cur) fillGap(e.target) });
document.addEventListener('keydown', e => { if (e.target.dataset?.g && e.key === 'Backspace' && !e.target.value) { const l = gap(i).at, x = $('g' + l[l.indexOf(+e.target.dataset.g) - 1]); if (x) { e.preventDefault(); x.focus({ preventScroll: true }); x.setSelectionRange(x.value.length, x.value.length) } return }  if (e.target.dataset?.g && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (e.ctrlKey || e.metaKey) return listenLine(); const g = gap(i), nx = g.at.find(k => !g.val[k]?.trim()); return nx != null && !g.ok ? $('g' + nx).focus() : checkGaps() } if (e.target.id !== 'dict' || e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const d = dict(i); if (e.ctrlKey || e.metaKey) return listenLine(); if (d.res && d.checked === d.text) { if (i + 1 < cur.s.length) go(i + 1) } else checkTyped() });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'pick') return add(); if (!sel) return; addNote($('mean').value); sel = null; ex = null; meaning = ''; paint() });
render();

/* ---------- bản mới: GitHub cho trình duyệt giữ trang cũ tới 10 phút, nên trang tự hỏi số bản ---------- */
const BUILD = '__BUILD__'; let asked = 0;
async function fresh() { if (Date.now() - asked < 20000 || !location.protocol.startsWith('http')) return; asked = Date.now(); let v; try { const r = await fetch('version.txt?t=' + asked, { cache: 'no-store' }); v = r.ok ? (await r.text()).trim() : '' } catch { return }
  if (!/^[0-9a-f]{8}$/.test(v) || v === BUILD) return; const go = () => location.replace(location.pathname + '?v=' + v); if (!cur && !view && !draft.link && !draft.text && !location.search.includes(v)) return go(); toast('A new version is ready.', 'Update', go) }
(window.requestIdleCallback || setTimeout)(() => loadYT().catch(() => {}));                    // nạp sẵn trình phát ngay ở trang chủ
fresh(); setInterval(fresh, 120000); document.addEventListener('visibilitychange', () => document.hidden || fresh());
