# 영단어

혼자 쓰는 영어 단어 학습 웹앱(PWA). 체크하기 · 복습하기 · 학습하기 · 단어장

- 교재(단어·뜻·예문·음원)는 저장소에 없음. 앱에서 교재 파일(zip)을 불러와 기기 안에만 저장
- 교재 파일 형식: `book.json`(format `vocab-book`) + `audio/w/번호.mp3`(단어) + `audio/s/번호.mp3`(예문)
- 새 메뉴: `js/screens/`에 화면을 만들고 `js/app.js`의 SCREENS에 한 줄 추가
- 새 문제 종류: `js/core/quiz.js`의 TYPES에 항목 추가

## 개발
- 점검: `npm test`, 화면 점검: `python3 tests/e2e.py <교재 zip>`
- 배포 전: `js/version.js`를 올리고 `node tools/build-sw.mjs`
