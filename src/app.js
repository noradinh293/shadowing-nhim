/* Shadowing Nhím, trang tĩnh: không có máy chủ, mọi thứ lưu trong trình duyệt này. */
const $ = id => document.getElementById(id), main = $('main'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
let cur = null, i = 0, msg = '', draft = { link: '', text: '' }, check = null;
let toastT; function toast(t, label, fn) { const e = $('toast'); e.textContent = t; if (fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { e.hidden = true; fn() }; e.append(b) } e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, fn ? 9000 : 6000) }

/* ---------- thư viện: mỗi video một mục trong localStorage ---------- */
const KEY = 'sn-v-', okV = v => v && ytId(v.id) === v.id && Array.isArray(v.s) && v.s.length && v.s.every(s => typeof s?.t === 'string' && Number.isFinite(s.a) && Number.isFinite(s.b));
const tidy = v => ({ id: v.id, title: String(v.title || 'Video YouTube').slice(0, 200), at: +v.at || 0, last: +v.last || 0, done: Array.isArray(v.done) ? v.done.filter(Number.isInteger) : [], sc: v.sc && typeof v.sc === 'object' ? Object.fromEntries(Object.entries(v.sc).filter(([k, n]) => /^\d+$/.test(k) && Number.isFinite(n))) : {}, s: v.s.map(s => ({ t: s.t, a: s.a, b: s.b })) });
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
  const p = new yt.Player(d, { width: '100%', height: '100%', videoId: v.id, playerVars: { playsinline: 1, rel: 0, start: Math.floor(v.s[i].a), origin: location.origin }, events: { onError: e => { if (cur === v) screenMsg({ 100: 'GONE', 101: 'EMBED', 150: 'EMBED', 153: 'REF' }[e.data] || 'PLAY') }, onReady: () => { if (cur === v) player = p } } }) }
function screenMsg(k) { const w = WHY[k]; halt(); player = null; paint(); const box = $('screen'); if (!box) return;
  box.innerHTML = `<div class="err"><p><b>${w[0]}</b></p><p>${w[1]}</p><div class="row">${['EMBED', 'GONE'].includes(k) ? '<button data-a="home">Về thư viện</button><button class="alt" data-a="drop">Xóa video này</button>' : '<button data-a="retry">Thử lại</button>'}</div></div>` }
function stopLine() { clearInterval(watch); watch = 0; const f = ended; ended = null; f?.(false) }
function halt() { turn++; mode = ''; stopLine(); try { player?.pauseVideo?.() } catch {} voice?.pause(); voice = null }
function playLine(n = i) {                                       // phát đúng một câu; true nếu phát tới hết câu
  if (!player) { toast('Video đang tải, bạn đợi một chút nhé.'); return Promise.resolve(false) }
  const s = cur.s[n], p = player; p.seekTo(s.a, true); p.playVideo(); let seen = false;
  return new Promise(ok => { ended = ok; const t0 = Date.now(); watch = setInterval(() => {
    const t = p.getCurrentTime?.() ?? 0, st = p.getPlayerState?.(); if (st === 1 && t >= s.a - .6 && t < s.b) seen = true;
    if (seen && (t >= s.b || st === 0)) { p.pauseVideo(); clearInterval(watch); watch = 0; ended = null; ok(true) }
    else if (seen && (t < s.a - 2 || st === 2) || Date.now() - t0 > 120000) stopLine() }, 40) }) }

/* ---------- ghi âm, chấm điểm, so sánh ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let mr = null, ear = null, voice = null, mode = '', turn = 0, arming = false, heard = false, marking = false, results = new Map(), noEar = '';
async function record() {
  if (mr) return mr.stop(); if (arming || marking) return; if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('Trình duyệt này không ghi âm được. Bạn mở trang bằng Chrome hoặc Edge nhé.');
  halt(); arming = true; paint(); let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { arming = false; paint(); return toast(e?.name === 'NotFoundError' ? 'Máy chưa thấy micro nào. Bạn cắm hoặc bật micro rồi thử lại.' : 'Trang chưa được dùng micro. Bấm biểu tượng cạnh địa chỉ trang rồi cho phép Micro.') }
  arming = false; if (!cur) return st.getTracks().forEach(t => t.stop());
  const k = recKey(i), n = i, v = cur, parts = []; mr = new MediaRecorder(st); mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const listen = hearing();
  mr.onstop = async () => { const b = new Blob(parts, { type: mr.mimeType }); mr = null; st.getTracks().forEach(t => t.stop());
    if (b.size < 400) { listen?.stop(); toast('Chưa thu được tiếng nào. Bạn ghi lại nhé.'); return paint() }
    recs.set(k, b); recPut(k, b); if (!v.done.includes(n)) v.done.push(n); results.delete(k); heard = false; marking = !!listen; save(v); paint();
    if (!listen) return; const said = await listen.stop(), mine = await spoken(b); marking = false;
    if (said) { const s = v.s[n], r = grade(s.t, said, mine, Math.max(.5, s.b - s.a - .7)); r.said = said; results.set(k, r); v.sc[n] = Math.max(v.sc[n] || 0, r.score); save(v) } else results.set(k, { none: noEar || 'quiet' });
    paint() };
  mr.start(); paint() }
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
  const v = { id, title: (c.title || s[0].t).slice(0, 200), at: Date.now(), last: 0, done: [], sc: {}, s }; lib.unshift(v); save(v); navigator.storage?.persist?.().catch(() => {}); msg = ''; draft = { link: '', text: '' }; open(id) }

/* ---------- sao lưu: một file .json, không gồm bản ghi âm ---------- */
function backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'shadowing-nhim', videos: lib })], { type: 'application/json' })); const d = new Date(); a.download = `shadowing-nhim-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
async function restore(f) { let l; try { l = JSON.parse(await f.text()).videos.filter(okV).map(tidy) } catch { l = [] } if (!l.length) return toast('File này không phải bản sao lưu của trang.');
  let n = 0; for (const v of l) { const o = lib.find(x => x.id === v.id); if (o) { v.done.forEach(k => o.done.includes(k) || o.done.push(k)); for (const k in v.sc) o.sc[k] = Math.max(o.sc[k] || 0, v.sc[k]); save(o) } else if (save(v)) { lib.push(v); n++ } } lib.sort((a, b) => b.at - a.at); render(); toast(n ? `Đã thêm ${n} video từ bản sao lưu.` : 'Các video này đã có sẵn. Mình đã gộp tiến độ.') }

/* ---------- màn hình ---------- */
function open(id) { halt(); cur = lib.find(v => v.id === id); if (!cur) return; i = Math.max(0, Math.min(cur.last, cur.s.length - 1)); heard = false; render(); scrollTo(0, 0); mount() }
const avg = v => { const l = Object.values(v.sc); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null };
function lists() { const e = $('lib'); if (!e) return;
  e.innerHTML = `<h2>Thư viện của bạn${lib.length ? ` (${lib.length})` : ''}</h2>` + (lib.length ? `<div class="lib">${lib.map(v => `<article class="vid"><button class="cap" data-a="open" data-id="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy"><div class="tx"><h3>${esc(v.title)}</h3><div class="bar"><i style="width:${Math.round(100 * v.done.length / v.s.length)}%"></i></div></div></button><div></div><div class="ft"><span class="soft">${v.done.length} trên ${v.s.length} câu${avg(v) == null ? '' : `, điểm ${avg(v)}`}</span><button class="link" data-a="del" data-id="${v.id}" aria-label="Xóa ${esc(v.title)}">Xóa</button></div></article>`).join('')}</div>` : '<div class="empty"><p><b>Chưa có video nào</b></p><p class="soft">Thêm video đầu tiên ở trên. Video 3 đến 10 phút, một người nói rõ là dễ luyện nhất.</p></div>') +
  `<div class="foot"><h2>Sao lưu</h2><p class="soft">Thư viện và điểm chỉ nằm trong trình duyệt này. Tải file sao lưu để giữ lại hoặc chuyển sang máy khác. File không gồm bản ghi âm.</p><div class="row">${lib.length ? '<button class="alt" data-a="backup">Tải file sao lưu</button>' : ''}<button class="alt" data-a="pick">Mở file sao lưu</button><input type="file" id="file" accept=".json,application/json" hidden></div></div>` }
const step1 = id => id ? `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Mở video này trên YouTube</a>.` : 'Mở video trên YouTube.';
function render() {
  $('brand').innerHTML = ket('hi', 0) + '<span>Shadowing Nhím</span>'; if (cur) return study(); const w = WHY[msg];
  main.innerHTML = `<section class="cover"><div class="hero"><div><h1 class="word">Dán vào, nhại theo</h1><p>Chọn video YouTube bạn thích. Trang tách lời thoại thành từng câu để bạn nghe, nhại và xem điểm.</p>
    <details ${lib.length && !w && !draft.link && !draft.text ? '' : 'open'}><summary>${icon('play')}Thêm video mới</summary><form class="add" id="add" novalidate>${w ? `<div class="msg bad" role="alert" style="margin:0 0 16px"><p><b>${w[0]}</b></p><p>${w[1]}</p></div>` : ''}
    <div class="fld"><label for="link">Link YouTube</label><input id="link" type="text" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/watch?v=…" value="${esc(draft.link)}"><p id="chk" class="chk" role="status"></p></div>
    <div class="fld"><label for="text">Lời thoại của video</label><ol><li id="s1">${step1(ytId(draft.link))}</li><li>Dưới video, mở phần mô tả rồi bấm <b>Show transcript</b> (Hiện bản chép lời).</li><li>Bôi đen cả bản chép lời, gồm cột giờ, bấm Ctrl+C, rồi dán vào ô này.</li></ol><textarea id="text" lang="en" spellcheck="false" placeholder="0:01&#10;So here is the thing…">${esc(draft.text)}</textarea><p class="soft">Không thấy nút Show transcript nghĩa là video không có phụ đề. Bạn chọn video khác nhé.</p></div>
    <div class="row"><button id="addb">${icon('play')}Thêm vào thư viện</button></div></form></details></div>${ket('joy', 0, 'cut')}</div></section><div class="wrap" id="lib"></div>`; lists(); showCheck() }
function study() {
  main.innerHTML = `<div class="wrap"><div class="tools"><button class="link" data-a="home">← Thư viện</button></div><h2 style="margin-bottom:14px">${esc(cur.title)}</h2>
   <div class="study"><div class="left"><div class="screen" id="screen"></div><div class="now" id="now"></div></div><ol class="list" id="list">${cur.s.map((s, n) => `<li><button class="ln" data-a="line" data-i="${n}"><time>${mmss(s.a)}</time><span lang="en">${esc(s.t)}</span><b class="tags"></b></button></li>`).join('')}</ol></div></div>`; paint(); show('auto') }
function show(b = 'smooth') { const l = $('list'), e = l?.querySelector('[aria-current]'); if (e && l.scrollHeight > l.clientHeight + 4) l.scrollTo({ top: e.offsetTop - l.offsetTop - l.clientHeight / 3, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : b }) }
const NOEAR = { 'not-allowed': 'Trình duyệt chưa cho nhận dạng giọng nói, nên chưa chấm được.', 'service-not-allowed': 'Trình duyệt này không cho nhận dạng giọng nói, nên chưa chấm được. Bạn thử Chrome hoặc Edge.', network: 'Chưa nối được dịch vụ nhận dạng giọng nói. Bạn kiểm tra mạng rồi ghi lại.', quiet: 'Máy chưa nghe ra chữ nào. Bạn nói to và gần micro hơn rồi ghi lại nhé.' };
function verdict(r) { if (marking) return '<div class="res"><p>Đang chấm…</p></div>'; if (!r) return SR ? '' : '<p class="soft" style="text-align:center;margin-top:12px">Trình duyệt này không chấm điểm được. Bạn mở bằng Chrome hoặc Edge trên máy tính nhé.</p>';
  if (r.none) return `<div class="res" style="grid-template-columns:1fr"><p>${NOEAR[r.none] || 'Chưa chấm được lần này. Bạn ghi lại nhé.'} Bản ghi âm vẫn được giữ.</p></div>`;
  const miss = r.words.filter(w => !w[1]).length, pct = Math.round(Math.abs(r.ratio - 1) * 100), pace = !r.ratio ? '' : r.ratio > 1.25 ? ` Nói chậm hơn bản gốc khoảng ${pct}%.` : r.ratio < .75 ? ` Nói nhanh hơn bản gốc khoảng ${pct}%.` : ' Nhịp sát bản gốc.';
  return `<div class="res" role="status"><b class="n">${r.score}</b><p>${miss ? `Có ${miss} từ thiếu hoặc nghe ra từ khác, tô hồng ở trên.` : 'Đủ hết các từ.'}${pace}</p><p class="soft">Máy nghe được: <span lang="en">${esc(r.said)}</span></p></div>` }
let phase = 0;
async function paint(p = 'câu gốc') { if (!cur || !$('now')) return; const me = ++phase, n = i, s = cur.s[n], k = recKey(n), b = await recGet(k); if (me !== phase || !cur || !$('now')) return;
  document.querySelectorAll('.ln').forEach((x, j) => { j === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); x.querySelector('.tags').innerHTML = cur.sc[j] != null ? `<span title="Điểm cao nhất">${cur.sc[j]}</span>` : cur.done.includes(j) ? `<i title="Đã ghi âm">${icon('check')}</i>` : '' });
  const f = document.activeElement?.closest?.('#now') && document.activeElement.dataset.a, last = i + 1 >= cur.s.length, r = results.get(k), hold = mr || arming || marking, tune = $('now').querySelector('.tune')?.open;
  $('now').innerHTML = `<p class="soft">Câu ${i + 1} trên ${cur.s.length}</p><p class="t" lang="en">${r?.words && !mr ? r.words.map(([w, ok]) => ok ? esc(w) : `<span class="no">${esc(w)}</span>`).join(' ') : esc(s.t)}</p>
   <div class="keys ${b && !mr ? 'done' : ''} ${heard ? 'heard' : ''}" role="group" aria-label="Nghe, ghi âm, đi tiếp"><button class="rb" data-a="play" ${hold ? 'disabled' : ''}><i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Dừng' : 'Nghe câu'}</button><button class="rb mic ${mr ? 'on' : ''}" data-a="rec" ${marking ? 'disabled' : ''}><i>${icon(mr ? 'stop' : 'speak')}</i>${mr ? 'Dừng ghi' : arming ? 'Đang mở…' : b ? 'Ghi lại' : 'Ghi âm'}</button><button class="rb next" data-a="next" ${hold || last ? 'disabled' : ''}><i>${icon('next')}</i>Câu tiếp</button></div>
   <div class="cmp"><button class="main ${mode === 'cmp' ? 'play' : ''}" data-a="cmp" ${b && !hold ? '' : 'disabled'}>${icon(mode === 'cmp' ? 'stop' : 'play')}${mode === 'cmp' ? 'Đang phát: ' + p : 'So sánh: câu gốc rồi giọng tôi'}</button><button class="alt" data-a="mine" ${b && !hold && mode !== 'cmp' ? '' : 'disabled'}>${icon('play')}Chỉ nghe giọng tôi</button></div>${verdict(r)}
   <details class="tune" ${tune ? 'open' : ''}><summary>Câu bị cắt sớm hoặc lẫn câu khác?</summary><div><button class="alt" data-a="t" data-k="a" data-d="-.4">Bắt đầu sớm hơn</button><button class="alt" data-a="t" data-k="a" data-d=".4">Bắt đầu trễ hơn</button><button class="alt" data-a="t" data-k="b" data-d="-.4">Dừng sớm hơn</button><button class="alt" data-a="t" data-k="b" data-d=".4">Dừng trễ hơn</button></div></details>`;
  if (f) $('now').querySelector(`[data-a="${f}"]`)?.focus() }
function go(n) { if (mr || arming || marking) return toast('Đợi ghi và chấm xong câu này nhé.'); if (n < 0 || n >= cur.s.length) return; halt(); i = n; heard = false; cur.last = n; save(cur); listenLine();
  setTimeout(() => { show(); const l = $('now')?.getBoundingClientRect(); if (l && (l.top < 0 || l.bottom > innerHeight)) $('now').scrollIntoView({ block: 'nearest' }) }, 60) }
const ACT = {
  home() { if (mr) mr.stop(); halt(); cur = null; player = null; render(); scrollTo(0, 0) }, open: b => open(b.dataset.id),
  del(b) { const k = lib.findIndex(v => v.id === b.dataset.id), v = lib[k]; lib.splice(k, 1); localStorage.removeItem(KEY + v.id); render(); const t = setTimeout(() => recDrop(v.id), 9500); toast('Đã xóa khỏi thư viện.', 'Hoàn tác', () => { clearTimeout(t); lib.splice(k, 0, v); save(v); if (!cur) render() }) },
  drop() { const id = cur.id; ACT.home(); ACT.del({ dataset: { id } }) }, retry() { mount() },
  t(b) { const s = cur.s[i], k = b.dataset.k, v = Math.round((s[k] + +b.dataset.d) * 100) / 100; if (k === 'a' ? v < 0 || v > s.b - .5 : v < s.a + .5) return toast('Không chỉnh thêm được nữa.'); s[k] = v; save(cur); if (!mr && !arming) listenLine() },
  line: b => go(+b.dataset.i), play() { if (mode === 'play') { halt(); return paint() } listenLine() }, rec: record, next: () => go(i + 1), cmp: compare, backup, pick: () => $('file').click(),
  async mine() { halt(); paint(); const b = await recGet(recKey(i)); if (b) playMine(b) } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a]?.(b) });
let lookT; document.addEventListener('input', e => { if (e.target.id in draft) { draft[e.target.id] = e.target.value; if (e.target.id === 'link') { const id = ytId(draft.link); $('s1').innerHTML = step1(id); showCheck(); clearTimeout(lookT); if (id) lookT = setTimeout(look, 300, id) } } });
document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) restore(e.target.files[0]) });
document.addEventListener('submit', e => { e.preventDefault(); add() });
render();
