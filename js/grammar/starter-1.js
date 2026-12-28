// 스타터: 기초, 1장 명사와 관사. 형식은 js/core/grammar.js 참고
export default `
@ b-1 | 0 | 1 | 단어의 종류
! 단어에도 역할이 있어요 | 영어 단어는 문장에서 하는 일에 따라 나눠요. 이름을 말하는 단어는 명사, 움직임이나 상태를 말하는 단어는 동사예요. | *Mina* *sings*. = 미나는 노래한다
! 명사 대신 쓰는 대명사 | 같은 이름을 자꾸 말하면 길고 답답해요. 그래서 he, she, it, they 같은 짧은 말로 바꿔 써요. 이것이 대명사예요. | *Mina* is my friend. *She* sings. = 미나는 내 친구다. 그녀는 노래한다
! 꾸며 주는 형용사와 부사 | 형용사는 명사가 어떤지 알려 줘요. 부사는 어떻게, 언제, 얼마나 하는지 알려 줘요. | I have a *small* dog. = 나는 작은 개가 있다 ; It runs *fast*. = 그것은 빨리 달린다
! 이어 주는 전치사와 접속사 | 전치사는 명사 앞에 붙어 장소나 시간을 나타내요. 접속사는 말과 말을 이어 줘요. | The dog is *under* the bed. = 그 개는 침대 아래에 있다 ; I like dogs *and* cats. = 나는 개와 고양이를 좋아한다
e *Birds*/sing. | 새들은/노래한다 | Birds는 이름을 말하는 명사예요
e The boy/*runs*. | 그 소년은/달린다 | runs는 움직임을 말하는 동사예요
e *She*/is/my aunt. | 그녀는/~이다/나의 이모 | She는 사람 이름을 대신하는 대명사예요 | 021 | 그녀는 나의 이모다
e We/live in/a *big* city. | 우리는/~에 산다/큰 도시 | big이 명사 city를 꾸며 주는 형용사예요 | 021 | 우리는 큰 도시에 산다
e The turtle/walks/*slowly*. | 그 거북은/걷는다/천천히 | slowly가 어떻게 걷는지 알려 주는 부사예요
e My bag/is/*on* the chair. | 내 가방은/있다/의자 위에 | on은 장소를 나타내는 전치사예요
e I/like/apples *and* pears. | 나는/좋아한다/사과와 배를 | and는 두 단어를 이어 주는 접속사예요
e *Wow*,/the cake/is/huge! | 와,/그 케이크는/~하다/거대 | Wow는 놀람을 나타내는 감탄사예요 | 0132 | 와, 그 케이크는 정말 크다
e *They*/play/soccer/after school. | 그들은/한다/축구를/방과 후에 | They는 여러 사람을 대신하는 대명사예요
e My brother/is/*very* tall. | 내 남동생은/~하다/매우 키가 큰 | very는 형용사 tall을 더 강하게 해 주는 부사예요 | 021 | 내 남동생은 매우 키가 크다
t The girl/reads/a *thick* book. | 그 소녀는/읽는다/두꺼운 책을 | 얇은 책을
t *He*/drinks/milk/every day. | 그는/마신다/우유를/매일 | 그녀는
t The cat/sleeps/*under* the table. | 그 고양이는/잔다/탁자 아래에서 | 탁자 위에서
t My father/speaks/*softly*. | 나의 아버지는/말씀하신다/부드럽게 | 큰 소리로
t We/need/paper *and* scissors. | 우리는/필요하다/종이와 가위가 | 종이나 가위가
t The *old* clock/stopped/yesterday. | 그 오래된 시계는/멈췄다/어제 | 그 새 시계는
g 우리 동네 공원 | 형용사를 모두 찾아 누르세요
> There is/a *big* park/in my town. | 있다/큰 공원이/우리 동네에 | r
> I/go there/with my *little* sister. | 나는/거기에 간다/내 어린 여동생과 함께
> We/see/*tall* trees and *pretty* flowers. | 우리는/본다/키 큰 나무와 예쁜 꽃들을
> A *black* dog/runs/fast. | 검은 개 한 마리가/달린다/빠르게
> My sister/laughs/loudly. | 내 여동생은/웃는다/큰 소리로
q The baby sleeps ___. | quietly, quiet | 그 아기는 조용히 잔다 | 어떻게 자는지 말하니까 부사 quietly를 써요
q ___ is my teacher. | He, Him, Happy | 그는 나의 선생님이다 | 사람을 대신해 문장 맨 앞에 오는 대명사는 He예요
q I have a ___ umbrella. | yellow, slowly, sing | 나는 노란 우산이 있다 | 명사 umbrella를 꾸미는 말은 형용사 yellow예요
q The ball is ___ the box. | in, and, run | 그 공은 상자 안에 있다 | 장소를 나타내는 전치사가 필요해요
q Tom ___ English. | speaks, happy, book | 톰은 영어를 말한다 | 무엇을 하는지 말하는 동사가 필요해요
w My friend has a red bike. | 내 친구는 빨간 자전거가 있다
w The rabbit jumps high. | 그 토끼는 높이 뛴다

@ b-2 | 0 | 2 | 문장을 이루는 부분
! 문장의 뼈대, 주어와 동사 | 영어 문장에는 주어와 동사가 꼭 있어요. 누가 하는지가 주어, 무엇을 하는지가 동사예요. 주어가 먼저, 동사가 그다음이에요. | *Jiho* *smiled*. = 지호가 웃었다
! 무엇을에 해당하는 목적어 | 동사 다음에 '무엇을'이 오면 그 말이 목적어예요. 우리말은 '나는 피자를 먹는다'지만 영어는 '나는 먹는다 피자를'의 순서예요. | I eat *pizza*. = 나는 피자를 먹는다
! 주어를 설명하는 보어 | is나 looks 같은 동사 뒤에는 주어가 누구인지, 어떤지 알려 주는 말이 와요. 이 말이 보어예요. | My mom is *a nurse*. = 나의 엄마는 간호사다 ; You look *tired*. = 너는 피곤해 보인다
! 더 자세하게, 수식어 | 언제, 어디서, 어떻게 같은 말을 덧붙이면 문장이 자세해져요. 없어도 문장은 되지만 있으면 더 잘 알 수 있어요. | I eat pizza *on Fridays*. = 나는 금요일마다 피자를 먹는다
e *The bus*/stopped. | 그 버스가/멈췄다 | 주어와 동사만으로도 문장이 돼요
e Yuna/plays/*the violin*. | 유나는/연주한다/바이올린을 | the violin은 '무엇을'에 해당하는 목적어예요
e This soup/is/*hot*. | 이 수프는/~하다/뜨거운 | hot은 수프가 어떤지 설명하는 보어예요 | 021 | 이 수프는 뜨겁다
e My uncle/is/*a pilot*. | 나의 삼촌은/~이다/조종사 | 삼촌이 누구인지 설명하는 보어예요 | 021 | 나의 삼촌은 조종사다
e We/clean/our room/*on Sundays*. | 우리는/청소한다/우리 방을/일요일마다 | on Sundays는 언제인지 알려 주는 수식어예요
e Grandma/gave/*me*/a scarf. | 할머니가/주셨다/나에게/목도리를 | 목적어가 두 개인 문장이에요. '누구에게'가 먼저 와요 | 0231
e The sky/looks/*gray*. | 하늘이/보인다/회색으로 | 하늘이 어떤지 말하는 보어예요
e Three kids/*swim*/in the pool. | 세 아이가/수영한다/수영장에서 | swim이 동사예요
e I/know/*your brother*. | 나는/안다/너의 형을 | 우리말 '을/를'에 해당하는 목적어예요
e *My phone*/is/on the sofa. | 내 전화기는/있다/소파 위에 | 문장 맨 앞의 My phone이 주어예요
t My sister/bakes/*cookies*. | 내 누나는/굽는다/쿠키를 | 쿠키가
t The movie/is/*funny*. | 그 영화는/~하다/재미있는 | 재미있게 | 021 | 그 영화는 재미있다
t Dad/washes/the car/*on Saturdays*. | 아빠는/세차하신다/차를/토요일마다 | 토요일에게 |  | 아빠는 토요일마다 세차하신다
t *A tall man*/opened/the door. | 키 큰 남자가/열었다/그 문을 | 키 큰 남자를
t She/showed/*us*/her photos. | 그녀는/보여 주었다/우리에게/그녀의 사진들을 | 우리를 | 0231
t The bread/smells/*good*. | 그 빵은/냄새가 난다/좋은 | 좋게 만든다 | 021 | 그 빵은 좋은 냄새가 난다
g 토요일 아침 | 동사를 모두 찾아 누르세요
> I/*get up*/at eight/on Saturdays. | 나는/일어난다/여덟 시에/토요일마다
> Dad/*makes*/pancakes. | 아빠가/만드신다/팬케이크를
> They/*are*/warm and sweet. | 그것들은/~하다/따뜻하고 달콤한 | 021 | 그것들은 따뜻하고 달콤하다
> My brother/*eats*/five pancakes. | 내 남동생은/먹는다/팬케이크 다섯 장을
> Mom/*drinks*/coffee/by the window. | 엄마는/마신다/커피를/창가에서
q ___ likes music. | My brother, Happy, Quickly | 내 형은 음악을 좋아한다 | 주어 자리에는 사람이나 사물의 이름이 와요
q She ___ a letter. | wrote, letter, happy | 그녀는 편지를 썼다 | 주어 다음에는 동사가 와야 해요
q The water is ___. | cold, coldly | 그 물은 차갑다 | is 뒤에서 주어를 설명하는 보어는 형용사예요
q I ___. | like milk, milk like | 나는 우유를 좋아한다 | 영어는 동사 다음에 목적어가 와요
q He gave ___. | me a book, a book me | 그는 나에게 책을 주었다 | '누구에게'가 먼저, '무엇을'이 다음이에요
w My cat likes fish. | 내 고양이는 생선을 좋아한다
w Our teacher is kind. | 우리 선생님은 친절하시다

@ 1-1a | 1 | 1 | 셀 수 있는 명사, 하나와 여럿
! 하나, 둘 셀 수 있어요 | 책, 개, 친구처럼 하나둘 셀 수 있는 이름이 셀 수 있는 명사예요. 하나일 때는 앞에 a나 an을 붙여요. | I have *a* *book*. = 나는 책이 한 권 있다
! 둘부터는 끝에 -s | 두 개가 넘으면 단어 끝에 -s를 붙여요. 우리말은 '책 세 권'처럼 단어가 그대로지만 영어는 단어 모양이 바뀌어요. | I have three *books*. = 나는 책이 세 권 있다
! 소리 때문에 -es | 끝이 s, x, ch, sh로 끝나면 그냥 s를 붙이기 어려워서 -es를 붙여요. o로 끝나는 tomato, potato도 -es예요. | two *boxes* = 상자 두 개 ; three *dishes* = 접시 세 개 ; four *tomatoes* = 토마토 네 개
! 끝 글자가 바뀌어요 | 자음 뒤에 y가 오면 y를 i로 바꾸고 -es를 붙여요. f나 fe로 끝나면 대개 v로 바꾸고 -es를 붙여요. | a baby, two *babies* = 아기 한 명, 아기 두 명 ; a wolf, two *wolves* = 늑대 한 마리, 늑대 두 마리
e My aunt/has/*two dogs*. | 나의 이모는/키우신다/개 두 마리를 | 두 마리라서 dog에 -s가 붙었어요
e I/need/*a pencil*. | 나는/필요하다/연필 한 자루가 | 하나라서 a를 붙이고 단어는 그대로 써요
e Five *buses*/stop/here. | 버스 다섯 대가/선다/여기에 | bus는 s로 끝나서 -es를 붙여요
e We/washed/the *dishes*. | 우리는/씻었다/그 접시들을 | dish는 sh로 끝나서 -es를 붙여요
e The *babies*/are/sleepy. | 그 아기들은/~하다/졸린 | baby의 y가 i로 바뀌고 -es가 붙었어요 | 021 | 그 아기들은 졸리다
e I/visited/three *cities*. | 나는/방문했다/세 도시를 | city의 y가 i로 바뀌었어요
e *Leaves*/fall/in autumn. | 나뭇잎들이/떨어진다/가을에 | leaf의 f가 v로 바뀌었어요
e She/plays with/two *boys*. | 그녀는/함께 논다/두 소년과 | boy는 y 앞이 모음 o라서 그냥 -s만 붙여요
e He/peeled/four *potatoes*. | 그는/껍질을 벗겼다/감자 네 개의 | potato는 o로 끝나서 -es를 붙여요 | 021
e The *watches*/look/expensive. | 그 손목시계들은/보인다/비싸 | watch는 ch로 끝나서 -es를 붙여요 | 021
t My sister/bought/*two notebooks*. | 내 언니는/샀다/공책 두 권을 | 공책 한 권을
t *The foxes*/live/in the forest. | 그 여우들은/산다/숲에 | 그 여우 한 마리는
t I/ate/*a sandwich*/for lunch. | 나는/먹었다/샌드위치 한 개를/점심으로 | 샌드위치 여러 개를
t *The ladies*/are/very kind. | 그 부인들은/~하다/매우 친절한 | 그 부인은 | 021 | 그 부인들은 매우 친절하다
t We/used/*three knives*. | 우리는/사용했다/칼 세 자루를 | 칼 한 자루를
t *The students*/open/their books. | 그 학생들은/편다/자신들의 책을 | 그 학생은
g 학교 바자회 | 둘 이상을 나타내는 명사를 모두 찾아 누르세요
> Our school/has/a market/today. | 우리 학교는/연다/장터를/오늘
> Jihun/sells/old *toys*. | 지훈이는/판다/오래된 장난감들을
> I/sell/seven *books* and a lamp. | 나는/판다/책 일곱 권과 램프 하나를
> Two *ladies*/look at/my *books*. | 부인 두 분이/본다/내 책들을
> They/buy/four *books*. | 그들은/산다/책 네 권을
> I/am/so happy! | 나는/~하다/아주 행복한 | 021 | 나는 아주 행복하다
q There are two ___ on the table. | boxes, boxs, box | 탁자 위에 상자가 두 개 있다 | x로 끝나는 말은 -es를 붙여요
q I saw three ___. | butterflies, butterflys, butterfly | 나는 나비 세 마리를 보았다 | 자음 뒤의 y는 i로 바꾸고 -es를 붙여요
q He has a ___. | brother, brothers | 그는 형이 한 명 있다 | a가 있으니 하나예요
q We need six ___. | keys, keies, key | 우리는 열쇠 여섯 개가 필요하다 | y 앞이 모음 e라서 그냥 -s만 붙여요
q The ___ are yellow. | leaves, leafs, leaf | 그 나뭇잎들은 노랗다 | leaf는 f를 v로 바꾸고 -es를 붙여요
w I have two sisters. | 나는 여동생이 두 명 있다
w The benches are new. | 그 긴 의자들은 새것이다

@ 1-1b | 1 | 1 | 모양이 다르게 바뀌는 명사
! 규칙대로 안 바뀌는 말 | 몇몇 명사는 -s를 붙이지 않고 단어 모양이 통째로 바뀌어요. 자주 쓰는 말들이라 문장으로 익히면 돼요. | one *man*, two *men* = 남자 한 명, 남자 두 명 ; one *child*, two *children* = 아이 한 명, 아이 두 명
! 가운데 글자가 바뀌어요 | foot은 feet, tooth는 teeth, mouse는 mice가 돼요. 뒤에 -s를 또 붙이지 않아요. | Brush your *teeth*. = 이를 닦아라 ; My *feet* are cold. = 내 발이 차갑다
! 하나도 여럿도 똑같아요 | fish, sheep, deer는 한 마리든 열 마리든 모양이 같아요. 앞의 숫자나 a를 보고 몇 마리인지 알아요. | one *sheep*, ten *sheep* = 양 한 마리, 양 열 마리
! 예외도 있어요 | o로 끝나도 piano, photo는 -s만 붙이고, f로 끝나도 roof는 -s만 붙여요. | five *photos* = 사진 다섯 장 ; red *roofs* = 빨간 지붕들
e Two *women*/are/in the car. | 여자 두 명이/있다/차 안에 | woman의 여럿은 women이에요
e The *children*/play/outside. | 그 아이들은/논다/밖에서 | child의 여럿은 children이에요
e My *teeth*/hurt/today. | 내 이가/아프다/오늘 | tooth의 여럿은 teeth예요 | 021
e She/has/small *feet*. | 그녀는/가지고 있다/작은 발을 | foot의 여럿은 feet예요
e Three *mice*/ate/the cheese. | 쥐 세 마리가/먹었다/그 치즈를 | mouse의 여럿은 mice예요
e Many *sheep*/are/on the hill. | 많은 양이/있다/언덕 위에 | sheep은 여럿이어도 그대로예요
e We/saw/five *deer*. | 우리는/보았다/사슴 다섯 마리를 | deer는 여럿이어도 그대로예요
e I/have/two gold *fish*. | 나는/키운다/금빛 물고기 두 마리를 | fish도 모양이 그대로예요
e These *photos*/are/old. | 이 사진들은/~하다/오래된 | photo는 -es가 아니라 -s를 붙여요 | 021 | 이 사진들은 오래됐다
e The *men*/carry/boxes. | 그 남자들은/나른다/상자들을 | man의 여럿은 men이에요
t *The children*/drew/pictures. | 그 아이들은/그렸다/그림들을 | 그 아이는
t A cat/chased/*two mice*. | 고양이 한 마리가/쫓았다/쥐 두 마리를 | 쥐 한 마리를
t *Four men*/play/cards. | 남자 네 명이/한다/카드놀이를 | 남자 한 명이
t The baby/has/*two teeth*. | 그 아기는/있다/이가 두 개 | 이가 한 개 | 021
t The farmer/feeds/*ten sheep*. | 그 농부는/먹이를 준다/양 열 마리에게 | 양 한 마리에게
t *The woman*/teaches/music. | 그 여자는/가르친다/음악을 | 그 여자들은
g 농장에서 | 둘 이상을 나타내는 명사를 모두 찾아 누르세요
> We/went to/my uncle's farm. | 우리는/~에 갔다/삼촌의 농장 | 021 | 우리는 삼촌의 농장에 갔다
> He/has/twenty *sheep* and a horse. | 그는/키운다/양 스무 마리와 말 한 마리를
> Two *men*/work/there. | 남자 두 명이/일한다/그곳에서
> The *children*/gave/grass/to the *sheep*. | 아이들은/주었다/풀을/양들에게
> One sheep/stepped on/my foot. | 양 한 마리가/밟았다/내 발을
> It/was/funny! | 그것은/~했다/재미있는 | 021 | 그것은 재미있었다
q Five ___ are waiting. | women, womans, woman | 여자 다섯 명이 기다리고 있다 | woman의 여럿은 women이에요
q The ___ are hungry. | children, childs, child | 그 아이들은 배고프다 | child의 여럿은 children이에요
q I washed my ___. | feet, foots, feets | 나는 발을 씻었다 | foot의 여럿은 feet예요
q Look at the three ___! | deer, deers | 저 사슴 세 마리를 봐 | deer는 여럿이어도 그대로예요
q She took many ___. | photos, photoes | 그녀는 사진을 많이 찍었다 | photo는 -s만 붙여요
w The children like the park. | 그 아이들은 공원을 좋아한다
w Two mice live here. | 쥐 두 마리가 여기에 산다

@ 1-2a | 1 | 2 | 셀 수 없는 명사
! 하나, 둘 셀 수 없어요 | 물이나 모래는 하나, 둘 셀 수가 없어요. 이런 이름이 셀 수 없는 명사예요. 앞에 a를 붙이지 않고 끝에 -s도 붙이지 않아요. | I drink *water*. = 나는 물을 마신다
! 만질 수 없는 것도 | 사랑, 행운, 건강처럼 눈에 보이지 않는 것도 셀 수 없어요. | We need *luck*. = 우리는 행운이 필요하다
! 하나뿐인 이름도 | 사람이나 도시, 나라 이름은 세상에 하나인 이름이라 세지 않아요. 첫 글자는 언제나 대문자로 써요. | *Minho* lives in *Busan*. = 민호는 부산에 산다
! 헷갈리는 money와 bread | 우리말로는 셀 수 있을 것 같은 돈, 빵, 종이, 치즈도 영어에서는 셀 수 없는 명사예요. | I have *money*. = 나는 돈이 있다 ; He likes *bread*. = 그는 빵을 좋아한다
e Fish/live/in *water*. | 물고기는/산다/물속에 | water는 셀 수 없어서 a도 -s도 없어요
e She/puts/*sugar*/in her tea. | 그녀는/넣는다/설탕을/차에 | sugar는 셀 수 없는 물질이에요
e *Health*/is/important. | 건강은/~하다/중요한 | health는 만질 수 없는 것이라 셀 수 없어요 | 021 | 건강은 중요하다
e We/played/in the *sand*. | 우리는/놀았다/모래에서 | sand는 셀 수 없어요
e My friend/is/from *Canada*. | 내 친구는/~이다/캐나다 출신 | 나라 이름에는 a를 붙이지 않아요 | 021 | 내 친구는 캐나다 출신이다
e He/wants/*peace*. | 그는/원한다/평화를 | peace는 눈에 보이지 않는 것이에요
e I/need/*paper* and a pen. | 나는/필요하다/종이와 펜 한 자루가 | paper는 셀 수 없고 pen은 셀 수 있어요
e The *air*/is/fresh/here. | 공기가/~하다/신선한/여기는 | air는 셀 수 없어요 | 3021 | 여기는 공기가 신선하다
e Mom/bought/*milk* and eggs. | 엄마는/사셨다/우유와 달걀들을 | milk는 그대로, egg에는 -s가 붙었어요
e *Friendship*/makes/us/happy. | 우정은/만든다/우리를/행복하게 | friendship은 셀 수 없어요 | 0231
t My brother/drinks/*juice*/every morning. | 내 남동생은/마신다/주스를/매일 아침 | 주스에게
t *Love*/is/strong. | 사랑은/~하다/강한 | 사랑을 | 021 | 사랑은 강하다
t We/need/*salt*. | 우리는/필요하다/소금이 | 설탕이
t *Snow*/covered/the road. | 눈이/덮었다/그 길을 | 비가
t *Paris*/is/beautiful. | 파리는/~하다/아름다운 | 파리들은 | 021 | 파리는 아름답다
t The boy/saved/*money*. | 그 소년은/모았다/돈을 | 시간을
g 비 오는 날의 간식 | 셀 수 없는 명사를 모두 찾아 누르세요
> It/is/a rainy day. | (해석 안 함)/~이다/비 오는 날 | 21 | 비 오는 날이다
> My sister and I/are/hungry. | 언니와 나는/~하다/배고픈 | 021 | 언니와 나는 배고프다
> We/have/*bread* and two eggs. | 우리는/있다/빵과 달걀 두 개가 | 021
> I/put/*cheese*/on the *bread*. | 나는/올린다/치즈를/빵 위에
> My sister/warms/the *milk*. | 언니는/데운다/그 우유를
> Our snack/is/ready. | 우리의 간식이/~하다/준비된 | 021 | 우리의 간식이 준비됐다
q I want ___. | water, a water, waters | 나는 물을 원한다 | water는 셀 수 없어서 a도 -s도 붙이지 않아요
q She lives in ___. | Seoul, a Seoul | 그녀는 서울에 산다 | 도시 이름에는 a를 붙이지 않아요
q He has ___ in his pocket. | money, moneys, a money | 그는 주머니에 돈이 있다 | money는 셀 수 없는 명사예요
q I bought ___ and milk. | apples, apple | 나는 사과들과 우유를 샀다 | apple은 셀 수 있어서 여럿이면 -s를 붙여요
q ___ is good for you. | Exercise, An exercises | 운동은 너에게 좋다 | 운동이라는 일반적인 뜻일 때는 셀 수 없어요
w We need clean air. | 우리는 깨끗한 공기가 필요하다
w He put salt in the soup. | 그는 수프에 소금을 넣었다

@ 1-2b | 1 | 2 | 셀 수 없는 것을 세는 방법
! 담는 그릇으로 세요 | 물은 셀 수 없지만 물을 담은 잔은 셀 수 있어요. 그래서 a glass of water처럼 그릇이나 모양을 빌려 세요. | *a glass of* water = 물 한 잔
! 둘이면 그릇에 -s | 두 잔이면 물이 아니라 잔에 -es를 붙여요. water는 언제나 그대로예요. | two *glasses* of water = 물 두 잔
! 무엇에 어떤 말을 쓸까요 | 따뜻한 음료는 cup, 찬 음료는 glass, 병에 든 것은 bottle, 그릇에 담은 것은 bowl을 써요. | *a cup of* tea = 차 한 잔 ; *a bottle of* juice = 주스 한 병 ; *a bowl of* soup = 수프 한 그릇
! 조각은 piece와 slice | 종이나 케이크 한 조각은 piece, 얇게 썬 빵이나 치즈는 slice를 써요. | *a piece of* paper = 종이 한 장 ; *two slices of* cheese = 치즈 두 장
e I/drink/*a glass of milk*/every night. | 나는/마신다/우유 한 잔을/매일 밤 | 우유를 잔으로 셌어요
e Dad/ordered/*two cups of coffee*. | 아빠는/주문하셨다/커피 두 잔을 | 둘이라서 cup에 -s가 붙었어요
e She/gave/me/*a piece of paper*. | 그녀는/주었다/나에게/종이 한 장을 | 종이는 piece로 세요 | 0231
e He/ate/*three bowls of rice*. | 그는/먹었다/밥 세 그릇을 | rice는 그대로, bowl에 -s가 붙어요
e We/bought/*five bottles of water*. | 우리는/샀다/물 다섯 병을 | water에는 -s를 붙이지 않아요
e I/put/*two slices of ham*/on my bread. | 나는/올렸다/햄 두 장을/내 빵 위에 | 얇게 썬 것은 slice로 세요
e *A cup of tea*/is/on the desk. | 차 한 잔이/있다/책상 위에 | 한 잔이라 is를 써요
e My brother/wants/*a piece of cake*. | 내 남동생은/원한다/케이크 한 조각을 | 케이크 조각은 piece로 세요
e Mina/finished/*a bowl of noodles*. | 미나는/다 먹었다/국수 한 그릇을 | 그릇에 담긴 음식은 bowl이에요
e They/need/*ten pieces of paper*. | 그들은/필요하다/종이 열 장이 | piece에만 -s가 붙어요
t Grandpa/drinks/*a cup of tea*/after lunch. | 할아버지는/드신다/차 한 잔을/점심 후에 | 차 두 잔을
t I/ate/*two slices of bread*. | 나는/먹었다/빵 두 조각을 | 빵 한 조각을
t *Three bottles of juice*/are/in the bag. | 주스 세 병이/있다/가방 안에 | 주스 세 잔이
t She/ordered/*a bowl of soup*. | 그녀는/주문했다/수프 한 그릇을 | 수프 두 그릇을
t Please bring/*two glasses of water*. | 가져다주세요/물 두 잔을 | 물 두 병을 | r
t He/cut/*a piece of pie*/for me. | 그는/잘랐다/파이 한 조각을/나를 위해 | 파이 전체를
g 아침 식사 준비 | 수를 세는 말(cup, glass 등)을 모두 찾아 누르세요
> Minji/makes/breakfast/for her family. | 민지는/만든다/아침을/가족을 위해
> She/pours/two *cups* of coffee/for her parents. | 그녀는/따른다/커피 두 잔을/부모님을 위해
> She/cuts/eight *slices* of bread. | 그녀는/자른다/빵 여덟 조각을
> Her brother/wants/a *glass* of milk and a *bowl* of cereal. | 그녀의 남동생은/원한다/우유 한 잔과 시리얼 한 그릇을
> Everyone/says,/Thank you, Minji! | 모두가/말한다/고마워 민지야 | 021 | 모두가 말한다. 고마워, 민지야!
q I need two ___ of paper. | pieces, piece, papers | 나는 종이 두 장이 필요하다 | 둘이면 piece에 -s를 붙여요
q She drank a ___ of water. | glass, slice, piece | 그녀는 물 한 잔을 마셨다 | 찬물은 glass로 세요
q He had three bowls of ___. | rice, rices | 그는 밥 세 그릇을 먹었다 | rice에는 -s를 붙이지 않아요
q Dad had two ___. | cups of coffee, cup of coffees | 아빠는 커피 두 잔을 드셨다 | -s는 그릇을 나타내는 cup에 붙여요
q I ate a ___ of cheese. | slice, bottle, cup | 나는 치즈 한 장을 먹었다 | 얇게 썬 것은 slice예요
w I want a cup of hot tea. | 나는 뜨거운 차 한 잔을 원한다
w We need three bottles of water. | 우리는 물 세 병이 필요하다

@ 1-3a | 1 | 3 | a와 an
! 아무거나 하나 | a와 an은 '하나의'라는 뜻이에요. 처음 말하는 것, 정해지지 않은 것 하나를 말할 때 써요. 우리말로는 보통 해석하지 않아요. | I saw *a* rabbit. = 나는 토끼 한 마리를 보았다
! 소리가 모음이면 an | 뒤에 오는 말의 첫소리가 아, 에, 이, 오, 우 같은 모음이면 an을 써요. 말하기 편하게 하려는 거예요. | *an* apple = 사과 하나 ; *an* egg = 달걀 하나 ; *a* banana = 바나나 하나
! 글자가 아니라 소리예요 | hour는 h로 시작하지만 h 소리가 안 나서 an을 써요. uniform은 u로 시작하지만 '유' 소리라서 a를 써요. | *an* hour = 한 시간 ; *a* uniform = 교복 한 벌
! 사이에 형용사가 오면 | a나 an은 바로 뒤에 오는 단어의 소리를 봐요. egg 앞이면 an이지만 big egg 앞이면 a예요. | *an* egg, *a* big egg = 달걀 하나, 큰 달걀 하나 ; *an* old car = 오래된 차 한 대
e My mom/is/*a* doctor. | 나의 엄마는/~이다/의사 | 직업을 말할 때 a를 붙여요 | 021 | 나의 엄마는 의사시다
e I/ate/*an* orange. | 나는/먹었다/오렌지 하나를 | orange는 모음 소리로 시작해요
e He/waited/for *an* hour. | 그는/기다렸다/한 시간 동안 | hour는 h 소리가 나지 않아요
e She/wears/*a* uniform. | 그녀는/입는다/교복을 | uniform은 '유' 소리로 시작해요
e It/is/*an* old story. | 그것은/~이다/오래된 이야기 | 바로 뒤의 old를 보고 an을 써요 | 021 | 그것은 오래된 이야기다
e We/live in/*a* small house. | 우리는/~에 산다/작은 집 | 바로 뒤의 small을 보고 a를 써요 | 021 | 우리는 작은 집에 산다
e I/have/*an* idea. | 나는/있다/좋은 생각이 하나 | idea는 모음 소리로 시작해요 | 021
e *An* elephant/has/big ears. | 코끼리는/가지고 있다/큰 귀를 | elephant는 모음 소리로 시작해요
e There is/*a* spider/on the wall. | 있다/거미 한 마리가/벽에 | 처음 말하는 거미라서 a를 써요 | r
e He/bought/*a* cap and two shirts. | 그는/샀다/모자 하나와 셔츠 두 벌을 | 하나라서 a, 둘은 -s
t My uncle/is/*an engineer*. | 나의 삼촌은/~이다/기술자 | 기술자들 | 021 | 나의 삼촌은 기술자다
t I/found/*a coin*/on the street. | 나는/발견했다/동전 하나를/길에서 | 동전 여러 개를
t She/told/us/*a scary story*. | 그녀는/말해 주었다/우리에게/무서운 이야기를 | 슬픈 이야기를 | 0231
t We/walked/for *an hour*. | 우리는/걸었다/한 시간 동안 | 하루 동안
t *An ant*/is/on your hand. | 개미 한 마리가/있다/네 손 위에 | 개미들이
t He/needs/*a new umbrella*. | 그는/필요하다/새 우산이 | 오래된 우산이
g 동물원 나들이 | a와 an을 모두 찾아 누르세요
> I/went to/*a* zoo/yesterday. | 나는/~에 갔다/동물원/어제 | 0321 | 나는 어제 동물원에 갔다
> First,/I/saw/*an* owl. | 먼저/나는/보았다/부엉이 한 마리를 | 0132
> It/was/on *a* tall tree. | 그것은/있었다/큰 나무 위에
> Then/*a* monkey/took/my hat! | 그때/원숭이 한 마리가/가져갔다/내 모자를 | 0132
> *An* old man/laughed. | 한 할아버지가/웃으셨다
q She has ___ aunt in Jeju. | an, a | 그녀는 제주에 이모가 한 분 있다 | aunt는 모음 소리로 시작해요
q This is ___ useful book. | a, an | 이것은 유용한 책이다 | useful은 '유' 소리로 시작해요
q I'll be back in ___ hour. | an, a | 한 시간 뒤에 돌아올게 | hour는 h 소리가 나지 않아요
q He is ___ honest boy. | an, a | 그는 정직한 소년이다 | honest도 h 소리가 나지 않아요
q It is ___ very old tree. | a, an | 그것은 아주 오래된 나무다 | 바로 뒤의 very를 보고 a를 써요
w There is an egg in the bowl. | 그릇에 달걀이 하나 있다
w My father is a cook. | 나의 아버지는 요리사이시다

@ 1-3b | 1 | 3 | the를 쓰는 때
! 바로 그것 | the는 '그'라는 뜻이에요. 말하는 사람과 듣는 사람이 어느 것인지 서로 알 때 써요. | Close *the* door. = 그 문을 닫아라
! 두 번째부터 the | 처음 말할 때는 a, 다시 말할 때는 the를 써요. 이제 어느 것인지 알기 때문이에요. | I have *a* cat. *The* cat is white. = 나는 고양이가 있다. 그 고양이는 하얗다
! 세상에 하나뿐인 것 | 해, 달, 지구, 하늘처럼 하나뿐이라 누구나 아는 것에는 처음부터 the를 써요. | *The* sun is hot. = 태양은 뜨겁다
! 악기를 연주할 때 | 악기를 연주한다고 말할 때는 악기 이름 앞에 the를 써요. 운동 이름에는 쓰지 않아요. | I play *the* piano. = 나는 피아노를 친다 ; I play soccer. = 나는 축구를 한다
e I/found/a key.// *The* key/is/small. | 나는/찾았다/열쇠 하나를//그 열쇠는/~하다/작은 | 다시 말하는 열쇠라 the를 써요 |  | 나는 열쇠 하나를 찾았다. 그 열쇠는 작다
e Look at/*the* moon. | 봐/달을 | 달은 하나뿐이에요 | r
e My cousin/plays/*the* flute. | 내 사촌은/연주한다/플루트를 | 악기를 연주할 때 the를 써요
e Please open/*the* window. | 열어 주세요/그 창문을 | 어느 창문인지 서로 알아요 | r
e *The* earth/is/round. | 지구는/~하다/둥근 | 지구는 하나뿐이에요 | 021 | 지구는 둥글다
e *The* shoes/are/too small. | 그 신발은/~하다/너무 작은 | 여럿 앞에도 the를 쓸 수 있어요 | 021 | 그 신발은 너무 작다
e Birds/fly/in *the* sky. | 새들은/난다/하늘에서 | 하늘은 하나뿐이에요
e Where is/*the* bathroom? | 어디에 있나요/그 화장실은 | 이 건물의 화장실을 말해요 | r | 화장실은 어디에 있나요?
e He/plays/baseball/after school. | 그는/한다/야구를/방과 후에 | 운동 이름에는 the를 쓰지 않아요
e *The* girls in the photo/are/my friends. | 사진 속의 그 소녀들은/~이다/내 친구들 | 어느 소녀들인지 알려 주니까 the를 써요 | 021 | 사진 속의 그 소녀들은 내 친구들이다
t Turn off/*the light*. | 꺼라/그 불을 | 아무 불이나 하나를 | r
t *The sun*/rises/in the east. | 태양은/뜬다/동쪽에서 | 달은
t My sister/plays/*the drums*. | 내 누나는/연주한다/드럼을 | 축구를
t *The dog*/followed/me/home. | 그 개는/따라왔다/나를/집까지 | 어떤 개 한 마리는
t I/know/*the answer*. | 나는/안다/그 답을 | 그 질문을
t *The apples*/are/sweet. | 그 사과들은/~하다/달콤한 | 사과 하나는 | 021 | 그 사과들은 달콤하다
g 잃어버린 고양이 | the를 모두 찾아 누르세요
> I/saw/a cat/in *the* park. | 나는/보았다/고양이 한 마리를/공원에서
> *The* cat/was/very thin. | 그 고양이는/~했다/매우 마른 | 021 | 그 고양이는 매우 말랐었다
> I/gave/*the* cat/some fish. | 나는/주었다/그 고양이에게/생선을 조금 | 0231
> Then/a girl/came. | 그때/한 소녀가/왔다 |  | 그때 한 소녀가 왔다
> *The* girl/said,/That is my cat! | 그 소녀는/말했다/그건 내 고양이야 | 021 | 그 소녀는 말했다. 그건 내 고양이야!
q I have a bike. ___ bike is blue. | The, A, An | 나는 자전거가 있다. 그 자전거는 파랗다 | 다시 말하는 자전거라 The를 써요
q ___ moon is bright tonight. | The, A | 오늘 밤 달이 밝다 | 달은 하나뿐이에요
q She plays ___ guitar. | the, a guitar | 그녀는 기타를 친다 | 악기를 연주할 때 the를 써요
q We play ___ after lunch. | tennis, the tennis | 우리는 점심 후에 테니스를 친다 | 운동 이름에는 the를 쓰지 않아요
q Can you pass me ___ salt? | the, a | 그 소금 좀 건네줄래? | 식탁 위의 소금, 서로 아는 것이에요
w The boys play the violin. | 그 소년들은 바이올린을 연주한다
w Please close the box. | 그 상자를 닫아 주세요
`;
