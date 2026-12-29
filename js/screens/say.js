// 둘째의 말하기 확인. 낱말과 문장은 음성 인식으로, 낱소리는 녹음해 본보기와 이어 들음. 음성 인식이 안 되면 모두 녹음 비교로 함
import { h, icon, toast } from '../ui.js'; import { stop, record, playBlob } from '../core/audio.js'; import { say, sayPh, sayLetter, guide } from '../core/snd.js'; import * as sp from '../core/speech.js'; import { touch } from '../core/timer.js';
const canRec = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder), praise = () => guide('yes' + (1 + Math.floor(Math.random() * 3)));
// 듣기 한 번. { heard: 들린 말 } 또는 { rec: 녹음 } 또는 { no: 마이크 막힘 }
async function take(label, ms) {
  stop(); touch(); label('듣고 있어요');
  if (!sp.broken) { try { return { heard: await sp.listen() }; } catch (e) { if (e.message === 'not-allowed') { toast('마이크를 쓸 수 있게 허용해 주세요.'); return { no: 1 }; } sp.setBroken(); if (!canRec()) return { no: 1 }; toast('이 기기에서는 녹음해서 비교해요. 다시 눌러 주세요.'); return { again: 1 }; } finally { touch(); } }
  if (!canRec()) return { no: 1 }; try { return { rec: await record(ms) }; } catch { toast('마이크를 쓸 수 있게 허용해 주세요.'); return { no: 1 }; } finally { touch(); }
}
const micBtn = f => { const t = h('span', '눌러서 말하기'), b = h('button.mic', { onclick: async () => { b.disabled = true; b.classList.add('live'); await f(x => { t.textContent = x; }); b.classList.remove('live'); b.disabled = false; t.textContent = '한 번 더 말하기'; } }, icon('mic'), t); return b; };
const frame = (box, top, mic, out, foot) => box.replaceChildren(h('div.ask', top, mic, out), foot);
// 낱말: 맞거나 두 번 해 보면 넘어갈 수 있음
export function speakWord(box, w, ask) {
  return new Promise(done => { let n = 0, good = false; const out = h('div.sayout', { role: 'status' }), hear = () => sayPh(w.w), go = h('button.go', { disabled: true, onclick: () => done(good) }, '다음'), word = h('b.kid-en.pword', { lang: 'en' }, w.w);
    const mic = micBtn(async label => { const r = await take(label, 1800); if (!box.isConnected) return; if (r.no) { go.disabled = false; return; } if (r.again) return;
      if (r.rec) { label('비교해 들어요'); await hear(); await playBlob(r.rec); good = true; go.disabled = false; out.textContent = '두 소리가 비슷한가요?'; return; }
      n++; if (sp.matchWord(w.w, r.heard)) { good = true; word.classList.add('yes'); out.className = 'sayout good'; out.textContent = `○ ${w.w}(으)로 잘 들렸어요`; go.disabled = false; praise(); return; }
      if (n > 1) go.disabled = false; out.className = 'sayout'; if (!r.heard.length) { out.textContent = '잘 안 들렸어요. 조금만 더 크게 말해 봐요'; if (await guide('quiet')) hear(); return; }
      out.textContent = `${r.heard[0].slice(0, 24)}(으)로 들렸어요. 다시 듣고 말해 봐요`; if (await guide('more')) hear(); });
    frame(box, h('div.pq', h('span.bigpic', w.pic), word), mic, out, h('div.foot', h('button.sub', { onclick: hear }, icon('sound'), '들어 보기'), go)); ask(); });
}
// 낱소리: 음성 인식은 낱말만 알아들으므로 본보기와 내 소리를 이어서 들려줌
export function echo(box, ch, ask) {
  return new Promise(done => { const out = h('div.sayout'), go = h('button.go', { disabled: true, onclick: () => done(null) }, '다음'), hear = () => sayLetter(ch), free = setTimeout(() => { go.disabled = false; }, 6000);
    const mic = micBtn(async label => { if (!canRec()) { go.disabled = false; toast('이 기기에서는 녹음할 수 없어요. 듣고 따라 말해 보세요.'); return; } stop(); touch(); label('듣고 있어요'); try { const r = await record(1800); if (!box.isConnected) return; label('비교해 들어요'); out.textContent = '선생님 소리'; if (!await hear()) return; out.textContent = '내 소리'; await playBlob(r); out.textContent = '두 소리가 비슷한가요?'; } catch { toast('마이크를 쓸 수 있게 허용해 주세요.'); } go.disabled = false; });
    frame(box, h('div.pq', h('b.kid-en.pword', { lang: 'en' }, ch)), mic, out, h('div.foot', h('button.sub', { onclick: hear }, icon('sound'), '들어 보기'), go)); box.stopRe = () => clearTimeout(free); ask().then(ok => { if (ok) hear(); }); });
}
// 문장 확인: show(알림, 다시 읽을 낱말 자리). 모두 읽었으면 true
export async function checkLine(en, label, show, model) {
  const r = await take(label, 4000); if (r.no || r.again) return null; if (r.rec) { label('비교해 들어요'); await model(); await playBlob(r.rec); return null; }
  if (!r.heard.length) { show('잘 안 들렸어요. 조금만 더 크게 읽어 봐요', []); guide('quiet'); return false; }
  const bad = sp.missed(en, r.heard); if (!bad.length) { show('○ 모두 잘 읽었어요', []); praise(); return true; }
  show('색이 있는 낱말을 다시 읽어 봐요', bad); if (await guide('more')) model(); return false;
}
// 파닉스 문장: 혼자 읽어 보고 확인한 다음, 소리와 뜻을 봄
export function speakLine(box, x, ask) {
  return new Promise(done => { let n = 0; const ko = h('div.mean.pko'), ws = x.en.split(' ').map(t => h('span.kid-en', { lang: 'en' }, t)), go = h('button.go', { disabled: true, onclick: () => done(null) }, '다음'), hear = async () => { ko.textContent = x.ko; go.disabled = false; await say('ph', x.en); };
    const mic = micBtn(async label => { const ok = await checkLine(x.en, label, (m, bad) => { ko.textContent = m; ws.forEach((e, i) => e.classList.toggle('miss', bad.includes(i))); }, () => say('ph', x.en)); if (ok || ok === null || ++n > 1) go.disabled = false; });
    frame(box, h('div.pq', h('div.bigpic', x.pic), h('div.psent', ws)), mic, ko, h('div.foot', h('button.sub.hearit', { onclick: hear }, icon('sound'), '들어 보기'), go)); ask(); });
}
