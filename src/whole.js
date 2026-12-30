/* Cả video: nói song song từ đầu tới cuối, ba vòng: đủ chữ, còn chữ đầu mỗi cụm, che hết (blind shadowing).
   Dừng lúc nào cũng được chấm tới câu cuối đã nói trọn. v.al[vòng] = { z: điểm, a, b: câu đầu và cuối } của lần tốt nhất */
const ROUNDS = ['Script', 'Cues', 'Blind'];
let all = null;
const allNext = v => [1, 2, 3].find(r => !v.al[r]) || 3, allBusy = () => mr || arming || marking;
function allOpen(r) { all = { r: r || allNext(cur), rate: 1, from: 0, to: -1, res: null, cut: false }; i = Math.min(i, cur.s.length - 1) }
/* sau khi chấm, chữ của phần vừa nói hiện lại để xem chỗ sai */
const allHid = n => way === 'all' && all.r === 3 && !(all.res && n >= all.res.a && n <= all.res.b);
const allHint = n => way === 'all' && all.r === 2 && !(all.res && n >= all.res.a && n <= all.res.b);
const allHard = () => { const l = all.res?.words ? Object.entries(all.res.words).map(([n, w]) => [+n, w.filter(x => !x).length / w.length]).filter(x => x[1] > .3) : []; return l.sort((x, y) => y[1] - x[1]).slice(0, 8).map(x => x[0]) };
function allMark(t) { let n = i; for (let k = all.from; k < cur.s.length && cur.s[k].a - .15 <= t; k++) n = k; all.to = t >= cur.s[n].b - .35 ? n : n - 1; if (n !== i) { const l = $('list').querySelectorAll('.ln'); l[i]?.removeAttribute('aria-current'); l[n]?.setAttribute('aria-current', 'true'); i = n; cur.last = n; show(); const e = $('allat'); if (e) e.textContent = allAt() } }
const allAt = () => `Sentence ${i + 1} of ${cur.s.length}`;
async function allPlay() { if (mode === 'play') { halt(); save(cur); return allPaint() } if (allBusy()) return; if (!player) return toast('The video is still loading.'); halt(); mode = 'play'; all.from = i; const me = turn; allPaint(); await playLine(i, all.rate, cur.s.length - 1); if (me !== turn) return; mode = ''; save(cur); allPaint() }
async function allSay() {
  if (mr) return mr.stop(); if (allBusy()) return; if (!player) return toast('The video is still loading.');
  halt(); arming = true; allPaint(); const st = await openMic(); arming = false; if (!st) return allPaint(); if (!cur || way !== 'all') return st.getTracks().forEach(t => t.stop());
  if (i >= cur.s.length - 1) i = 0; const A = all, v = cur, bits = [], m = mr = new MediaRecorder(st), listen = hearing(); A.from = i; A.to = i - 1; A.res = null; A.cut = false; m.ondataavailable = e => e.data.size && bits.push(e.data);
  m.onstop = async () => { halt(); mr = null; st.getTracks().forEach(t => t.stop()); const a = A.from, b = A.to, here = () => cur === v && all === A && way === 'all'; save(v);
    if (A.cut || b < a) { listen?.stop(); if (here()) { allPaint(); if (!A.cut) toast('Stopped before the first sentence ended, so there is no score.') } return }
    const blob = new Blob(bits, { type: m.mimeType }), k = v.id + ':all'; recs.set(k, blob); recPut(k, blob); marking = !!listen; if (here()) allPaint(); const said = listen ? await listen.stop() : ''; marking = false;
    const g = said && matchWords(v.s.slice(a, b + 1).map(s => s.t).join(' '), said), res = { a, b, score: null, words: null, why: listen ? noEar || 'quiet' : 'nosr' };
    if (g) { let o = 0; res.words = {}; for (let n = a; n <= b; n++) { const c = v.s[n].t.split(' ').length; res.words[n] = g.words.slice(o, o += c).map(w => w[1]) } res.score = Math.round(100 * g.right) }
    for (let n = a; n <= b; n++) if (!v.done.includes(n)) v.done.push(n); const o = v.al[A.r]; if ((g || !listen) && (!o || (res.score || 0) * (b - a + 1) >= o.z * (o.b - o.a + 1))) v.al[A.r] = { z: res.score || 0, a, b }; save(v); if (here()) { A.res = res; allPaint(); show() } };
  m.start(); allPaint(); const me = turn, ok = await playLine(A.from, A.rate, v.s.length - 1); if (me === turn && mr === m) setTimeout(() => mr === m && m.stop(), ok ? 900 : 0) }
function allGo(n) { if (allBusy()) return toast('Press Stop first.'); const p = mode === 'play'; halt(); i = n; cur.last = n; save(cur); allPaint(); show(); if (p) allPlay() }
function allRound(r) { if (allBusy()) return toast('Finish this recording first.'); halt(); const x = all.rate; allOpen(r); all.rate = x; i = 0; cur.last = 0; save(cur); allPaint(); show() }
function allFix() { const l = allHard().sort((x, y) => x - y); if (!l.length) return; i = l[0]; cur.last = i; save(cur); ACT.way({ dataset: { w: 'say' } }); listenLine() }      // giữ nguyên trình phát, không dựng lại trang
function allStep() { const h = allHard(); if (h.length && all.res.score < 80) return allFix(); all.r < 3 ? allRound(all.r + 1) : ACT.home() }
function allPaint() { const e = $('now'); if (!e || !cur || way !== 'all') return; ++phase; rows(); const A = all, r = A.res, hold = allBusy(), h = r ? allHard() : [], fix = h.length && r.score < 80, best = cur.al[A.r], before = A.r > 1 && cur.al[A.r - 1], cover = o => o.b - o.a + 1 === cur.s.length ? 'full video' : `sentences ${o.a + 1}–${o.b + 1}`, f = document.activeElement?.closest?.('#now') && document.activeElement.dataset.a;
  const tell = [, 'Headphones on. Read and speak with the video.', 'First words only. Say the whole phrase.', 'No text. If you miss a line, catch the next one.'][A.r];
  const res = marking ? '<div class="res"><p>Scoring…</p></div>' : !r || mr ? best && !mr ? `<p class="soft say">Best: ${best.z}, ${cover(best)}</p>` : '' : r.score == null ? `<p class="soft say">${r.why === 'nosr' ? 'No scoring in this browser.' : NOEAR[r.why] || 'Not scored.'} Your recording is saved.</p>`
    : `<div class="res" role="status"><b class="n">${r.score}</b><p>${cover(r)[0].toUpperCase() + cover(r).slice(1)}. ${h.length ? `${h.length} to fix.` : 'Nothing to fix.'}</p>${before ? `<p class="soft">Last round: ${before.z}</p>` : ''}</div>`;
  const st = e.closest('.study'), run = !!mr || mode === 'play'; if (run && !st.classList.contains('run') && matchMedia('(max-width:940px)').matches) setTimeout(() => { st.scrollIntoView({ block: 'start' }); show('auto') }, 60); st.classList.toggle('run', run);
  e.dataset.sig = ''; e.innerHTML = `<ol class="steps three">${ROUNDS.map((x, q) => `<li><button data-a="around" data-n="${q + 1}" class="${cur.al[q + 1] ? 'past' : ''}" ${q + 1 === A.r ? 'aria-current="step"' : ''} aria-label="Round ${q + 1}: ${x}"><i>${q + 1}</i><span>${x}</span></button></li>`).join('')}</ol>
   <p class="soft" id="allat">${allAt()}</p><p class="tell">${tell}</p>
   <div class="keys ${r ? 'done heard' : ''}" role="group" aria-label="Listen, speak, next"><button class="rb" data-a="aplay" ${hold ? 'disabled' : ''}><i>${icon(mode === 'play' ? 'stop' : 'ear')}</i>${mode === 'play' ? 'Stop' : 'Listen'}</button><button class="rb mic ${mr ? 'on' : ''}" data-a="asay" ${marking || arming ? 'disabled' : ''}><i>${icon(mr ? 'stop' : 'speak')}</i>${mr ? 'Stop' : arming ? 'Starting…' : marking ? 'Scoring…' : r ? r.b === cur.s.length - 1 ? 'Try again' : 'Continue' : 'Speak'}</button><button class="rb next" data-a="anext" ${r && !hold ? '' : 'disabled'}><i>${icon('next')}</i>${fix ? 'Fix' : A.r < 3 ? 'Next round' : 'Finish'}</button></div>${res}
   <div class="cmp">${hold ? '' : `<button class="link" data-a="arate" aria-pressed="${A.rate !== 1}">Slow</button>${i ? '<button class="link" data-a="atop">From the start</button>' : ''}${recs.has(cur.id + ':all') ? '<button class="link" data-a="amine">My recording</button>' : ''}${A.r < 3 ? ckBtn() : ''}`}</div>`;
  if (f) e.querySelector(`[data-a="${f}"]`)?.focus({ preventScroll: true }) }
const ALL_ACT = { aplay: allPlay, asay: allSay, anext: allStep, around: b => allRound(+b.dataset.n), arate() { all.rate = all.rate === 1 ? .75 : 1; if (mode) halt(); allPaint() }, atop: () => allGo(0), amine() { halt(); allPaint(); playMine(recs.get(cur.id + ':all')) },
  ck() { ckOn = !ckOn; try { localStorage.setItem('sn-ck', ckOn ? '1' : '0') } catch {} if ($('now')) $('now').dataset.sig = ''; paint(); const b = document.querySelector('[data-a=ck]'); b?.focus({ preventScroll: true }) } };
