// 파닉스 수업 내용. @ 수업 | 단계 | 제목   l 글자 | 낱말 뜻 그림 | 낱말 뜻 그림   b 낱말 뜻 그림 ; … (글자를 이어 읽을 낱말)   s 문장 | 해석 | 그림
// 소리 파일은 snd/ph.bin. 낱말이나 문장을 바꾸면 소리도 다시 만들어야 함
const SRC = `
@ p01 | 1 | s a t
l s | sun 해 ☀️ | sock 양말 🧦
l a | apple 사과 🍎 | ant 개미 🐜
l t | tiger 호랑이 🐯 | tent 텐트 ⛺
b at ~에 📍 ; sat 앉았다 🪑
@ p02 | 1 | p i n
l p | pig 돼지 🐷 | pizza 피자 🍕
l i | insect 곤충 🐜 | iguana 이구아나 🦎
l n | nose 코 👃 | nut 견과 🌰
b pin 핀 📌 ; nap 낮잠 😴 ; tap 수도꼭지 🚰
@ p03 | 1 | m d g
l m | moon 달 🌙 | milk 우유 🥛
l d | dog 개 🐶 | duck 오리 🦆
l g | goat 염소 🐐 | grapes 포도 🍇
b map 지도 🗺️ ; dig 땅을 파다 ⛏️ ; dad 아빠 👨‍👦
@ p04 | 1 | o c k
l o | octopus 문어 🐙 | otter 수달 🦦
l c | cat 고양이 🐱 | car 자동차 🚗
l k | key 열쇠 🔑 | kite 연 🪁
b cat 고양이 🐱 ; dog 개 🐶 ; pot 냄비 🍲
@ p05 | 1 | e u r
l e | egg 달걀 🥚 | elephant 코끼리 🐘
l u | umbrella 우산 ☂️ | up 위로 ⬆️
l r | rabbit 토끼 🐰 | rocket 로켓 🚀
b red 빨간 🔴 ; sun 해 ☀️ ; run 달리다 🏃
@ p06 | 1 | h b f
l h | hat 모자 🎩 | horse 말 🐴
l b | bus 버스 🚌 | banana 바나나 🍌
l f | fish 물고기 🐟 | fox 여우 🦊
b hat 모자 🎩 ; bus 버스 🚌 ; bed 침대 🛏️
@ p07 | 1 | l j v
l l | lion 사자 🦁 | lemon 레몬 🍋
l j | juice 주스 🧃 | jeans 청바지 👖
l v | violin 바이올린 🎻 | van 승합차 🚐
b leg 다리 🦵 ; van 승합차 🚐 ; jet 제트기 ✈️
@ p08 | 1 | w x y
l w | watch 손목시계 ⌚ | wolf 늑대 🐺
l x | box 상자 📦 | fox 여우 🦊
l y | yo-yo 요요 🪀 | yarn 털실 🧶
b fox 여우 🦊 ; wet 젖은 💦 ; yes 네 ✅
@ p09 | 1 | z q
l z | zebra 얼룩말 🦓 | zero 영 0️⃣
l q | queen 여왕 👸 | quiet 조용한 🤫
b zip 지퍼를 잠그다 🤐 ; six 여섯 6️⃣ ; box 상자 📦
@ p10 | 2 | a -at -an
b cat 고양이 🐱 ; hat 모자 🎩 ; bat 박쥐 🦇 ; man 남자 👨 ; van 승합차 🚐 ; pan 프라이팬 🍳
s The cat is in the hat. | 고양이가 모자 안에 있어요. | 🐱🎩
s A man is in the van. | 한 남자가 승합차 안에 있어요. | 👨🚐
s I see a bat. | 나는 박쥐를 봐요. | 🦇
@ p11 | 2 | a -ap -ad -ag
b map 지도 🗺️ ; cap 모자 🧢 ; nap 낮잠 😴 ; dad 아빠 👨‍👦 ; sad 슬픈 😢 ; bag 가방 👜
s Dad has a map. | 아빠는 지도가 있어요. | 👨‍👦🗺️
s The cap is in the bag. | 모자가 가방 안에 있어요. | 🧢👜
s I am sad. | 나는 슬퍼요. | 😢
@ p12 | 2 | e -et -en
b net 그물 🥅 ; wet 젖은 💦 ; jet 제트기 ✈️ ; hen 암탉 🐔 ; ten 열 🔟 ; pen 펜 🖊️
s The hen is wet. | 암탉이 젖었어요. | 🐔💦
s A pen is in the net. | 펜이 그물 안에 있어요. | 🖊️🥅
s I can see a jet. | 나는 제트기를 볼 수 있어요. | ✈️
@ p13 | 2 | e -ed -eg -eb
b bed 침대 🛏️ ; red 빨간 🔴 ; leg 다리 🦵 ; web 거미줄 🕸️ ; yes 네 ✅ ; vet 수의사 🩺
s The bed is red. | 그 침대는 빨간색이에요. | 🛏️🔴
s The vet has a hen. | 수의사는 암탉이 있어요. | 🩺🐔
s I see a web. | 나는 거미줄을 봐요. | 🕸️
@ p14 | 2 | i -ig -in
b pig 돼지 🐷 ; big 큰 🐘 ; dig 땅을 파다 ⛏️ ; pin 핀 📌 ; win 이기다 🏆 ; bin 쓰레기통 🗑️
s The pig is big. | 그 돼지는 커요. | 🐷🐘
s The pig can dig. | 그 돼지는 땅을 팔 수 있어요. | 🐷⛏️
s I can win. | 나는 이길 수 있어요. | 🏆
@ p15 | 2 | i -it -ip -ix -id
b sit 앉다 🪑 ; hit 치다 🔨 ; lip 입술 👄 ; zip 지퍼를 잠그다 🤐 ; six 여섯 6️⃣ ; kid 아이 👦
s The kid can sit. | 그 아이는 앉을 수 있어요. | 👦🪑
s I see six pigs. | 나는 돼지 여섯 마리를 봐요. | 6️⃣🐷
s Zip the bag. | 가방의 지퍼를 잠가요. | 🤐👜
@ p16 | 2 | o -ot -op
b hot 뜨거운 🔥 ; pot 냄비 🍲 ; dot 점 ⚫ ; mop 대걸레 🧹 ; top 꼭대기 🔝 ; hop 깡충 뛰다 🐇
s The pot is hot. | 그 냄비는 뜨거워요. | 🍲🔥
s The mop is wet. | 그 대걸레는 젖었어요. | 🧹💦
s I can hop. | 나는 깡충 뛸 수 있어요. | 🐇
@ p17 | 2 | o -og -ox
b dog 개 🐶 ; log 통나무 🪵 ; fog 안개 🌫️ ; fox 여우 🦊 ; box 상자 📦 ; ox 황소 🐂
s The fox is in the box. | 여우가 상자 안에 있어요. | 🦊📦
s The dog is on the log. | 개가 통나무 위에 있어요. | 🐶🪵
s The ox is big. | 그 황소는 커요. | 🐂
@ p18 | 2 | u -ug -un
b bug 벌레 🐛 ; mug 머그잔 ☕ ; hug 껴안다 🤗 ; sun 해 ☀️ ; run 달리다 🏃 ; fun 재미 🎉
s The bug is in the mug. | 벌레가 머그잔 안에 있어요. | 🐛☕
s I can run in the sun. | 나는 햇볕 속에서 달릴 수 있어요. | 🏃☀️
s It is fun. | 재미있어요. | 🎉
@ p19 | 2 | u -up -ut -us -ub
b cup 컵 🥤 ; pup 강아지 🐶 ; nut 견과 🌰 ; cut 자르다 ✂️ ; bus 버스 🚌 ; tub 욕조 🛁
s The pup is in the tub. | 강아지가 욕조 안에 있어요. | 🐶🛁
s The nut is in the cup. | 견과가 컵 안에 있어요. | 🌰🥤
s I see a big bus. | 나는 큰 버스를 봐요. | 🚌
`;
const word = x => { const a = x.trim().split(' '); return { w: a[0], pic: a.at(-1), ko: a.slice(1, -1).join(' ') }; };
export const STAGES = [{ n: 1, name: '1단계', sub: '글자와 소리' }, { n: 2, name: '2단계', sub: '소리 이어 읽기' }];
export const LESSONS = []; for (const l of SRC.split('\n')) { if (!l.trim()) continue; const k = l[0], x = l.slice(1).split('|').map(s => s.trim()), L = LESSONS.at(-1);
  if (k === '@') LESSONS.push({ id: x[0], stage: +x[1], title: x[2], letters: [], words: [], sents: [] }); else if (k === 'l') L.letters.push({ ch: x[0], pics: x.slice(1).map(word) }); else if (k === 'b') L.words = x[0].split(';').map(word); else L.sents.push({ en: x[0], ko: x[1], pic: x[2] }); }
export const get = id => LESSONS.find(l => l.id === id);
