// 둘째의 말하기 확인. 낱말과 문장은 음성 인식으로, 낱소리는 녹음해 본보기와 이어 들음. 음성 인식이 안 되면 모두 녹음 비교로 함
import { h, icon } from '../ui.js'; import { playBlob } from '../core/audio.js'; import { take } from '../core/mic.js'; import { say, sayPh, sayLetter, guide } from '../core/snd.js'; import * as sp from '../core/speech.js';
const praise = () => guide('yes' + (1 + Math.floor(Math.random() * 3)));
// 판정: 맞음 ○, 틀림 ×
const mark = (ok, t) => [h('strong.res.' + (ok ? 'good' : 'bad'), ok ? '○ 맞았어요' : '× 다시 해 봐요'), h('span', t)], byEar = () => [h('span', '두 소리가 비슷한가요?'), h('small', `자동 판정이 안 되는 상태라 비교해 들었어요 (${sp.why || '음성 인식 없음'})`)];
const micBtn = f => { const t = h('span', '눌러서 말하기'), b = h('button.mic', { onclick: async () => { b.disabled = true; b.classList.add('live'); await f(x => { t.textContent = x; }); b.classList.remove('live'); b.disabled = false; t.textContent = '한 번 더 말하기'; } }, icon('mic'), t); return b; };
const frame = (box, top, mic, out, foot) => box.replaceChildren(h('div.ask', top, mic, out), foot);
// 낱말: 맞거나 두 번 해 보면 넘어갈 수 있음. first면 먼저 들려주고 따라 말하게 함
export function speakWord(box, w, ask, { pic = h('span.bigpic', w.pic), hear = () => sayPh(w.w), first = false, note = null } = {}) {
  return new Promise(done => { let n = 0, good = false; const out = h('div.sayout', { role: 'status' }), go = h('button.go', { disabled: true, onclick: () => done(good) }, '다음'), word = h('b.kid-en.pword', { lang: 'en' }, w.w);
    const mic = micBtn(async label => { const r = await take(label, 1800); if (!box.isConnected) return; if (r.no) { go.disabled = false; out.textContent = '듣고 따라 말해 봐요'; return; }
      if (r.rec) { label('비교해 들어요'); await hear(); if (!box.isConnected) return; await playBlob(r.rec); good = true; go.disabled = false; out.replaceChildren(...byEar()); return; }
      n++; if (sp.matchWord(w.w, r.heard)) { good = true; word.classList.add('yes'); out.className = 'sayout'; out.replaceChildren(...mark(true, `${w.w}(으)로 들렸어요`)); go.disabled = false; praise(); return; }
      if (n > 1) go.disabled = false; out.className = 'sayout'; if (!r.heard.length) { out.textContent = '잘 안 들렸어요. 조금만 더 크게 말해 봐요'; if (await guide('quiet')) hear(); return; }
      out.replaceChildren(...mark(false, `${r.heard[0].slice(0, 24)}(으)로 들렸어요`)); if (await guide('more')) hear(); });
    frame(box, h('div.pq', pic, h('div.pwd', word, note && h('small', note))), mic, out, h('div.foot', h('button.sub', { onclick: hear }, icon('sound'), '들어 보기'), go)); ask().then(ok => { if (ok && first && !n && box.isConnected) hear(); }); });
}
// 낱소리: 음성 인식은 낱말만 알아들으므로 본보기와 내 소리를 이어서 들려줌
export function echo(box, ch, ask) {
  return new Promise(done => { const out = h('div.sayout'), go = h('button.go', { disabled: true, onclick: () => done(null) }, '다음'), hear = () => sayLetter(ch), free = setTimeout(() => { go.disabled = false; }, 6000);
    const mic = micBtn(async label => { const r = await take(label, 1800, 'rec'); if (!box.isConnected) return; go.disabled = false; if (r.no) { out.textContent = '듣고 따라 말해 봐요'; return; } label('비교해 들어요'); out.textContent = '선생님 소리'; if (!await hear()) return; out.textContent = '내 소리'; await playBlob(r.rec); out.textContent = '두 소리가 비슷한가요?'; });
    frame(box, h('div.pq', h('b.kid-en.pword', { lang: 'en' }, ch)), mic, out, h('div.foot', h('button.sub', { onclick: hear }, icon('sound'), '들어 보기'), go)); box.stopRe = () => clearTimeout(free); ask().then(ok => { if (ok) hear(); }); });
}
// 문장 확인: show(알림, 다시 읽을 낱말 자리). 모두 읽었으면 true
export async function checkLine(en, label, show, model) {
  const r = await take(label, 4000); if (r.no) { show('듣고 따라 읽어 봐요', []); return null; } if (r.rec) { label('비교해 들어요'); await model(); await playBlob(r.rec); show(byEar(), []); return null; }
  if (!r.heard.length) { show('잘 안 들렸어요. 조금만 더 크게 읽어 봐요', []); guide('quiet'); return false; }
  const bad = sp.missed(en, r.heard); if (!bad.length) { show(mark(true, '모두 잘 읽었어요'), []); praise(); return true; }
  show(mark(false, '색이 있는 낱말을 다시 읽어 봐요'), bad); if (await guide('more')) model(); return false;
}
// 파닉스 문장: 혼자 읽어 보고 확인한 다음, 소리와 뜻을 봄
export function speakLine(box, x, ask) {
  return new Promise(done => { let n = 0; const ko = h('div.mean.pko'), ws = x.en.split(' ').map(t => h('span.kid-en', { lang: 'en' }, t)), go = h('button.go', { disabled: true, onclick: () => done(null) }, '다음'), hear = async () => { ko.textContent = x.ko; go.disabled = false; await say('ph', x.en); };
    const mic = micBtn(async label => { const ok = await checkLine(x.en, label, (m, bad) => { ko.replaceChildren(...[m].flat()); ws.forEach((e, i) => e.classList.toggle('miss', bad.includes(i))); }, () => say('ph', x.en)); if (ok || ok === null || ++n > 1) go.disabled = false; });
    frame(box, h('div.pq', h('div.bigpic', x.pic), h('div.psent', ws)), mic, ko, h('div.foot', h('button.sub.hearit', { onclick: hear }, icon('sound'), '들어 보기'), go)); ask(); });
}
