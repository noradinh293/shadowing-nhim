/* Shadowing Nhím, trang tĩnh: không có máy chủ, mọi thứ lưu trong trình duyệt này. */
const $ = id => document.getElementById(id), main = $('main'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
let cur = null, i = 0, msg = '', draft = { link: '', text: '' }, check = null;
let toastT; function toast(t, label, fn) { const e = $('toast'); e.textContent = t; if (fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { e.hidden = true; fn() }; e.append(b) } e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, fn ? 9000 : 6000) }

const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };

/* ---------- thư viện: mỗi video một mục trong localStorage ---------- */
const KEY = 'sn-v-', okV = v => v && ytId(v.id) === v.id && Array.isArray(v.s) && v.s.length && v.s.every(s => typeof s?.t === 'string' && Number.isFinite(s.a) && Number.isFinite(s.b));
const nums = o => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k, n]) => /^\d+$/.test(k) && Number.isFinite(n))) : {};
const tidy = v => ({ id: v.id, title: String(v.title || 'Video YouTube').slice(0, 200), at: +v.at || 0, last: +v.last || 0, done: Array.isArray(v.done) ? v.done.filter(Number.isInteger) : [], sc: nums(v.sc), dc: nums(v.dc), gp: nums(v.gp), s: v.s.map(s => ({ t: s.t, a: s.a, b: s.b })), p: (Array.isArray(v.p) ? v.p : []).filter(p => typeof p?.t === 'string' && v.s[p.n] && Number.isInteger(p.a) && Number.isInteger(p.b) && p.a >= 0 && p.b >= p.a && p.b < v.s[p.n].t.split(' ').length).map(p => ({ n: p.n, a: p.a, b: p.b, t: p.t.slice(0, 200), m: String(p.m || '').slice(0, 300), lv: Math.max(0, Math.min(5, +p.lv || 0)), due: /^\d{4}-\d\d-\d\d$/.test(p.due) ? p.due : today() })) });
let lib = []; try { for (let k = 0; k < localStorage.length; k++) { const n = localStorage.key(k); if (n.startsWith(KEY)) try { const v = JSON.parse(localStorage.getItem(n)); if (okV(v)) lib.push(tidy(v)) } catch {} } lib.sort((a, b) => b.at - a.at) } catch {}
const save = v => { try { localStorage.setItem(KEY + v.id, JSON.stringify(v)); return true } catch { toast('Trình duyệt không lưu được nữa, có thể đã đầy hoặc đang ở chế độ ẩn danh. Bạn sao lưu rồi xóa bớt video nhé.'); return false } };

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
  box.innerHTML = `<div class="err"><p><b>${w[0]}</b></p><p>${w[1]}</p><div class="row">${['EMBED', 'GONE'].includes(k) ? '<button data-a="home">Về thư viện</button><button class="alt" data-a="drop">Xóa video này</button>' : '<button data-a="retry">Thử lại</button>'}</div></div>` }
function stopLine() { clearInterval(watch); watch = 0; const f = ended; ended = null; f?.(false) }
function halt() { turn++; mode = ''; stopLine(); try { player?.pauseVideo?.() } catch {} voice?.pause(); voice = null }
function playLine(n = i, rate = 1) {                                       // phát đúng một câu; true nếu phát tới hết câu
  if (!player) { toast('Video đang tải, bạn đợi một chút nhé.'); return Promise.resolve(false) }
  const s = cur.s[n], p = player; p.setPlaybackRate?.(rate); p.seekTo(s.a, true); p.playVideo(); let seen = false;
  return new Promise(ok => { ended = ok; const t0 = Date.now(); watch = setInterval(() => {
    const t = p.getCurrentTime?.() ?? 0, st = p.getPlayerState?.(); if (st === 1 && t >= s.a - .6 && t < s.b) seen = true;
    if (seen && (t >= s.b || st === 0)) { p.pauseVideo(); clearInterval(watch); watch = 0; ended = null; ok(true) }
    else if (seen && (t < s.a - 2 || st === 2) || Date.now() - t0 > 120000) stopLine() }, 40) }) }

/* ---------- ghi âm, chấm điểm, so sánh ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let mr = null, withVideo = false, ear = null, voice = null, mode = '', turn = 0, arming = false, heard = false, marking = false, results = new Map(), noEar = '';
async function together() {                                      // nói đuổi: vừa phát vừa ghi, hết câu thì tự dừng
  if (!player) return toast('Video đang tải, bạn đợi một chút nhé.'); await record(true); const m = mr; if (!m) return; const me = turn; await playLine(); if (me === turn && mr === m) setTimeout(() => mr === m && m.stop(), 900) }
async function record(along) {
  if (mr) return mr.stop(); if (arming || marking) return; if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('Trình duyệt này không ghi âm được. Bạn mở trang bằng Chrome hoặc Edge nhé.');
  halt(); arming = true; paint(); let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { arming = false; paint(); return toast(e?.name === 'NotFoundError' ? 'Máy chưa thấy micro nào. Bạn cắm hoặc bật micro rồi thử lại.' : 'Trang chưa được dùng micro. Bấm biểu tượng cạnh địa chỉ trang rồi cho phép Micro.') }
  arming = false; if (!cur) return st.getTracks().forEach(t => t.stop());
  const k = recKey(i), n = i, v = cur, parts = []; mr = new MediaRecorder(st); mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const listen = hearing();
  mr.onstop = async () => { stopLine(); try { player?.pauseVideo?.() } catch {} const b = new Blob(parts, { type: mr.mimeType }); mr = null; st.getTracks().forEach(t => t.stop());
    if (b.size < 400) { listen?.stop(); toast('Chưa thu được tiếng nào. Bạn ghi lại nhé.'); return paint() }
    recs.set(k, b); recPut(k, b); if (!v.done.includes(n)) v.done.push(n); results.delete(k); heard = false; marking = !!listen; save(v); paint();
    if (!listen) return; const said = await listen.stop(), mine = await spoken(b); marking = false;
    if (said) { const s = v.s[n], r = grade(s.t, said, mine, Math.max(.5, s.b - s.a - .7)); r.said = said; results.set(k, r); v.sc[n] = Math.max(v.sc[n] || 0, r.score); save(v) } else results.set(k, { none: noEar || 'quiet' });
    paint() };
  mr.start(); withVideo = along === true; paint() }
/* Nhận dạng giọng nói của trình duyệt chạy song song với ghi âm. Dừng thì đợi thêm một chút cho chữ cuối về */
function hearing() {
  if (!SR) return null; let done = '', open = '', over = false, fin = null; noEar = ''; const r = ear = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
  r.onresult = e => { done = ''; open = ''; for (const x of e.results) x.isFinal ? done += ' ' + x[0].transcript : open += ' ' + x[0].transcript };
  r.onerror = e => { if (!['no-speech', 'aborted'].includes(e.error)) noEar = e.error }; r.onend = () => { over = true; fin?.() };
  try { r.start() } catch { over = true; noEar = 'start' }
  return { stop: () => new Promise(ok => { let t = 0; const out = () => { clearTimeout(t); fin = null; ok((done + open).trim()) }; if (over) return out(); fin = out; t = setTimeout(() => { try { r.abort() } catch {} out() }, 3000); try { r.stop() } catch { out() } }) } }
/* Thời gian thật sự nói trong bản ghi: bỏ khoảng lặng đầu và cuối */
async function spoken(b) { let c; try { c = new (window.AudioContext || window.webkitAudioContext)(); const d = await c.decodeAudioData(await b.arrayBuffer()), x = d.getChannelData(0), w = Math.floor(d.sampleRate / 50), e = [];
  for (let k = 0; k + w <= x.length; k += w) { let q = 0; for (let j = k; j < k + w; j++) q += x[j] * x[j]; e.push(Math.sqrt(q / w)) } const top = [...e].sort((p, q) => q - p)[Math.floor(e.length * .05)] || 0; if (top < .003) return 0; const on = e.map(q => q > top * .12), a = on.indexOf(true), z = on.lastIndexOf(true); return (z - a + 1) / 50 } catch { return 0 } finally { c?.close?.() } }
function playMine(b) { return new Promise(ok => { voice?.pause(); const a = voice = new Audio(URL.createObjectURL(b)); const f = r => { URL.revokeObjectURL(a.src); if (voice === a) voice = null; ok(r) }; a.onended = () => f(true); a.onerror = () => f(false); a.onpause = () => { if (!a.ended) f(false) }; a.play().catch(e => { if (e?.name === 'NotAllowedError') toast('Trình duyệt chặn phát tự động. Bạn bấm “Chỉ nghe giọng tôi” nhé.'); f(false) }) }) }
async function listenLine() { halt(); mode = 'play'; const me = turn; paint(); await playLine(); if (me === turn) { mode = ''; paint() } }
async function compare() {                                       // câu gốc rồi tới giọng của bạn
  if (mode === 'cmp') { halt(); return paint() } if (mr) return; halt(); const me = turn, b = await recGet(recKey(i)); if (!b || me !== turn) return;
  mode = 'cmp'; paint('câu gốc'); const ok = await playLine(); if (me !== turn) return; if (!ok) { mode = ''; return paint() }
  await new Promise(r => setTimeout(r, 300)); if (me !== turn) return; paint('giọng của bạn'); await playMine(b); if (me === turn) { mode = ''; heard = true; paint() } }

/* ---------- thêm video ---------- */
const WHY = {
  LINK: ['Link này chưa đúng dạng YouTube.', 'Mở video trên YouTube, chép địa chỉ rồi dán lại vào ô đầu tiên.', 'link'],
  EMBED: ['Chủ video không cho phát ở ngoài YouTube.', 'Trang không luyện được video này. Bạn thử bản khác của cùng nội dung nhé.', 'link'],
  GONE: ['Không tìm thấy video này.', 'Video có thể đã bị xóa, để riêng tư, hoặc link bị thiếu ký tự.', 'link'],
  NOTEXT: ['Còn thiếu lời thoại.', 'Trang không tự lấy phụ đề từ YouTube được. Bạn chép lời thoại theo ba bước ở dưới rồi dán vào ô thứ hai.', 'text'],
  EMPTY: ['Chưa thấy câu nào trong phần vừa dán.', 'Có thể bạn mới chép được mốc giờ, hoặc video chỉ có nhạc. Bạn bôi đen cả phần chữ rồi chép lại nhé.', 'text'],
  NOTEN: ['Lời thoại này không phải tiếng Anh.', 'Trong bản chép lời trên YouTube, bạn đổi ngôn ngữ sang English rồi chép lại. Nếu không có English thì video này không có phụ đề tiếng Anh, bạn chọn video khác nhé.', 'text'],
  NOTIME: ['Lời thoại này thiếu mốc giờ.', 'Trang cần mốc giờ như 0:03 để biết phát câu nào ở đâu. Bạn chép lại cả cột giờ bên cạnh lời thoại nhé.', 'text'],
  NOYT: ['Chưa tải được trình phát YouTube.', 'Bạn kiểm tra mạng, tắt tiện ích chặn quảng cáo cho trang này rồi thử lại.'],
  REF: ['YouTube từ chối phát ở trang này (lỗi 153).', 'Bạn tắt tiện ích chặn theo dõi, hoặc mở trang bằng Chrome hay Edge rồi thử lại.'],
  PLAY: ['Trình phát YouTube gặp lỗi.', 'Bạn thử lại một lần nhé.'] };
/* Hỏi YouTube tên video, và biết luôn video có cho nhúng không. Không hỏi được thì vẫn cho thêm */
async function look(id) { if (check?.id === id) return check.run; const c = check = { id, state: 'wait', title: '' }; showCheck();
  return c.run = (async () => { try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); if (r.ok) { c.title = String((await r.json()).title || ''); c.state = 'ok' } else c.state = r.status === 401 || r.status === 403 ? 'EMBED' : r.status === 404 || r.status === 400 ? 'GONE' : 'skip' } catch { c.state = 'skip' } if (check === c) showCheck(); return c })() }
function showCheck() { const e = $('chk'); if (!e) return; const c = check, id = ytId(draft.link); e.className = 'chk'; if (!id || c?.id !== id || c.state === 'skip') return e.textContent = ''; if (c.state === 'wait') return e.textContent = 'Đang kiểm tra video…'; if (c.state === 'ok') { e.classList.add('ok'); return e.textContent = 'Tìm thấy: ' + c.title } e.classList.add('bad'); e.textContent = WHY[c.state].slice(0, 2).join(' ') }
async function add() {
  const id = ytId(draft.link), text = draft.text, fail = k => { msg = k; render(); $(WHY[k][2])?.focus() }; if (!id) return fail('LINK');
  if (lib.some(v => v.id === id)) { msg = ''; draft = { link: '', text: '' }; toast('Video này đã có trong thư viện.'); return open(id) }
  const b = $('addb'); b.disabled = true; const c = await Promise.race([look(id), new Promise(r => setTimeout(r, 6000, { state: 'skip' }))]); b.disabled = false; if (cur || ytId(draft.link) !== id) return; if (WHY[c.state]) return fail(c.state);
  if (!text.trim()) return fail('NOTEXT'); let s; try { s = fromPaste(text) } catch (e) { return fail(WHY[e] ? e : 'EMPTY') }
  const v = { id, title: (c.title || s[0].t).slice(0, 200), at: Date.now(), last: 0, done: [], sc: {}, dc: {}, gp: {}, s, p: [] }; lib.unshift(v); save(v); navigator.storage?.persist?.().catch(() => {}); msg = ''; draft = { link: '', text: '' }; open(id) }

/* ---------- cụm đáng học: chọn trong câu, theo gợi ý, hoặc dán từ Claude ---------- */
let sel = null, meaning = '', view = '', rev = null, tipFor = '', tipList = [];
const tips = () => { if (tipFor !== cur.id) { tipFor = cur.id; tipList = suggest(cur.s) } return tipList };
const same = (p, q) => p.n === q.n && p.a <= q.b && q.a <= p.b;
function keepPhrase(x, m) { if (cur.p.some(p => p.n === x.n && p.a === x.a && p.b === x.b)) return false; cur.p.push({ n: x.n, a: x.a, b: x.b, t: x.t, m: String(m || '').trim().slice(0, 300), lv: 0, due: today() }); return true }
function pickWord(k) { if (mr || arming || marking) return; if (sel && sel.a === sel.b && k !== sel.a) sel = { a: Math.min(sel.a, k), b: Math.max(sel.a, k) }; else if (sel && k >= sel.a && k <= sel.b) sel = null; else sel = { a: k, b: k };
  const t = sel && tips().find(x => x.n === i && x.a === sel.a && x.b === sel.b); meaning = t ? t.m : ''; paint() }
function phraseBox() { const e = $('box'); if (!e || !cur) return; if (way !== 'say') return e.innerHTML = ''; const l = tips().filter(x => !cur.p.some(p => same(p, x))), open = e.querySelector('details')?.open ?? true, more = e.querySelector('.ask2')?.open, keepT = $('paste')?.value || '';
  e.innerHTML = `<details class="pbox" ${open ? 'open' : ''}><summary><b>Cụm đáng học</b><span class="soft">${cur.p.length} đã lưu, ${l.length} gợi ý</span></summary>
   ${cur.p.length ? `<ul>${cur.p.map((p, k) => `<li><button class="ph" data-a="pgo" data-n="${p.n}"><b lang="en">${esc(p.t)}</b><span>${esc(p.m || 'Chưa ghi nghĩa')}</span></button><button class="link" data-a="pdel" data-k="${k}" aria-label="Bỏ ${esc(p.t)}">Bỏ</button></li>`).join('')}</ul>` : ''}
   ${l.length ? `<p class="soft">Trang tìm thấy trong lời thoại:</p><ul>${l.map(x => `<li><button class="ph" data-a="pgo" data-n="${x.n}"><b lang="en">${esc(x.t)}</b><span>${x.form ? 'Cấu trúc: ' : ''}${esc(x.m)}</span></button><button class="alt" data-a="padd" data-n="${x.n}" data-k="${x.a}" aria-label="Lưu ${esc(x.t)}">Lưu</button></li>`).join('')}</ul>` : cur.p.length ? '' : '<p class="soft">Chưa thấy cụm quen thuộc nào. Bạn bấm vào từ trong câu để tự chọn.</p>'}
   <details class="ask2" ${more ? 'open' : ''}><summary>Nhờ Claude chọn cụm</summary><ol><li><button class="link" data-a="ask">Chép lời nhắn kèm lời thoại</button>, rồi dán vào Claude.</li><li>Chép câu trả lời của Claude và dán vào ô này.</li></ol><textarea id="paste" lang="en" spellcheck="false" aria-label="Câu trả lời của Claude" placeholder="figure it out | tìm ra">${esc(keepT)}</textarea><button data-a="ptake">Lưu các cụm này</button></details></details>` }
const askText = () => `Mình đang luyện shadowing với lời thoại dưới đây. Trình độ nói của mình là B1, gần B2. Hãy chọn 8 đến 12 cụm từ hoặc cấu trúc câu đáng học nhất để dùng trong đời sống và công sở ở Mỹ.\nChép từng cụm đúng y như trong lời thoại và nằm gọn trong một dòng. Chỉ trả lời theo dạng này, mỗi cụm một dòng, không đánh số:\ncụm tiếng Anh | nghĩa và cách dùng ngắn bằng tiếng Việt\n\nLời thoại:\n${cur.s.map(s => s.t).join('\n')}`;
function takePaste() { const rows = $('paste').value.split('\n').map(l => l.replace(/^[\s>*•\-\d.)]+(?=[a-z'"“*])/i, '').replace(/\*\*|[“”"]/g, '').split('|')).filter(r => r.length > 1 && /[a-z]/i.test(r[0])); if (!rows.length) return toast('Chưa thấy dòng nào có dạng “cụm | nghĩa”.');
  let n = 0; const lost = []; for (const [en, ...m] of rows) { const x = locate(cur.s, en); if (!x) lost.push(en.trim()); else if (keepPhrase(x, m.join('|'))) n++ } save(cur); $('paste').value = ''; phraseBox(); paint(); toast(`Đã lưu ${n} cụm.` + (lost.length ? ` Không tìm thấy trong lời thoại: ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '…' : ''}.` : '')) }

/* ---------- ôn tập ----------
   Mỗi cụm: tự nhớ và nói cả câu, rồi nói lặp cho quen miệng. Nhớ ngay thì 1 lượt; chưa nhớ thì 3 lượt: chậm có chữ, thường có chữ, che cụm.
   Ngày gặp lại giãn dần 1, 3, 7, 16, 35; quên thì lùi hai nấc và gặp lại ngay cuối lượt. */
const GAP = [1, 3, 7, 16, 35], allP = () => lib.flatMap(v => v.p.map(p => ({ v, p }))), dueP = () => allP().filter(x => x.p.due <= today()).sort((a, b) => a.p.due < b.p.due ? -1 : a.p.due > b.p.due ? 1 : 0);
function startReview() { if (!lib.some(v => v.p.length)) return; halt(); const q = dueP().slice(0, 10); rev = { q, total: q.length, at: 0, ok: 0, st: 'ask', said: '', res: null }; view = 'review'; card(); scrollTo(0, 0) }
function card() { player = null; const x = rev.q[rev.at]; cur = x ? x.v : null; i = x ? x.p.n : 0; Object.assign(rev, { st: 'ask', res: null, round: 0, rounds: 0, miss: 0, busy: false, ear: null }); review() }
function settle(good) { const x = rev.q[rev.at], p = x.p; if (good) { p.due = today(x.again ? 1 : GAP[Math.min(p.lv, 4)]); p.lv = x.again ? p.lv : Math.min(5, p.lv + 1); if (!x.again) rev.ok++ } else { if (!x.again) p.lv = Math.max(0, p.lv - 2); p.due = today(); if ((x.again || 0) < 2) rev.q.push({ v: x.v, p, again: (x.again || 0) + 1 }) } save(x.v);
  rev.st = 'drill'; rev.rounds = good ? 1 : 3; rev.round = 1; rev.miss = 0; review(); setTimeout(original, 500) }
const pace = () => rev.rounds === 3 && rev.round === 1 ? .75 : 1;
function original() { const e = $('screen'); if (view !== 'review' || rev?.st === 'ask' || rev?.ear || rev?.busy || !e) return; e.hidden = false; if (player) { halt(); playLine(i, pace()) } else if (!e.childElementCount) mount() }
function roundDone(good) { if (good) { rev.miss = 0; if (rev.round >= rev.rounds) rev.st = 'done'; else { rev.round++; setTimeout(original, 700) } } else rev.miss++; review() }
async function sayIt() { if (!rev.ear) { if (rev.busy) return; halt(); rev.ear = hearing(); if (!rev.ear) rev.manual = true; return review() }
  const h = rev.ear, x = rev.q[rev.at]; rev.ear = null; rev.busy = true; review(); const said = await h.stop(); if (!rev || rev.q[rev.at] !== x) return; rev.busy = false;
  if (!said) { if (noEar && noEar !== 'network') rev.manual = true; toast(NOEAR[noEar] || NOEAR.quiet); return review() }
  const g = matchWords(x.v.s[x.p.n].t, said), good = g.words.slice(x.p.a, x.p.b + 1).every(w => w[1]), most = g.right >= .6; rev.res = { good, most, words: g.words, said };
  rev.st === 'ask' ? settle(good) : rev.st === 'drill' ? roundDone(good && most) : review() }
function review() { const x = rev.q[rev.at], all = allP();
  if (!x) { main.innerHTML = `<div class="wrap narrow"><div class="tools"><button class="link" data-a="home">← Thư viện</button></div><h2>${rev.total ? 'Xong lượt ôn này' : 'Hôm nay chưa có cụm đến hạn'}</h2><p class="soft" style="margin:6px 0 16px">${rev.total ? `Bạn nhớ ngay ${rev.ok} trên ${rev.total} cụm. ` : ''}Cụm nhớ được sẽ quay lại sau 1, 3, 7, 16 rồi 35 ngày. Cụm chưa nhớ quay lại sớm hơn. Mỗi lượt có tối đa 10 cụm.</p>${dueP().length ? '<div class="row" style="margin-bottom:18px"><button data-a="review">Ôn tiếp</button></div>' : ''}
    <h3>Tất cả cụm đã lưu (${all.length})</h3><ul class="plist">${all.map(({ v, p }) => `<li><div><b lang="en">${esc(p.t)}</b><p>${esc(p.m || 'Chưa ghi nghĩa')}</p><p class="soft">${esc(v.title)}</p></div><span class="soft">${p.due <= today() ? 'Hôm nay' : p.due.slice(8) + '/' + p.due.slice(5, 7)}</span></li>`).join('')}</ul></div>`; return }
  const { v, p } = x, ws = v.s[p.n].t.split(' '), st = rev.st, r = rev.res, on = !!rev.ear, hold = on || rev.busy, blind = st === 'ask' || st === 'drill' && rev.round === rev.rounds, free = st === 'done' || st === 'drill' && rev.miss > 1;
  const line = ws.map((w, k) => k < p.a || k > p.b ? esc(w) : blind ? k === p.a ? '<span class="gap" aria-label="cụm còn thiếu"></span>' : '' : `<mark>${esc(w)}</mark>`).filter(Boolean).join(' ');
  const task = st === 'ask' ? (p.m ? 'Cụm nào có nghĩa này? Nói cả câu.' : 'Cụm nào còn thiếu? Nói cả câu.') : st === 'done' ? 'Xong cụm này.' : `Lượt ${rev.round} trên ${rev.rounds}: ` + (blind ? 'nghe, rồi nói lại khi cụm bị che.' : rev.round === 1 ? 'nghe chậm, rồi nói theo.' : 'nói lại ở tốc độ thường.');
  const heardIt = !r ? (st === 'ask' ? '' : `Đáp án: <b lang="en">${esc(p.t)}</b>`) : (r.good ? r.most ? '<b>Đúng rồi.</b>' : '<b>Đúng cụm, nhưng câu còn thiếu nhiều từ.</b>' : `<b>Chưa khớp cụm “${esc(p.t)}”.</b>`) + ` Máy nghe được: <span lang="en">${esc(r.said)}</span>`;
  main.innerHTML = `<div class="wrap narrow"><div class="tools"><button class="link" data-a="home">← Thư viện</button><span class="soft">Cụm ${rev.at + 1} trên ${rev.q.length}</span></div>
   <div class="now rv"><p class="soft">${task}</p>${p.m ? `<p class="mean">${esc(p.m)}</p>` : ''}<p class="t" lang="en">${line}</p>
   ${st === 'ask' ? '' : `<p class="dots" aria-hidden="true">${Array.from({ length: rev.rounds }, (_, k) => `<i class="${st === 'done' || k + 1 < rev.round ? 'on' : k + 1 === rev.round ? 'at' : ''}"></i>`).join('')}</p>`}${heardIt ? `<p class="say" role="status">${heardIt}</p>` : ''}
   <div class="keys ${st === 'done' ? 'done heard' : ''}"><button class="rb" data-a="orig" ${st === 'ask' || hold ? 'disabled' : ''}><i>${icon('ear')}</i>Câu gốc</button><button class="rb mic ${on ? 'on' : ''}" data-a="say" ${SR && !rev.busy ? '' : 'disabled'}><i>${icon(on ? 'stop' : 'speak')}</i>${on ? 'Dừng' : rev.busy ? 'Đang chấm…' : st === 'done' ? 'Nói thêm' : 'Nói cả câu'}</button><button class="rb next" data-a="rnext" ${free && !hold ? '' : 'disabled'}><i>${icon('next')}</i>${rev.at + 1 < rev.q.length ? 'Cụm tiếp' : 'Kết thúc'}</button></div>
   ${st === 'ask' ? '<p style="text-align:center"><button class="link" data-a="forgot">Mình không nhớ, cho xem đáp án</button></p>' : ''}${!SR || rev.manual ? `<p class="soft" style="text-align:center">Trình duyệt này không nghe chấm được. Bạn nói thành tiếng rồi tự bấm.</p>${st === 'done' ? '' : `<div class="cmp"><button data-a="knew">${st === 'ask' ? 'Mình nhớ được' : 'Đã nói xong lượt này'}</button></div>`}` : ''}</div><div id="stage"></div></div>`;
  $('stage').replaceChildren(rev.box?.dataset.at === String(rev.at) ? rev.box : (rev.box = Object.assign(document.createElement('div'), { id: 'screen', className: 'screen', hidden: true }), rev.box.dataset.at = rev.at, rev.box)) }

/* ---------- sao lưu: một file .json, không gồm bản ghi âm ---------- */
function backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'shadowing-nhim', videos: lib })], { type: 'application/json' })); const d = new Date(); a.download = `shadowing-nhim-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
async function restore(f) { let l; try { l = JSON.parse(await f.text()).videos.filter(okV).map(tidy) } catch { l = [] } if (!l.length) return toast('File này không phải bản sao lưu của trang.');
  let n = 0; for (const v of l) { const o = lib.find(x => x.id === v.id); if (o) { v.done.forEach(k => o.done.includes(k) || o.done.push(k)); for (const k in v.sc) o.sc[k] = Math.max(o.sc[k] || 0, v.sc[k]); for (const c of ['dc', 'gp']) for (const k in v[c]) o[c][k] = Math.max(o[c][k] || 0, v[c][k]); v.p.forEach(p => o.s[p.n]?.t === v.s[p.n].t && !o.p.some(q => q.n === p.n && q.a === p.a && q.b === p.b) && o.p.push(p)); save(o) } else if (save(v)) { lib.push(v); n++ } } lib.sort((a, b) => b.at - a.at); render(); toast(n ? `Đã thêm ${n} video từ bản sao lưu.` : 'Các video này đã có sẵn. Mình đã gộp tiến độ.') }

/* ---------- màn hình ---------- */
if (!ICONS.keys) ICONS.keys = ICONS.write;
function open(id) { halt(); view = 'study'; rev = null; sel = null; cur = lib.find(v => v.id === id); if (!cur) return; i = Math.max(0, Math.min(cur.last, cur.s.length - 1)); heard = false; render(); scrollTo(0, 0); mount() }
const avg = v => { const l = Object.values(v.sc); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null };
function lists() { const e = $('lib'); if (!e) return;
  const np = allP().length, nd = dueP().length;
  e.innerHTML = (np ? `<div class="rvbar"><div><h2>Ôn tập</h2><p>${nd ? `${nd} cụm cần ôn hôm nay.` : 'Hôm nay không còn cụm nào cần ôn.'} Bạn đã lưu ${np} cụm.</p></div><button data-a="review">${nd ? 'Ôn ngay' : 'Xem các cụm'}</button></div>` : '') + `<h2>Thư viện của bạn${lib.length ? ` (${lib.length})` : ''}</h2>` + (lib.length ? `<div class="lib">${lib.map(v => `<article class="vid"><button class="cap" data-a="open" data-id="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy"><div class="tx"><h3>${esc(v.title)}</h3><div class="bar"><i style="width:${Math.round(100 * v.done.length / v.s.length)}%"></i></div></div></button><div></div><div class="ft"><span class="soft">${v.done.length} trên ${v.s.length} câu${avg(v) == null ? '' : `, điểm ${avg(v)}`}</span><button class="link" data-a="del" data-id="${v.id}" aria-label="Xóa ${esc(v.title)}">Xóa</button></div></article>`).join('')}</div>` : '<div class="empty"><p><b>Chưa có video nào</b></p><p class="soft">Thêm video đầu tiên ở trên. Video 3 đến 10 phút, một người nói rõ là dễ luyện nhất.</p></div>') +
  `<div class="foot"><h2>Sao lưu</h2><p class="soft">Thư viện, cụm đã lưu và điểm chỉ nằm trong trình duyệt này. Tải file sao lưu để giữ lại hoặc chuyển sang máy khác. File không gồm bản ghi âm.</p><div class="row">${lib.length ? '<button class="alt" data-a="backup">Tải file sao lưu</button>' : ''}<button class="alt" data-a="pick">Mở file sao lưu</button><input type="file" id="file" accept=".json,application/json" hidden></div></div>` }
const step1 = id => id ? `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Mở video này trên YouTube</a>.` : 'Mở video trên YouTube.';
function render() {
  $('brand').innerHTML = ket('hi', 0) + '<span>Shadowing Nhím</span>'; if (cur && view === 'study') return study(); const w = WHY[msg];
  main.innerHTML = `<section class="cover"><div class="hero"><div><h1 class="word">Dán vào, nhại theo</h1><p>Chọn video YouTube bạn thích. Trang tách lời thoại thành từng câu để bạn nghe, nhại và xem điểm.</p>
    <details ${lib.length && !w && !draft.link && !draft.text ? '' : 'open'}><summary>${icon('play')}Thêm video mới</summary><form class="add" id="add" novalidate>${w ? `<div class="msg bad" role="alert" style="margin:0 0 16px"><p><b>${w[0]}</b></p><p>${w[1]}</p></div>` : ''}
    <div class="fld"><label for="link">Link YouTube</label><input id="link" type="text" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/watch?v=…" value="${esc(draft.link)}"><p id="chk" class="chk" role="status"></p></div>
    <div class="fld"><label for="text">Lời thoại của video</label><ol><li id="s1">${step1(ytId(draft.link))}</li><li>Dưới video, mở phần mô tả rồi bấm <b>Show transcript</b> (Hiện bản chép lời).</li><li>Bôi đen cả bản chép lời, gồm cột giờ, bấm Ctrl+C, rồi dán vào ô này.</li></ol><textarea id="text" lang="en" spellcheck="false" placeholder="0:01&#10;So here is the thing…">${esc(draft.text)}</textarea><p class="soft">Không thấy nút Show transcript nghĩa là video không có phụ đề. Bạn chọn video khác nhé.</p></div>
    <div class="row"><button id="addb">${icon('play')}Thêm vào thư viện</button></div></form></details></div>${ket('joy', 0, 'cut')}</div></section><div class="wrap" id="lib"></div>`; lists(); showCheck() }
function study() {
  main.innerHTML = `<div class="wrap"><div class="tools"><button class="link" data-a="home">← Thư viện</button></div><div class="tools"><h2>${esc(cur.title)}</h2>${wayBar()}</div>
   <div class="study"><div class="left"><div class="screen" id="screen"></div><div class="now" id="now"></div></div><div class="side"><div id="box"></div><ol class="list" id="list">${cur.s.map((s, n) => `<li><button class="ln" data-a="line" data-i="${n}"><time>${mmss(s.a)}</time><span lang="en" class="${way === 'type' && hidden(n) ? 'soft' : ''}">${esc(rowText(n))}</span><b class="tags"></b></button></li>`).join('')}</ol></div></div></div>`; phraseBox(); paint(); show('auto') }
function show(b = 'smooth') { const l = $('list'), e = l?.querySelector('[aria-current]'); if (e && l.scrollHeight > l.clientHeight + 4) l.scrollTo({ top: e.offsetTop - l.offsetTop - l.clientHeight / 3, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : b }) }
const NOEAR = { 'not-allowed': 'Trình duyệt chưa cho nhận dạng giọng nói, nên chưa chấm được.', 'service-not-allowed': 'Trình duyệt này không cho nhận dạng giọng nói, nên chưa chấm được. Bạn thử Chrome hoặc Edge.', network: 'Chưa nối được dịch vụ nhận dạng giọng nói. Bạn kiểm tra mạng rồi ghi lại.', quiet: 'Máy chưa nghe ra chữ nào. Bạn nói to và gần micro hơn rồi ghi lại nhé.' };
function verdict(r) { if (marking) return '<div class="res"><p>Đang chấm…</p></div>'; if (!r) return SR ? '' : '<p class="soft" style="text-align:center;margin-top:12px">Trình duyệt này không chấm điểm được. Bạn mở bằng Chrome hoặc Edge trên máy tính nhé.</p>';
  if (r.none) return `<div class="res" style="grid-template-columns:1fr"><p>${NOEAR[r.none] || 'Chưa chấm được lần này. Bạn ghi lại nhé.'} Bản ghi âm vẫn được giữ.</p></div>`;
  const miss = r.words.filter(w => !w[1]).length, pct = Math.round(Math.abs(r.ratio - 1) * 100), pace = !r.ratio ? '' : r.ratio > 1.25 ? ` Nói chậm hơn bản gốc khoảng ${pct}%.` : r.ratio < .75 ? ` Nói nhanh hơn bản gốc khoảng ${pct}%.` : ' Nhịp sát bản gốc.';
  return `<div class="res" role="status"><b class="n">${r.score}</b><p>${miss ? `Có ${miss} từ thiếu hoặc nghe ra từ khác, tô hồng ở trên.` : 'Đủ hết các từ.'}${pace}</p><p class="soft">Máy nghe được: <span lang="en">${esc(r.said)}</span></p></div>` }
/* ---------- gõ chính tả: nghe, gõ lại, xem từ nào sót ---------- */
const sentence = (n, r) => { const s = cur.s[n]; return `<p class="t" lang="en">${s.t.split(' ').map((w, k) => `<button class="w${r?.words && !r.words[k]?.[1] ? ' no' : ''}${sel && k >= sel.a && k <= sel.b ? ' sel' : ''}${cur.p.some(q => q.n === n && k >= q.a && k <= q.b) ? ' kept' : ''}" data-a="w" data-k="${k}">${esc(w)}</button>`).join(' ')}</p>${sel ? `<form class="pick" id="pick"><b lang="en">${esc(cutW(s.t.split(' '), sel.a, sel.b))}</b><input id="mean" autocomplete="off" aria-label="Nghĩa của cụm" placeholder="Nghĩa (nên ghi)" value="${esc(meaning)}"><button>Lưu cụm</button><button type="button" class="link" data-a="unsel">Thôi</button></form>` : '<p class="soft hint">Bấm từ đầu rồi từ cuối của một cụm để lưu.</p>'}` };
let way = 'say'; try { const w = localStorage.getItem('sn-way'); if (['type', 'gap'].includes(w)) way = w } catch {}
const typed = new Map(), dict = n => { const k = recKey(n); if (!typed.has(k)) typed.set(k, { text: '', res: null, hint: false, open: false }); return typed.get(k) };
const wayBar = () => `<div class="way" role="group" aria-label="Cách luyện"><button data-a="way" data-w="say" aria-pressed="${way === 'say'}">${icon('speak')}Nói đuổi</button><button data-a="way" data-w="type" aria-pressed="${way === 'type'}">${icon('write')}Gõ chính tả</button><button data-a="way" data-w="gap" aria-pressed="${way === 'gap'}">${icon('chunks')}Điền từ</button></div>`;
/* Điền từ: ưu tiên cụm đã lưu và cụm gợi ý, rồi tới từ mang nghĩa; khoảng một phần tư câu */
const gaps = new Map(), SKIP = /^(the|and|that|this|with|have|from|they|them|then|than|were|been|will|would|could|should|your|you're|it's|that's|there|their|what|when|where|which|just|like|really|very|some|about|because|here|also|into|does|don't|didn't|i'm|yeah|okay|well)$/;
function blanks(n, seed) { const ws = cur.s[n].t.split(' '), w = ws.map(plainW), want = Math.max(1, Math.min(4, Math.round(w.length / 4))), rnd = k => { let h = 2166136261 ^ (seed * 7919 + n * 131 + k); h = Math.imul(h ^ (h >>> 13), 16777619); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const liked = [...cur.p, ...tips()].filter(x => x.n === n), pt = w.map((x, k) => !x ? -9 : rnd(k) + (liked.some(q => k >= q.a && k <= q.b) ? 1.1 : 0) + (x.length > 3 && !SKIP.test(x) ? 1 : 0));
  return w.map((_, k) => k).filter(k => pt[k] > -9).sort((x, y) => pt[y] - pt[x]).slice(0, want).sort((x, y) => x - y) }
const gap = n => { const k = recKey(n); if (!gaps.has(k)) gaps.set(k, { at: blanks(n, 0), seed: 0, val: {}, ok: null, score: null, open: false }); return gaps.get(k) };
const hidden = n => way === 'type' ? !dict(n).open : way === 'gap' ? !gap(n).open : false;
const rowText = n => !hidden(n) ? cur.s[n].t : way === 'type' ? 'Câu ' + (n + 1) : cur.s[n].t.split(' ').map((w, k) => gap(n).at.includes(k) ? '____' : w).join(' ');
const sameW = (x, y) => { const f = w => w.trim().split(/[\s-]+/).flatMap(bits).join(' '); return f(x) === f(y) };
function checkGaps() { const g = gap(i), ws = cur.s[i].t.split(' '); if (!g.at.some(k => g.val[k]?.trim())) return toast('Bạn điền ít nhất một chỗ trước nhé.'); g.ok = Object.fromEntries(g.at.map(k => [k, sameW(g.val[k] || '', ws[k])])); const n = g.at.filter(k => g.ok[k]).length;
  if (g.score == null) { g.score = Math.round(100 * n / g.at.length); cur.gp[i] = Math.max(cur.gp[i] || 0, g.score); save(cur) } if (n === g.at.length) g.open = true; paint(); if (!g.open) setTimeout(() => { const e = $('now')?.querySelector('.gapin.bad'); e?.focus({ preventScroll: true }); e?.select() }, 60) }
function gapHtml(n) { const g = gap(n), ws = cur.s[n].t.split(' '), last = n + 1 >= cur.s.length, right = g.ok ? g.at.filter(k => g.ok[k]).length : 0;
  const line = ws.map((w, k) => { if (!g.at.includes(k)) return esc(w); const [, a, m, z] = w.match(/^([^\p{L}\p{N}']*)(.*?)([^\p{L}\p{N}']*)$/u); return esc(a) + `<input class="gapin${g.ok ? g.ok[k] ? ' good' : ' bad' : ''}" id="g${k}" data-g="${k}" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Chỗ trống ${g.at.indexOf(k) + 1}" style="width:${Math.max(3, m.length) + 2}ch" value="${esc(g.val[k] || '')}">` + esc(z) }).join(' ');
  return `<p class="soft">Câu ${n + 1} trên ${cur.s.length}</p>${g.open ? sentence(n, g.ok && { words: ws.map((w, k) => [w, !g.at.includes(k) || g.ok[k]]) }) : `<p class="t gaps" lang="en">${line}</p><p class="soft hint">Nghe rồi điền ${g.at.length} chỗ trống. Nhớ tắt bộ gõ tiếng Việt.</p>`}
   <div class="keys ${g.open ? 'done heard' : ''}" role="group" aria-label="Nghe, kiểm tra, đi tiếp"><button class="rb" data-a="play">${playFace()}</button><button class="rb mic" data-a="check" ${g.open ? 'disabled' : ''}><i>${icon('check')}</i>Kiểm tra</button><button class="rb next" data-a="next" ${last ? 'disabled' : ''}><i>${icon('next')}</i>Câu tiếp</button></div>
   ${g.ok ? `<div class="res" role="status"><b class="n">${g.score}</b><p>${right === g.at.length ? 'Bạn điền đúng hết.' : `Đúng ${right} trên ${g.at.length} chỗ.${g.open ? '' : ' Nghe lại rồi sửa ô tô hồng nhé.'}`}</p><p class="soft">Điểm tính ở lần kiểm tra đầu.</p></div>` : ''}
   <div class="cmp">${g.open ? '' : '<button class="link" data-a="reveal">Xem đáp án</button>'}<button class="link" data-a="regap">Đổi chỗ trống</button></div>` }
function rows() { document.querySelectorAll('.ln').forEach((x, j) => { const h = hidden(j), e = x.children[1], sc = (way === 'type' ? cur.dc : way === 'gap' ? cur.gp : cur.sc)[j]; j === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); const tx = rowText(j); if (e.textContent !== tx) { e.textContent = tx; e.classList.toggle('soft', h && way === 'type') } x.querySelector('.tags').innerHTML = sc != null ? `<span title="Điểm cao nhất">${sc}</span>` : way === 'say' && cur.done.includes(j) ? `<i title="Đã ghi âm">${icon('check')}</i>` : '' }) }
function checkTyped() { const d = dict(i); if (!d.text.trim()) return toast('Bạn gõ câu vừa nghe trước nhé.'); const m = matchWords(cur.s[i].t, d.text); d.res = { words: m.words, score: Math.round(100 * Math.max(0, m.right - m.extra * .03)), extra: m.extra }; if (!d.open) { cur.dc[i] = Math.max(cur.dc[i] || 0, d.res.score); save(cur) } d.open = true; paint() }
function dictHtml(n) { const d = dict(n), s = cur.s[n], r = d.res, miss = r ? r.words.filter(w => !w[1]).length : 0, last = n + 1 >= cur.s.length;
  return `<p class="soft">Câu ${n + 1} trên ${cur.s.length}</p>${d.open ? sentence(n, r) : `<p class="t soft" lang="en">${d.hint ? s.t.split(' ').map(w => esc(w.replace(/([\p{L}\p{N}])([\p{L}\p{N}'’]*)/gu, (m, a, z) => a + '_'.repeat(z.length)))).join(' ') : `${s.t.split(' ').length} từ`}</p>`}
   <textarea id="dict" class="dict" lang="en" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Gõ câu bạn nghe được" placeholder="Nghe rồi gõ lại. Nhớ tắt bộ gõ tiếng Việt.">${esc(d.text)}</textarea>
   <div class="keys ${r ? 'done heard' : ''}" role="group" aria-label="Nghe, kiểm tra, đi tiếp"><button class="rb" data-a="play">${playFace()}</button><button class="rb mic" data-a="check"><i>${icon('check')}</i>Kiểm tra</button><button class="rb next" data-a="next" ${last ? 'disabled' : ''}><i>${icon('next')}</i>Câu tiếp</button></div>
   ${r ? `<div class="res" role="status"><b class="n">${r.score}</b><p>${miss ? `Có ${miss} từ sót hoặc sai, tô hồng ở trên.` : 'Bạn nghe đúng hết các từ.'}${r.extra ? ` Thừa ${r.extra} từ.` : ''}</p><p class="soft">Bạn gõ: <span lang="en">${esc(d.checked = d.text)}</span></p></div>` : ''}
   ${d.open ? '' : `<div class="cmp"><button class="link" data-a="hint">${d.hint ? 'Ẩn gợi ý' : 'Gợi ý chữ đầu'}</button><button class="link" data-a="reveal">Xem đáp án</button></div>`}` }
const toField = () => { if (way !== 'say') setTimeout(() => ($('dict') || $('now')?.querySelector('.gapin'))?.focus({ preventScroll: true }), 80) };
const playFace = () => `<i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Dừng' : 'Nghe câu'}`;
let phase = 0;
async function paint(p = 'câu gốc') { if (!cur || !$('now')) return; const me = ++phase, n = i, s = cur.s[n], k = recKey(n), b = await recGet(k); if (me !== phase || !cur || !$('now')) return;
  rows();
  const act = document.activeElement?.closest?.('#now') && document.activeElement, f = act && (act.id === 'mean' ? '#mean' : act.id === 'dict' ? '#dict' : act.dataset.g ? '#' + act.id : act.dataset.a === 'w' ? `[data-a="w"][data-k="${act.dataset.k}"]` : act.dataset.a ? `[data-a="${act.dataset.a}"]` : ''), last = i + 1 >= cur.s.length, r = results.get(k), hold = mr || arming || marking, tune = $('now').querySelector('.tune')?.open;
  if (way === 'gap') { const g = gap(n), sig = ['gap', k, g.open, g.seed, JSON.stringify(g.ok), sel?.a, sel?.b, cur.p.length].join(); if ($('now').dataset.sig === sig) { $('now').querySelector('[data-a=play]').innerHTML = playFace(); return } $('now').dataset.sig = sig; $('now').innerHTML = gapHtml(n); if (f) $('now').querySelector(f)?.focus({ preventScroll: true }); return }
  if (way === 'type') { const e = $('dict'), d = dict(n), sig = [k, d.open, d.hint, d.res?.score, sel?.a, sel?.b, cur.p.length].join();
    if (e && $('now').dataset.sig === sig && (!d.res || d.checked === d.text || document.activeElement === e && mode)) { $('now').querySelector('[data-a=play]').innerHTML = playFace(); return }
    const at = e?.selectionStart; $('now').dataset.sig = sig; $('now').innerHTML = dictHtml(n); if (f) { const x = $('now').querySelector(f); x?.focus({ preventScroll: true }); if (f === '#dict' && at != null) x.setSelectionRange(at, at) } return }
  $('now').dataset.sig = '';
  $('now').innerHTML = `<p class="soft">Câu ${i + 1} trên ${cur.s.length}</p>${sentence(n, mr ? null : r)}
   <div class="keys ${b && !mr ? 'done' : ''} ${heard ? 'heard' : ''}" role="group" aria-label="Nghe, ghi âm, đi tiếp"><button class="rb" data-a="play" ${hold ? 'disabled' : ''}><i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Dừng' : 'Nghe câu'}</button><button class="rb mic ${mr ? 'on' : ''}" data-a="rec" ${marking ? 'disabled' : ''}><i>${icon(mr ? 'stop' : 'speak')}</i>${mr ? 'Dừng ghi' : arming ? 'Đang mở…' : b ? 'Ghi lại' : 'Ghi âm'}</button><button class="rb next" data-a="next" ${hold || last ? 'disabled' : ''}><i>${icon('next')}</i>Câu tiếp</button></div>
   <div class="cmp"><button class="main ${mode === 'cmp' ? 'play' : ''}" data-a="cmp" ${b && !hold ? '' : 'disabled'}>${icon(mode === 'cmp' ? 'stop' : 'play')}${mode === 'cmp' ? 'Đang phát: ' + p : 'So sánh: câu gốc rồi giọng tôi'}</button><button class="alt" data-a="mine" ${b && !hold && mode !== 'cmp' ? '' : 'disabled'}>${icon('play')}Chỉ nghe giọng tôi</button><button class="alt" data-a="along" ${hold ? 'disabled' : ''}>${icon('speak')}Nói cùng lúc với video</button></div>${mr && withVideo ? '<p class="soft" style="text-align:center;margin-top:8px">Nên đeo tai nghe, để máy chỉ nghe giọng bạn.</p>' : ''}${verdict(r)}
   <details class="tune" ${tune ? 'open' : ''}><summary>Câu bị cắt sớm hoặc lẫn câu khác?</summary><div><button class="alt" data-a="t" data-k="a" data-d="-.4">Bắt đầu sớm hơn</button><button class="alt" data-a="t" data-k="a" data-d=".4">Bắt đầu trễ hơn</button><button class="alt" data-a="t" data-k="b" data-d="-.4">Dừng sớm hơn</button><button class="alt" data-a="t" data-k="b" data-d=".4">Dừng trễ hơn</button></div></details>`;
  if (f) $('now').querySelector(f)?.focus({ preventScroll: true }) }
function go(n) { if (mr || arming || marking) return toast('Đợi ghi và chấm xong câu này nhé.'); if (n < 0 || n >= cur.s.length) return; halt(); i = n; heard = false; sel = null; cur.last = n; save(cur); listenLine(); toField();
  setTimeout(() => { show(); const l = $('now')?.getBoundingClientRect(); if (l && (l.top < 0 || l.bottom > innerHeight)) $('now').scrollIntoView({ block: 'nearest' }) }, 60) }
const ACT = {
  home() { if (mr) mr.stop(); rev?.ear?.stop(); halt(); view = ''; rev = null; sel = null; cur = null; player = null; render(); scrollTo(0, 0) }, open: b => open(b.dataset.id),
  del(b) { const k = lib.findIndex(v => v.id === b.dataset.id), v = lib[k]; lib.splice(k, 1); localStorage.removeItem(KEY + v.id); render(); const t = setTimeout(() => recDrop(v.id), 9500); toast('Đã xóa khỏi thư viện.', 'Hoàn tác', () => { clearTimeout(t); lib.splice(k, 0, v); save(v); if (!cur) render() }) },
  drop() { const id = cur.id; ACT.home(); ACT.del({ dataset: { id } }) }, retry() { mount() },
  t(b) { const s = cur.s[i], k = b.dataset.k, v = Math.round((s[k] + +b.dataset.d) * 100) / 100; if (k === 'a' ? v < 0 || v > s.b - .5 : v < s.a + .5) return toast('Không chỉnh thêm được nữa.'); s[k] = v; save(cur); if (!mr && !arming) listenLine() },
  way(b) { if (b.dataset.w === way) return; if (mr || arming || marking) return toast('Đợi ghi và chấm xong câu này nhé.'); halt(); sel = null; way = b.dataset.w; try { localStorage.setItem('sn-way', way) } catch {} document.querySelectorAll('[data-a=way]').forEach(x => x.setAttribute('aria-pressed', x.dataset.w === way)); phraseBox(); paint(); toField() },
  check: () => way === 'gap' ? checkGaps() : checkTyped(), regap() { const g = gap(i), k = recKey(i), sd = g.seed + 1; gaps.set(k, { at: blanks(i, sd), seed: sd, val: {}, ok: null, score: null, open: false }); sel = null; paint(); toField() }, hint() { const d = dict(i); d.hint = !d.hint; paint() }, reveal() { if (way === 'gap') { const g = gap(i); g.open = true; g.score ??= 0; g.ok = Object.fromEntries(g.at.map(x => [x, sameW(g.val[x] || '', cur.s[i].t.split(' ')[x])])) } else dict(i).open = true; paint() },
  w: b => pickWord(+b.dataset.k), unsel() { sel = null; paint() }, pgo: b => go(+b.dataset.n),
  padd(b) { const x = tips().find(q => q.n === +b.dataset.n && q.a === +b.dataset.k); if (x && keepPhrase(x, x.m)) { save(cur); phraseBox(); paint() } },
  pdel(b) { const [p] = cur.p.splice(+b.dataset.k, 1), v = cur; save(v); phraseBox(); paint(); toast('Đã bỏ cụm này.', 'Hoàn tác', () => { v.p.push(p); save(v); if (cur === v) { phraseBox(); paint() } }) },
  ask() { navigator.clipboard.writeText(askText()).then(() => toast('Đã chép. Bạn dán vào Claude nhé.'), () => toast('Trình duyệt chưa cho chép. Bạn bấm lại nhé.')) }, ptake: takePaste,
  review: startReview, say: sayIt, rnext() { halt(); rev.at++; card(); scrollTo(0, 0) }, forgot() { rev.ear?.stop(); rev.ear = null; rev.res = null; settle(false) }, knew() { rev.st === 'ask' ? settle(true) : roundDone(true) },
  orig: original,
  line: b => go(+b.dataset.i), play() { if (mode === 'play') { halt(); return paint() } listenLine() }, rec: () => record(), along: together, next: () => go(i + 1), cmp: compare, backup, pick: () => $('file').click(),
  async mine() { halt(); paint(); const b = await recGet(recKey(i)); if (b) playMine(b) } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a]?.(b) });
let lookT; document.addEventListener('input', e => { if (e.target.dataset?.g && cur) gap(i).val[e.target.dataset.g] = e.target.value; if (e.target.id === 'dict' && cur) dict(i).text = e.target.value; if (e.target.id === 'mean') meaning = e.target.value; if (e.target.id in draft) { draft[e.target.id] = e.target.value; if (e.target.id === 'link') { const id = ytId(draft.link); $('s1').innerHTML = step1(id); showCheck(); clearTimeout(lookT); if (id) lookT = setTimeout(look, 300, id) } } });
document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) restore(e.target.files[0]) });
document.addEventListener('keydown', e => { if (e.target.dataset?.g && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (e.ctrlKey || e.metaKey) return listenLine(); const g = gap(i), nx = g.at.find(k => !g.val[k]?.trim()); return nx != null && !g.ok ? $('g' + nx).focus() : checkGaps() } if (e.target.id !== 'dict' || e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const d = dict(i); if (e.ctrlKey || e.metaKey) return listenLine(); if (d.res && d.checked === d.text) { if (i + 1 < cur.s.length) go(i + 1) } else checkTyped() });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'pick') return add(); if (!sel) return; const x = { n: i, ...sel, t: cutW(cur.s[i].t.split(' '), sel.a, sel.b) }, ok = keepPhrase(x, $('mean').value); sel = null; meaning = ''; save(cur); phraseBox(); paint(); toast(ok ? 'Đã lưu “' + x.t + '”.' : 'Cụm này đã lưu rồi.') });
render();
