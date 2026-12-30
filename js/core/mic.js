// 마이크 쓰기 한 번: 음성 인식을 먼저 해 보고, 안 되면 바로 녹음으로 바꿈
import { h, dialog } from '../ui.js'; import { stop, record } from './audio.js'; import * as sp from './speech.js'; import { touch } from './timer.js';
export const canRec = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
const wait = ms => new Promise(ok => setTimeout(ok, ms));
// 아이폰은 소리를 낸 뒤 '재생 전용'이 되어, 허용한 마이크도 거절함. 마이크를 쓰는 동안만 '재생과 녹음'으로 바꿈
const mode = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* 지원하지 않음 */ } };
// 바로 거절된 것은 허용 문제가 아닐 수 있으므로 잠깐 쉬고 한 번 더 해 봄. 허용 창에서 거절하면 시간이 걸리므로 다시 묻지 않음
async function twice(f) { const t = performance.now(); try { return await f(); } catch (e) { if (performance.now() - t > 1200) throw e; await wait(350); mode('play-and-record'); return f(); } }
let shown = false;
export function micHelp(e) {
  const code = `${e?.name || '오류'}: ${e?.message || ''}`.slice(0, 90), deny = e?.name === 'NotAllowedError'; if (shown) return; shown = true;
  dialog(deny ? '마이크를 쓸 수 없어요' : '녹음을 시작하지 못했어요', h('div.michelp', h('p', deny ? '아이폰·아이패드의 설정 > 앱 > Safari > 마이크에서 "허용"을 고르고, 앱을 완전히 닫았다가 다시 열어 주세요.' : '다른 앱이 마이크를 쓰고 있으면 닫고 다시 눌러 주세요.'), h('p', '마이크 없이도 듣고 따라 말하면서 계속할 수 있어요.'), h('p.muted', `확인용: ${code}`)), [['알겠어요', 1, true]]).finally(() => { shown = false; });
}
// { heard: 들린 말들 } 또는 { rec: 녹음 } 또는 { no: 쓸 수 없음 }. only 'rec'이면 녹음만 함
export async function take(label, ms, only) {
  stop(); touch(); label('잠깐만요'); mode('play-and-record'); const say = () => label('지금 말해요');
  try {
    if (only !== 'rec' && !sp.broken) { try { return { heard: await twice(() => sp.listen(undefined, say)) }; } catch (e) { sp.failed(e); } }
    if (!canRec()) return { no: 1 }; label('잠깐만요');
    try { return { rec: await twice(() => record(ms, say)) }; } catch (e) { micHelp(e); return { no: 1 }; }
  } finally { mode('auto'); touch(); }
}
