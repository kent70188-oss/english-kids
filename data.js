// 英文小學堂的學習內容（全部自己整理，不需要網路）
// 單字依國小英語課常見主題整理，約 300 個（參考教育部國小基本字詞的範圍）

// ---------- 26 個字母：發音（KK 音標）＋三個例字 ----------
export const LETTERS = [
  ['A', '/æ/', 'apple🍎 ant🐜 alligator🐊'],
  ['B', '/b/', 'bear🐻 ball⚽ banana🍌'],
  ['C', '/k/', 'cat🐱 cake🍰 car🚗'],
  ['D', '/d/', 'dog🐶 duck🦆 door🚪'],
  ['E', '/ɛ/', 'egg🥚 elephant🐘 elf🧝'],
  ['F', '/f/', 'fish🐟 frog🐸 fox🦊'],
  ['G', '/g/', 'goat🐐 gift🎁 grapes🍇'],
  ['H', '/h/', 'hat🎩 horse🐴 house🏠'],
  ['I', '/ɪ/', 'insect🐛 ink🖋️ iguana🦎'],
  ['J', '/dʒ/', 'juice🧃 jacket🧥 jet✈️'],
  ['K', '/k/', 'key🔑 king🤴 kangaroo🦘'],
  ['L', '/l/', 'lion🦁 leaf🍃 lemon🍋'],
  ['M', '/m/', 'monkey🐒 moon🌙 milk🥛'],
  ['N', '/n/', 'nose👃 nut🥜 nine9'],
  ['O', '/ɑ/', 'octopus🐙 ox🐂 otter🦦'],
  ['P', '/p/', 'pig🐷 pen🖊️ pizza🍕'],
  ['Q', '/kw/', 'queen👸 question❓ quiet🤫'],
  ['R', '/r/', 'rabbit🐰 rain🌧️ robot🤖'],
  ['S', '/s/', 'sun☀️ snake🐍 sock🧦'],
  ['T', '/t/', 'tiger🐯 tree🌳 train🚆'],
  ['U', '/ʌ/', 'umbrella☂️ up⬆️ under⬇️'],
  ['V', '/v/', 'van🚐 violin🎻 volcano🌋'],
  ['W', '/w/', 'water💧 watch⌚ whale🐳'],
  ['X', '/ks/', 'fox🦊 box📦 six6'],
  ['Y', '/j/', 'yo-yo🪀 yellow💛 yes✅'],
  ['Z', '/z/', 'zebra🦓 zero0 zoo🏞️'],
].map(([L, sound, ex]) => ({ L, l: L.toLowerCase(), sound, words: splitEmoji(ex) }));

// 字母、自然發音例字的中文（主題單字裡有的會直接用那邊的）
const EXTRA_ZH = {"ant": "螞蟻", "alligator": "短吻鱷", "elf": "小精靈", "fox": "狐狸", "goat": "山羊", "gift": "禮物", "grapes": "葡萄", "insect": "昆蟲", "ink": "墨水", "iguana": "鬣蜥", "jet": "噴射機", "key": "鑰匙", "king": "國王", "kangaroo": "袋鼠", "leaf": "葉子", "moon": "月亮", "nut": "堅果", "octopus": "章魚", "ox": "公牛", "otter": "水獺", "queen": "女王", "question": "問題", "rain": "雨", "sun": "太陽", "sock": "襪子", "tree": "樹", "up": "向上", "van": "廂型車", "violin": "小提琴", "volcano": "火山", "watch": "手錶", "whale": "鯨魚", "box": "盒子", "yo-yo": "溜溜球", "zero": "零", "map": "地圖", "bat": "蝙蝠", "net": "網子", "pin": "圖釘", "lip": "嘴唇", "kid": "小孩", "pot": "鍋子", "mop": "拖把", "cup": "杯子", "bug": "小蟲", "ship": "船", "shoe": "鞋子", "shell": "貝殼", "brush": "刷子", "chick": "小雞", "cheese": "起司", "cherry": "櫻桃", "thumb": "大拇指", "bath": "洗澡", "thank": "謝謝", "wheel": "摩天輪；輪子", "when": "什麼時候", "lock": "鎖", "back": "回去；背", "neck": "脖子", "ring": "戒指", "song": "歌", "strong": "強壯的", "lake": "湖", "gate": "大門", "plane": "飛機", "smile": "微笑", "rose": "玫瑰", "bone": "骨頭", "note": "筆記；便條", "cube": "方塊", "mute": "靜音", "huge": "巨大的", "tube": "管子；試管", "bee": "蜜蜂", "feet": "腳（複數）", "sea": "海", "snail": "蝸牛", "paint": "油漆；畫", "day": "天；白天", "soap": "肥皂", "snow": "雪", "bowl": "碗", "food": "食物", "spoon": "湯匙", "boot": "靴子", "pool": "游泳池", "wood": "木頭；樹林", "hook": "鉤子；釣鉤", "owl": "貓頭鷹", "crown": "皇冠", "cloud": "雲", "star": "星星", "farm": "農場", "shark": "鯊魚", "card": "卡片", "corn": "玉米", "fork": "叉子", "storm": "暴風雨", "horn": "號角；喇叭", "north": "北方", "turtle": "烏龜", "photo": "照片", "dolphin": "海豚", "alphabet": "字母表", "graph": "圖表", "knife": "刀子", "knock": "敲門", "wrong": "錯的", "wrist": "手腕", "light": "燈；光", "high": "高的", "right": "對的", "fight": "打架", "bright": "明亮的", "puppy": "小狗", "cry": "哭", "city": "城市", "gym": "體育館", "giraffe": "長頸鹿", "yawn": "打哈欠", "straw": "吸管", "paw": "腳掌", "sauce": "醬汁", "vacation": "假期", "lotion": "乳液", "nation": "國家", "action": "動作", "candle": "蠟燭", "bottle": "瓶子", "under": "在…下面", "sky": "天空", "long": "長的", "hand": "手"};
// 「apple🍎 ant🐜」→ [{en:'apple', pic:'🍎', zh}, …]
function splitEmoji(s) {
  return s.split(' ').map((t) => {
    const m = t.match(/^([A-Za-z' -]+)(.*)$/);
    return { en: m[1], pic: m[2], get zh() { return EXTRA_ZH[m[1].toLowerCase()] || ZH_OF[m[1].toLowerCase()] || ''; } };
  });
}
const ZH_OF = {};

// ---------- 自然發音：由簡單到難 ----------
export const PHONICS = [
  { id: 'short-a', title: '短母音 a', sound: '/æ/', tip: '嘴巴張大，像「ㄝ」和「ㄚ」中間', words: 'cat🐱 hat🎩 map🗺️ bag👜 hand✋ bat🦇' },
  { id: 'short-e', title: '短母音 e', sound: '/ɛ/', tip: '像「ㄝ」，嘴巴不要張太大', words: 'bed🛏️ red🔴 pen🖊️ ten10 leg🦵 net🥅' },
  { id: 'short-i', title: '短母音 i', sound: '/ɪ/', tip: '短短的「一」，嘴巴放鬆', words: 'pig🐷 six6 fish🐟 pin📌 lip👄 kid🧒' },
  { id: 'short-o', title: '短母音 o', sound: '/ɑ/', tip: '嘴巴張圓，像「ㄚ」', words: 'dog🐶 box📦 fox🦊 pot🍲 mop🧹 hot🔥' },
  { id: 'short-u', title: '短母音 u', sound: '/ʌ/', tip: '短短的「ㄜ」', words: 'cup☕ bus🚌 sun☀️ bug🐞 duck🦆 run🏃' },
  { id: 'sh', title: 'sh', sound: '/ʃ/', tip: '像叫人安靜的「噓」', words: 'ship🚢 fish🐟 shoe👟 shell🐚 sheep🐑 brush🖌️' },
  { id: 'ch', title: 'ch', sound: '/tʃ/', tip: '像「ㄑㄩ」很快地說', words: 'chick🐤 chair🪑 cheese🧀 lunch🍱 cherry🍒 watch⌚' },
  { id: 'th', title: 'th', sound: '/θ/', tip: '舌頭放在上下牙齒中間吹氣', words: 'three3 thumb👍 bath🛁 math➗ tooth🦷 thank🙏' },
  { id: 'wh', title: 'wh', sound: '/w/', tip: '和 w 一樣', words: 'whale🐳 wheel🎡 white⬜ what❓ when⏰ where📍' },
  { id: 'ck', title: 'ck', sound: '/k/', tip: '在字尾，和 k 一樣', words: 'duck🦆 sock🧦 clock🕰️ lock🔒 back🔙 neck🦒' },
  { id: 'ng', title: 'ng', sound: '/ŋ/', tip: '鼻音，像「ㄥ」', words: 'king🤴 ring💍 sing🎤 song🎵 long📏 strong💪' },
  { id: 'a_e', title: 'a_e（字尾的 e 不發音）', sound: '/e/', tip: 'a 唸字母本身的名字「A」', words: 'cake🍰 lake🏞️ game🎮 gate🚧 snake🐍 plane✈️' },
  { id: 'i_e', title: 'i_e', sound: '/aɪ/', tip: 'i 唸字母本身的名字「I」', words: 'bike🚲 kite🪁 five5 nine9 rice🍚 smile😊' },
  { id: 'o_e', title: 'o_e', sound: '/o/', tip: 'o 唸字母本身的名字「O」', words: 'home🏠 nose👃 rose🌹 bone🦴 phone📱 note📝' },
  { id: 'u_e', title: 'u_e', sound: '/ju/', tip: 'u 唸字母本身的名字「U」', words: 'cube🧊 cute🥰 mute🔇 huge🐘 tube🧪 June📅' },
  { id: 'ee', title: 'ee / ea', sound: '/i/', tip: '長長的「一」', words: 'tree🌳 bee🐝 feet🦶 green🟢 tea🍵 sea🌊' },
  { id: 'ai', title: 'ai / ay', sound: '/e/', tip: '和 a_e 一樣唸「A」', words: 'rain🌧️ train🚆 snail🐌 paint🎨 day🌞 play🎲' },
  { id: 'oa', title: 'oa / ow', sound: '/o/', tip: '和 o_e 一樣唸「O」', words: 'boat⛵ coat🧥 goat🐐 soap🧼 snow❄️ bowl🥣' },
  { id: 'oo', title: 'oo（長）', sound: '/u/', tip: '長長的「ㄨ」', words: 'moon🌙 zoo🦁 food🍱 spoon🥄 boot👢 pool🏊' },
  { id: 'oo2', title: 'oo（短）', sound: '/ʊ/', tip: '短短的「ㄨ」', words: 'book📖 cook🍳 foot🦶 wood🌲 hook🎣 look👀' },
  { id: 'ow', title: 'ow / ou', sound: '/aʊ/', tip: '像「ㄠ」', words: 'cow🐄 owl🦉 crown👑 house🏠 mouse🐭 cloud☁️' },
  { id: 'ar', title: 'ar', sound: '/ɑr/', tip: '「ㄚ」再捲舌', words: 'car🚗 star⭐ park🏞️ farm🚜 shark🦈 card💳' },
  { id: 'or', title: 'or', sound: '/ɔr/', tip: '「ㄛ」再捲舌', words: 'corn🌽 fork🍴 horse🐴 storm⛈️ horn📯 north🧭' },
  { id: 'er', title: 'er / ir / ur', sound: '/ɝ/', tip: '捲舌的「ㄦ」', words: 'bird🐦 girl👧 shirt👕 nurse💉 turtle🐢 tiger🐯' },
  { id: 'ph', level: 'adv', title: 'ph', sound: '/f/', tip: 'ph 唸成 f', words: 'phone📱 photo📷 dolphin🐬 elephant🐘 alphabet🔤 graph📈' },
  { id: 'kn', level: 'adv', title: 'kn / wr（不發音的字母）', sound: '/n/ /r/', tip: 'kn 的 k、wr 的 w 不唸', words: 'knee🦵 knife🔪 knock🚪 write✍️ wrong❌ wrist⌚' },
  { id: 'igh', level: 'adv', title: 'igh', sound: '/aɪ/', tip: 'gh 不發音，唸字母 I', words: 'light💡 night🌙 high⬆️ right✅ fight🥊 bright🌞' },
  { id: 'y', level: 'adv', title: '字尾 y', sound: '/i/ /aɪ/', tip: '長字尾的 y 唸「一」；短字 my、fly 唸「I」', words: 'happy😊 baby👶 candy🍬 puppy🐶 sky🌌 cry😢' },
  { id: 'soft', level: 'adv', title: '軟音 c / g', sound: '/s/ /dʒ/', tip: 'c、g 後面接 e、i、y 時，唸 s 和 j', words: 'city🏙️ rice🍚 pencil✏️ gym🏋️ orange🍊 giraffe🦒' },
  { id: 'aw', level: 'adv', title: 'aw / au', sound: '/ɔ/', tip: '像「ㄛ」', words: 'yawn🥱 draw🖍️ straw🥤 paw🐾 August📅 sauce🥫' },
  { id: 'tion', level: 'adv', title: 'tion', sound: '/ʃən/', tip: '唸「遜」，常在長字尾巴', words: 'station🚉 vacation🏖️ question❓ lotion🧴 nation🏳️ action🎬' },
  { id: 'le', level: 'adv', title: '字尾 le', sound: '/əl/', tip: '輕輕的「ㄜㄌ」', words: 'apple🍎 table🍽️ turtle🐢 candle🕯️ bottle🍼 purple🟣' },
].map((p) => ({ ...p, level: p.level || 'basic', words: splitEmoji(p.words) }));

// ---------- 約 300 個基本單字：英文|中文|圖示|例句 ----------
const RAW = {
  numbers: ['數字', '🧮', `
one|一|1|I have one nose.
two|二|2|I have two eyes.
three|三|3|There are three cats.
four|四|4|A dog has four legs.
five|五|5|I have five fingers on one hand.
six|六|6|I get up at six.
seven|七|7|There are seven days in a week.
eight|八|8|An octopus has eight arms.
nine|九|9|I am nine years old.
ten|十|10|I can count to ten.
eleven|十一|11|My brother is eleven.
twelve|十二|12|There are twelve months in a year.
thirteen|十三|13|My sister is thirteen.
fourteen|十四|14|I have fourteen pencils.
fifteen|十五|15|Fifteen students are in the class.
sixteen|十六|16|My cousin is sixteen.
seventeen|十七|17|I see seventeen birds.
eighteen|十八|18|There are eighteen books.
nineteen|十九|19|Nineteen kids are playing.
twenty|二十|20|I have twenty crayons.`],
  colors: ['顏色', '🎨', `
red|紅色|🔴|The apple is red.
blue|藍色|🔵|The sky is blue.
yellow|黃色|🟡|The banana is yellow.
green|綠色|🟢|The leaf is green.
orange|橘色|🟠|I like orange.
purple|紫色|🟣|Grapes are purple.
pink|粉紅色|sw:#f48fb1|Her dress is pink.
black|黑色|⚫|My cat is black.
white|白色|⚪|Snow is white.
brown|咖啡色|🟤|The bear is brown.
gray|灰色|sw:#9e9e9e|The elephant is gray.
color|顏色|svg:color|What color is it?`],
  animals: ['動物', '🐾', `
dog|狗|🐶|I have a dog.
cat|貓|🐱|The cat is sleeping.
bird|鳥|🐦|The bird can fly.
fish|魚|🐟|The fish can swim.
pig|豬|🐷|The pig is pink.
cow|乳牛|🐄|The cow gives us milk.
horse|馬|🐴|The horse runs fast.
duck|鴨子|🦆|The duck is in the water.
chicken|雞|🐔|The chicken is eating.
rabbit|兔子|🐰|The rabbit has long ears.
tiger|老虎|🐯|The tiger is big.
lion|獅子|🦁|The lion is the king of animals.
monkey|猴子|🐒|The monkey likes bananas.
elephant|大象|🐘|The elephant has a long nose.
bear|熊|🐻|The bear is brown.
mouse|老鼠|🐭|The mouse is small.
sheep|綿羊|🐑|The sheep is white.
frog|青蛙|🐸|The frog can jump.
snake|蛇|🐍|The snake is long.
zebra|斑馬|🦓|The zebra is black and white.
animal|動物|grp:🐶🐱🐰|What animal do you like?`],
  food: ['食物', '🍎', `
apple|蘋果|🍎|I eat an apple every day.
banana|香蕉|🍌|The banana is yellow.
grape|葡萄|🍇|I like grapes.
strawberry|草莓|🍓|The strawberry is red.
watermelon|西瓜|🍉|Watermelon is sweet.
lemon|檸檬|🍋|The lemon is sour.
bread|麵包|🍞|I have bread for breakfast.
rice|米飯|🍚|We eat rice for dinner.
noodles|麵|🍜|I like noodles.
egg|蛋|🥚|I eat an egg.
milk|牛奶|🥛|I drink milk.
water|水|💧|Can I have some water?
juice|果汁|🧃|I want orange juice.
tea|茶|🍵|Grandpa drinks tea.
cake|蛋糕|🍰|Happy birthday! Here is a cake.
candy|糖果|🍬|Don't eat too much candy.
cookie|餅乾|🍪|The cookie is yummy.
hamburger|漢堡|🍔|I want a hamburger.
pizza|披薩|🍕|Let's eat pizza.
sandwich|三明治|🥪|Mom makes a sandwich.
soup|湯|🥣|The soup is hot.
ice cream|冰淇淋|🍦|I like ice cream.
breakfast|早餐|🥞|What do you eat for breakfast?
lunch|午餐|🍱|It's time for lunch.
dinner|晚餐|🍽️|We have dinner at seven.`],
  family: ['家人', '👪', `
family|家人|👪|I love my family.
father|爸爸|🧔|This is my father.
mother|媽媽|🤱|My mother is a teacher.
dad|爸爸（口語）|👨|Dad, I'm home!
mom|媽媽（口語）|👩|Mom, I'm hungry.
brother|哥哥／弟弟|👦|My brother is tall.
sister|姊姊／妹妹|👧|My sister is cute.
grandfather|爺爺／外公|👴|My grandfather is seventy.
grandmother|奶奶／外婆|👵|My grandmother cooks well.
baby|嬰兒|👶|The baby is sleeping.
friend|朋友|👫|She is my good friend.
boy|男孩|👦|The boy is running.
girl|女孩|👧|The girl is singing.
man|男人|👨|The man is a doctor.
woman|女人|👩|The woman is reading.
uncle|叔叔／舅舅|🤵|My uncle is funny.
aunt|阿姨／姑姑|💁|My aunt lives in Taipei.`],
  body: ['身體', '🧍', `
head|頭|🧑|Touch your head.
face|臉|🙂|Wash your face.
eye|眼睛|👁️|I have two eyes.
ear|耳朵|👂|The rabbit has long ears.
nose|鼻子|👃|The elephant has a long nose.
mouth|嘴巴|👄|Open your mouth.
hand|手|✋|Raise your hand.
arm|手臂|💪|My arm is strong.
leg|腿|🦵|A bird has two legs.
foot|腳|🦶|My foot hurts.
hair|頭髮|💇|She has long hair.
tooth|牙齒|🦷|I have a loose tooth.
finger|手指|☝️|I have ten fingers.
knee|膝蓋|🧎|I hurt my knee.
shoulder|肩膀|🤷|Head and shoulders, knees and toes.`],
  school: ['學校', '🏫', `
school|學校|🏫|I go to school by bus.
teacher|老師|svg:teacher|Our teacher is nice.
student|學生|🧒|I am a student.
book|書|📖|Open your book.
pen|原子筆|🖊️|May I use your pen?
pencil|鉛筆|✏️|I have a pencil.
eraser|橡皮擦|🧽|Can I borrow your eraser?
ruler|尺|📏|This ruler is long.
bag|書包|🎒|My bag is heavy.
desk|書桌|svg:desk|The book is on the desk.
chair|椅子|🪑|Sit on the chair.
classroom|教室|svg:classroom|Our classroom is big.
crayon|蠟筆|🖍️|I draw with crayons.
notebook|筆記本|📓|Write in your notebook.
glue|膠水|🧴|I need some glue.
scissors|剪刀|✂️|Be careful with the scissors.
computer|電腦|💻|We have computer class today.
English|英文|🔤|I like English.
class|課；班級|🔔|We have English class today.`],
  clothes: ['衣服', '👕', `
shirt|襯衫|👔|He wears a white shirt.
T-shirt|T恤|👕|I like this T-shirt.
pants|長褲|👖|My pants are blue.
shorts|短褲|🩳|I wear shorts in summer.
skirt|裙子|svg:skirt|Her skirt is red.
dress|洋裝|👗|She has a pretty dress.
coat|外套（大衣）|🧥|Put on your coat.
jacket|夾克|🥼|It's cold. Wear a jacket.
hat|帽子|👒|I wear a hat in the sun.
cap|棒球帽|🧢|My cap is blue.
shoes|鞋子|👟|Take off your shoes.
socks|襪子|🧦|My socks are white.
gloves|手套|🧤|Wear gloves in winter.
scarf|圍巾|🧣|This scarf is warm.
glasses|眼鏡|👓|Grandpa wears glasses.`],
  home: ['家裡', '🏠', `
house|房子|🏠|This is my house.
home|家|🏡|I go home at four.
room|房間|🚪|This is my room.
bedroom|臥室|🛌|My bedroom is small.
kitchen|廚房|🍳|Mom is in the kitchen.
bathroom|浴室|🛁|Where is the bathroom?
living room|客廳|🛋️|We watch TV in the living room.
bed|床|🛏️|It's time for bed.
table|桌子|svg:table|The cake is on the table.
sofa|沙發|🛋️|The cat is on the sofa.
door|門|🚪|Please close the door.
window|窗戶|svg:window|Open the window, please.
TV|電視|📺|I watch TV after dinner.
lamp|檯燈|💡|Turn on the lamp.
clock|時鐘|🕰️|The clock is on the wall.
phone|電話；手機|📱|Dad is on the phone.`],
  weather: ['天氣季節', '🌤️', `
sunny|晴朗的|☀️|It's sunny today.
rainy|下雨的|🌧️|It's rainy. Take an umbrella.
cloudy|多雲的|☁️|It's cloudy today.
windy|颳風的|🌬️|It's windy. Let's fly a kite.
snowy|下雪的|🌨️|It's snowy in winter.
hot|熱的|🥵|It's hot in summer.
cold|冷的|🥶|It's cold today.
warm|溫暖的|🌤️|Spring is warm.
cool|涼爽的|😎|Fall is cool.
spring|春天|🌸|Flowers bloom in spring.
summer|夏天|🌞|We swim in summer.
fall|秋天|🍂|Leaves fall in fall.
winter|冬天|⛄|Winter is cold.
weather|天氣|🌦️|How's the weather today?
umbrella|雨傘|☂️|Don't forget your umbrella.`],
  time: ['時間日子', '📅', `
Monday|星期一|cal:週一|I have English on Monday.
Tuesday|星期二|cal:週二|Today is Tuesday.
Wednesday|星期三|cal:週三|We play basketball on Wednesday.
Thursday|星期四|cal:週四|See you on Thursday.
Friday|星期五|cal:週五|Friday is fun.
Saturday|星期六|cal:週六|I sleep late on Saturday.
Sunday|星期日|cal:週日|We go to the park on Sunday.
January|一月|cal:1月|January is cold.
February|二月|cal:2月|Chinese New Year is in February.
March|三月|cal:3月|My birthday is in March.
April|四月|cal:4月|It rains a lot in April.
May|五月|cal:5月|Mother's Day is in May.
June|六月|cal:6月|School ends in June.
July|七月|cal:7月|July is hot.
August|八月|cal:8月|Father's Day is in August in Taiwan.
September|九月|cal:9月|School starts in September.
October|十月|cal:10月|Halloween is in October.
November|十一月|cal:11月|November is cool.
December|十二月|cal:12月|Christmas is in December.
today|今天|🗓️|What day is it today?
morning|早上|🌅|Good morning!
afternoon|下午|🌇|Good afternoon!
evening|傍晚；晚上|🌆|Good evening!
night|夜晚|🌙|Good night!
birthday|生日|🎂|Happy birthday to you!`],
  actions: ['動作', '🏃', `
eat|吃|🍴|I eat breakfast at seven.
drink|喝|🥤|Drink some water.
run|跑|🏃|I can run fast.
walk|走路|🚶|I walk to school.
jump|跳|🦘|The frog can jump.
swim|游泳|🏊|Can you swim?
sing|唱歌|🎤|Let's sing a song.
dance|跳舞|💃|She likes to dance.
read|讀|🤓|I read a book every night.
write|寫|✍️|Write your name here.
draw|畫|🖼️|I can draw a cat.
play|玩|🤹|Let's play together.
sleep|睡覺|😴|The baby is sleeping.
go|去|🚦|Let's go to the park.
come|來|👈|Come here, please.
sit|坐|💺|Sit down, please.
stand|站|🧍|Stand up, please.
open|打開|📂|Open the door.
close|關上|📁|Close the window.
look|看|👀|Look at the board.
listen|聽|🎧|Listen to me.
speak|說|🗣️|Can you speak English?
cook|煮|🍲|Dad likes to cook.
fly|飛|🕊️|Birds can fly.
ride|騎|🏇|I ride a bike.
like|喜歡|❤️|I like dogs.
want|想要|💭|I want some juice.
have|有|🤲|I have a red pen.
see|看見|👁️|I see a bird.
help|幫忙|🤝|Can you help me?`],
  feelings: ['感覺和樣子', '😊', `
happy|快樂的|😊|I am happy today.
sad|難過的|😢|Why are you sad?
angry|生氣的|😠|Don't be angry.
tired|累的|😩|I am tired.
hungry|餓的|🤤|I am hungry. Let's eat.
thirsty|渴的|🚰|I am thirsty.
big|大的|svg:big|The elephant is big.
small|小的|svg:small|The mouse is small.
long|長的|svg:long|The snake is long.
short|短的；矮的|svg:short|My hair is short.
tall|高的|🦒|The giraffe is tall.
fat|胖的|svg:fat|The pig is fat.
thin|瘦的|svg:thin|The bird is thin.
new|新的|✨|I have a new bike.
old|老的；舊的|🏚️|My shoes are old.
good|好的|👍|Good job!
bad|壞的|👎|That's too bad.
beautiful|美麗的|💐|The flower is beautiful.
cute|可愛的|🥰|The baby is cute.
fast|快的|🐆|The car is fast.
slow|慢的|🐢|The turtle is slow.
fine|很好的|👌|I'm fine, thank you.`],
  places: ['交通和地方', '🚌', `
car|汽車|🚗|Dad drives a car.
bus|公車|🚌|I go to school by bus.
bike|腳踏車|🚲|I ride my bike to the park.
train|火車|🚆|Let's take the train.
airplane|飛機|✈️|The airplane is in the sky.
boat|船|⛵|The boat is on the lake.
taxi|計程車|🚕|Let's take a taxi.
MRT|捷運|🚇|I take the MRT to the zoo.
park|公園|⛲|Let's go to the park.
zoo|動物園|grp:🦁🦓🐘|We see lions at the zoo.
hospital|醫院|🏥|The doctor works at the hospital.
store|商店|🏪|I buy milk at the store.
library|圖書館|📚|I read books in the library.
restaurant|餐廳|🍝|We eat dinner at a restaurant.
beach|海灘|🏖️|We play at the beach.
supermarket|超市|🛒|Mom goes to the supermarket.
post office|郵局|🏤|Where is the post office?`],
  play: ['運動和玩具', '⚽', `
ball|球|🏐|Throw the ball to me.
basketball|籃球|🏀|I play basketball after school.
baseball|棒球|⚾|Baseball is fun.
soccer|足球|⚽|Let's play soccer.
badminton|羽毛球|🏸|My sister plays badminton.
doll|洋娃娃|🎎|She has a doll.
kite|風箏|🪁|Let's fly a kite.
robot|機器人|🤖|My robot can talk.
puzzle|拼圖|🧩|Let's do a puzzle.
toy|玩具|🧸|This is my favorite toy.
game|遊戲|🎮|Let's play a game.
music|音樂|🎵|I like music.`],
  jobs: ['職業', '🩺', `
doctor|醫生|🩺|The doctor is kind.
nurse|護理師|💉|The nurse helps sick people.
farmer|農夫|🌾|The farmer has many cows.
police officer|警察|👮|The police officer helps people.
firefighter|消防員|🚒|The firefighter is brave.
driver|司機|🚘|The bus driver is friendly.
singer|歌手|🎙️|She wants to be a singer.
cook|廚師|🍳|My uncle is a cook.
artist|畫家；藝術家|🖌️|The artist draws pictures.
worker|工人|👷|The worker is building a house.`],
  words: ['常用小字', '💬', `
yes|是|✅|Yes, I do.
no|不|❌|No, I don't.
I|我|svg:I|I am a student.
you|你|svg:you|Thank you.
he|他|svg:he|He is my brother.
she|她|svg:she|She is my sister.
we|我們|svg:we|We are friends.
they|他們|svg:they|They are my classmates.
it|它；牠|svg:it|It is a cat.
this|這個|svg:this|This is my pen.
that|那個|svg:that|That is a bird.
what|什麼|❓|What is this?
where|哪裡|🗺️|Where is my bag?
who|誰|🕵️|Who is he?
how|如何；怎樣|🤔|How are you?
and|和|➕|I like cats and dogs.
in|在…裡面|svg:in|The cat is in the box.
on|在…上面|svg:on|The book is on the desk.
under|在…下面|svg:under|The ball is under the chair.
here|這裡|svg:here|Come here.
there|那裡|svg:there|The park is over there.
please|請|🥺|Sit down, please.
thank you|謝謝|🙏|Thank you very much.
sorry|對不起|😥|I'm sorry.
hello|哈囉；你好|😃|Hello! I'm Amy.
goodbye|再見|👋|Goodbye! See you tomorrow.`],
};


// ---------- 進階單字（高年級、銜接國中）----------
const ADV = {
  subjects: ['學科', '📐', `
math|數學|➗|Math is my favorite subject.
science|自然科學|🔬|We did an experiment in science class.
history|歷史|📜|I like to learn about history.
geography|地理|🌏|We learn about maps in geography.
art|美術|🎨|We painted pictures in art class.
music|音樂|🎼|We sing songs in music class.
P.E.|體育|🤸|We play basketball in P.E. class.
Chinese|國語；中文|🀄|I have a Chinese test tomorrow.
homework|功課|📝|I finish my homework before dinner.
test|考試|💯|I got a hundred on the English test.
subject|科目|📑|What subject do you like best?
dictionary|字典|📕|Look up the word in the dictionary.`],
  feelings2: ['更多感覺', '🥳', `
excited|興奮的|🤩|I'm so excited about the field trip!
nervous|緊張的|😬|I feel nervous before a test.
proud|驕傲的；自豪的|😌|My parents are proud of me.
bored|無聊的|🥱|I'm bored. Let's play a game.
surprised|驚訝的|😲|I was surprised by the gift.
worried|擔心的|😟|Don't be worried. You can do it.
afraid|害怕的|😨|My sister is afraid of the dark.
lonely|寂寞的|😔|The old man feels lonely.
friendly|友善的|🤗|Our new classmate is very friendly.
lucky|幸運的|🍀|I was lucky to win the game.`],
  nature: ['自然和環境', '🌍', `
earth|地球|🌍|We live on the earth.
ocean|海洋|🌊|Whales live in the ocean.
mountain|山|⛰️|Yushan is the highest mountain in Taiwan.
forest|森林|🌲|Many animals live in the forest.
river|河|🏞️|The river is long and clean.
island|島|🏝️|Taiwan is a beautiful island.
plant|植物|🌱|Plants need water and sunlight.
environment|環境|🌳|We should protect the environment.
recycle|回收|♻️|We recycle bottles and paper.
pollution|污染|🏭|Air pollution is bad for our health.
planet|行星|🪐|Mars is a red planet.
sky|天空|🌌|There are many stars in the sky.`],
  tech: ['科技', '💻', `
internet|網路|🌐|I search for information on the internet.
website|網站|🔗|This website has many English games.
video|影片|📹|We watched a video about dinosaurs.
app|應用程式|📲|This app helps me learn English.
password|密碼|🔑|Don't tell anyone your password.
keyboard|鍵盤|⌨️|I type on the keyboard.
screen|螢幕|🖥️|Don't look at the screen for too long.
camera|相機|📷|Dad took photos with his camera.
message|訊息|💬|I sent a message to my friend.
online|線上的|📶|We had an online class yesterday.`],
  festivals: ['節日', '🏮', `
Chinese New Year|農曆新年|🧧|We get red envelopes at Chinese New Year.
Lantern Festival|元宵節|🏮|We see lanterns at the Lantern Festival.
Dragon Boat Festival|端午節|🐉|We eat rice dumplings at the Dragon Boat Festival.
Moon Festival|中秋節|🥮|We eat mooncakes at the Moon Festival.
Halloween|萬聖節|🎃|Kids wear costumes on Halloween.
Christmas|聖誕節|🎄|We decorate a tree at Christmas.
Teacher's Day|教師節|🎓|We say thank you to our teachers on Teacher's Day.
holiday|假日|🎡|Summer holiday is coming!
present|禮物|🎁|I got a present for my birthday.
celebrate|慶祝|🎉|We celebrate Grandma's birthday together.`],
  jobs2: ['更多職業', '🚀', `
scientist|科學家|🧪|The scientist works in a lab.
engineer|工程師|🛠️|My mom is an engineer.
pilot|飛行員|🛩️|The pilot flies the airplane.
astronaut|太空人|🚀|The astronaut went to space.
dentist|牙醫|🦷|The dentist checks my teeth.
vet|獸醫|🐕|The vet takes care of sick animals.
reporter|記者|📰|The reporter tells us the news.
chef|主廚|🥘|The chef cooks delicious food.
businessman|商人|💼|My uncle is a businessman.
writer|作家|🖋️|She wants to be a writer.`],
  actions2: ['更多動作', '🧠', `
borrow|借（進來）|📥|Can I borrow your pencil?
explain|解釋|📢|Can you explain the question?
practice|練習|🎹|I practice the piano every day.
remember|記得|🧠|Remember to bring your homework.
forget|忘記|😵|Don't forget your umbrella.
choose|選擇|👆|Choose the right answer.
decide|決定|🎯|I can't decide what to eat.
prepare|準備|📋|I prepare my school bag at night.
protect|保護|🛡️|We should protect the animals.
collect|收集|🗃️|My brother collects stamps.
invite|邀請|💌|I invited my friends to my party.
travel|旅行|🧳|We will travel to Japan this summer.
finish|完成|🏁|I finished my homework.
believe|相信|🤞|I believe you can do it.
understand|了解；聽懂|🙆|I don't understand this word.`],
  describe: ['更多形容詞', '✨', `
important|重要的|❗|It's important to drink water.
different|不同的|🔀|My brother and I are very different.
dangerous|危險的|⚠️|Swimming in the river is dangerous.
delicious|美味的|😋|The beef noodles are delicious.
popular|受歡迎的|🌟|Basketball is popular in Taiwan.
famous|有名的|🏆|Taipei 101 is a famous building.
interesting|有趣的|🧐|This book is very interesting.
boring|無聊的|😑|The movie was boring.
careful|小心的|🦺|Be careful when you cross the street.
healthy|健康的|🥦|Vegetables are healthy food.
polite|有禮貌的|🙇|It's polite to say thank you.
special|特別的|💎|Today is a special day.
expensive|昂貴的|💰|This toy is too expensive.
cheap|便宜的|🏷️|These socks are cheap.
quiet|安靜的|🤫|Please be quiet in the library.`],
  places2: ['更多地方', '🏛️', `
museum|博物館|🏛️|We visited the museum last Sunday.
airport|機場|🛫|We went to the airport by MRT.
station|車站|🚉|Meet me at the train station.
temple|廟|⛩️|There is an old temple near my house.
night market|夜市|🍢|We ate stinky tofu at the night market.
convenience store|便利商店|🏪|I bought a drink at the convenience store.
department store|百貨公司|🏬|Mom bought a coat at the department store.
movie theater|電影院|🎬|Let's watch a movie at the movie theater.
stadium|體育場|🏟️|We watched a baseball game at the stadium.
bakery|麵包店|🥐|The bakery sells fresh bread.`],
  time2: ['頻率和時間', '⏳', `
always|總是|🔁|I always brush my teeth before bed.
usually|通常|📆|I usually walk to school.
often|常常|🔂|We often play basketball after school.
sometimes|有時候|🎲|Sometimes I help my mom cook.
never|從不|🚫|I never eat breakfast late.
yesterday|昨天|⏪|I went to the zoo yesterday.
tomorrow|明天|⏩|We have a test tomorrow.
weekend|週末|🏕️|What did you do last weekend?
already|已經|☑️|I have already finished my homework.
soon|很快；不久|⏱️|Summer vacation is coming soon.`],
};

const toCats = (raw, level) => Object.entries(raw).map(([id, [name, icon, body]]) => ({
  id,
  name,
  icon,
  words: body
    .trim()
    .split('\n')
    .map((line) => {
      const [en, zh, pic, ex] = line.split('|');
      return { en, zh, pic, ex, cat: id, level };
    }),
  level,
}));
export const CATEGORIES = [...toCats(RAW, 'basic'), ...toCats(ADV, 'adv')];
export const ALL_WORDS = CATEGORIES.flatMap((c) => c.words);
for (const w of ALL_WORDS) ZH_OF[w.en.toLowerCase()] ??= w.zh;

// ---------- 生活對話句型 ----------
// 每一課：重點句型＋一段對話（A、B 兩個人）
export const DIALOGS = [
  { id: 'hello', group: 'friends', title: '打招呼', icon: '👋', key: 'Hello! / How are you? / I\'m fine, thank you.', lines: [
    ['A', 'Hello!', '哈囉！'], ['B', 'Hi! How are you?', '嗨！你好嗎？'], ['A', 'I\'m fine, thank you. And you?', '我很好，謝謝。你呢？'], ['B', 'I\'m great!', '我很好！'], ['A', 'Goodbye!', '再見！'], ['B', 'See you!', '待會見！']] },
  { id: 'name', group: 'friends', title: '自我介紹', icon: '🙋', key: 'What\'s your name? / My name is ___.', lines: [
    ['A', 'Hi! What\'s your name?', '嗨！你叫什麼名字？'], ['B', 'My name is Amy. What\'s your name?', '我叫 Amy。你叫什麼名字？'], ['A', 'I\'m Ben.', '我是 Ben。'], ['B', 'Nice to meet you, Ben.', '很高興認識你，Ben。'], ['A', 'Nice to meet you, too.', '我也很高興認識你。']] },
  { id: 'age', group: 'friends', title: '問年紀', icon: '🎂', key: 'How old are you? / I\'m ___ years old.', lines: [
    ['A', 'How old are you?', '你幾歲？'], ['B', 'I\'m nine years old. How about you?', '我九歲。你呢？'], ['A', 'I\'m ten.', '我十歲。'], ['B', 'When is your birthday?', '你的生日是什麼時候？'], ['A', 'It\'s in May.', '在五月。']] },
  { id: 'like', group: 'friends', title: '喜歡什麼', icon: '❤️', key: 'Do you like ___? / Yes, I do. / No, I don\'t.', lines: [
    ['A', 'Do you like dogs?', '你喜歡狗嗎？'], ['B', 'Yes, I do. I have a dog.', '喜歡。我有一隻狗。'], ['A', 'Do you like cats?', '你喜歡貓嗎？'], ['B', 'No, I don\'t. I like rabbits.', '不喜歡。我喜歡兔子。'], ['A', 'Rabbits are cute!', '兔子很可愛！']] },
  { id: 'what', group: 'school', title: '這是什麼', icon: '❓', key: 'What\'s this? / It\'s a ___.', lines: [
    ['A', 'What\'s this?', '這是什麼？'], ['B', 'It\'s a ruler.', '這是一把尺。'], ['A', 'What\'s that?', '那是什麼？'], ['B', 'It\'s an eraser.', '那是一個橡皮擦。'], ['A', 'What color is it?', '它是什麼顏色？'], ['B', 'It\'s blue.', '它是藍色的。']] },
  { id: 'where', group: 'school', title: '在哪裡', icon: '📍', key: 'Where is ___? / It\'s in / on / under ___.', lines: [
    ['A', 'Where is my bag?', '我的書包在哪裡？'], ['B', 'It\'s on the chair.', '在椅子上。'], ['A', 'Where is my cat?', '我的貓在哪裡？'], ['B', 'It\'s under the table.', '在桌子下面。'], ['A', 'Thank you!', '謝謝你！']] },
  { id: 'can', group: 'friends', title: '會不會', icon: '🏊', key: 'Can you ___? / Yes, I can. / No, I can\'t.', lines: [
    ['A', 'Can you swim?', '你會游泳嗎？'], ['B', 'Yes, I can. Can you ride a bike?', '我會。你會騎腳踏車嗎？'], ['A', 'No, I can\'t.', '我不會。'], ['B', 'I can teach you.', '我可以教你。'], ['A', 'Great! Thank you.', '太好了！謝謝。']] },
  { id: 'time', group: 'life', title: '問時間', icon: '⏰', key: 'What time is it? / It\'s ___ o\'clock.', lines: [
    ['A', 'What time is it?', '現在幾點？'], ['B', 'It\'s seven o\'clock.', '七點。'], ['A', 'Oh no! I\'m late for school.', '糟了！我上學要遲到了。'], ['B', 'Hurry up!', '快一點！']] },
  { id: 'weather', group: 'life', title: '天氣', icon: '🌦️', key: 'How\'s the weather? / It\'s sunny / rainy.', lines: [
    ['A', 'How\'s the weather today?', '今天天氣怎麼樣？'], ['B', 'It\'s rainy.', '下雨。'], ['A', 'Take an umbrella.', '帶一把傘。'], ['B', 'OK. Thank you, Mom.', '好。謝謝媽媽。']] },
  { id: 'shop', group: 'food', title: '買東西', icon: '🛒', key: 'How much is it? / It\'s ___ dollars.', lines: [
    ['A', 'Can I help you?', '需要幫忙嗎？'], ['B', 'I want a hamburger, please.', '我要一個漢堡，謝謝。'], ['A', 'Anything else?', '還要別的嗎？'], ['B', 'A cup of juice, please. How much is it?', '一杯果汁，謝謝。多少錢？'], ['A', 'It\'s ninety dollars.', '九十元。'], ['B', 'Here you are.', '給你。']] },
  { id: 'feel', group: 'life', title: '感覺', icon: '😋', key: 'Are you hungry? / I\'m hungry / thirsty / tired.', lines: [
    ['A', 'Are you hungry?', '你餓了嗎？'], ['B', 'Yes, I am. I want some noodles.', '餓了。我想吃麵。'], ['A', 'Are you thirsty?', '你渴嗎？'], ['B', 'No, I\'m not. I\'m tired.', '不渴。我累了。'], ['A', 'Let\'s sit down.', '我們坐下來吧。']] },
  { id: 'class', group: 'school', title: '上課用語', icon: '🏫', key: 'Stand up. / Sit down. / May I ___?', lines: [
    ['A', 'Good morning, class.', '同學早安。'], ['B', 'Good morning, teacher.', '老師早安。'], ['A', 'Sit down, please. Open your books.', '請坐下。打開你們的書。'], ['B', 'May I go to the bathroom?', '我可以去廁所嗎？'], ['A', 'Sure. Go ahead.', '當然。去吧。']] },

  // ---------- 學校 ----------
  { id: 'borrow', group: 'school', title: '借東西', icon: '✏️', key: 'May I borrow your ___? / Sure. Here you are.', lines: [
    ['A', 'Oh no! I forgot my eraser.', '糟了！我忘了帶橡皮擦。'], ['A', 'May I borrow your eraser?', '我可以借你的橡皮擦嗎？'], ['B', 'Sure. Here you are.', '當然。給你。'], ['A', 'Thank you so much!', '非常謝謝你！'], ['B', 'You\'re welcome.', '不客氣。']] },
  { id: 'subject', group: 'school', title: '上什麼課', icon: '📚', key: 'What class do you have? / I have ___ class.', lines: [
    ['A', 'What class do you have today?', '你今天有什麼課？'], ['B', 'I have English and math.', '我有英文課和數學課。'], ['A', 'Do you like math?', '你喜歡數學嗎？'], ['B', 'Yes, I do. It\'s fun. What\'s your favorite class?', '喜歡，很好玩。你最喜歡什麼課？'], ['A', 'My favorite class is P.E.', '我最喜歡體育課。']] },
  { id: 'late', group: 'school', title: '遲到了', icon: '⏰', key: 'Sorry, I\'m late. / That\'s OK.', lines: [
    ['A', 'Sorry, I\'m late.', '對不起，我遲到了。'], ['B', 'Why are you late?', '你為什麼遲到？'], ['A', 'I missed the bus.', '我錯過公車了。'], ['B', 'That\'s OK. Please sit down.', '沒關係。請坐下。'], ['A', 'Thank you, Ms. Lin.', '謝謝林老師。']] },
  { id: 'spell', group: 'school', title: '問老師問題', icon: '🙋', key: 'How do you spell ___? / What does ___ mean?', lines: [
    ['A', 'Excuse me, Mr. Wang. I have a question.', '王老師，不好意思，我有一個問題。'], ['B', 'Sure. What is it?', '好啊，什麼問題？'], ['A', 'How do you spell "rabbit"?', '「rabbit」怎麼拼？'], ['B', 'R-A-B-B-I-T. Rabbit.', 'R-A-B-B-I-T，rabbit。'], ['A', 'What does it mean?', '它是什麼意思？'], ['B', 'It means 兔子.', '它的意思是兔子。']] },
  { id: 'lunch', group: 'school', title: '午餐時間', icon: '🍱', key: 'It\'s time for lunch. / What do you have for lunch?', lines: [
    ['A', 'It\'s time for lunch!', '午餐時間到了！'], ['B', 'Great! I\'m hungry.', '太好了！我餓了。'], ['A', 'What do you have for lunch?', '你午餐吃什麼？'], ['B', 'I have rice, chicken, and vegetables.', '我有飯、雞肉和青菜。'], ['A', 'Yummy! Let\'s eat together.', '好好吃的樣子！我們一起吃吧。']] },
  { id: 'recess', group: 'school', title: '下課玩什麼', icon: '⚽', key: 'Let\'s play ___. / Good idea!', lines: [
    ['A', 'Let\'s play basketball after class.', '下課我們來打籃球吧。'], ['B', 'Sorry, I can\'t play basketball.', '抱歉，我不會打籃球。'], ['A', 'How about jump rope?', '那跳繩呢？'], ['B', 'Good idea! I like jump rope.', '好主意！我喜歡跳繩。'], ['A', 'Let\'s go!', '走吧！']] },

  // ---------- 生活 ----------
  { id: 'morning', group: 'life', title: '起床了', icon: '🌅', key: 'Time to get up. / Wash your face and brush your teeth.', lines: [
    ['A', 'Wake up, Tom! Time to get up.', 'Tom 起床了！該起床了。'], ['B', 'What time is it, Mom?', '媽媽，現在幾點？'], ['A', 'It\'s seven o\'clock.', '七點了。'], ['B', 'OK. I\'m getting up.', '好，我起來了。'], ['A', 'Wash your face and brush your teeth.', '去洗臉、刷牙。'], ['B', 'OK, Mom.', '好的，媽媽。']] },
  { id: 'chores', group: 'life', title: '幫忙做家事', icon: '🧹', key: 'Can you help me? / Sure, I can.', lines: [
    ['A', 'Can you help me, Amy?', 'Amy，你可以幫我嗎？'], ['B', 'Sure. What can I do?', '好啊。我可以做什麼？'], ['A', 'Please clean your room.', '請整理你的房間。'], ['B', 'OK. Can I watch TV after that?', '好。整理完可以看電視嗎？'], ['A', 'Yes, you can.', '可以。']] },
  { id: 'sick', group: 'life', title: '身體不舒服', icon: '🤒', key: 'What\'s wrong? / I have a ___ache.', lines: [
    ['A', 'What\'s wrong?', '怎麼了？'], ['B', 'I don\'t feel well. I have a headache.', '我不舒服。我頭痛。'], ['A', 'Do you have a fever?', '你有發燒嗎？'], ['B', 'Yes, I think so.', '我想有。'], ['A', 'Let\'s go see a doctor.', '我們去看醫生吧。'], ['B', 'OK. Thank you, Dad.', '好。謝謝爸爸。']] },
  { id: 'phone', group: 'life', title: '打電話', icon: '📞', key: 'Hello, this is ___. / May I speak to ___?', lines: [
    ['A', 'Hello?', '喂？'], ['B', 'Hello, this is Ben. May I speak to Amy?', '你好，我是 Ben。請問 Amy 在嗎？'], ['A', 'Hold on, please.', '請等一下。'], ['A', 'Amy, it\'s for you!', 'Amy，找你的電話！'], ['B', 'Hi, Amy. Do you want to play at the park?', '嗨，Amy。你想去公園玩嗎？']] },
  { id: 'party', group: 'life', title: '生日派對', icon: '🎂', key: 'Happy birthday! / This is for you.', lines: [
    ['A', 'Happy birthday, Lily!', 'Lily，生日快樂！'], ['B', 'Thank you! Come in, please.', '謝謝！請進。'], ['A', 'This is for you.', '這是送你的。'], ['B', 'Wow! A teddy bear! I love it.', '哇！一隻泰迪熊！我好喜歡。'], ['A', 'How old are you today?', '你今天幾歲了？'], ['B', 'I\'m ten years old today.', '我今天十歲了。']] },
  { id: 'weekend', group: 'life', title: '週末做什麼', icon: '🗓️', key: 'What do you do on weekends? / I ___ on Sunday.', lines: [
    ['A', 'What do you do on weekends?', '你週末都做什麼？'], ['B', 'I play badminton with my dad.', '我和爸爸打羽毛球。'], ['A', 'Sounds fun! What about Sunday?', '聽起來很好玩！那星期天呢？'], ['B', 'I visit my grandma on Sunday.', '星期天我去看奶奶。'], ['A', 'That\'s nice.', '真好。']] },
  { id: 'pet', group: 'life', title: '我的寵物', icon: '🐶', key: 'Do you have a pet? / I have a ___.', lines: [
    ['A', 'Do you have a pet?', '你有養寵物嗎？'], ['B', 'Yes, I have a dog. His name is Lucky.', '有，我有一隻狗，牠叫 Lucky。'], ['A', 'What color is he?', '牠是什麼顏色？'], ['B', 'He\'s brown and white.', '牠是咖啡色和白色的。'], ['A', 'He\'s so cute!', '牠好可愛！']] },

  // ---------- 吃東西和購物 ----------
  { id: 'order', group: 'food', title: '在餐廳點餐', icon: '🍽️', key: 'What would you like? / I\'d like ___, please.', lines: [
    ['A', 'Hello. What would you like?', '你好，請問要點什麼？'], ['B', 'I\'d like a hamburger and fries, please.', '我要一個漢堡和薯條，謝謝。'], ['A', 'Anything to drink?', '要喝什麼嗎？'], ['B', 'Orange juice, please.', '柳橙汁，謝謝。'], ['A', 'For here or to go?', '內用還是外帶？'], ['B', 'For here, please.', '內用，謝謝。']] },
  { id: 'clothes', group: 'food', title: '買衣服', icon: '👕', key: 'Can I try it on? / It\'s too big / small.', lines: [
    ['A', 'I like this T-shirt. Can I try it on?', '我喜歡這件 T 恤。我可以試穿嗎？'], ['B', 'Sure. The fitting room is over there.', '當然，試衣間在那邊。'], ['A', 'It\'s too big. Do you have a small one?', '太大了。有小一點的嗎？'], ['B', 'Yes. Here you are.', '有，給你。'], ['A', 'It fits! How much is it?', '剛好！多少錢？'], ['B', 'It\'s two hundred dollars.', '兩百元。']] },
  { id: 'fruit', group: 'food', title: '買水果', icon: '🍎', key: 'How many ___ do you want? / I want ___.', lines: [
    ['A', 'Mom, can we buy some apples?', '媽媽，我們可以買一些蘋果嗎？'], ['B', 'Sure. How many apples do you want?', '好啊。你要幾顆蘋果？'], ['A', 'Five, please. And some bananas.', '五顆。還要一些香蕉。'], ['B', 'OK. Let\'s buy some grapes, too.', '好。我們也買一些葡萄吧。'], ['A', 'Yay! I love grapes.', '耶！我最愛葡萄了。']] },

  // ---------- 旅遊和交通 ----------
  { id: 'way', group: 'travel', title: '問路', icon: '🗺️', key: 'Excuse me. Where is ___? / Go straight and turn left.', lines: [
    ['A', 'Excuse me. Where is the MRT station?', '不好意思，請問捷運站在哪裡？'], ['B', 'Go straight and turn left.', '直走，然後左轉。'], ['A', 'Is it far?', '很遠嗎？'], ['B', 'No. It\'s about five minutes on foot.', '不遠，走路大約五分鐘。'], ['A', 'Thank you very much.', '非常謝謝你。'], ['B', 'You\'re welcome.', '不客氣。']] },
  { id: 'bus', group: 'travel', title: '搭公車', icon: '🚌', key: 'Which bus goes to ___? / Take bus number ___.', lines: [
    ['A', 'Excuse me. Which bus goes to the zoo?', '不好意思，哪一班公車到動物園？'], ['B', 'Take bus number 236.', '搭 236 號公車。'], ['A', 'Where is the bus stop?', '公車站在哪裡？'], ['B', 'It\'s across the street.', '在對面。'], ['A', 'Thanks a lot!', '非常感謝！']] },
  { id: 'airport', group: 'travel', title: '在機場', icon: '✈️', key: 'May I see your passport? / Here it is.', lines: [
    ['A', 'Good morning. May I see your passport?', '早安，請給我看你的護照。'], ['B', 'Here it is.', '在這裡。'], ['A', 'Where are you going?', '你要去哪裡？'], ['B', 'I\'m going to Japan with my family.', '我要和家人去日本。'], ['A', 'Have a nice trip!', '祝你旅途愉快！'], ['B', 'Thank you!', '謝謝！']] },
  { id: 'hotel', group: 'travel', title: '在飯店', icon: '🏨', key: 'I have a reservation. / Here is your key.', lines: [
    ['A', 'Hello. Welcome to Sunny Hotel.', '你好，歡迎來到 Sunny 飯店。'], ['B', 'Hi. I have a reservation. My name is Chen.', '你好，我有訂房，我姓陳。'], ['A', 'Yes, Mr. Chen. Your room is 805.', '好的，陳先生。您的房間是 805 號。'], ['A', 'Here is your key.', '這是您的鑰匙。'], ['B', 'What time is breakfast?', '早餐幾點？'], ['A', 'From seven to ten.', '七點到十點。']] },
  { id: 'photo', group: 'travel', title: '幫忙拍照', icon: '📷', key: 'Could you take a picture for us? / Say cheese!', lines: [
    ['A', 'Excuse me. Could you take a picture for us?', '不好意思，可以幫我們拍一張照片嗎？'], ['B', 'Sure. Ready?', '好啊。準備好了嗎？'], ['A', 'Yes!', '好了！'], ['B', 'One, two, three. Say cheese!', '一、二、三，笑一個！'], ['A', 'Thank you. It\'s a great picture!', '謝謝你，拍得很好！']] },
  { id: 'zoo', group: 'travel', title: '逛動物園', icon: '🦒', key: 'Look at the ___! / It\'s so ___!', lines: [
    ['A', 'Look at the giraffe!', '你看那隻長頸鹿！'], ['B', 'Wow, it\'s so tall!', '哇，牠好高！'], ['A', 'What\'s it eating?', '牠在吃什麼？'], ['B', 'It\'s eating leaves.', '牠在吃葉子。'], ['A', 'Let\'s go see the pandas next.', '我們接下來去看貓熊吧。'], ['B', 'Good idea!', '好主意！']] },
  // ---------- 進階挑戰（過去式、未來式、比較、說理由）----------
  { id: 'summer', group: 'adv', title: '暑假去哪裡', icon: '🏖️', key: 'What did you do last summer? / I went to ___.', lines: [
    ['A', 'What did you do last summer?', '你去年暑假做了什麼？'], ['B', 'I went to Kenting with my family.', '我和家人去了墾丁。'], ['A', 'That sounds great! What did you do there?', '聽起來很棒！你們在那裡做了什麼？'], ['B', 'We swam in the sea and ate a lot of seafood.', '我們在海裡游泳，吃了很多海鮮。'], ['A', 'Did you have a good time?', '你玩得開心嗎？'], ['B', 'Yes! It was the best trip ever.', '開心！那是最棒的一次旅行。']] },
  { id: 'plan', group: 'adv', title: '週末計畫', icon: '🗓️', key: 'What are you going to do ___? / I\'m going to ___.', lines: [
    ['A', 'What are you going to do this weekend?', '你這個週末要做什麼？'], ['B', 'I\'m going to visit the science museum.', '我要去科學博物館。'], ['A', 'Cool! Who are you going with?', '好酷！你要跟誰去？'], ['B', 'With my cousin. Do you want to come with us?', '跟我表哥。你要跟我們一起去嗎？'], ['A', 'I\'d love to, but I have to practice the piano.', '我很想去，可是我得練鋼琴。'], ['B', 'Maybe next time!', '那下次吧！']] },
  { id: 'compare', group: 'adv', title: '比一比', icon: '⚖️', key: 'Which is ___er? / ___ is ___er than ___.', lines: [
    ['A', 'Which is bigger, an elephant or a whale?', '大象和鯨魚，哪一個比較大？'], ['B', 'A whale is bigger than an elephant.', '鯨魚比大象大。'], ['A', 'Which animal is the fastest?', '哪一種動物最快？'], ['B', 'I think the cheetah is the fastest animal on land.', '我想獵豹是陸地上最快的動物。'], ['A', 'You know a lot about animals!', '你對動物懂好多！']] },
  { id: 'dream', group: 'adv', title: '我的夢想', icon: '🌠', key: 'What do you want to be? / I want to be ___ because ___.', lines: [
    ['A', 'What do you want to be in the future?', '你以後想做什麼？'], ['B', 'I want to be a vet.', '我想當獸醫。'], ['A', 'Why?', '為什麼？'], ['B', 'Because I love animals, and I want to help them.', '因為我很愛動物，我想幫助牠們。'], ['A', 'That\'s a wonderful dream.', '那是很棒的夢想。'], ['B', 'Thanks. What about you?', '謝謝。那你呢？']] },
  { id: 'recycle', group: 'adv', title: '愛護地球', icon: '♻️', key: 'Why should we ___? / Because ___.', lines: [
    ['A', 'Why should we recycle?', '我們為什麼要做資源回收？'], ['B', 'Because it helps protect the earth.', '因為這樣可以保護地球。'], ['A', 'What else can we do?', '我們還可以做什麼？'], ['B', 'We can bring our own bottles and turn off the lights.', '我們可以自己帶水壺，還有隨手關燈。'], ['A', 'Good idea. Let\'s start today!', '好主意。我們今天就開始吧！']] },
  { id: 'taiwan', group: 'adv', title: '介紹台灣', icon: '🇹🇼', key: '___ is famous for ___. / You should try ___.', lines: [
    ['A', 'This is my first time in Taiwan. What should I do?', '這是我第一次來台灣。我應該做什麼？'], ['B', 'You should visit Taipei 101. It\'s very famous.', '你應該去台北 101，它很有名。'], ['A', 'What food should I try?', '我應該吃什麼？'], ['B', 'You should try bubble tea and beef noodles.', '你應該試試珍珠奶茶和牛肉麵。'], ['A', 'Where can I eat them?', '我可以在哪裡吃到？'], ['B', 'At the night market. Let\'s go together tonight!', '在夜市。我們今晚一起去吧！']] },
  { id: 'lost', group: 'adv', title: '東西不見了', icon: '🔍', key: 'I lost my ___. / When did you last see it?', lines: [
    ['A', 'Oh no, I lost my wallet!', '糟了，我的錢包不見了！'], ['B', 'When did you last see it?', '你最後一次看到它是什麼時候？'], ['A', 'I think I had it at the bakery.', '我記得在麵包店的時候還在。'], ['B', 'Let\'s go back and ask the clerk.', '我們回去問店員吧。'], ['A', 'Excuse me, did anyone find a blue wallet?', '不好意思，有人撿到一個藍色錢包嗎？'], ['B', 'Yes, here it is!', '有，在這裡！']] },
  { id: 'doctor', group: 'adv', title: '看醫生', icon: '🩺', key: 'How long have you ___? / You should ___.', lines: [
    ['A', 'What\'s the matter?', '哪裡不舒服？'], ['B', 'I have a sore throat and a runny nose.', '我喉嚨痛，還流鼻水。'], ['A', 'How long have you felt sick?', '你不舒服多久了？'], ['B', 'Since yesterday morning.', '從昨天早上開始。'], ['A', 'You have a cold. Drink more water and get some rest.', '你感冒了。多喝水，好好休息。'], ['B', 'Thank you, doctor.', '謝謝醫生。']] },
];

// 對話角色是男生還是女生（依內容：叫媽媽、Ms. Lin、Mr. Wang、名字…）；沒寫的：A 女生、B 男生，兩邊聲音才會不一樣
const ROLE = {
  name: 'mf', weather: 'fm', late: 'mf', spell: 'fm', morning: 'fm', chores: 'mf', sick: 'mf', phone: 'fm',
  party: 'mf', fruit: 'mf', hotel: 'fm', class: 'fm', pet: 'fm',
};
export const genderOf = (dialogId, who) => (ROLE[dialogId] || 'fm')[who === 'A' ? 0 : 1];

export const DIALOG_GROUPS = [
  { id: 'friends', name: '認識朋友', icon: '🤝' },
  { id: 'school', name: '學校', icon: '🏫' },
  { id: 'life', name: '生活', icon: '🏠' },
  { id: 'food', name: '吃東西和購物', icon: '🛒' },
  { id: 'travel', name: '旅遊和交通', icon: '🧳' },
  { id: 'adv', name: '進階挑戰', icon: '🚀' },
];
