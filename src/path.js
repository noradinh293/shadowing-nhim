/* Luyện theo đoạn: 3 đến 5 câu liền nhau, 5 bước. Hiểu trước, nói sau; có chữ trước, che chữ sau; khoảng 5 lượt là đủ.
   Dựa trên Kadota & Tamai (2004), Shiki và cộng sự (2010), Hamada (2018). v.sg[câu đầu đoạn] = { a: điểm có chữ, z: điểm che chữ cao nhất, at: ngày } */
const STEPS = ['Listen', 'Whisper', 'Shadow', 'Fix', 'Blind'];
let seg = null;
function parts(v) { const out = []; let a = 0; for (let k = 0; k < v.s.length; k++) if (k - a >= 4 || v.s[k].b - v.s[a].a >= 22 || k === v.s.length - 1) { out.push([a, k]); a = k + 1 }
  const z = out.at(-1), y = out.at(-2); if (y && z[0] === z[1] && v.s[z[1]].b - v.s[y[0]].a < 35) { y[1] = z[1]; out.pop() } return out }
const partsDone = v => parts(v).filter(([a]) => v.sg[a]?.z != null).length;
const nextPart = v => { const l = parts(v), k = l.findIndex(([a]) => v.sg[a]?.z == null); return k < 0 ? 0 : k };
function segAt(k, step = 1) { const [a, b] = parts(cur)[k]; seg = { k, a, b, step, seen: false, ran: false, rate: null, r3: null, r5: null, fix: [], f: 0, fr: null, ear: null, wait: false, why: '' }; i = a; sel = null; cur.last = a; save(cur) }
const segOf = n => parts(cur).findIndex(([a, b]) => n >= a && n <= b);
const segText = () => cur.s.slice(seg.a, seg.b + 1).map(s => s.t).join(' ');
const segKey = () => recKey('g' + seg.a);
/* che chữ ở lượt nghe đầu và lượt nói cuối */
const segBlind = () => seg.step === 1 ? !seg.seen : seg.step === 5 ? !seg.r5 : false;
const segRate = () => seg.rate ?? (seg.step === 2 ? .75 : 1);
const segBusy = () => mr || arming || marking || seg.ear || seg.wait;
function stepTo(n) { if (segBusy()) return toast('Finish this recording first.'); halt(); vi = null; sel = null; seg.step = n; seg.ran = false; seg.rate = null; seg.why = ''; i = seg.a; if (n === 5) seg.r5 = null; if ($('box')) $('box').innerHTML = '';
  if (n === 4) { seg.fix = seg.r3?.words ? hard(seg.r3) : []; seg.f = 0; seg.fr = null; if (seg.fix.length) { i = seg.fix[0]; listenLine() } } segPaint(); phraseBox(); segShow() }
/* tối đa ba câu thiếu nhiều từ nhất ở bước 3 */
function hard(r) { let k = 0; const l = []; for (let n = seg.a; n <= seg.b; n++) { const c = cur.s[n].t.split(' ').length, w = r.words.slice(k, k += c), miss = w.filter(x => !x[1]).length / c; if (miss > .15) l.push([n, miss]) } return l.sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]).sort((x, y) => x - y) }
const segShow = () => setTimeout(() => { show(); const e = $('now'), l = e?.getBoundingClientRect(); if (l && (l.top < 0 || l.bottom > innerHeight)) e.scrollIntoView({ block: 'nearest' }) }, 60);
async function segPlay(m) { if (mode === m) { halt(); return segPaint() } if (!player) return toast('The video is still loading.'); halt(); mode = m; const me = turn; segPaint(); const ok = await playLine(seg.a, segRate(), seg.b); if (me !== turn) return; mode = '';
  if (ok && seg.step === 1 && m === 'play' && !seg.seen) { seg.seen = true; phraseBox() } if (ok && m === 'soft') seg.ran = true; segPaint() }
/* bước 3 và 5: vừa phát vừa ghi, hết đoạn thì tự dừng và chấm */
async function segSay() {
  if (mr) { seg.cut = true; return mr.stop() } if (seg.step === 2) return segPlay('soft'); if (seg.step === 4) return fixSay(); if (segBusy()) return; if (!player) return toast('The video is still loading.');
  halt(); arming = true; segPaint(); const st = await openMic(); arming = false; if (!st) return segPaint(); if (!cur || way !== 'seg') return st.getTracks().forEach(t => t.stop());
  const g = seg, v = cur, k = segKey(), bits = [], m = mr = new MediaRecorder(st), listen = hearing(); g.cut = false; g.why = ''; m.ondataavailable = e => e.data.size && bits.push(e.data);
  m.onstop = async () => { halt(); mr = null; st.getTracks().forEach(t => t.stop()); const b = new Blob(bits, { type: m.mimeType }), here = () => cur === v && seg === g;
    if (g.cut) { listen?.stop(); if (here()) { g.why = 'Stopped early, so there is no score.'; segPaint() } return }
    recs.set(k, b); recPut(k, b); g.ran = true; for (let n = g.a; n <= g.b; n++) if (!v.done.includes(n)) v.done.push(n); marking = !!listen; if (here()) segPaint(); const said = listen ? await listen.stop() : ''; marking = false;
    const w = said && matchWords(v.s.slice(g.a, g.b + 1).map(s => s.t).join(' '), said), r = w ? { words: w.words, score: Math.round(100 * Math.max(0, w.right - Math.max(0, w.extra - 2) * .02)) } : { none: listen ? noEar || 'quiet' : 'nosr' }, o = v.sg[g.a] ??= {};
    if (g.step === 3) { g.r3 = r; if (w) o.a ??= r.score } else { g.r5 = r; if (w || !listen) { o.z = Math.max(o.z || 0, w ? r.score : 0); o.at = today() } } save(v); if (here()) { segPaint(); phraseBox(); segShow() } };
  m.start(); segPaint(); const me = turn; const ok = await playLine(g.a, segRate(), g.b); if (me === turn && mr === m) { if (!ok) g.cut = true; setTimeout(() => mr === m && m.stop(), ok ? 900 : 0) } }
/* bước 4: nghe từng câu khó rồi nói lại */
async function fixSay() { const g = seg; if (g.wait) return; if (!g.ear) { halt(); g.ear = hearing(); if (!g.ear) g.ran = true; return segPaint() }
  const h = g.ear, n = i; g.ear = null; g.wait = true; segPaint(); const said = await h.stop(); g.wait = false; if (seg !== g || i !== n) return; g.ran = true; if (said) { const m = matchWords(cur.s[n].t, said); g.fr = { words: m.words, said, ok: m.right >= .85 } } else { g.fr = null; toast(NOEAR[noEar] || NOEAR.quiet) } segPaint() }
function segNext() { if (seg.step === 4 && seg.f + 1 < seg.fix.length) { halt(); seg.f++; seg.fr = null; seg.ran = false; sel = null; i = seg.fix[seg.f]; segPaint(); return listenLine() }
  if (seg.step === 3 && !(seg.r3?.words && hard(seg.r3).length)) { if (seg.r3?.words) toast('Nothing to fix. On to Blind.'); return stepTo(5) } if (seg.step < 5) return stepTo(seg.step + 1);
  if (seg.k + 1 >= parts(cur).length) { i = 0; ACT.way({ dataset: { w: 'all' } }); return scrollTo(0, 0) } halt(); segAt(seg.k + 1); segPaint(); phraseBox(); segShow() }
async function segCompare() { if (mode === 'cmp') { halt(); return segPaint() } if (segBusy()) return; halt(); const me = turn, b = await recGet(segKey()); if (!b || me !== turn) return; mode = 'cmp'; segPaint(); const ok = await playLine(seg.a, 1, seg.b); if (me !== turn) return; if (ok) { await playMine(b); if (me !== turn) return } mode = ''; segPaint() }
/* tô câu đang phát */
function segMark(t) { if (way !== 'seg' || !cur) return; let n = -1; for (let k = seg.a; k <= seg.b; k++) if (t >= cur.s[k].a - .1) n = k; const on = mode || mr ? n : -1; document.querySelectorAll('.sl').forEach(e => { const y = +e.dataset.n === on; if (e.classList.contains('now-on') !== y) e.classList.toggle('now-on', y) }) }
function segPaint() { const e = $('now'); if (!e || !cur || way !== 'seg') return; ++phase; rows(); const g = seg, s = g.step, l = parts(cur), on = mr || g.ear, hold = segBusy(), r = s === 3 ? g.r3 : s === 5 ? g.r5 : null, n = i, blind = segBlind(), f = document.activeElement?.closest?.('#now') && document.activeElement.dataset.a, last = g.k + 1 >= l.length;
  const words = (k, off, w) => ckWrap(k, lineW(k).map((x, q) => wbtn(k, q, x, w && !w[off + q]?.[1])));
  let off = 0; const all = () => cur.s.slice(g.a, g.b + 1).map((x, q) => { const h = `<span class="sl" data-n="${g.a + q}">${words(g.a + q, off, on ? null : r?.words)}</span>`; off += x.t.split(' ').length; return h }).join(' ');
  const tell = [,
    g.seen ? 'Read it. Look up anything new.' : 'Listen once for the main idea.',
    'Whisper along. Follow the rhythm.',
    'Headphones on. Speak just behind the video.',
    g.fix.length ? `Hard sentence ${g.f + 1} of ${g.fix.length}` : 'Nothing to fix.',
    g.r5 ? '' : 'No text. Follow the voice.'][s];
  const body = s === 4 ? g.fix.length ? `<p class="t" lang="en">${words(n, 0, g.fr?.words)}</p>` : '' : blind ? `<p class="t soft veil">${g.b - g.a + 1} sentence${g.b > g.a ? 's' : ''}, ${Math.round(cur.s[g.b].b - cur.s[g.a].a)} s</p>` : `<p class="t pass" lang="en">${all()}</p>`;
  const pick = blind ? '' : pickBox(true);
  const can = s === 1 ? g.seen : s === 4 ? !g.fix.length || g.ran : g.ran, up = s === 5 && r?.words && g.r3?.words ? r.score - g.r3.score : null;
  const res = marking ? '<div class="res"><p>Scoring…</p></div>' : g.why ? `<p class="soft say">${g.why}</p>` : s === 4 && g.fr ? `<p class="say" role="status"><b>${g.fr.ok ? 'Good.' : 'Some words are missing. Try again.'}</b></p>` : !r || on ? '' : r.none ? `<p class="soft say">${r.none === 'nosr' ? 'No scoring in this browser. Compare your voice instead.' : (NOEAR[r.none] || 'Not scored.') + ' Your recording is saved.'}</p>`
    : `<div class="res" role="status"><b class="n">${r.score}</b><p>${up == null ? r.words.filter(w => w[1]).length + ' of ' + r.words.length + ' words heard.' : up > 0 ? `+${up} compared with text.` : up === 0 ? 'Same score as with text.' : `${up} compared with text. That is normal.`}</p></div>`;
  const mic = s === 1 ? 'Speak' : mr || g.ear ? 'Stop' : arming ? 'Starting…' : marking || g.wait ? 'Scoring…' : s === 2 ? mode === 'soft' ? 'Stop' : 'Whisper' : s === 4 ? 'Speak' : r ? 'Try again' : 'Speak';
  e.dataset.sig = ''; e.innerHTML = `<ol class="steps">${STEPS.map((x, q) => `<li><button data-a="step" data-n="${q + 1}" class="${q + 1 < s ? 'past' : ''}" ${q + 1 === s ? 'aria-current="step"' : ''} aria-label="Step ${q + 1}: ${x}"><i>${q + 1}</i><span>${x}</span></button></li>`).join('')}</ol>
   <p class="soft">Passage ${g.k + 1} of ${l.length}</p>${tell ? `<p class="tell">${tell}</p>` : ''}${body}${pick}${s === 4 ? g.fix.length ? viBox(n) : '' : viBox(g.a, g.b)}
   <div class="keys ${can && (s < 5 || r) ? 'done heard' : ''}" role="group" aria-label="Listen, speak, next"><button class="rb" data-a="${s === 4 ? 'play' : 'splay'}" ${hold || s === 4 && !g.fix.length ? 'disabled' : ''}><i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Stop' : s === 4 ? 'Listen' : 'Listen'}</button><button class="rb mic ${on || mode === 'soft' ? 'on' : ''}" data-a="ssay" ${s === 1 || marking || arming || g.wait || s === 4 && !g.fix.length ? 'disabled' : ''}><i>${icon(on || mode === 'soft' ? 'stop' : 'speak')}</i>${mic}</button><button class="rb next" data-a="snext" ${can && !hold ? '' : 'disabled'}><i>${icon('next')}</i>${s === 4 && g.f + 1 < g.fix.length ? 'Next' : s < 5 ? 'Next step' : last ? 'Full video' : 'Next passage'}</button></div>${res}
   <div class="cmp">${(s === 3 || s === 5) && r && !on ? `<button class="main ${mode === 'cmp' ? 'play' : ''}" data-a="scmp" ${hold ? 'disabled' : ''}>${icon(mode === 'cmp' ? 'stop' : 'play')}${mode === 'cmp' ? 'Stop' : 'Compare'}</button>` : ''}${s === 4 || hold ? '' : `<button class="link" data-a="srate" aria-pressed="${segRate() !== 1}">Slow</button>`}${s === 1 && !g.seen ? '<button class="link" data-a="sseen">Show text</button>' : ''}</div>`;
  if (f) e.querySelector(`[data-a="${f}"]`)?.focus({ preventScroll: true }) }
