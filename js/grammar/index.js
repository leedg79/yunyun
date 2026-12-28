// 문법 레벨과 차례. 수업을 추가하려면 내용 파일을 만들어 files에 넣기만 하면 됨
import { parse } from '../core/grammar.js';
import s1 from './starter-1.js'; import s2 from './starter-2.js'; import s3 from './starter-3.js'; import s4 from './starter-4.js'; import s5 from './starter-5.js'; import s7 from './starter-7.js'; import s9 from './starter-9.js'; import s11 from './starter-11.js'; import s13 from './starter-13.js';
const ch = s => s.trim().split('\n').map(l => { const [t, ...u] = l.split('|').map(x => x.trim()); return { title: t, units: u }; });
const LV = [
  { id: 'S', name: '스타터', about: '문장의 기본', files: [s1, s2, s3, s4, s5, s7, s9, s11, s13], toc: `
기초|단어의 종류|문장의 구성
명사와 관사|셀 수 있는 명사|셀 수 없는 명사|관사
대명사|인칭대명사|this, that, it
be동사|be동사의 현재형 1|be동사의 현재형 2|be동사의 과거형|There is/are
일반동사 1|일반동사의 현재형 1|일반동사의 현재형 2|일반동사의 과거형 1|일반동사의 과거형 2
형용사와 부사|형용사|부사
전치사|장소를 나타내는 전치사|시간을 나타내는 전치사
동사의 종류|동사의 종류 1|동사의 종류 2
조동사|can, may|must, have to
일반동사 2|현재진행형 1|현재진행형 2|미래형 1|미래형 2
비교|비교급|최상급
to부정사|명사처럼 쓰는 to부정사|형용사, 부사처럼 쓰는 to부정사
접속사|and, but, or|when, before, after, because
의문문, 명령문, 감탄문|who, what|when, where, why|how|부가의문문|명령문, 감탄문` },
  { id: '1', name: '레벨 1', about: '중학 문법의 뼈대', files: [], toc: `
기초|품사|문장의 성분|구와 절
be동사|be동사의 현재형과 과거형|be동사의 부정문과 의문문
일반동사|일반동사의 현재형|일반동사의 과거형|일반동사의 부정문|일반동사의 의문문
조동사|can, may|must, have to, should
진행형과 미래시제|진행형|will, be going to
동사의 종류|감각동사 + 형용사|목적어가 두 개 필요한 동사|목적격 보어가 필요한 동사
명사와 관사|셀 수 있는 명사와 셀 수 없는 명사|관사
대명사|인칭대명사, 재귀대명사|this, that, it|one, some, any
형용사와 부사|형용사|부사|원급, 비교급, 최상급
to부정사와 동명사|to부정사의 명사적 용법|to부정사의 형용사적, 부사적 용법|동명사의 역할
전치사|장소를 나타내는 전치사|시간을 나타내는 전치사|기타 전치사
접속사|and, but, or, so|when, before, after, until|because, if, that
의문문, 명령문, 감탄문|의문사 who, what, which|의문사 when, where, why, how|부가의문문|부정의문문, 선택의문문|명령문, 감탄문` },
  { id: '2', name: '레벨 2', about: '문장을 넓히기', files: [], toc: `
기초|문장의 성분|품사|구와 절
여러 가지 동사|감각동사와 수여동사|목적격 보어를 가지는 동사
시제|현재, 과거, 미래시제, 진행형|현재완료
조동사|can, may, will|must, should|would like to, had better, used to
to부정사|명사적 용법|형용사적 용법|부사적 용법|의미상의 주어, too와 enough
동명사|동명사의 쓰임|동명사와 to부정사
분사|현재분사와 과거분사|분사구문
수동태|능동태와 수동태|수동태의 여러 가지 형태|주의해야 할 수동태
대명사|부정대명사 1|부정대명사 2|재귀대명사
비교|원급, 비교급, 최상급|비교 구문을 이용한 표현
접속사|시간, 이유, 결과의 접속사|조건, 양보의 접속사, 명령문 + and, or
관계사|관계대명사|관계대명사 that, what, 생략|관계부사
가정법|가정법 과거, 가정법 과거완료|I wish, as if + 가정법
일치와 화법|시제의 일치|화법` },
  { id: '3', name: '레벨 3', about: '긴 문장 읽기', files: [], toc: `
기초|문장의 성분|문장의 형식
시제|현재완료|과거완료, 미래완료
조동사|can, may, must, should|had better, ought to, used to, 조동사 + have v-ed
수동태|수동태의 의미와 형태|4형식, 5형식 문장의 수동태|주의해야 할 수동태
부정사|명사적 용법|형용사적, 부사적 용법|의미상의 주어, 시제, 태|목적격 보어로 쓰이는 부정사|to부정사 구문, 독립부정사
동명사|동명사의 역할|동명사와 to부정사
분사|현재분사와 과거분사|분사구문|여러 가지 분사구문
비교|원급, 비교급, 최상급|여러 가지 비교구문
접속사|종속 접속사|짝으로 이루어진 접속사, 간접의문문
관계사|관계대명사|관계부사|주의해야 할 관계사|복합관계사
가정법|가정법 과거, 과거완료, 혼합 가정법|I wish, as if, It's time + 가정법|주의해야 할 가정법
일치와 화법|수의 일치|시제의 일치|화법
기타 구문|강조, 부정구문, 병렬|도치, 생략, 동격` }
];
export const LEVELS = LV.map(l => ({ id: l.id, name: l.name, about: l.about, chapters: ch(l.toc), lessons: l.files.flatMap(parse).map(x => ({ ...x, id: l.id + ':' + x.id, level: l.id })) }));
export const ALL = LEVELS.flatMap(l => l.lessons);
export const lesson = id => ALL.find(l => l.id === id);
export const level = id => LEVELS.find(l => l.id === id);
