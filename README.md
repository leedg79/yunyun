# 영단어

집에서 쓰는 영어 학습 웹앱(PWA). 아이마다 기록을 따로 둠. 첫째: Grammar · Vocabulary · Reading, 둘째: Phonics · Reading

- 교재(단어·뜻·예문·음원)는 저장소에 없음. 앱에서 교재 파일(zip)을 불러와 기기 안에만 저장
- 교재 파일 형식: `book.json`(format `vocab-book`) + `audio/w/번호.mp3`(단어) + `audio/s/번호.mp3`(예문)
- 둘째 리딩북도 저장소에 없음. 파일 형식: `reader.json`(format `reader-book`) + `img/` + `snd/`
- 읽기 글: `js/reading/`, 파닉스: `js/phonics/`. 소리는 `snd/*.bin`(만든 음성을 이어 붙인 것)과 `js/snd-index.js`
- `snd/`의 음성은 공개 모델로 만듦: 영어 낱말·문장 Kokoro-82M v1.0(Apache-2.0, 두 낱말은 v0.19), 우리말 안내 Supertonic 3(OpenRAIL-M), 낱소리 Piper en_US-ljspeech-high(LJ Speech, public domain)
- 새 메뉴: `js/screens/`에 화면을 만들고 `js/app.js`의 SCREENS에 한 줄 추가
- 새 문제 종류: `js/core/quiz.js`의 TYPES에 항목 추가

## 개발
- 점검: `npm test`, 화면 점검: `python3 tests/e2e.py <교재 zip>`, `tests/e2e_grammar.py`, `tests/e2e_kids.py <리딩북 zip>`
- 배포 전: `js/version.js`를 올리고 `node tools/build-sw.mjs`
