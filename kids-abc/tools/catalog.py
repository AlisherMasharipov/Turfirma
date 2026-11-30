"""Card catalog: single source of truth for the game's cards and their pictures.

Line format:  id | ru | tj | picture prompt (English) | sound | onomatopoeia ru / tj
Sound keys refer to tools/sounds.py (real recordings).  Empty fields are allowed.
Tajik words should be checked by a native speaker.
"""

CATS = [
 # id, ru, tj, prompt style
 ("farm", "Домашние животные", "Ҳайвоноти хонагӣ", "animal"),
 ("wild", "Дикие животные", "Ҳайвоноти ваҳшӣ", "animal"),
 ("small", "Птицы, жуки, рыбки", "Паррандаҳо ва ҳашарот", "animal"),
 ("fruits", "Фрукты и ягоды", "Меваҳо", "object"),
 ("veg", "Овощи", "Сабзавот", "object"),
 ("food", "Еда", "Хӯрок", "object"),
 ("transport", "Транспорт", "Нақлиёт", "object"),
 ("toys", "Игрушки", "Бозичаҳо", "object"),
 ("clothes", "Одежда", "Либос", "object"),
 ("home", "Дом и вещи", "Хона ва ашё", "object"),
 ("body", "Тело", "Бадан", "body"),
 ("nature", "Природа", "Табиат", "scene"),
 ("people", "Люди", "Одамон", "scene"),
 ("places", "Места", "Ҷойҳо", "scene"),
 ("actions", "Что делает?", "Чӣ кор мекунад?", "scene"),
 ("colors", "Цвета", "Рангҳо", "object"),
]

CARDS = """
#farm
cat | кошка | гурба | a fluffy tabby cat sitting | cat | мяу / мияу
kitten | котёнок | гурбача | a tiny cute kitten | cat | мяу / мияу
dog | собака | саг | a friendly golden retriever dog standing | dog | гав-гав / ҳав-ҳав
puppy | щенок | кучук | a cute small puppy sitting | dog | тяв-тяв / ҳав-ҳав
cow | корова | гов | a black and white cow standing | cow | му-у / мӯ-ӯ
horse | лошадь | асп | a brown horse standing | | иго-го / иго-го
pig | свинья | хук | a pink pig standing | pig | хрю-хрю / хрю-хрю
sheep | овечка | гӯсфанд | a fluffy white sheep standing | sheep | бе-е / баъ-баъ
goat | коза | буз | a white goat standing | sheep | ме-е / маъ-маъ
hen | курица | мурғ | a brown hen standing | hen | ко-ко / қуд-қуд
rooster | петух | хурӯс | a colorful rooster standing | rooster | ку-ка-ре-ку / қу-қу-қу
chick | цыплёнок | чӯҷа | a fluffy yellow baby chick | chirping_birds | пи-пи / чий-чий
duck | утка | мурғобӣ | a white duck standing | | кря-кря / ғоқ-ғоқ
goose | гусь | ғоз | a domestic grey goose standing on grass, side view, one bird | | га-га / ғоқ-ғоқ
rabbit | кролик | харгӯш | a fluffy grey rabbit sitting | | /
donkey | ослик | хар | a grey donkey standing, side view, the whole donkey from ears to hooves, far away | | иа-иа / иа-иа
turkey | индюк | мурғи марҷон | a turkey bird standing | | /
camel | верблюд | уштур | a camel standing in the desert, side view, the whole camel from head to feet, far away | | /
calf | телёнок | гӯсола | a cute calf standing | cow | му-у / мӯ-ӯ
lamb | ягнёнок | барра | a cute white lamb standing | sheep | бе-е / баъ-баъ
#wild
bear | медведь | хирс | a brown bear standing on four legs | | р-р-р / ғ-ғ-ғ
wolf | волк | гург | a grey wolf standing | | у-у-у / уӯ-ӯ
fox | лиса | рӯбоҳ | a red fox standing | | /
hare | заяц | харгӯш | a wild brown hare sitting | | /
hedgehog | ёжик | хорпушт | a cute hedgehog | | фыр-фыр / пих-пих
squirrel | белка | санҷоб | a red squirrel holding a nut | | /
deer | олень | гавазн | a deer with antlers standing | | /
lion | лев | шер | a male lion with a big mane | | р-р-р / ғурр
tiger | тигр | паланг | a tiger standing | | р-р-р / ғурр
elephant | слон | фил | an elephant standing | | ту-у / ту-у
giraffe | жираф | заррофа | a giraffe standing on savanna, side view, the whole giraffe from head to hooves, far away | | /
zebra | зебра | гӯрасп | a zebra standing | | /
monkey | обезьяна | маймун | a cute monkey sitting | | у-а-а / у-а-а
hippo | бегемот | бегемот | a hippopotamus standing | | /
crocodile | крокодил | тимсоҳ | a crocodile | | /
panda | панда | панда | a giant panda sitting | | /
kangaroo | кенгуру | кенгуру | a kangaroo standing | | /
raccoon | енот | енот | a raccoon standing | | /
mouse | мышка | муш | a small grey mouse | | пи-пи / чий-чий
snake | змея | мор | a green snake with its head raised looking at the camera | | ш-ш-ш / ш-ш-ш
turtle | черепаха | сангпушт | a tortoise walking | | /
frog | лягушка | қурбоққа | a green frog sitting | frog | ква-ква / қур-қур
owl | сова | бум | an owl sitting on a branch | | у-ху / ку-ку
penguin | пингвин | пингвин | a penguin standing | | /
rhino | носорог | каркадан | a rhinoceros standing, side view | | /
gorilla | горилла | горилла | a gorilla sitting | | /
polarbear | белый медведь | хирси сафед | a polar bear standing on snow | | /
seal | тюлень | тюлен | a seal lying on a rock | | /
flamingo | фламинго | фламинго | a pink flamingo standing on one leg | | /
ostrich | страус | шутурмурғ | an ostrich standing | | /
peacock | павлин | товус | a peacock with open tail feathers | | /
bat | летучая мышь | кӯршапарак | a bat hanging upside down | | /
beaver | бобр | бобр | a beaver | | /
mole | крот | кӯрмуш | a mole animal | | /
#small
bird | птичка | парранда | a small songbird on a branch | chirping_birds | чик-чирик / чик-чик
sparrow | воробей | гунҷишк | a sparrow bird | chirping_birds | чик-чирик / чик-чик
pigeon | голубь | кабӯтар | a grey pigeon standing | | гуль-гуль / ғу-ғу
crow | ворона | зоғ | a black crow standing | crow | кар-кар / қағ-қағ
parrot | попугай | тӯтӣ | a colorful parrot on a branch | | /
eagle | орёл | уқоб | an eagle sitting | | /
swan | лебедь | қу | a white swan swimming | | /
butterfly | бабочка | шапалак | a colorful butterfly with open wings | | /
bee | пчела | занбӯр | one honey bee sitting on a yellow flower | insects | ж-ж-ж / виз-виз
ladybug | божья коровка | кафшдӯзак | a red ladybug on a leaf | | /
ant | муравей | мӯрча | an ant | | /
snail | улитка | ҳалазун | one garden snail crawling on a leaf, side view | | /
spider | паук | тортанак | a spider | | /
fish | рыбка | моҳӣ | one single goldfish, side view | water_drops | буль-буль / ғулп-ғулп
whale | кит | наҳанг | a big humpback whale jumping out of the ocean, the whole whale visible | sea_waves | /
dolphin | дельфин | дельфин | a dolphin jumping out of water | sea_waves | /
octopus | осьминог | ҳаштпо | a cute orange octopus with a big round head and eyes, the whole octopus visible, underwater | | /
crab | краб | харчанг | a red crab | | /
starfish | морская звезда | ситораи баҳрӣ | an orange starfish | | /
#fruits
apple | яблоко | себ | a red apple | | /
banana | банан | банан | a bunch of three ripe yellow bananas | | /
pear | груша | нок | a green pear | | /
grapes | виноград | ангур | a bunch of green grapes | | /
watermelon | арбуз | тарбуз | a watermelon with a slice cut out | | /
melon | дыня | харбуза | a yellow melon | | /
strawberry | клубника | қулфинай | a red strawberry | | /
orange | апельсин | афлесун | an orange fruit | | /
mandarin | мандарин | мандарин | a mandarin with leaf | | /
lemon | лимон | лимӯ | a yellow lemon | | /
cherry | вишня | олуболу | two red cherries with stems | | /
peach | персик | шафтолу | a peach | | /
apricot | абрикос | зардолу | an apricot | | /
plum | слива | олу | a purple plum | | /
pomegranate | гранат | анор | a red pomegranate | | /
pineapple | ананас | ананас | a pineapple | | /
kiwi | киви | киви | a kiwi fruit cut in half | | /
mango | манго | манго | a whole ripe red and yellow mango fruit | | /
raspberry | малина | тамашк | a few red raspberries | | /
persimmon | хурма | хурмо | a persimmon fruit | | /
fig | инжир | анҷир | a fig fruit | | /
coconut | кокос | норгил | a coconut | | /
blueberry | черника | черника | a handful of blueberries | | /
blackberry | ежевика | марминҷон | a few blackberries | | /
walnut | орех | чормағз | walnuts | | /
almond | миндаль | бодом | almonds | | /
pistachio | фисташки | писта | pistachios | | /
raisins | изюм | мавиз | a handful of raisins | | /
dates | финики | хурмои арабӣ | dates fruit | | /
avocado | авокадо | авокадо | an avocado cut in half | | /
#veg
carrot | морковка | сабзӣ | an orange carrot | | /
tomato | помидор | помидор | a red tomato | | /
cucumber | огурец | бодиринг | a green cucumber | | /
potato | картошка | картошка | a potato | | /
onion | лук | пиёз | an onion | | /
cabbage | капуста | карам | a green cabbage | | /
corn | кукуруза | ҷуворимакка | an ear of yellow corn | | /
pepper | перец | қаламфур | a red bell pepper | | /
eggplant | баклажан | бодинҷон | a purple eggplant | | /
pumpkin | тыква | каду | an orange pumpkin | | /
peas | горошек | нахӯд | a green pea pod | | /
garlic | чеснок | сир | a head of garlic | | /
beet | свёкла | лаблабу | a red beetroot | | /
mushroom | гриб | занбӯруғ | a mushroom | | /
broccoli | брокколи | брокколи | broccoli | | /
zucchini | кабачок | таррак | a green zucchini | | /
radish | редиска | шалғамча | red radishes | | /
lettuce | салат | коҳу | a head of green lettuce | | /
beans | фасоль | лӯбиё | green beans | | /
turnip | репка | шалғам | a white turnip | | /
dill | укроп | шибит | a bunch of dill | | /
#food
bread | хлеб | нон | a round loaf of bread | | /
lepyoshka | лепёшка | нон | a round flat bread non | | /
milk | молоко | шир | a glass of milk | pouring_water | /
water | вода | об | a glass of water | pouring_water | кап-кап / чак-чак
juice | сок | шарбат | a glass of orange juice | pouring_water | /
tea | чай | чой | a cup of tea | pouring_water | /
egg | яйцо | тухм | a white egg | | /
cheese | сыр | панир | a piece of yellow cheese | | /
porridge | каша | шӯла | a bowl of porridge | | /
soup | суп | шӯрбо | a bowl of soup | | /
pasta | макароны | макарон | a plate of pasta | | /
rice | рис | биринҷ | a bowl of rice | | /
plov | плов | палов | a plate of plov with carrots | | /
samsa | самса | самбӯса | baked samsa pastries | | /
cookie | печенье | печенье | a round cookie | | /
cake | торт | торт | a birthday cake | | /
candy | конфета | конфет | a round candy in a shiny red wrapper with twisted ends | | /
icecream | мороженое | яхмос | an ice cream cone | | /
yogurt | йогурт | ҷурғот | a cup of yogurt | | /
honey | мёд | асал | a jar of honey | | /
chocolate | шоколад | шоколад | a chocolate bar | | /
sausage | колбаса | ҳасиб | a sausage | | /
pizza | пицца | питса | a pizza | | /
butter | масло | равған | a piece of butter | | /
jam | варенье | мураббо | a jar of strawberry jam | | /
pancakes | блины | блин | a stack of pancakes | | /
dumplings | пельмени | тушбера | a plate of dumplings | | /
manti | манты | манту | steamed manti dumplings | | /
kebab | шашлык | кабоб | kebab on skewers | | /
sugar | сахар | шакар | a white bowl full of sugar cubes | | /
salt | соль | намак | a salt shaker | | /
noodles | лапша | угро | a bowl of noodle soup | | /
popcorn | попкорн | попкорн | a bowl of popcorn | | /
compote | компот | компот | a glass of fruit compote | pouring_water | /
#transport
car | машина | мошин | a red car, side view | car_horn | би-би / бип-бип
bus | автобус | автобус | a city bus, side view | car_horn | би-би / бип-бип
truck | грузовик | мошини боркаш | a dump truck, side view | engine | др-р-р / др-р-р
train | поезд | қатора | a passenger train | train | ту-ту / ту-ту
airplane | самолёт | ҳавопаймо | a passenger airplane flying in the sky | airplane | у-у-у / вуу
helicopter | вертолёт | чархбол | a helicopter flying | helicopter | тр-р-р / тр-р-р
ship | корабль | киштӣ | a big ship on the sea | sea_waves | ту-у / ту-у
boat | лодка | қаиқ | a small wooden boat on water | sea_waves | /
bicycle | велосипед | велосипед | a bicycle, side view | | дзынь / дзинг
motorcycle | мотоцикл | мотосикл | a motorcycle, side view | engine | др-р-р / др-р-р
tractor | трактор | трактор | a green tractor, side view | engine | тр-тр / тр-тр
firetruck | пожарная машина | мошини оташнишонӣ | a red fire truck, side view | siren | уи-уи / виу-виу
ambulance | скорая помощь | ёрии таъҷилӣ | an ambulance car, side view | siren | уи-уи / виу-виу
police | полиция | мошини милиса | a police car, side view | siren | уи-уи / виу-виу
excavator | экскаватор | экскаватор | a yellow excavator | engine | /
rocket | ракета | мушак | a space rocket launching | fireworks | /
scooter | самокат | самокат | a kids kick scooter | | /
tram | трамвай | трамвай | a tram, side view | train | /
taxi | такси | такси | a yellow taxi car | car_horn | би-би / бип-бип
stroller | коляска | аробача | a baby stroller | | /
crane | подъёмный кран | кран | a construction crane | engine | /
submarine | подводная лодка | киштии зериобӣ | a yellow submarine underwater | water_drops | /
hotairballoon | воздушный шар | пуфаки ҳавоӣ | a colorful hot air balloon in the sky | wind | /
garbagetruck | мусоровоз | мошини партовкаш | a garbage truck, side view | engine | /
sled | санки | чана | a wooden sled in snow | | /
bulldozer | бульдозер | бульдозер | a yellow bulldozer | engine | /
#toys
ball | мяч | тӯб | a red and yellow rubber play ball | | /
doll | кукла | лӯхтак | a doll in a dress | | /
teddy | мишка | хирсча | a brown teddy bear | | /
blocks | кубики | кубикҳо | colorful wooden toy blocks | | /
pyramid | пирамидка | пирамида | a colorful stacking ring toy | | /
toycar | машинка | мошинча | a small toy car | | би-би / бип-бип
balloon | шарик | пуфак | one red party balloon on a string | | /
drum | барабан | нақора | a toy drum | | бум-бум / бум-бум
duckie | уточка | мурғобича | a yellow rubber duck | | кря-кря / ғоқ-ғоқ
swing | качели | арғунчак | a playground swing | | /
slide | горка | лағжонак | a playground slide | | /
bucket | ведёрко | сатилча | a toy bucket and shovel | | /
kite | воздушный змей | бодбодак | a colorful kite flying | wind | /
robot | робот | робот | a toy robot | | /
puzzle | пазл | пазл | a children's wooden jigsaw puzzle with animal pictures | | /
rattle | погремушка | шақшақа | a colorful plastic baby rattle toy with a handle | | /
spintop | юла | чархак | a colorful spinning top toy | | /
xylophone | ксилофон | ксилофон | a colorful toy xylophone | | дзинь / дзинг
toytrain | паровозик | қаторача | a wooden toy train | train | ту-ту / ту-ту
crayons | карандаши | қаламҳо | a box of colored crayons | | /
playdough | пластилин | пластилин | colorful play dough | | /
tambourine | бубен | доира | a tambourine drum | | бум-бум / бум-бум
pipe | труба | карнай | a shiny golden toy trumpet | | ту-ту / ту-ту
guitar | гитара | гитара | an acoustic guitar | | /
#clothes
hat | шапка | кулоҳ | a red knitted winter hat with a pompom | | /
jacket | куртка | куртка | a blue kids winter jacket | | /
dress | платье | курта | a pink girls dress | | /
pants | штаны | шим | blue kids jeans | | /
socks | носки | ҷӯроб | a pair of socks | | /
shoes | ботинки | пойафзол | a pair of kids shoes | | /
boots | сапоги | мӯза | a pair of rubber boots | | /
mittens | варежки | дастпӯшак | a pair of red knitted mittens | | /
tshirt | футболка | футболка | a yellow kids t-shirt | | /
scarf | шарф | шарф | a striped colorful knitted scarf | | /
skirt | юбка | юбка | a pink girls skirt | | /
sweater | кофта | жакет | a green kids sweater | | /
slippers | тапочки | шиппак | a pair of slippers | | /
pajamas | пижама | пижама | kids pajamas | | /
glasses | очки | айнак | eyeglasses | | /
umbrella | зонтик | чатр | an open colorful umbrella | rain | кап-кап / чак-чак
diaper | подгузник | памперс | a baby diaper | | /
belt | ремень | камар | a leather belt | | /
tubeteika | тюбетейка | тоқӣ | a traditional round black embroidered Uzbek doppi hat with white pattern | | /
sandals | сандалии | сандал | a pair of kids sandals | | /
shorts | шорты | шорт | blue kids shorts | | /
coat | пальто | палто | a red kids coat | | /
#home
cup | чашка | пиёла | a red ceramic mug with a handle | | /
spoon | ложка | қошуқ | a spoon | | /
plate | тарелка | табақ | an empty plate | | /
fork | вилка | чангча | a fork | | /
bottle | бутылочка | шишача | a baby bottle with milk | | /
bed | кровать | кат | !a cozy kids bed with a blue blanket and a pillow in a bedroom | snoring | /
table | стол | миз | !a wooden kitchen table with four legs in a bright room | | /
chair | стул | курсӣ | a wooden chair | | /
sofa | диван | диван | a sofa | | /
lamp | лампа | чароғ | a table lamp | | /
door | дверь | дар | a wooden door | door_wood_knock | тук-тук / тақ-тақ
window | окно | тиреза | a window | wind | /
clock | часы | соат | a wall clock | clock_tick | тик-так / тик-так
phone | телефон | телефон | a smartphone | clock_alarm | дзынь / дзинг
book | книга | китоб | a colorful children's picture book | | /
bath | ванна | ванна | !a white bathtub full of foam bubbles in a bathroom | water_drops | /
soap | мыло | собун | a bar of soap with bubbles | | /
toothbrush | зубная щётка | чӯткаи дандон | a blue toothbrush with toothpaste | brushing_teeth | /
comb | расчёска | шона | a pink plastic hair comb | | /
towel | полотенце | дастмол | a folded blue towel | | /
potty | горшок | тувак | a blue plastic baby potty chair | toilet_flush | /
key | ключ | калид | a key | | /
pillow | подушка | болишт | a pillow | | /
blanket | одеяло | кӯрпа | a folded colorful kids blanket | | /
tv | телевизор | телевизор | a television | | /
kettle | чайник | чойник | a kettle | pouring_water | /
pot | кастрюля | дег | a cooking pot | | /
vacuum | пылесос | чангкашак | a vacuum cleaner | vacuum_cleaner | ж-ж-ж / в-в-в
mirror | зеркало | оина | a round mirror | | /
broom | веник | ҷорӯб | a broom | | /
pail | ведро | сатил | a metal bucket | | /
scissors | ножницы | қайчӣ | scissors | | /
fridge | холодильник | яхдон | !a white refrigerator in a kitchen | | /
stove | плита | плита | a kitchen stove | | /
bowl | миска | коса | a ceramic bowl | | /
glass | стакан | стакан | an empty drinking glass | | /
carpet | ковёр | қолин | a colorful carpet | | /
box | коробка | қуттӣ | a cardboard box | | /
bag | сумка | халта | a red handbag | | /
basket | корзинка | сабад | a wicker basket | | /
candle | свеча | шамъ | a burning candle | | /
hammer | молоток | болға | a hammer with a wooden handle | door_wood_knock | тук-тук / тақ-тақ
cradle | колыбель | гаҳвора | a wooden baby cradle | | /
#body
eyes | глазки | чашм | a toddler face, close-up of eyes | | /
nose | носик | бинӣ | a smiling toddler face, close-up of the nose | sneezing | апчхи / апчхи
mouth | ротик | даҳон | a smiling toddler with open mouth | | /
ears | ушки | гӯш | a toddler ear, side view | | /
hands | ручки | даст | a smiling toddler raising both hands up, waving | clapping | /
feet | ножки | пой | two small child feet | footsteps | топ-топ / топ-топ
hair | волосы | мӯй | a little girl with long hair, view from behind | | /
teeth | зубки | дандон | a smiling child showing teeth | brushing_teeth | /
belly | животик | шикам | a baby belly | | /
fingers | пальчики | ангуштон | a smiling child showing one hand with fingers spread out | | /
head | голова | сар | a toddler head with hair | | /
tongue | язык | забон | a happy toddler playfully sticking out the tongue | | /
#nature
sun | солнце | офтоб | the bright sun in a blue sky | | /
moon | луна | моҳ | a full moon in the night sky | | /
star | звёзды | ситора | a starry night sky with bright stars over a small house | | /
rain | дождь | борон | a rainy day, rain falling on a colorful umbrella | rain | кап-кап / чак-чак
snow | снег | барф | snow falling on trees | wind | /
cloud | облако | абр | a white cloud in a blue sky | wind | /
tree | дерево | дарахт | a big green tree | wind | /
flower | цветок | гул | a red flower | | /
grass | травка | алаф | green grass | | /
mountain | гора | кӯҳ | snowy mountains | wind | /
sea | море | баҳр | the sea with waves | sea_waves | ш-ш-ш / ш-ш-ш
river | речка | дарё | a river in a forest | water_drops | /
rainbow | радуга | рангинкамон | a rainbow in the sky | | /
leaf | листик | барг | a green leaf | | /
stone | камень | санг | one smooth round grey stone lying on green grass | | /
fire | огонь | оташ | a campfire | crackling_fire | /
sand | песок | рег | a pile of sand | | /
thunder | гроза | раъду барқ | a lightning storm | thunderstorm | бах / тарс
forest | лес | ҷангал | a green forest | chirping_birds | /
ice | лёд | ях | ice cubes in a glass of water | | /
sunflower | подсолнух | офтобпараст | a sunflower | | /
rose | роза | гули садбарг | a red rose | | /
tulip | тюльпан | лола | a red tulip | | /
puddle | лужа | кӯлмак | a child in yellow rubber boots jumping in a puddle | rain | /
#people
mom | мама | оча | a smiling young mother | | /
dad | папа | дада | a smiling young father | | /
baby | малыш | кӯдак | a cute baby | crying_baby | /
grandma | бабушка | бибӣ | a smiling grandmother | | /
grandpa | дедушка | бобо | a smiling grandfather | | /
girl | девочка | духтарча | a little girl smiling | laughing | /
boy | мальчик | писарча | a little boy smiling | laughing | /
doctor | доктор | духтур | a friendly doctor with stethoscope | | /
cook | повар | ошпаз | a cook in a white chef hat | | /
firefighter | пожарный | оташнишон | a firefighter in uniform | siren | /
policeman | полицейский | милиса | a police officer | siren | /
builder | строитель | бинокор | a builder in a hard hat | | /
farmer | фермер | деҳқон | a farmer in a field | | /
driver | водитель | ронанда | a bus driver | | /
#actions
a_catsleep | кошка спит | гурба мехобад | a cat sleeping curled up | snoring | /
a_dogrun | собака бежит | саг медавад | a dog running on grass | dog | /
a_boyeat | мальчик ест | писарча мехӯрад | a little boy eating with a spoon | | ням-ням / ням-ням
a_girldrink | девочка пьёт | духтарча менӯшад | a little girl drinking water from a cup | drinking_sipping | /
a_babysleep | малыш спит | кӯдак мехобад | a baby sleeping in a crib | snoring | /
a_babycry | малыш плачет | кӯдак гиря мекунад | a sad baby crying with tears on the cheeks | crying_baby | а-а-а / инга-инга
a_girllaugh | девочка смеётся | духтарча механдад | a little girl laughing | laughing | ха-ха / ха-ха
a_birdfly | птичка летит | парранда парвоз мекунад | a bird flying with open wings | chirping_birds | /
a_fishswim | рыбка плавает | моҳӣ шино мекунад | a fish swimming underwater | water_drops | /
a_boyjump | мальчик прыгает | писарча меҷаҳад | a little boy jumping in the air | footsteps | прыг-скок / ҷаҳ-ҷаҳ
a_girldraw | девочка рисует | духтарча расм мекашад | a little girl drawing with crayons | | /
a_momread | мама читает | оча китоб мехонад | a mother reading a book | | /
a_dadcook | папа готовит | дада хӯрок мепазад | a father cooking in the kitchen | | /
a_babybath | малыш купается | кӯдак оббозӣ мекунад | a toddler taking a bath with bubbles | water_drops | /
a_boywash | мальчик моет руки | писарча даст мешӯяд | a little boy washing hands with soap | pouring_water | /
a_girlteeth | девочка чистит зубы | духтарча дандон тоза мекунад | a little girl brushing her teeth | brushing_teeth | /
a_boyplay | мальчик играет | писарча бозӣ мекунад | a little boy playing with a ball | | /
a_girldance | девочка танцует | духтарча рақс мекунад | a little girl dancing | | ля-ля / ла-ла
a_boyride | мальчик едет | писарча велосипед меронад | a little boy riding a bicycle | | /
a_momhug | мама обнимает | оча ба оғӯш мегирад | a mother hugging her child | | /
a_girlsit | девочка сидит | духтарча нишастааст | a little girl sitting on a chair | | /
a_carride | машина едет | мошин меравад | a car driving on the road | engine | би-би / бип-бип
a_planefly | самолёт летит | ҳавопаймо парвоз мекунад | an airplane flying in the sky | airplane | у-у-у / вуу
a_horserun | лошадь бежит | асп медавад | a horse galloping | footsteps | цок-цок / тақ-тақ
a_coweat | корова ест | гов мечарад | a cow eating grass | cow | /
a_girlsing | девочка поёт | духтарча суруд мехонад | a little girl singing | | ля-ля / ла-ла
a_boybuild | мальчик строит | писарча месозад | a little boy building a tower of blocks | | /
a_girlpet | девочка гладит | духтарча навозиш мекунад | a little girl petting a cat | cat | /
a_babywave | малыш машет | кӯдак даст меафшонад | a toddler waving hand | | пока-пока / хайр-хайр
a_kidsclap | дети хлопают | кӯдакон каф мезананд | two smiling children clapping their hands together | clapping | хлоп-хлоп / шап-шап
a_boydig | мальчик копает | писарча мекобад | a little boy digging sand with a shovel | | /
a_duckswim | утка плавает | мурғобӣ шино мекунад | a duck swimming on a pond | water_drops | кря-кря / ғоқ-ғоқ
a_dogeat | собака ест | саг мехӯрад | a dog eating from a bowl | dog | ням-ням / ням-ням
a_catdrink | кошка пьёт | гурба менӯшад | a cat drinking milk from a bowl | drinking_sipping | /
a_boysleep | мальчик спит | писарча мехобад | a little boy sleeping in bed | snoring | /
a_girlrun | девочка бежит | духтарча медавад | a little girl running in the park | footsteps | /
a_babyeat | малыш ест | кӯдак мехӯрад | a toddler eating with a spoon | | ням-ням / ням-ням
a_girlsleep | девочка спит | духтарча мехобад | a little girl sleeping | snoring | /
a_boydrink | мальчик пьёт | писарча менӯшад | a little boy drinking juice | drinking_sipping | /
a_dadsleep | папа спит | дада мехобад | a father sleeping on a sofa | snoring | /
a_girljump | девочка прыгает | духтарча меҷаҳад | a little girl jumping on a trampoline | footsteps | прыг-скок / ҷаҳ-ҷаҳ
a_boycry | мальчик плачет | писарча гиря мекунад | a sad little boy crying with tears on the cheeks | crying_baby | /
a_catplay | кошка играет | гурба бозӣ мекунад | a kitten playing with a ball of yarn | cat | /
a_frogjump | лягушка прыгает | қурбоққа меҷаҳад | a frog jumping | frog | ква-ква / қур-қур
a_dadrun | папа бежит | дада медавад | a father running | footsteps | /
a_momsing | мама поёт | оча суруд мехонад | a mother holding her baby and singing a lullaby | | ля-ля / ла-ла
#places
house | дом | хона | a small house with a garden | | /
kindergarten | детский сад | кӯдакистон | a colorful kindergarten building | laughing | /
shop | магазин | мағоза | a small grocery shop | | /
playground | площадка | майдончаи бозӣ | a children's playground | laughing | /
park | парк | боғ | a green park with trees | chirping_birds | /
hospital | больница | беморхона | a hospital building | siren | /
bazaar | базар | бозор | a fruit market bazaar | | /
kitchen | кухня | ошхона | a cozy kitchen | | /
bathroom | ванная | ҳаммом | a bathroom with a bathtub | water_drops | /
zoo | зоопарк | боғи ҳайвонот | a zoo with animals | | /
beach | пляж | соҳил | a sandy beach with sea | sea_waves | /
#colors
red | красный | сурх | a single glossy red ball | | /
blue | синий | кабуд | a single glossy blue ball | | /
yellow | жёлтый | зард | a single glossy yellow ball | | /
green | зелёный | сабз | a single glossy green ball | | /
orangec | оранжевый | норанҷӣ | a single glossy orange ball | | /
purple | фиолетовый | бунафш | a single glossy purple ball | | /
pink | розовый | гулобӣ | a single glossy pink ball | | /
white | белый | сафед | a single glossy white ball | | /
black | чёрный | сиёҳ | a single glossy black ball | | /
brown | коричневый | қаҳваранг | a single brown ball | | /
"""

STYLE = {
 "object": "a product photo of one {p} on a white table, front view, in the middle of the picture with white space around it, soft light, sharp focus, realistic",
 "animal": "a professional photo of {p}, the whole animal fully visible in the center, plain light background, soft natural light, sharp focus, high detail, realistic",
 "body": "a professional bright photo of {p}, soft light, realistic, sharp focus",
 "scene": "a professional bright cheerful photo of {p}, realistic, simple background, sharp focus, high detail",
}


def parse():
    cards, cat = [], None
    style = {c[0]: c[3] for c in CATS}
    for line in CARDS.strip().splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("#"):
            cat = line[1:]
            continue
        f = [x.strip() for x in line.split("|")]
        f += [""] * (6 - len(f))
        cid, ru, tj, prompt, snd, ono = f[:6]
        o = [x.strip() for x in ono.split("/")] if ono else ["", ""]
        o += [""] * (2 - len(o))
        cards.append(dict(id=cid, cat=cat, ru=ru, tj=tj, snd=snd, ono_ru=o[0], ono_tj=o[1], subj=prompt.lstrip("!"), scene=prompt.startswith("!"),
                          prompt=STYLE["scene"].format(p=prompt[1:]) if prompt.startswith("!") else STYLE[style[cat]].format(p=prompt)))
    ids = [c["id"] for c in cards]
    assert len(ids) == len(set(ids)), "duplicate ids"
    return cards


if __name__ == "__main__":
    cs = parse()
    from collections import Counter
    print(len(cs), Counter(c["cat"] for c in cs))
