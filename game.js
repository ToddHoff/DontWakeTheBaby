/*
 * Don't Wake The Baby — Fairy-Tale Slapstick Guardian Edition
 * Swipe-to-Whack Pillow-Bat with hit-stop & pinball chain combos,
 * Rainbow Cloud Trampolines for the sleeping ragdoll baby,
 * Fairy Bubble Blaster & Sandman Star Vortex tools,
 * 6 Painted Storybook Worlds, and 6 Fairy-Tale Boss Showdowns.
 */
(function () {
  "use strict";

  const WORLD = 800;
  const INK = "#2b211e";

  /* ==================== ILLUSTRATED ART ASSET MANIFEST ==================== */
  const IMG_MANIFEST = {
    bg_christmas:   "assets/img/bg_christmas.jpg",
    bg_bough:       "assets/img/bg_bough.jpg",
    bg_pea:         "assets/img/bg_pea.jpg",
    bg_bears:       "assets/img/bg_bears.jpg",
    bg_roc:         "assets/img/bg_roc.jpg",
    bg_beanstalk:   "assets/img/bg_beanstalk.jpg",
    bg_midnight:    "assets/img/bg_midnight.jpg",
    bg_gingerbread: "assets/img/bg_gingerbread.jpg",
    bg_rapunzel:    "assets/img/bg_rapunzel.jpg",
    bg_piper:       "assets/img/bg_piper.jpg",
    bg_mermaid:     "assets/img/bg_mermaid.jpg",
    bg_carpet:      "assets/img/bg_carpet.jpg",
    bg_briar:       "assets/img/bg_briar.jpg",
    bg_hollow:      "assets/img/bg_hollow.jpg",
    bg_sinbad:      "assets/img/bg_sinbad.jpg",
    bg_olympus:     "assets/img/bg_olympus.jpg",
    bg_viking:      "assets/img/bg_viking.jpg",
    bg_camelot:     "assets/img/bg_camelot.jpg",
    bg_pagoda:      "assets/img/bg_pagoda.jpg",
    baby_sleep:     "assets/img/baby_sleep.png",
    baby_cry:       "assets/img/baby_cry.png",
    sprite_pillow:  "assets/img/sprite_pillow.png",
    sprite_frog:        "assets/img/sprite_frog.png",
    sprite_wolf:        "assets/img/sprite_wolf.png",
    sprite_soldier:     "assets/img/sprite_soldier.png",
    sprite_goose:       "assets/img/sprite_goose.png",
    sprite_bough:       "assets/img/sprite_bough.png",
    sprite_teddy:       "assets/img/sprite_teddy.png",
    sprite_crab:        "assets/img/sprite_crab.png",
    sprite_lamp:        "assets/img/sprite_lamp.png",
    sprite_horseman:    "assets/img/sprite_horseman.png",
    sprite_kraken:      "assets/img/sprite_kraken.png",
    sprite_dragon:      "assets/img/sprite_dragon.png",
    sprite_parrot:      "assets/img/sprite_parrot.png",
    sprite_merlin:      "assets/img/sprite_merlin.png",
    sprite_zeus:        "assets/img/sprite_zeus.png",
    sprite_santa:       "assets/img/sprite_santa.png",
    sprite_reindeer:    "assets/img/sprite_reindeer.png",
    sprite_snowman:     "assets/img/sprite_snowman.png",
    sprite_gift:        "assets/img/sprite_gift.png"
  };
  const ART = {};
  const CORE_IMG_KEYS = [
    "bg_christmas", "baby_sleep", "baby_cry", "sprite_pillow", "sprite_teddy",
    "sprite_santa", "sprite_reindeer", "sprite_snowman", "sprite_gift", "sprite_soldier"
  ];
  const imgPromises = {};
  let lazyPreloadStarted = false;

  function ensureImage(key) {
    if (!key || !IMG_MANIFEST[key]) return Promise.resolve();
    if (ART[key]) return Promise.resolve(ART[key]);
    if (imgPromises[key]) return imgPromises[key];
    imgPromises[key] = new Promise(resolve => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => { ART[key] = img; resolve(img); };
      img.onerror = () => { delete imgPromises[key]; resolve(null); };
      img.src = IMG_MANIFEST[key];
    });
    return imgPromises[key];
  }

  function preloadImages(keys, onProgress) {
    const list = (keys && keys.length ? keys : CORE_IMG_KEYS).filter(k => IMG_MANIFEST[k]);
    let done = 0;
    const total = Math.max(1, list.length);
    const report = () => { if (onProgress) onProgress(Math.round((done / total) * 100)); };
    report();
    return Promise.all(list.map(key => ensureImage(key).then(() => { done++; report(); })));
  }

  function collectChapterImageKeys(ch) {
    const out = new Set();
    if (!ch) return out;
    if (ch.bg && IMG_MANIFEST[ch.bg]) out.add(ch.bg);
    if (ch.mode === "bough") out.add("sprite_bough");
    const addType = t => {
      const sp = PEST_SPECS && PEST_SPECS[t];
      if (sp && sp.sprite && IMG_MANIFEST[sp.sprite]) out.add(sp.sprite);
    };
    if (Array.isArray(ch.hazards)) ch.hazards.forEach(addType);
    if (ch.bossType) addType(ch.bossType);
    return out;
  }

  function preloadChapterAssets(ch) {
    collectChapterImageKeys(ch).forEach(k => { ensureImage(k); });
  }

  function startLazyPreloadRemaining() {
    if (lazyPreloadStarted) return;
    lazyPreloadStarted = true;
    const remaining = Object.keys(IMG_MANIFEST).filter(k => !ART[k] && !imgPromises[k]);
    let idx = 0;
    function pump() {
      if (idx >= remaining.length) return;
      const batch = remaining.slice(idx, idx + 2);
      idx += batch.length;
      Promise.all(batch.map(k => ensureImage(k))).then(() => {
        setTimeout(pump, 180);
      });
    }
    setTimeout(pump, 600);
  }

  /* ==================== LOCALIZATION (from bridge.platform.language) ==================== */
  const LOCALE = {
    en: {
      title: "DON'T WAKE THE BABY",
      play: "PLAY",
      subtitle: "Click or swipe to WHACK noisy pests & keep the baby asleep!",
      level: "TALE",
      fever: "MAGIC HARP FEVER x2",
      paused: "PAUSED",
      resume: "RESUME",
      restart: "RESTART TALE",
      shop: "FAIRY-TALE GEAR",
      nextLevel: "NEXT TALE",
      retry: "TRY AGAIN",
      levelClear: "HAPPILY ASLEEP!",
      wokeUp: "BABY WOKE UP!",
      wokeSub: "Too much racket! Click or swipe pests to whack & chain-combo them!",
      clearSub: "Boss shushed! Not a peep from the baby.",
      watchAdRevive: "Watch Ad · Sandman Revive",
      watchAdDouble: "Watch Ad · 2x Coins",
      doubled: "DOUBLED!",
      best: "BEST",
      score: "SCORE",
      coins: "COINS",
      maxed: "MAX",
      leaderboard: "TOP NAP KEEPERS",
      hintSwipe: "CLICK OR SWIPE!",
      hintSwipeTouch: "TAP OR SWIPE!",
      hintBounce: "CLICK OR SWIPE UNDER BABY!",
      ch0: "Santa's Christmas Eve",
      ch1: "Rock-a-Bye Bough",
      ch2: "Princess & the Pea",
      ch3: "Three Bears' Cabin",
      ch4: "Giant Roc Sky-Nap",
      ch5: "Giant's Cloud Table",
      ch6: "Midnight Clocktower",
      ch7: "Gingerbread Rooftop",
      ch8: "Rapunzel's Braided Swing",
      ch9: "Pied Piper's Bridge",
      ch10: "Mermaid's Pearl Shell",
      ch11: "Aladdin's Magic Carpet",
      ch12: "Sleeping Beauty's Spire",
      ch13: "The Headless Horseman",
      ch14: "Sinbad & Captain Kraken",
      ch15: "Zeus's Mount Olympus",
      ch16: "Thor's Bifrost Longship",
      ch17: "Camelot's Round Table",
      ch18: "Dragon & Monkey King",
      boss0: "JOLLY SANTA CLAUS",
      boss1: "KING FROG PRINCE",
      boss2: "GRAND DRUM MAJOR",
      boss3: "PAPA BEAR GRUMBLES",
      boss4: "MOTHER GOOSE MATRIARCH",
      boss5: "CLOUD GOLDEN GOOSE",
      boss6: "MIDNIGHT GRAND BELL",
      boss7: "CANDY WITCH MATRIARCH",
      boss8: "ROYAL TRUMPET HERALD",
      boss9: "THE GIANT RAT KING",
      boss10: "GIANT CRAB KING",
      boss11: "BOOMING GENIE LAMP",
      boss12: "GRAND BRIAR BELL",
      boss13: "THE HEADLESS HORSEMAN",
      boss14: "CAPTAIN KRAKEN",
      boss15: "KING ZEUS",
      boss16: "THOR THE THUNDERER",
      boss17: "THE SNORING DRAGON KING",
      boss18: "THE CELESTIAL DRAGON",
      upPillow: "Super Pillow-Bat",
      upPillowDesc: "Wider swipe smack, harder knockback & evolves your Pacifier",
      upEarmuffs: "Fairy Hush Aura",
      upEarmuffsDesc: "Cuts noise shockwaves by 7% per level",
      upClouds: "Rainbow Trampolines",
      upCloudsDesc: "Extra cloud trampolines & faster recharge",
      upLullaby: "Magic Golden Harp",
      upLullabyDesc: "Faster Harp Fever charge & stronger soothing",
      upPinball: "Golden Pinball Charm",
      upPinballDesc: "Bigger chain-reaction radius & +20% combo coins"
    },
    es: {
      title: "DON'T WAKE THE BABY",
      play: "JUGAR",
      subtitle: "¡Desliza para golpear plagas de cuento y proteger al bebé!",
      level: "CUENTO",
      fever: "ARPA MÁGICA x2",
      paused: "PAUSA",
      resume: "SEGUIR",
      restart: "REINICIAR",
      shop: "EQUIPO MÁGICO",
      nextLevel: "SIGUIENTE",
      retry: "REINTENTAR",
      levelClear: "¡DULCES SUEÑOS!",
      wokeUp: "¡SE DESPERTÓ!",
      wokeSub: "¡Demasiado ruido! ¡Desliza para golpear y encadenar combos!",
      clearSub: "¡Jefe silenciado! Ni un suspiro del bebé.",
      watchAdRevive: "Ver anuncio · Revivir",
      watchAdDouble: "Ver anuncio · 2x Monedas",
      doubled: "¡DOBLE!",
      best: "RÉCORD",
      score: "PUNTOS",
      coins: "MONEDAS",
      maxed: "MÁX",
      leaderboard: "MEJORES CUIDADORES",
      hintSwipe: "¡DESLIZA Y GOLPEA!",
      hintBounce: "¡DESLIZA BAJO EL BEBÉ!",
      ch0: "Nochebuena de Santa",
      ch1: "Rama de Cuna",
      ch2: "La Princesa y el Guisante",
      ch3: "Cabaña de los Tres Osos",
      ch4: "Vuelo del Ave Roc",
      ch5: "Mesa del Gigante",
      ch6: "Torre de Medianoche",
      ch7: "Tejado de Jengibre",
      ch8: "Trenza de Rapunzel",
      ch9: "Puente del Flautista",
      ch10: "Concha de la Sirenita",
      ch11: "Alfombra Mágica",
      ch12: "Torre de la Bella Durmiente",
      ch13: "El Jinete sin Cabeza",
      ch14: "Simbad y el Capitán Kraken",
      ch15: "Monte Olimpo de Zeus",
      ch16: "Barco Bifrost de Thor",
      ch17: "Mesa Redonda de Camelot",
      ch18: "Dragón y Rey Mono",
      boss0: "PAPÁ NOEL FESTIVO",
      boss1: "REY PRÍNCIPE RANA",
      boss2: "SOLDADO TAMBOR MAYOR",
      boss3: "PAPÁ OSO GRUÑÓN",
      boss4: "MAMÁ GANSA GIGANTE",
      boss5: "GANSA DORADA DE NUBES",
      boss6: "CAMPANA DE MEDIANOCHE",
      boss7: "BRUJA DE CARAMELO",
      boss8: "HERALDO REAL DE TROMPETA",
      boss9: "EL REY RATA GIGANTE",
      boss10: "REY CANGREJO CORAL",
      boss11: "LÁMPARA DEL GENIO",
      boss12: "GRAN CAMPANA DE ESPINAS",
      boss13: "EL JINETE SIN CABEZA",
      boss14: "CAPITÁN KRAKEN",
      boss15: "REY ZEUS",
      boss16: "THOR DEL TRUENO",
      boss17: "REY DRAGÓN RONCADOR",
      boss18: "EL DRAGÓN CELESTIAL",
      upPillow: "Súper Almohada",
      upPillowDesc: "Golpe más amplio y evoluciona tu chupete",
      upEarmuffs: "Aura Silenciosa",
      upEarmuffsDesc: "Reduce el ruido en 7% por nivel",
      upClouds: "Trampolines Arcoíris",
      upCloudsDesc: "Más nubes y recarga más rápida",
      upLullaby: "Arpa Dorada",
      upLullabyDesc: "Carga rápida de Fiebre y calma al bebé",
      upPinball: "Amuleto Pinball Dorado",
      upPinballDesc: "Mayor radio de combos y +20% monedas en cadena"
    },
    ru: {
      title: "DON'T WAKE THE BABY",
      play: "ИГРАТЬ",
      subtitle: "Смахивай сказочных хулиганов и лови малыша на подушки!",
      level: "СКАЗКА",
      fever: "ВОЛШЕБНАЯ АРФА x2",
      paused: "ПАУЗА",
      resume: "ПРОДОЛЖИТЬ",
      restart: "ЗАНОВО",
      shop: "СКАЗОЧНАЯ ЛАВКА",
      nextLevel: "ДАЛЬШЕ",
      retry: "ЕЩЁ РАЗ",
      levelClear: "СЛАДКИЙ СОН!",
      wokeUp: "МАЛЫШ ПРОСНУЛСЯ!",
      wokeSub: "Сказочный переполох! Бей подушкой и делай комбо!",
      clearSub: "Босс утих! Малыш сладко спит.",
      watchAdRevive: "Реклама · Успокоить",
      watchAdDouble: "Реклама · 2x Монеты",
      doubled: "УДВОЕНО!",
      best: "РЕКОРД",
      score: "СЧЁТ",
      coins: "МОНЕТЫ",
      maxed: "МАКС",
      leaderboard: "ТАБЛИЦА ЛИДЕРОВ",
      hintSwipe: "БЕЙ ПОДУШКОЙ!",
      hintBounce: "ПРОВЕДИ ПОД МАЛЫШОМ!",
      ch0: "Рождество у Санты",
      ch1: "Колыбель на Ветке",
      ch2: "Принцесса на Горошине",
      ch3: "Избушка Трёх Медведей",
      ch4: "Полёт Птицы Рух",
      ch5: "Стол Великана",
      ch6: "Полночь в Башне",
      ch7: "Пряничная Крыша",
      ch8: "Коса Рапунцель",
      ch9: "Мост Крысолова",
      ch10: "Жемчужина Русалочки",
      ch11: "Ковёр-Самолёт",
      ch12: "Шпиль Спящей Красавицы",
      ch13: "Всадник без Головы",
      ch14: "Синдбад и Кракен",
      ch15: "Олимп Зевса",
      ch16: "Биврёст и Драккар Тора",
      ch17: "Круглый Стол Камелота",
      ch18: "Дракон и Царь Обезьян",
      boss0: "ВЕСЁЛЫЙ САНТА",
      boss1: "КОРОЛЬ-ЛЯГУШОНОК",
      boss2: "ГЛАВНЫЙ БАРАБАНЩИК",
      boss3: "ПАПА-МЕДВЕДЬ",
      boss4: "МАТУШКА ГУСЫНЯ",
      boss5: "ЗОЛОТАЯ ГУСЫНЯ",
      boss6: "ПОЛНОЧНЫЙ КОЛОКОЛ",
      boss7: "ПРЯНИЧНАЯ ВЕДЬМА",
      boss8: "КОРОЛЕВСКИЙ ТРУБАЧ",
      boss9: "МЫШИНЫЙ КОРОЛЬ",
      boss10: "КОРОЛЬ КРАБОВ",
      boss11: "ГРЕМЯЩАЯ ЛАМПА ДЖИННА",
      boss12: "КОЛОКОЛ ШИПОВНИКА",
      boss13: "ВСАДНИК БЕЗ ГОЛОВЫ",
      boss14: "КАПИТАН КРАКЕН",
      boss15: "ЦАРЬ ЗЕВС",
      boss16: "ТОР ГРОМОВЕРЖЕЦ",
      boss17: "ХРАПЯЩИЙ КОРОЛЬ ДРАКОНОВ",
      boss18: "НЕБЕСНЫЙ ДРАКОН",
      upPillow: "Супер Подушка",
      upPillowDesc: "Шире удар, мощнее отброс и улучшение соски",
      upEarmuffs: "Сказочная Тишина",
      upEarmuffsDesc: "Снижают шум на 7% за уровень",
      upClouds: "Радужные Батуты",
      upCloudsDesc: "Больше батутов и быстрее заряд",
      upLullaby: "Золотая Арфа",
      upLullabyDesc: "Быстрее заряд Арфы и покой малыша",
      upPinball: "Золотой Пинбол-Амулет",
      upPinballDesc: "Шире радиус цепных комбо и +20% монет"
    }
  };
  let lang = "en";
  const T = key => (LOCALE[lang] && LOCALE[lang][key]) || LOCALE.en[key] || key;

  /* ==================== PERSISTENT SAVE STATE ==================== */
  const DEFAULT_SAVE = {
    level: 1,
    coins: 0,
    bestScore: 0,
    totalStars: 0,
    taleStars: {},
    upgrades: { pillow: 0, earmuffs: 0, clouds: 0, lullaby: 0, pinball: 0 },
    cosmetics: { none: true },
    equippedHat: "none",
    pendingBoosts: {},
    unlockedTools: { BUBBLE: true, VORTEX: false, HUSH: false },
    xmas2026Seen: true,
    muted: false
  };
  let save = structuredClone(DEFAULT_SAVE);
  function persistSave() { Platform.save(save); }

  const BABY_HATS = [
    { id: "none",      name: "Natural Curl",       desc: "Classic adorable storybook curl",                    cost: 0 },
    { id: "santa_hat", name: "Festive Santa Hat",  desc: "Cozy red velvet Santa cap with fluffy white pom-pom",cost: 90 },
    { id: "crown",     name: "Tiny Royal Crown",   desc: "Gleaming gold crown fit for a sleepy monarch",       cost: 120 },
    { id: "bunny",     name: "Floppy Bunny Ears",  desc: "Cozy plush bunny ears that bounce as baby breathes", cost: 150 },
    { id: "wizard",    name: "Starry Wizard Hat",  desc: "Midnight fairy-tale cap dusted with gold stars",     cost: 180 },
    { id: "wings",     name: "Golden Fairy Wings", desc: "Fluttering pastel fairy wings behind the baby",      cost: 220 },
    { id: "halo",      name: "Golden Star Halo",   desc: "Fairy-Tale Champion trophy — clear Tale 13!",        cost: 0, trophy: true },
    { id: "laurel",    name: "Olympian Gold Laurel",desc: "Mythic Legend trophy — clear Book III (Tale 19)!",  cost: 0, trophy: true }
  ];

  const CHALLENGES = [
    { id: "chain3",      label: "Land a 3x Pinball Chain",       reward: 45 },
    { id: "soothe1",     label: "Soothe Baby (Teddy/Pacifier)",  reward: 35 },
    { id: "trampoline1", label: "Bounce Baby on a Trampoline",   reward: 35 },
    { id: "quietWin",    label: "Clear Under 45% Peak Wake",     reward: 60 },
    { id: "counter1",    label: "Whack a Boss Throw Back!",      reward: 50 }
  ];
  let activeChallenge = null;
  let shopTab = "upgrades";
  let levelElapsed = 0;

  const TALE_BOOSTS = [
    { id: "shield",   name: "Lullaby Bubble Shield", desc: "10s soundproof Bubble Shield around the baby (this Tale)",             cost: 55 },
    { id: "soothers", name: "Extra Bedtime Soothers", desc: "Doubles floating Teddy, Pacifier & Warm Milk drops (this Tale)",       cost: 65 },
    { id: "fever",    name: "Golden Harp Boost",      desc: "Magic Harp Fever charges 50% faster & starts half-full (this Tale)",   cost: 75 }
  ];
  const POWER_SHOP_ITEMS = [
    { key: "VORTEX", name: "Star Vortex Power",  desc: "Permanent unlock: swirl all pests into a giant pinball blast!", cost: 120 },
    { key: "HUSH",   name: "Sandman Hush Power", desc: "Permanent unlock: soothe -11% Wake & slow incoming pests!",     cost: 200 }
  ];
  let activeBoosts = { shield: false, soothers: false, fever: false };

  const UPGRADES = [
    { id: "pillow",   nameKey: "upPillow",   descKey: "upPillowDesc",   max: 8, baseCost: 45, stepCost: 45 },
    { id: "earmuffs", nameKey: "upEarmuffs", descKey: "upEarmuffsDesc", max: 6, baseCost: 60, stepCost: 55 },
    { id: "clouds",   nameKey: "upClouds",   descKey: "upCloudsDesc",   max: 6, baseCost: 55, stepCost: 55 },
    { id: "lullaby",  nameKey: "upLullaby",  descKey: "upLullabyDesc",  max: 6, baseCost: 65, stepCost: 60 },
    { id: "pinball",  nameKey: "upPinball",  descKey: "upPinballDesc",  max: 6, baseCost: 70, stepCost: 65 }
  ];
  const upgradeCost = def => def.baseCost + (save.upgrades[def.id] || 0) * def.stepCost;

  /* ==================== 12 FAIRY-TALE CHAPTERS + ENDLESS ENCORE TWISTS ==================== */
  const STAGE_TWISTS = [
    { id: "windy",  label: "WINDY NIGHT",    desc: "Periodic gusts blow across the room!" },
    { id: "double", label: "DOUBLE TROUBLE", desc: "Twin pest waves — massive pinball combos!" },
    { id: "bouncy", label: "BOUNCY CHAOS",   desc: "Pests move 25% faster & bounce wildly!" },
    { id: "heavy",  label: "HEAVY RACKET",   desc: "Missed noises hit 22% louder!" },
    { id: "frenzy", label: "FRENZIED BOSS",  desc: "Extra-tough Boss with rapid rage throws!" }
  ];

  const CHAPTERS = [
    {
      id: "christmas", bg: "bg_christmas", nameKey: "ch0", bossNameKey: "boss0",
      quota: 7, bossType: "santa", bossHp: 4,
      gravity: 910, floorY: 708,
      hazards: ["reindeer", "snowman", "gift_box", "xmas_cookie", "nutcracker"],
      spawnEvery: 1.85, mode: "christmas"
    },
    {
      id: "bough", bg: "bg_bough", nameKey: "ch1", bossNameKey: "boss1",
      quota: 10, bossType: "frog", bossHp: 6,
      gravity: 920, floorY: 706,
      hazards: ["frog", "humpty", "pea"],
      spawnEvery: 1.32, mode: "bough"
    },
    {
      id: "pea", bg: "bg_pea", nameKey: "ch2", bossNameKey: "boss2",
      quota: 13, bossType: "soldier", bossHp: 8,
      gravity: 950, floorY: 708,
      hazards: ["pea", "soldier", "frog", "goose"],
      spawnEvery: 1.12, mode: "pea"
    },
    {
      id: "bears", bg: "bg_bears", nameKey: "ch3", bossNameKey: "boss3",
      quota: 14, bossType: "papa_bear", bossHp: 9,
      gravity: 950, floorY: 708,
      hazards: ["porridge", "rocking_chair", "goldilocks", "papa_bear"],
      spawnEvery: 1.04, mode: "bears"
    },
    {
      id: "roc", bg: "bg_roc", nameKey: "ch4", bossNameKey: "boss4",
      quota: 15, bossType: "goose", bossHp: 10,
      gravity: 800, floorY: 725,
      hazards: ["goose", "witch", "humpty", "pea"],
      spawnEvery: 0.96, mode: "roc"
    },
    {
      id: "beanstalk", bg: "bg_beanstalk", nameKey: "ch5", bossNameKey: "boss5",
      quota: 16, bossType: "goose", bossHp: 11,
      gravity: 960, floorY: 712,
      hazards: ["golden_egg", "magic_bean", "lyre", "goose"],
      spawnEvery: 0.90, mode: "beanstalk"
    },
    {
      id: "midnight", bg: "bg_midnight", nameKey: "ch6", bossNameKey: "boss6",
      quota: 17, bossType: "bell", bossHp: 12,
      gravity: 940, floorY: 712,
      hazards: ["bell", "slipper", "pumpkin", "mouse", "witch"],
      spawnEvery: 0.85, mode: "midnight"
    },
    {
      id: "gingerbread", bg: "bg_gingerbread", nameKey: "ch7", bossNameKey: "boss7",
      quota: 18, bossType: "witch", bossHp: 13,
      gravity: 940, floorY: 710,
      hazards: ["witch", "cauldron", "gingerbread", "humpty"],
      spawnEvery: 0.80, mode: "gingerbread"
    },
    {
      id: "rapunzel", bg: "bg_rapunzel", nameKey: "ch8", bossNameKey: "boss8",
      quota: 19, bossType: "soldier", bossHp: 14,
      gravity: 920, floorY: 715,
      hazards: ["frying_pan", "chameleon", "soldier", "bell"],
      spawnEvery: 0.77, mode: "rapunzel"
    },
    {
      id: "piper", bg: "bg_piper", nameKey: "ch9", bossNameKey: "boss9",
      quota: 21, bossType: "mouse", bossHp: 15,
      gravity: 950, floorY: 710,
      hazards: ["mouse", "flute", "cheese", "bell"],
      spawnEvery: 0.74, mode: "piper"
    },
    {
      id: "mermaid", bg: "bg_mermaid", nameKey: "ch10", bossNameKey: "boss10",
      quota: 20, bossType: "crab", bossHp: 16,
      gravity: 500, floorY: 712,
      hazards: ["crab", "jellyfish", "clam", "trident"],
      spawnEvery: 0.72, mode: "mermaid"
    },
    {
      id: "carpet", bg: "bg_carpet", nameKey: "ch11", bossNameKey: "boss11",
      quota: 21, bossType: "lamp", bossHp: 17,
      gravity: 850, floorY: 720,
      hazards: ["lamp", "parrot", "treasure", "golden_egg"],
      spawnEvery: 0.69, mode: "carpet"
    },
    {
      id: "briar", bg: "bg_briar", nameKey: "ch12", bossNameKey: "boss12",
      quota: 23, bossType: "dragon", bossHp: 20,
      gravity: 890, floorY: 715,
      hazards: ["spindle", "briar_rose", "dragon", "witch", "bell"],
      spawnEvery: 0.66, mode: "briar"
    },
    {
      id: "hollow", bg: "bg_hollow", nameKey: "ch13", bossNameKey: "boss13",
      quota: 21, bossType: "horseman", bossHp: 17,
      gravity: 920, floorY: 712,
      hazards: ["pumpkin", "bat", "wolf", "bell"],
      spawnEvery: 0.72, mode: "hollow"
    },
    {
      id: "sinbad", bg: "bg_sinbad", nameKey: "ch14", bossNameKey: "boss14",
      quota: 22, bossType: "kraken", bossHp: 18,
      gravity: 880, floorY: 714,
      hazards: ["parrot", "cannonball", "crab", "kraken"],
      spawnEvery: 0.70, mode: "sinbad"
    },
    {
      id: "olympus", bg: "bg_olympus", nameKey: "ch15", bossNameKey: "boss15",
      quota: 22, bossType: "zeus", bossHp: 19,
      gravity: 800, floorY: 718,
      hazards: ["lightning", "trident", "lyre", "zeus"],
      spawnEvery: 0.68, mode: "olympus"
    },
    {
      id: "viking", bg: "bg_viking", nameKey: "ch16", bossNameKey: "boss16",
      quota: 23, bossType: "thor", bossHp: 20,
      gravity: 930, floorY: 712,
      hazards: ["hammer", "raven", "warhorn", "wolf"],
      spawnEvery: 0.66, mode: "viking"
    },
    {
      id: "camelot", bg: "bg_camelot", nameKey: "ch17", bossNameKey: "boss17",
      quota: 24, bossType: "dragon", bossHp: 21,
      gravity: 920, floorY: 712,
      hazards: ["excalibur", "grail", "merlin", "dragon", "knight"],
      spawnEvery: 0.64, mode: "camelot"
    },
    {
      id: "pagoda", bg: "bg_pagoda", nameKey: "ch18", bossNameKey: "boss18",
      quota: 25, bossType: "dragon", bossHp: 24,
      gravity: 860, floorY: 715,
      hazards: ["firecracker", "wukong", "gong", "dragon"],
      spawnEvery: 0.62, mode: "pagoda"
    }
  ];

  function getChapterForLevel(lvl) {
    const idx = (lvl - 1) % CHAPTERS.length;
    const loop = Math.floor((lvl - 1) / CHAPTERS.length);
    const base = CHAPTERS[idx];
    const twist = loop >= 1 ? STAGE_TWISTS[(lvl - 1) % STAGE_TWISTS.length] : null;
    const extraHp = loop * 3 + (twist && twist.id === "frenzy" ? 2 : 0);
    return {
      ...base,
      loop,
      levelNum: lvl,
      twist,
      rewardMult: 1 + loop * 0.5,
      quota: base.quota + loop * 5,
      bossHp: base.bossHp + extraHp,
      spawnEvery: Math.max(0.50, base.spawnEvery * Math.pow(0.86, loop))
    };
  }

  /* ==================== CANVAS & RESPONSIVE VIEWPORT ==================== */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const view = {
    cssW: 800, cssH: 800, dpr: 1, scale: 1,
    offsetX: 0, offsetY: 0,
    left: 0, right: WORLD, top: 0, bottom: WORLD
  };

  function resize() {
    const w = Math.max(240, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    view.cssW = w; view.cssH = h; view.dpr = dpr;
    view.scale = Math.min(w / WORLD, h / WORLD);
    view.offsetX = (w - WORLD * view.scale) * 0.5;
    view.offsetY = (h - WORLD * view.scale) * 0.5;
    view.left = -view.offsetX / view.scale;
    view.right = WORLD + view.offsetX / view.scale;
    view.top = -view.offsetY / view.scale;
    view.bottom = WORLD + view.offsetY / view.scale;
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.offsetX) / view.scale,
      y: (clientY - rect.top - view.offsetY) / view.scale
    };
  }

  /* ==================== GAME STATE ==================== */
  let state = "title"; // title | playing | paused | clear | woke
  let chapter = getChapterForLevel(1);
  const POWER_DEFS = {
    BUBBLE: { id: "powerBubble", mask: "cdMaskBubble", text: "cdTextBubble", cd: 16, cost: 0,   name: "BUBBLE WAVE!" },
    VORTEX: { id: "powerVortex", mask: "cdMaskVortex", text: "cdTextVortex", cd: 20, cost: 120, name: "STAR VORTEX!" },
    HUSH:   { id: "powerHush",   mask: "cdMaskHush",   text: "cdTextHush",   cd: 22, cost: 200, name: "SANDMAN HUSH!" }
  };
  let powerCd = { BUBBLE: 0, VORTEX: 0, HUSH: 0 };
  let vortexEffect = null;
  let hushSlowTimer = 0;
  let shushed = 0;
  let wake = 0;
  let peakWake = 0;
  let score = 0;
  let levelCoins = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let feverCharge = 0;
  let feverTimer = 0;
  let bubbleShieldTimer = 0;
  let teddyCuddleTimer = 0;
  let calmSlumberTimer = 0;
  let hitStop = 0; // Crisp arcade freeze-frame on big whacks!
  let screenFlash = 0;
  let screenShake = 0;
  let animTime = 0;
  let spawnTimer = 0.7;
  let sootherTimer = 7.0;
  let tutorialStep = 0;
  let reviveUsedThisAttempt = false;
  let doubledThisWin = false;
  let firstFrameSent = false;
  let wakingTimer = 0;
  let sunriseTimer = 0;
  let sunriseInfo = null;
  let lastWakeCause = { label: "Loud Racket", x: 400, y: 420 };
  let poppedPacifier = null;

  // Dynamic world entities
  let baby = null;
  let platforms = [];
  let trampolines = []; // Rainbow Cloud Trampolines drawn by swiping under baby!
  let hazards = [];
  let bubbles = [];     // Fairy Bubble Blaster projectiles
  let soothers = [];    // Floating Teddy Bear / Pacifier / Milk Bottle / Harp / Wand pickups
  let flyingSoothers = []; // Collected soothers arcing joyfully into the baby's arms!
  let boss = null;
  let bossPhase = false;
  let roc = null;
  let boughSnapTimer = 6.5;
  let boughDrop = 0;
  let mattressBuck = 0;
  let giantStompTimer = 5.5;
  let giantWarning = 0;
  let wolfGustTimer = 0;
  let wolfGustDir = 1;
  let stageEventTimer = 5.5;
  let stageTiltTarget = 0;
  let twistWindTimer = 5.8;

  // Visual FX arrays
  let swipeTrail = [];  // Ribbon slash points {x, y, life}
  let pillowSwing = { active: false, x: 400, y: 400, angle: 0, timer: 0 };
  let noiseRings = [];
  let particles = [];
  let popups = [];

  // Trampoline charges
  let cloudCharges = 2;
  let cloudMaxCharges = 2;
  let cloudRefill = 0;

  // Unified pointer state (tracks hover too for bold RatSmash-style target reticle!)
  const ptr = {
    down: false,
    hover: false,
    isTouch: false,
    id: null,
    x: 400, y: 400,
    startX: 400, startY: 400,
    prevX: 400, prevY: 400,
    vx: 0, vy: 0,
    distMoved: 0,
    hitIds: new Set(),
    bubbleCooldown: 0
  };

  /* ==================== SLEEPING RAGDOLL BABY (ILLUSTRATED SPRITE PHYSICS) ==================== */
  function createBaby(x, y) {
    return {
      x, y,
      vx: 0, vy: 0,
      angle: 0, vAngle: 0,
      r: 46,
      squash: 1, stretch: 1,
      sleepwalkDir: 1,
      rocHeld: false,
      grounded: false,
      stirFlash: 0,
      zzzTimer: 0,
      cryPhase: 0,
      lastFloorHurt: 0
    };
  }

  function updateBaby(dt) {
    const b = baby;
    if (!b) return;
    const g = bubbleShieldTimer > 0 ? chapter.gravity * 0.48 : chapter.gravity;
    b.grounded = false;

    b.squash += (1 - b.squash) * Math.min(1, dt * 11);
    b.stretch += (1 - b.stretch) * Math.min(1, dt * 11);
    if (b.stirFlash > 0) b.stirFlash = Math.max(0, b.stirFlash - dt * 2.6);
    if (state === "woke" || state === "waking") {
      b.cryPhase += dt * 13;
      b.zzzTimer -= dt;
      if (b.zzzTimer <= 0) {
        b.zzzTimer = 0.085;
        for (const side of [-1, 1]) {
          particles.push({
            kind: "tear",
            x: b.x + side * 24,
            y: b.y - 26,
            vx: side * (115 + Math.random() * 85),
            vy: -135 - Math.random() * 75,
            life: 0.72,
            maxLife: 0.72,
            size: 7 + Math.random() * 4
          });
        }
      }
    }

    // Gentle Zzz particles while peacefully asleep
    if (state === "playing" || state === "title") {
      b.zzzTimer -= dt;
      if (b.zzzTimer <= 0 && wake < 82) {
        b.zzzTimer = wake < 40 ? 0.85 : 1.4;
        particles.push({
          kind: "zzz",
          x: b.x + 28, y: b.y - 38,
          vx: 18 + Math.random() * 14, vy: -42 - Math.random() * 14,
          life: 1.4, maxLife: 1.4, size: 18 + Math.random() * 7
        });
      }
    }

    // Chapter perch locomotion
    if (state === "playing") {
      if (chapter.mode === "bears") {
        b.x += b.sleepwalkDir * (68 + chapter.loop * 14) * dt;
        if (b.x > 690) b.sleepwalkDir = -1;
        if (b.x < 110) b.sleepwalkDir = 1;
      } else if (chapter.mode === "piper") {
        b.x += b.sleepwalkDir * (74 + chapter.loop * 14) * dt;
        if (b.x > 635) b.sleepwalkDir = -1;
        if (b.x < 165) b.sleepwalkDir = 1;
      } else if (chapter.mode === "roc" && roc && b.rocHeld) {
        b.x += (roc.x - b.x) * Math.min(1, dt * 14);
        b.y += ((roc.y + 72) - b.y) * Math.min(1, dt * 14);
        b.vx = roc.vx * 0.35; b.vy = 0;
        b.angle = Math.sin(animTime * 4) * 0.14;
      } else if (chapter.mode === "beanstalk") {
        b.x += b.sleepwalkDir * (42 + chapter.loop * 10) * dt;
        if (b.x > 610) b.sleepwalkDir = -1;
        if (b.x < 190) b.sleepwalkDir = 1;
      }
    }

    if (!(chapter.mode === "roc" && b.rocHeld)) {
      if (wolfGustTimer > 0) b.vx += wolfGustDir * 680 * dt;
      b.vy += g * dt;
      b.vx *= Math.pow(0.92, dt * 60 * 0.15);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.vAngle * dt;
      b.vAngle *= Math.pow(0.92, dt * 60 * 0.3);
      // Gently right-side the sleeping baby while airborne
      b.angle += (0 - b.angle) * Math.min(1, dt * 1.8);
    }

    // Platform collisions (Bough cradle, 6-Mattress Tower, Bear Tables, Giant Table, Clock Pendulum)
    for (const pl of platforms) {
      const cos = Math.cos(-pl.angle), sin = Math.sin(-pl.angle);
      const lx = (b.x - pl.cx) * cos - (b.y - pl.cy) * sin;
      const ly = (b.x - pl.cx) * sin + (b.y - pl.cy) * cos;
      const hw = pl.w * 0.5, hh = pl.h * 0.5;
      if (lx > -hw - b.r * 0.55 && lx < hw + b.r * 0.55 && ly > -hh - b.r && ly < hh + 12 && b.vy >= -40) {
        const newLy = -hh - b.r + 6;
        const rcos = Math.cos(pl.angle), rsin = Math.sin(pl.angle);
        b.x = pl.cx + lx * rcos - newLy * rsin;
        b.y = pl.cy + lx * rsin + newLy * rcos;
        b.vy = 0;
        b.vx += Math.sin(pl.angle) * 460 * dt;
        b.vx *= 0.94;
        b.angle = pl.angle * 0.85;
        b.grounded = true;
      }
    }

    // Rainbow Cloud Trampoline collisions!
    for (const tr of trampolines) {
      if (Math.abs(b.x - tr.x) < tr.w * 0.56 + 18 && Math.abs(b.y - (tr.y - b.r * 0.6)) < 34 && b.vy > 10) {
        b.y = tr.y - b.r * 0.85;
        b.vy = chapter.mode === "roc" ? -680 : -610;
        // Gently arc back toward the center perch!
        const targetX = platforms[0] ? platforms[0].cx : (roc ? roc.x : 400);
        b.vx = clamp((targetX - b.x) * 1.15, -340, 340);
        b.vAngle = (b.vx >= 0 ? 1 : -1) * 5.2; // Hilarious gentle slow-mo flip!
        b.squash = 1.32; b.stretch = 0.72;
        tr.squash = 0.55;
        AudioEngine.play("pillow_bounce", { volume: 0.92, jitter: 0.12 });
        spawnFeathers(tr.x, tr.y - 10, 14, "#ffdf4d");
        if (state === "playing") {
          const isClutch = tr.y > chapter.floorY - 140;
          wake = Math.max(0, wake - (isClutch ? 12 : 6));
          addScore(isClutch ? 100 : 45);
          if (isClutch) {
            const cb = Math.round(15 * chapter.rewardMult);
            levelCoins += cb; save.coins += cb;
            spawnFeathers(tr.x, tr.y - 16, 18, "#52e5a5");
            spawnPopup(tr.x, tr.y - 58, `CLUTCH SAVE! +100`, "#ffdf4d", 28);
            AudioEngine.play("silent_save", { volume: 0.9, rate: 1.26 });
          } else {
            spawnPopup(tr.x, tr.y - 52, "BOING! SOFT SAVE +45", "#52e5a5", 24);
          }
          completeChallenge("trampoline1");
          if (tutorialStep === 1) tutorialStep = 2;
        }
      }
    }

    // Re-catch by Giant Roc!
    if (chapter.mode === "roc" && roc && !b.rocHeld && roc.dropCooldown <= 0 && state === "playing") {
      if (Math.hypot(b.x - roc.x, b.y - (roc.y + 72)) < 74) {
        b.rocHeld = true;
        roc.holdTimer = 4.2 + Math.random() * 2.2;
        spawnPopup(roc.x, roc.y + 18, "QUILT CATCH!", "#52e5a5", 24);
        AudioEngine.play("pillow_bounce", { volume: 0.75, rate: 1.15 });
      }
    }

    // Side boundaries
    if (b.x < 56) { b.x = 56; b.vx = Math.abs(b.vx) * 0.6; }
    if (b.x > WORLD - 56) { b.x = WORLD - 56; b.vx = -Math.abs(b.vx) * 0.6; }
    if (b.y < 105) { b.y = 105; b.vy = Math.abs(b.vy) * 0.4; }

    // Hard Floor impact -> LOUD THUMP! (unless bounced by Rainbow Trampoline!)
    if (b.y > chapter.floorY - b.r + 4) {
      const impactV = b.vy;
      b.y = chapter.floorY - b.r + 4;
      b.vy = -Math.abs(impactV) * 0.34;
      b.vx *= 0.8;
      b.grounded = true;
      if (state === "playing" && impactV > 260 && animTime - b.lastFloorHurt > 0.75) {
        b.lastFloorHurt = animTime;
        const dmg = clamp((impactV - 200) * 0.065, 16, 30);
        addWake(dmg, true, "A HARD FALL!", b.x, chapter.floorY - 12);
        spawnNoiseRing(b.x, chapter.floorY - 6, 150, "#ff4757", "THUMP!");
        AudioEngine.play("impact_thud", { volume: 0.85 });
        AudioEngine.play("baby_stir", { volume: 0.85 });
        screenShake = Math.max(screenShake, 9);
        b.squash = 1.28; b.stretch = 0.74;
      }
    }
  }

  /* ==================== FAIRY-TALE PESTS & BOSS ENGINE ==================== */
  const PEST_SPECS = {
    frog:        { r: 34, noise: 22, label: "RIBBIT!",       cause: "FROG PRINCE'S RIBBIT",     color: "#52e5a5", sprite: "sprite_frog",    fly: false, score: 40, coins: 5, sfx: "frog_ribbit" },
    wolf:        { r: 38, noise: 24, label: "HUFF-PUFF!",    cause: "BIG BAD WOLF'S GUST",      color: "#a4b0be", sprite: "sprite_wolf",    fly: false, score: 65, coins: 8, sfx: "wolf_huff" },
    soldier:     { r: 36, noise: 24, label: "RAT-A-TAT!",    cause: "TIN SOLDIER'S DRUM",       color: "#ff4757", sprite: "sprite_soldier", fly: false, score: 55, coins: 6, sfx: "alarm_clang" },
    goose:       { r: 36, noise: 23, label: "HONK!",         cause: "MOTHER GOOSE'S HONK",      color: "#7be4ff", sprite: "sprite_goose",   fly: true,  score: 55, coins: 6, sfx: "bird_squawk" },
    pea:         { r: 22, noise: 26, label: "A PEA?!",       cause: "THE PRINCESS'S PEA",       color: "#2ed573", sprite: null,             fly: false, score: 45, coins: 5, sfx: "alarm_clang" },
    humpty:      { r: 30, noise: 26, label: "CRACK!",        cause: "HUMPTY DUMPTY'S CRACK",    color: "#fff5e4", sprite: null,             fly: false, score: 55, coins: 6, sfx: "impact_thud" },
    witch:       { r: 32, noise: 23, label: "HEE-HEE!",      cause: "WITCH'S CACKLE",           color: "#a55eea", sprite: null,             fly: true,  score: 55, coins: 6, sfx: "bird_squawk" },
    golden_egg:  { r: 30, noise: 26, label: "CRASH!",        cause: "GIANT'S GOLDEN EGG",       color: "#ffdf4d", sprite: null,             fly: false, score: 60, coins: 7, sfx: "impact_thud" },
    bell:        { r: 34, noise: 28, label: "BONG!",         cause: "THE MIDNIGHT BELL",        color: "#f9ca24", sprite: null,             fly: false, score: 70, coins: 8, sfx: "clock_bong" },
    slipper:     { r: 26, noise: 24, label: "CLINK!",        cause: "SHATTERED SLIPPER",        color: "#70e1ff", sprite: null,             fly: false, score: 50, coins: 6, sfx: "alarm_clang" },
    cauldron:    { r: 32, noise: 25, label: "BUBBLE-BOIL!",  cause: "WITCH'S CAULDRON",         color: "#2ed573", sprite: null,                 fly: false, score: 62, coins: 7, sfx: "impact_thud" },
    gingerbread: { r: 32, noise: 23, label: "GIGGLE!",       cause: "GINGERBREAD MAN'S GIGGLE", color: "#e67e22", sprite: null,                 fly: false, score: 58, coins: 7, sfx: "frog_ribbit" },
    mouse:       { r: 26, noise: 21, label: "SQUEAK!",       cause: "PIED PIPER'S MOUSE SWARM", color: "#dfe4ea", sprite: null,                 fly: false, score: 48, coins: 6, sfx: "bird_squawk" },
    crab:        { r: 34, noise: 24, label: "SNIP-SNAP!",    cause: "SNAPPING CORAL CRAB",      color: "#ff6b6b", sprite: "sprite_crab",        fly: false, score: 60, coins: 7, sfx: "alarm_clang" },
    lamp:        { r: 34, noise: 26, label: "POOF-BOOM!",    cause: "RATTLING GENIE LAMP",      color: "#ffdf4d", sprite: "sprite_lamp",        fly: true,  score: 68, coins: 8, sfx: "clock_bong" },
    spindle:     { r: 28, noise: 25, label: "WHIRR-PING!",   cause: "ENCHANTED SPINDLE",        color: "#ff9ff3", sprite: null,                 fly: false, score: 64, coins: 8, sfx: "alarm_clang" },
    horseman:    { r: 40, noise: 27, label: "SPOOK-HOOF!",   cause: "THE HEADLESS HORSEMAN",    color: "#ff9f43", sprite: "sprite_horseman",    fly: true,  score: 85, coins: 10, sfx: "boss_roar" },
    kraken:      { r: 40, noise: 27, label: "SPLASH-ROAR!",  cause: "CAPTAIN KRAKEN",           color: "#a55eea", sprite: "sprite_kraken",      fly: true,  score: 85, coins: 10, sfx: "boss_roar" },
    dragon:      { r: 36, noise: 26, label: "ACHOO-PUFF!",   cause: "SNEEZING BABY DRAGON",     color: "#2ed573", sprite: "sprite_dragon",      fly: false, score: 74, coins: 9,  sfx: "wolf_huff" },
    parrot:      { r: 34, noise: 24, label: "SQUAWK!",       cause: "SINBAD'S SHIP PARROT",     color: "#ff4757", sprite: "sprite_parrot",      fly: true,  score: 66, coins: 8,  sfx: "bird_squawk" },
    pumpkin:     { r: 31, noise: 25, label: "HEE-HEE-POP!",  cause: "CACKLING JACK-O'-LANTERN", color: "#ff9f43", sprite: null,                 fly: false, score: 68, coins: 8,  sfx: "impact_thud" },
    bat:         { r: 28, noise: 23, label: "SCREECH!",      cause: "SLEEPY HOLLOW BAT",        color: "#9b72ff", sprite: null,                 fly: true,  score: 64, coins: 8,  sfx: "bird_squawk" },
    cannonball:  { r: 28, noise: 28, label: "KA-BOOM!",      cause: "PIRATE CANNONBALL",        color: "#ff6b6b", sprite: null,                 fly: false, score: 72, coins: 9,  sfx: "clock_bong" },
    lightning:   { r: 30, noise: 27, label: "ZAP-CRACK!",    cause: "ZEUS'S THUNDERBOLT",       color: "#ffdf4d", sprite: null,                 fly: true,  score: 74, coins: 9,  sfx: "alarm_clang" },
    raven:       { r: 30, noise: 24, label: "CAW-CAW!",      cause: "ODIN'S RAVEN",             color: "#70a1ff", sprite: null,                 fly: true,  score: 68, coins: 8,  sfx: "bird_squawk" },
    hammer:      { r: 34, noise: 28, label: "THUNDER-BANG!", cause: "MJOLNIR WAR-HAMMER",       color: "#7be4ff", sprite: null,                 fly: false, score: 76, coins: 9,  sfx: "clock_bong" },
    knight:      { r: 35, noise: 25, label: "CLANK-CLANG!",  cause: "CLANKING CAMELOT KNIGHT",  color: "#dfe4ea", sprite: null,                 fly: false, score: 72, coins: 9,  sfx: "alarm_clang" },
    merlin:      { r: 36, noise: 25, label: "ABRACADABRA!",  cause: "MERLIN'S BOOM SPELL",      color: "#70a1ff", sprite: "sprite_merlin",      fly: true,  score: 78, coins: 10, sfx: "magic_harp" },
    excalibur:   { r: 32, noise: 26, label: "SHING-RING!",   cause: "SINGING EXCALIBUR BLADE",  color: "#7be4ff", sprite: null,                 fly: true,  score: 75, coins: 9,  sfx: "alarm_clang" },
    grail:       { r: 30, noise: 24, label: "CHIME-GLOW!",   cause: "CHIMING HOLY GRAIL",       color: "#ffdf4d", sprite: null,                 fly: false, score: 76, coins: 10, sfx: "clock_bong" },
    firecracker: { r: 26, noise: 27, label: "POP-BANG!",     cause: "FESTIVAL FIRECRACKER",     color: "#ff4757", sprite: null,                 fly: false, score: 74, coins: 9,  sfx: "pop" },
    zeus:        { r: 38, noise: 27, label: "THUNDER-HAHA!", cause: "ZEUS'S THUNDERCLOUD",      color: "#ffdf4d", sprite: "sprite_zeus",        fly: true,  score: 84, coins: 10, sfx: "boss_roar" },
    trident:     { r: 32, noise: 25, label: "TIDAL-PING!",   cause: "POSEIDON'S TRIDENT",       color: "#54d2ff", sprite: null,                 fly: true,  score: 74, coins: 9,  sfx: "alarm_clang" },
    lyre:        { r: 30, noise: 23, label: "STRUM-TWANG!",  cause: "APOLLO'S GOLDEN LYRE",     color: "#ffdf4d", sprite: null,                 fly: true,  score: 72, coins: 9,  sfx: "magic_harp" },
    thor:        { r: 38, noise: 27, label: "FOR ASGARD!",   cause: "THOR THE THUNDERER",       color: "#7be4ff", sprite: null,                 fly: true,  score: 84, coins: 10, sfx: "boss_roar" },
    warhorn:     { r: 30, noise: 26, label: "BRAAAAAM!",     cause: "VIKING WAR-HORN",          color: "#ffa502", sprite: null,                 fly: false, score: 72, coins: 9,  sfx: "wolf_huff" },
    wukong:      { r: 35, noise: 25, label: "HEE-HAW-ZAP!",  cause: "MONKEY KING'S STAFF",      color: "#ffbe3b", sprite: null,                 fly: true,  score: 82, coins: 10, sfx: "bird_squawk" },
    gong:        { r: 34, noise: 28, label: "BOOOONG!",      cause: "CELESTIAL TEMPLE GONG",    color: "#ffdf4d", sprite: null,                 fly: false, score: 76, coins: 10, sfx: "clock_bong" },
    porridge:    { r: 30, noise: 23, label: "SLURP-SPLASH!", cause: "TOO-HOT PORRIDGE BOWL",    color: "#ff9f43", sprite: null,                 fly: false, score: 54, coins: 6,  sfx: "impact_thud" },
    rocking_chair:{ r: 32, noise: 25, label: "CREAK-SNAP!",  cause: "BABY BEAR'S BROKEN CHAIR", color: "#e67e22", sprite: null,                 fly: false, score: 58, coins: 7,  sfx: "alarm_clang" },
    goldilocks:  { r: 32, noise: 23, label: "JUST RIGHT!",   cause: "GIGGLING GOLDILOCKS",      color: "#ffdf4d", sprite: null,                 fly: false, score: 60, coins: 7,  sfx: "frog_ribbit" },
    papa_bear:   { r: 38, noise: 26, label: "GRR-RUMBLE!",   cause: "PAPA BEAR'S GROWL",        color: "#a86c3e", sprite: null,                 fly: false, score: 68, coins: 8,  sfx: "boss_roar" },
    magic_bean:  { r: 26, noise: 22, label: "SPROUT-POP!",   cause: "JACK'S MAGIC BEAN",        color: "#52e5a5", sprite: null,                 fly: false, score: 58, coins: 7,  sfx: "pop" },
    frying_pan:  { r: 32, noise: 27, label: "CLANG-BONK!",   cause: "RAPUNZEL'S FRYING PAN",    color: "#b2bec3", sprite: null,                 fly: true,  score: 64, coins: 7,  sfx: "alarm_clang" },
    chameleon:   { r: 28, noise: 22, label: "SQUEAK-POP!",   cause: "TOWER CHAMELEON",          color: "#2ed573", sprite: null,                 fly: false, score: 60, coins: 7,  sfx: "frog_ribbit" },
    flute:       { r: 30, noise: 25, label: "TOOT-TRILL!",   cause: "PIED PIPER'S MAGIC FLUTE", color: "#ffdf4d", sprite: null,                 fly: true,  score: 66, coins: 8,  sfx: "magic_harp" },
    cheese:      { r: 28, noise: 23, label: "THUMP-ROLL!",   cause: "ROLLING CHEESE WHEEL",     color: "#ffbe3b", sprite: null,                 fly: false, score: 62, coins: 7,  sfx: "impact_thud" },
    jellyfish:   { r: 32, noise: 24, label: "ZAP-BOING!",    cause: "GLOWING SEA JELLYFISH",    color: "#ff9ff3", sprite: null,                 fly: true,  score: 66, coins: 8,  sfx: "pop" },
    clam:        { r: 32, noise: 25, label: "CLACK-SNAP!",   cause: "SINGING PEARL CLAM",       color: "#ffb8dc", sprite: null,                 fly: false, score: 68, coins: 8,  sfx: "alarm_clang" },
    treasure:    { r: 32, noise: 26, label: "CHING-CLANK!",  cause: "CAVE OF WONDERS CHEST",    color: "#ffdf4d", sprite: null,                 fly: false, score: 74, coins: 10, sfx: "coin_upgrade" },
    briar_rose:  { r: 30, noise: 25, label: "SNAP-THORN!",   cause: "ENCHANTED BRIAR ROSE",     color: "#ff4757", sprite: null,                 fly: true,  score: 70, coins: 8,  sfx: "alarm_clang" },
    santa:       { r: 44, noise: 24, label: "HO-HO-HO!",     cause: "JOLLY SANTA CLAUS",        color: "#ff4757", sprite: "sprite_santa",       fly: true,  score: 75, coins: 9,  sfx: "boss_roar" },
    reindeer:    { r: 44, noise: 21, label: "JINGLE-PRANCE!",cause: "RUDOLPH'S JINGLE BELLS",   color: "#ff6b6b", sprite: "sprite_reindeer",    fly: true,  score: 52, coins: 6,  sfx: "bird_squawk" },
    snowman:     { r: 44, noise: 21, label: "SNOW-GIGGLE!",  cause: "FROSTY SNOWMAN'S GIGGLE",  color: "#7be4ff", sprite: "sprite_snowman",     fly: false, score: 50, coins: 6,  sfx: "frog_ribbit" },
    gift_box:    { r: 38, noise: 22, label: "UNWRAP-POP!",   cause: "JINGLE GIFT BOX",          color: "#ffdf4d", sprite: "sprite_gift",        fly: false, score: 48, coins: 6,  sfx: "pop" },
    xmas_cookie: { r: 32, noise: 21, label: "CRUNCH-SNAP!",  cause: "FROSTED CHRISTMAS COOKIE", color: "#ffbe3b", sprite: null,                 fly: false, score: 50, coins: 6,  sfx: "frog_ribbit" },
    jingle_bell: { r: 28, noise: 23, label: "JINGLE-RING!",  cause: "GOLDEN SLEIGH BELL",       color: "#ffdf4d", sprite: null,                 fly: true,  score: 50, coins: 6,  sfx: "clock_bong" },
    nutcracker:  { r: 42, noise: 22, label: "CLACK-MARCH!",  cause: "TOY NUTCRACKER SOLDIER",   color: "#ff4757", sprite: "sprite_soldier",     fly: false, score: 54, coins: 6,  sfx: "alarm_clang" }
  };

  function spawnPest(forceType, customPos) {
    const pool = chapter.hazards;
    const type = forceType || pool[Math.floor(Math.random() * pool.length)];
    const spec = PEST_SPECS[type];
    const fromLeft = Math.random() < 0.5;
    const lvl = chapter.levelNum || 1;
    const lvlSpeed = lvl === 1 ? 0.84 : (1 + Math.min(0.45, 0.14 + (lvl - 2) * 0.032));
    const speedMult = lvlSpeed * ((chapter.twist && chapter.twist.id === "bouncy") ? 1.25 : 1.0);
    const noiseCadence = lvl === 1 ? 1.32 : Math.max(0.62, 0.88 - (lvl - 2) * 0.025);
    let x, y, vx, vy;

    if (customPos) {
      x = customPos.x; y = customPos.y; vx = customPos.vx; vy = customPos.vy;
    } else if (type === "wolf") {
      x = fromLeft ? 72 : WORLD - 72;
      y = 285 + Math.random() * 210;
      vx = fromLeft ? 32 : -32;
      vy = 0;
    } else if (spec.fly) {
      x = fromLeft ? -40 : WORLD + 40;
      y = 155 + Math.random() * 310;
      const spd = (150 + Math.random() * 70 + chapter.loop * 24) * speedMult;
      vx = fromLeft ? spd : -spd;
      vy = (Math.random() - 0.5) * 40;
    } else if (type === "frog" || type === "gingerbread" || type === "pumpkin" || type === "dragon" || type === "goldilocks" || type === "chameleon" || type === "magic_bean" || type === "snowman" || type === "xmas_cookie") {
      x = fromLeft ? -35 : WORLD + 35;
      y = chapter.floorY - spec.r;
      const baseHop = type === "gingerbread" ? 185 : (type === "pumpkin" ? 175 : (type === "goldilocks" || type === "chameleon" ? 170 : (type === "dragon" ? 165 : (type === "snowman" || type === "xmas_cookie" ? 152 : 160))));
      const spd = (baseHop + chapter.loop * 18) * speedMult;
      vx = fromLeft ? spd : -spd;
      vy = type === "gingerbread" ? -460 : (type === "pumpkin" ? -480 : -430);
    } else if (type === "soldier" || type === "mouse" || type === "crab" || type === "knight" || type === "papa_bear" || type === "nutcracker") {
      x = fromLeft ? -35 : WORLD + 35;
      y = chapter.floorY - spec.r;
      const baseSpd = type === "mouse" ? 205 : (type === "crab" ? 148 : (type === "knight" ? 142 : (type === "papa_bear" || type === "nutcracker" ? 122 : 128)));
      const spd = (baseSpd + chapter.loop * 18) * speedMult;
      vx = fromLeft ? spd : -spd;
      vy = 0;
    } else {
      x = baby ? clamp(baby.x + (Math.random() - 0.5) * 340, 120, WORLD - 120) : 400;
      y = -36;
      vx = (Math.random() - 0.5) * 95 * speedMult;
      vy = 25 + Math.random() * 35;
    }

    hazards.push({
      id: Math.random(),
      type,
      x, y, vx, vy,
      r: spec.r,
      angle: 0, vAngle: (Math.random() - 0.5) * 3,
      facing: vx >= 0 ? 1 : -1,
      whacked: false,
      fromBoss: Boolean(customPos && customPos.fromBoss),
      bubbled: false,
      magnetized: false,
      hitFlash: 0,
      chainGen: 0,
      noiseTimer: (type === "wolf" ? 2.1 : (type === "mouse" ? 1.7 : 2.0)) * noiseCadence,
      bounces: 0,
      age: 0,
      dead: false
    });
  }

  function spawnBoss() {
    bossPhase = true;
    const type = chapter.bossType;
    const spec = PEST_SPECS[type];
    const lvl = chapter.levelNum || 1;
    boss = {
      type,
      name: T(chapter.bossNameKey),
      sprite: spec.sprite,
      x: 400, y: 210,
      vx: (lvl === 1 ? 122 : 145) + (lvl >= 2 ? (22 + Math.min(90, (lvl - 2) * 9)) : 0) + chapter.loop * 24,
      vy: 0,
      r: 72,
      hp: chapter.bossHp,
      maxHp: chapter.bossHp,
      attackTimer: lvl >= 2 ? Math.max(1.05, 1.55 - (lvl - 2) * 0.04) : 2.35,
      hitFlash: 0,
      squash: 1,
      facing: 1,
      enraged: false,
      defeated: false,
      koTimer: 0
    };
    AudioEngine.play("boss_roar", { volume: 0.92 });
    screenShake = 11;
    showChapterBanner(chapter.levelNum, `BOSS: ${boss.name}`, true);
    updateHud();
  }

  function whackPest(h, dirX, dirY, speed, isPinball) {
    if (h.dead) return;
    const len = Math.hypot(dirX, dirY) || 1;
    const power = (920 + save.upgrades.pillow * 95) * (feverTimer > 0 ? 1.2 : 1.0);
    h.whacked = true;
    h.bubbled = false;
    h.magnetized = false;
    h.vx = (dirX / len) * Math.max(power, speed * 0.9);
    h.vy = (dirY / len) * Math.max(power, speed * 0.9) - 260;
    h.vAngle = (dirX >= 0 ? 1 : -1) * 18;
    h.hitFlash = 1.0;

    // Juicy arcade hit-stop & feedback (escalating pentatonic pinball chimes!)
    const pentaRates = [1.0, 1.12, 1.26, 1.41, 1.58];
    const pRate = pentaRates[Math.min(pentaRates.length - 1, comboCount)];
    hitStop = Math.max(hitStop, isPinball ? 0.055 : 0.038);
    screenShake = Math.max(screenShake, isPinball ? 9 : 6);
    AudioEngine.play(isPinball ? "silent_save" : "pillow_whack", {
      volume: 0.9,
      rate: isPinball ? pRate : 1,
      jitter: isPinball ? 0.02 : 0.14
    });

    // Close-Call Save bonus when whacking a pest right next to a stirred-up baby!
    if (!isPinball && baby && wake >= 60 && Math.hypot(h.x - baby.x, h.y - baby.y) < 140) {
      wake = Math.max(0, wake - 4);
      addScore(50);
      spawnPopup(baby.x, baby.y - 74, "CLOSE CALL! +50", "#7be4ff", 24);
    }

    registerShush(h, isPinball ? "PINBALL!" : "WHACK!");
    if (tutorialStep === 0) tutorialStep = 1;
  }

  function damageBoss(dmg, knockX, knockY, label) {
    if (!boss || boss.defeated) return;
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlash = 1.0;
    boss.squash = 0.68;
    boss.vx += clamp(knockX * 0.35, -240, 240);
    hitStop = 0.062;
    screenShake = 11;
    screenFlash = 0.22;

    spawnFeathers(boss.x, boss.y, 18, "#ffdf4d");
    spawnPopup(boss.x, boss.y - 68, label || "BONK!", "#ffdf4d", 30);
    AudioEngine.play("pillow_whack", { volume: 0.95, rate: 0.85 });
    AudioEngine.play("silent_save", { volume: 0.8, rate: 1.1 });
    addScore(120 * (feverTimer > 0 ? 2 : 1) * chapter.rewardMult);
    const c = Math.round(8 * (feverTimer > 0 ? 2 : 1) * chapter.rewardMult);
    levelCoins += c; save.coins += c;

    // Multi-Phase Boss Rage at <=50% HP on Tale 3+ or Loop 2+!
    if (!boss.enraged && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5 && (chapter.levelNum >= 3 || chapter.loop >= 1)) {
      boss.enraged = true;
      boss.vx *= 1.35;
      boss.attackTimer = Math.min(boss.attackTimer, 0.75);
      screenShake = 14;
      AudioEngine.play("boss_roar", { volume: 0.95, rate: 1.15 });
      spawnPopup(boss.x, boss.y - 88, "BOSS ENRAGED!", "#ff4757", 34);
    }

    if (boss.hp <= 0) {
      boss.defeated = true;
      boss.koTimer = 1.15;
      boss.vx = (boss.x < 400 ? -680 : 680);
      boss.vy = -560;
      spawnFeathers(boss.x, boss.y, 32, "#ffdf4d");
      spawnPopup(boss.x, boss.y - 40, "BOSS SHUSHED!", "#52e5a5", 34);
      AudioEngine.play("level_clear", { volume: 0.95 });
    }
    updateHud();
  }

  function registerShush(h, baseWord) {
    if (h.counted) return;
    h.counted = true;
    shushed++;
    comboCount++;
    comboTimer = 1.85;

    const spec = PEST_SPECS[h.type];
    const feverMult = feverTimer > 0 ? 2 : 1;
    const comboMult = comboCount >= 4 ? 3 : (comboCount >= 2 ? 2 : 1);
    const pinballCoinMult = comboCount >= 2 ? (1 + (save.upgrades.pinball || 0) * 0.20) : 1;
    const pts = Math.round(spec.score * feverMult * comboMult * chapter.rewardMult);
    const c = Math.max(1, Math.round(spec.coins * feverMult * pinballCoinMult * chapter.rewardMult));
    addScore(pts);
    levelCoins += c;
    save.coins += c;

    if (feverTimer > 0) {
      // Magic Harp Fever: golden coin & note shower + light soothing on whack
      wake = Math.max(0, wake - 1.0);
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        particles.push({
          kind: i < 4 ? "coin" : "note",
          x: h.x, y: h.y,
          vx: Math.cos(a) * (110 + Math.random() * 130),
          vy: -120 - Math.random() * 140,
          life: 0.95, maxLife: 0.95, size: 12
        });
      }
    } else {
      const baseGain = 12 + save.upgrades.lullaby * 2 + (comboCount >= 2 ? 5 : 0);
      const gain = activeBoosts.fever ? Math.round(baseGain * 1.5) : baseGain;
      feverCharge = Math.min(100, feverCharge + gain);
      if (feverCharge >= 100) activateMagicHarpFever();
    }
    if (save.upgrades.lullaby > 0) {
      wake = Math.max(0, wake - save.upgrades.lullaby * 0.5);
    }

    // Active swiping gently trims 1-tap Super Power cooldowns
    for (const k of ["BUBBLE", "VORTEX", "HUSH"]) {
      if (powerCd[k] > 0) powerCd[k] = Math.max(0, powerCd[k] - 0.45);
    }

    if (comboCount >= 3) completeChallenge("chain3");

    const popWord = comboCount >= 2 ? `${baseWord} x${comboCount}!` : baseWord;
    const col = comboCount >= 3 ? "#ffdf4d" : "#52e5a5";
    spawnPopup(clamp(h.x, 90, WORLD - 90), clamp(h.y - 24, 120, WORLD - 110), popWord, col, comboCount >= 3 ? 30 : 25);
    spawnFeathers(h.x, h.y, comboCount >= 2 ? 15 : 10, comboCount >= 3 ? "#ffdf4d" : null);

    // Skill reward: 3x+ pinball chain while baby is really stirring pops out a soothing Pacifier or Teddy!
    if (comboCount === 3 && wake >= 45 && soothers.length < 1) {
      spawnSoother(Math.random() < 0.5 ? "teddy" : "pacifier", clamp(h.x, 110, WORLD - 110), clamp(h.y, 180, 440));
    }

    // Trigger Fairy-Tale Boss Showdown once wave quota is met!
    if (!bossPhase && shushed >= chapter.quota) {
      spawnBoss();
    }
    updateHud();
  }

  function activateMagicHarpFever() {
    feverCharge = 0;
    feverTimer = 4.5 + save.upgrades.lullaby * 0.55;
    wake = Math.max(0, wake - 8);
    AudioEngine.play("magic_harp", { volume: 0.95, rate: 1.08 });
    spawnPopup(WORLD * 0.5, 220, T("fever"), "#ffdf4d", 34);
    for (let i = 0; i < 18; i++) {
      particles.push({
        kind: "note",
        x: 110 + Math.random() * (WORLD - 220),
        y: 160 + Math.random() * 360,
        vx: (Math.random() - 0.5) * 65,
        vy: -60 - Math.random() * 60,
        life: 1.6, maxLife: 1.6, size: 22
      });
    }
  }

  function triggerPestNoise(h, scale) {
    if (h.whacked || h.bubbled || h.dead) return;
    const spec = PEST_SPECS[h.type];
    const dist = baby ? Math.hypot(h.x - baby.x, h.y - baby.y) : 300;
    const prox = clamp(1.2 - dist / 900, 0.65, 1.18);
    spawnNoiseRing(h.x, h.y, 185, spec.color, spec.label);
    screenShake = Math.max(screenShake, 7);
    AudioEngine.play(spec.sfx || "impact_thud", { volume: 0.82, jitter: 0.1 });
    const lvlNoiseMult = (chapter.levelNum || 1) >= 2
      ? (1 + Math.min(0.48, 0.12 + ((chapter.levelNum || 1) - 2) * 0.035))
      : 0.58;
    addWake(spec.noise * (scale || 1) * prox * lvlNoiseMult, true, spec.cause, h.x, h.y);
  }

  function addWake(amount, canReduce, causeLabel, srcX, srcY) {
    if (state !== "playing") return;
    let dmg = amount;
    if (canReduce && chapter.twist && chapter.twist.id === "heavy") dmg *= 1.22;
    if (canReduce) {
      let mult = Math.max(0.55, 1 - (save.upgrades.earmuffs || 0) * 0.07);
      if (bubbleShieldTimer > 0) mult *= 0.55;
      if (feverTimer > 0) mult *= 0.78;
      // Floor combined buff reduction so missed pests & bosses always remain a real threat
      dmg *= Math.max(0.38, mult);
    } else {
      if (bubbleShieldTimer > 0) dmg *= 0.65;
      if (feverTimer > 0) dmg *= 0.85;
    }
    wake = Math.min(100, wake + dmg);
    peakWake = Math.max(peakWake, wake);
    comboCount = 0;
    if (causeLabel) {
      lastWakeCause = {
        label: causeLabel,
        x: srcX !== undefined ? srcX : (baby ? baby.x : 400),
        y: srcY !== undefined ? srcY : (baby ? baby.y : 420)
      };
    }
    if (baby) {
      baby.stirFlash = 1.0;
      if (dmg >= 6) spawnPopup(baby.x, baby.y - 58, `+${Math.round(dmg)}% WAKE!`, "#ff4757", 23);
    }
    if (dmg >= 10 && wake < 100) AudioEngine.play("baby_stir", { volume: 0.75, jitter: 0.1 });
    if (wake >= 100) triggerBabyWokeUp();
    updateHud();
  }

  function addScore(pts) {
    score += Math.round(pts);
    if (score > save.bestScore) save.bestScore = score;
  }

  /* ==================== STAGE SETUP & LEVEL FLOW ==================== */
  function buildStage(ch) {
    preloadChapterAssets(ch);
    preloadChapterAssets(getChapterForLevel((ch.levelNum || 1) + 1));
    platforms = [];
    trampolines = [];
    hazards = [];
    bubbles = [];
    soothers = [];
    flyingSoothers = [];
    noiseRings = [];
    particles = [];
    popups = [];
    swipeTrail = [];
    boss = null;
    bossPhase = false;
    roc = null;
    boughSnapTimer = 6.2;
    boughDrop = 0;
    mattressBuck = 0;
    giantStompTimer = 5.4;
    giantWarning = 0;
    wolfGustTimer = 0;
    stageEventTimer = 5.5;
    stageTiltTarget = 0;
    twistWindTimer = 5.2;
    bubbleShieldTimer = 0;
    teddyCuddleTimer = 0;
    calmSlumberTimer = 0;
    vortexEffect = null;
    hushSlowTimer = 0;
    powerCd = { BUBBLE: 0, VORTEX: 0, HUSH: 0 };
    poppedPacifier = null;

    cloudMaxCharges = 2 + save.upgrades.clouds;
    cloudCharges = cloudMaxCharges;
    cloudRefill = 0;

    if (ch.mode === "christmas") {
      platforms.push({ kind: "sleigh_cradle", cx: 400, cy: 486, w: 280, h: 32, angle: 0 });
      baby = createBaby(400, 424);
    } else if (ch.mode === "bough") {
      platforms.push({ kind: "bough", cx: 400, cy: 455, w: 260, h: 30, angle: 0 });
      baby = createBaby(400, 398);
    } else if (ch.mode === "pea") {
      platforms.push({ kind: "mattresses", cx: 400, cy: 455, w: 235, h: 30, angle: 0 });
      baby = createBaby(400, 398);
    } else if (ch.mode === "bears") {
      platforms.push({ kind: "bear_table", cx: 190, cy: 492, w: 265, h: 30, angle: 0 });
      platforms.push({ kind: "bear_table", cx: 610, cy: 492, w: 265, h: 30, angle: 0 });
      baby = createBaby(145, 434);
    } else if (ch.mode === "roc") {
      roc = { x: 400, y: 278, vx: 135, wingPhase: 0, holdTimer: 3.8, dropCooldown: 0 };
      baby = createBaby(400, 350);
      baby.rocHeld = true;
    } else if (ch.mode === "beanstalk") {
      platforms.push({ kind: "giant_table", cx: 400, cy: 505, w: 465, h: 32, angle: 0 });
      baby = createBaby(400, 446);
    } else if (ch.mode === "midnight") {
      platforms.push({ kind: "pendulum", cx: 400, cy: 495, w: 265, h: 30, angle: 0 });
      baby = createBaby(400, 438);
    } else if (ch.mode === "gingerbread") {
      platforms.push({ kind: "gingerbread_roof", cx: 400, cy: 478, w: 305, h: 34, angle: 0 });
      baby = createBaby(400, 418);
    } else if (ch.mode === "rapunzel") {
      platforms.push({ kind: "rapunzel_braid", cx: 400, cy: 460, w: 240, h: 28, angle: 0 });
      baby = createBaby(400, 404);
    } else if (ch.mode === "piper") {
      platforms.push({ kind: "piper_bridge", cx: 400, cy: 492, w: 500, h: 34, angle: 0 });
      baby = createBaby(400, 432);
    } else if (ch.mode === "mermaid") {
      platforms.push({ kind: "pearl_shell", cx: 400, cy: 492, w: 265, h: 32, angle: 0 });
      baby = createBaby(400, 432);
    } else if (ch.mode === "carpet") {
      platforms.push({ kind: "magic_carpet", cx: 400, cy: 468, w: 260, h: 26, angle: 0 });
      baby = createBaby(400, 412);
    } else if (ch.mode === "briar") {
      platforms.push({ kind: "briar_bed", cx: 400, cy: 474, w: 285, h: 32, angle: 0 });
      baby = createBaby(400, 416);
    } else if (ch.mode === "hollow") {
      platforms.push({ kind: "hollow_bridge", cx: 400, cy: 486, w: 330, h: 32, angle: 0 });
      baby = createBaby(400, 428);
    } else if (ch.mode === "sinbad") {
      platforms.push({ kind: "sinbad_deck", cx: 400, cy: 488, w: 320, h: 34, angle: 0 });
      baby = createBaby(400, 428);
    } else if (ch.mode === "olympus") {
      platforms.push({ kind: "marble_crib", cx: 400, cy: 470, w: 285, h: 32, angle: 0 });
      baby = createBaby(400, 412);
    } else if (ch.mode === "viking") {
      platforms.push({ kind: "viking_boat", cx: 400, cy: 488, w: 300, h: 34, angle: 0 });
      baby = createBaby(400, 428);
    } else if (ch.mode === "camelot") {
      platforms.push({ kind: "camelot_shield", cx: 400, cy: 476, w: 310, h: 30, angle: 0 });
      baby = createBaby(400, 418);
    } else {
      platforms.push({ kind: "pagoda_swing", cx: 400, cy: 468, w: 275, h: 30, angle: 0 });
      baby = createBaby(400, 410);
    }
  }

  function unlockToolsForLevel() {
    save.unlockedTools.BUBBLE = true;
    syncToolDock();
  }

  function castPower(key) {
    if (state !== "playing") return;
    const def = POWER_DEFS[key];
    if (!def) return;
    if (!save.unlockedTools[key]) {
      if (save.coins >= def.cost) {
        save.coins -= def.cost;
        save.unlockedTools[key] = true;
        persistSave();
        AudioEngine.play("magic_harp", { volume: 0.9 });
        spawnPopup(WORLD * 0.5, 560, `${def.name} UNLOCKED!`, "#ffdf4d", 28);
        syncToolDock();
        updateHud();
      } else {
        AudioEngine.play("baby_stir", { volume: 0.55, rate: 0.85 });
        spawnPopup(WORLD * 0.5, 620, `UNLOCK FOR ${def.cost} COINS!`, "#ffdf4d", 20);
      }
      return;
    }
    if (powerCd[key] > 0) return;

    powerCd[key] = def.cd;
    screenShake = Math.max(screenShake, 8);

    if (key === "BUBBLE") {
      // 1-Tap Fairy Bubble Wave: brief shield + traps up to 3 active pests in bubbles ready to chain-pop!
      const bx = baby ? baby.x : 400, by = baby ? baby.y : 420;
      bubbleShieldTimer = Math.max(bubbleShieldTimer, 2.8);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        bubbles.push({
          x: bx + Math.cos(a) * 24, y: by + Math.sin(a) * 24,
          vx: Math.cos(a) * 210, vy: Math.sin(a) * 210 - 60,
          r: 18, life: 1.25
        });
      }
      let trapped = 0;
      for (const h of hazards) {
        if (h.dead || h.whacked || h.bubbled) continue;
        if (trapped < 3) {
          h.bubbled = true;
          h.vx = (Math.random() - 0.5) * 40;
          h.vy = -85;
          trapped++;
        }
      }
      if (boss && !boss.defeated) damageBoss(0.75, 0, -140, "BUBBLE WAVE!");
      AudioEngine.play("bubble_shoot", { volume: 0.95 });
      AudioEngine.play("magic_harp", { volume: 0.72, rate: 1.15 });
      spawnPopup(bx, by - 70, trapped > 0 ? `BUBBLE WAVE! x${trapped} TRAPPED` : "BUBBLE SHIELD WAVE!", "#7be4ff", 28);
    } else if (key === "VORTEX") {
      // 1-Tap Star Vortex: swirls all pests into center for 0.62s, then detonates in a giant chain blast!
      vortexEffect = { x: 400, y: 335, timer: 0.62 };
      AudioEngine.play("grab", { volume: 0.85, rate: 0.78 });
      spawnPopup(400, 260, "STAR VORTEX!", "#ffdf4d", 32);
    } else if (key === "HUSH") {
      // 1-Tap Sandman Hush: soothes -11% wake & slows pests in dreamy moonlight!
      wake = Math.max(0, wake - 11);
      hushSlowTimer = 3.2;
      const bx = baby ? baby.x : 400, by = baby ? baby.y : 420;
      for (let i = 0; i < 10; i++) {
        particles.push({
          kind: i % 2 === 0 ? "zzz" : "heart",
          x: bx + (Math.random() - 0.5) * 140,
          y: by + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * 30,
          vy: -55 - Math.random() * 40,
          life: 1.4, maxLife: 1.4, size: 17 + Math.random() * 6
        });
      }
      AudioEngine.play("magic_harp", { volume: 0.92, rate: 0.92 });
      spawnPopup(bx, by - 72, "SANDMAN HUSH! -11% WAKE", "#c8b6ff", 28);
    }
    syncToolDock();
    updateHud();
  }

  function startLevel(lvl, isRetry) {
    chapter = getChapterForLevel(lvl);
    unlockToolsForLevel(lvl);
    shushed = 0;
    wake = 0;
    peakWake = 0;
    levelCoins = 0;
    comboCount = 0;
    comboTimer = 0;
    feverCharge = 0;
    feverTimer = 0;
    reviveUsedThisAttempt = false;
    doubledThisWin = false;
    spawnTimer = 0.65;
    levelElapsed = 0;

    // Consume any one-tale Shop Boosts armed for this Tale
    const pb = save.pendingBoosts || {};
    activeBoosts = {
      shield: Boolean(pb.shield),
      soothers: Boolean(pb.soothers),
      fever: Boolean(pb.fever)
    };
    if (pb.shield || pb.soothers || pb.fever) {
      save.pendingBoosts = {};
      persistSave();
    }
    sootherTimer = activeBoosts.soothers ? 4.2 : 12.5;
    const chDef = CHALLENGES[(lvl - 1) % CHALLENGES.length];
    activeChallenge = { ...chDef, done: false };
    tutorialStep = (lvl === 1) ? 0 : 2;

    buildStage(chapter);
    if (activeBoosts.shield) {
      bubbleShieldTimer = Math.max(bubbleShieldTimer, 10.0);
    }
    if (activeBoosts.fever) {
      feverCharge = 50;
    }
    state = "playing";
    hideAllModals();
    updateHud();
    showChapterBanner(lvl, T(chapter.nameKey));

    AudioEngine.startMusic();
    AudioEngine.setMusicRate(1.0);
    AudioEngine.duckMusic(false);
    Platform.trackEvent("progression_started", { level_id: chapter.id, step_index: lvl });

    // 3-second hook: drop two pests right away on Tale 1 so the player can score an instant pinball whack!
    setTimeout(() => {
      if (state === "playing" && chapter.levelNum === lvl && hazards.length === 0) {
        spawnPest(chapter.hazards[0]);
      }
    }, 400);
  }

  function completeChallenge(id) {
    if (!activeChallenge || activeChallenge.done || activeChallenge.id !== id) return;
    activeChallenge.done = true;
    const rew = Math.round(activeChallenge.reward * chapter.rewardMult);
    levelCoins += rew;
    save.coins += rew;
    addScore(150);
    AudioEngine.play("level_clear", { volume: 0.72, rate: 1.12 });
    spawnPopup(WORLD * 0.5, 210, `BONUS GOAL! +${rew} COINS`, "#52e5a5", 28);
    persistSave();
    updateHud();
  }

  function triggerLevelClear() {
    if (peakWake < 45) completeChallenge("quietWin");
    const stars = peakWake < 30 ? 3 : (peakWake < 65 ? 2 : 1);
    const clearBonus = Math.round((40 + chapter.levelNum * 15 + stars * 20) * chapter.rewardMult);
    levelCoins += clearBonus;
    save.coins += clearBonus;
    const taleKey = String(((chapter.levelNum - 1) % CHAPTERS.length) + 1);
    if (!save.taleStars) save.taleStars = {};
    const prevStars = save.taleStars[taleKey] || 0;
    if (stars > prevStars) save.taleStars[taleKey] = stars;
    save.totalStars = Object.values(save.taleStars).reduce((a, b) => a + b, 0);
    addScore(Math.round((300 * stars + chapter.levelNum * 80) * chapter.rewardMult));
    if (chapter.levelNum >= save.level) save.level = chapter.levelNum + 1;
    unlockToolsForLevel(save.level);

    const isFairyFinale = chapter.levelNum === 13;
    const isNightFinale = (chapter.levelNum % CHAPTERS.length) === 0;
    if (isFairyFinale || isNightFinale) {
      const nightNum = isNightFinale ? Math.round(chapter.levelNum / CHAPTERS.length) : 1;
      const nightTip = isFairyFinale ? 500 : 750 * nightNum;
      const bonusScore = isFairyFinale ? 2000 : 3000 * nightNum;
      levelCoins += nightTip;
      save.coins += nightTip;
      addScore(bonusScore);
      if (!save.cosmetics) save.cosmetics = { none: true };
      let unlockedTrophy = null;
      if (isFairyFinale && !save.cosmetics.halo) {
        save.cosmetics.halo = true;
        save.equippedHat = "halo";
        unlockedTrophy = "GOLDEN STAR HALO";
      } else if (isNightFinale && !save.cosmetics.laurel) {
        save.cosmetics.laurel = true;
        save.equippedHat = "laurel";
        unlockedTrophy = "OLYMPIAN GOLD LAUREL";
      }
      sunriseInfo = {
        nightNum,
        nightTip,
        bonusScore,
        stars,
        isFairyFinale,
        isMythicFinale: isNightFinale,
        unlockedTrophy
      };
      sunriseTimer = 2.6;
      state = "sunrise";
      hazards = [];
      wake = 0;
      AudioEngine.play("level_clear", { volume: 1.0 });
      AudioEngine.play("magic_harp", { volume: 0.92, rate: 1.05 });
      screenFlash = 0.35;
      persistSave();
      Platform.sendScore(score);
      Platform.trackEvent("progression_completed", { level_id: chapter.id, step_index: chapter.levelNum, stars, night_complete: nightNum });
      updateHud();
      return;
    }

    state = "clear";
    sunriseInfo = null;
    persistSave();
    Platform.sendScore(score);
    Platform.trackEvent("progression_completed", { level_id: chapter.id, step_index: chapter.levelNum, stars });
    showResultModal(true, stars);
  }

  function triggerBabyWokeUp() {
    state = "waking";
    wakingTimer = 2.15;
    ptr.down = false;
    if (el("chapterBanner")) el("chapterBanner").classList.remove("show");
    AudioEngine.duckMusic(true);
    AudioEngine.play("baby_cry", { volume: 1.0 });
    AudioEngine.setMusicRate(1.0);
    screenShake = 14;
    screenFlash = 0.26;
    if (baby) {
      baby.vy = Math.min(baby.vy, -240);
      baby.squash = 0.72;
      baby.stretch = 1.32;
      baby.zzzTimer = 0;
      poppedPacifier = {
        x: baby.x - 4, y: baby.y - 8,
        vx: (baby.x < 400 ? 185 : -185), vy: -420,
        angle: 0
      };
    }
    spawnNoiseRing(lastWakeCause.x, lastWakeCause.y, 210, "#ff4757", "");
    persistSave();
    Platform.sendScore(score);
    Platform.trackEvent("progression_failed", { level_id: chapter.id, step_index: chapter.levelNum });
  }

  /* ==================== SOOTHERS & PARTICLES ==================== */
  function spawnSoother(forceKind, customX, customY) {
    // Pure bedtime soothers only (Teddy Bear, Golden Pacifier, Warm Milk)
    const sleepPool = ["teddy", "pacifier", "bottle"];
    const kind = forceKind || sleepPool[Math.floor(Math.random() * sleepPool.length)];
    const fromLeft = Math.random() < 0.5;
    soothers.push({
      kind,
      x: customX !== undefined ? customX : (fromLeft ? -28 : WORLD + 28),
      y: customY !== undefined ? customY : (175 + Math.random() * 245),
      vx: fromLeft ? 88 : -88,
      r: 31, phase: Math.random() * Math.PI * 2, dead: false
    });
  }

  function applySootherToBaby(kind, bx, by) {
    if (kind === "teddy") {
      wake = Math.max(0, wake - 14);
      teddyCuddleTimer = 4.5;
      spawnFeathers(bx, by - 10, 14, "#ffb8d0");
      spawnPopup(bx, by - 54, "CUDDLY TEDDY! -14% WAKE", "#52e5a5", 25);
    } else if (kind === "pacifier") {
      wake = Math.max(0, wake - 12);
      calmSlumberTimer = Math.max(calmSlumberTimer, 3.0);
      spawnFeathers(bx, by - 10, 14, "#ffdf4d");
      spawnPopup(bx, by - 54, "GOLDEN PACIFIER! -12% WAKE", "#ffdf4d", 25);
    } else if (kind === "bottle") {
      wake = Math.max(0, wake - 16);
      calmSlumberTimer = Math.max(calmSlumberTimer, 2.2);
      spawnFeathers(bx, by - 10, 16, "#dff6ff");
      spawnPopup(bx, by - 54, "WARM MILK! -16% WAKE", "#7be4ff", 25);
    }
    // Cozy pastel hearts + sleepy Zzz puff as the baby drifts back to sleep!
    for (let i = 0; i < 6; i++) {
      particles.push({
        kind: i % 2 === 0 ? "heart" : "zzz",
        x: bx + (Math.random() - 0.5) * 56,
        y: by - 26 + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 44,
        vy: -55 - Math.random() * 45,
        life: 1.25, maxLife: 1.25, size: 14 + Math.random() * 6
      });
    }
    if (baby) { baby.squash = 1.18; baby.stretch = 0.86; }
    AudioEngine.play("silent_save", { volume: 0.85, rate: 1.15 });
    completeChallenge("soothe1");
    updateHud();
  }

  function collectSoother(c) {
    c.dead = true;
    const bonus = Math.round((feverTimer > 0 ? 24 : 12) * chapter.rewardMult);
    levelCoins += bonus; save.coins += bonus;
    addScore(110);
    AudioEngine.play("magic_harp", { volume: 0.88 });
    if (c.kind === "teddy" || c.kind === "pacifier" || c.kind === "bottle") {
      // Launch the soother smoothly into the baby's arms so the player sees it put baby back to sleep!
      if (baby && Math.hypot(c.x - baby.x, c.y - baby.y) > 72) {
        flyingSoothers.push({
          kind: c.kind,
          sx: c.x, sy: c.y,
          x: c.x, y: c.y,
          t: 0, dur: 0.38
        });
      } else {
        applySootherToBaby(c.kind, baby ? baby.x : c.x, baby ? baby.y : c.y);
      }
    } else if (c.kind === "harp") {
      if (feverTimer > 0) feverTimer += 1.8;
      else {
        feverCharge = Math.min(100, feverCharge + 35);
        if (feverCharge >= 100) activateMagicHarpFever();
      }
      spawnFeathers(c.x, c.y, 16, "#ffd166");
      spawnPopup(c.x, c.y - 18, `MAGIC HARP! +${bonus}`, "#ffd166", 25);
    } else {
      bubbleShieldTimer = 3.8;
      spawnFeathers(c.x, c.y, 16, "#7be4ff");
      spawnPopup(c.x, c.y - 18, "FAIRY BUBBLE SHIELD!", "#7be4ff", 25);
    }
    updateHud();
  }

  function spawnRainbowTrampoline(x, y) {
    if (cloudCharges <= 0) return false;
    cloudCharges--;
    trampolines.push({
      x: clamp(x, 105, WORLD - 105),
      y: clamp(y, 180, chapter.floorY - 22),
      w: (156 + save.upgrades.pillow * 10) * (feverTimer > 0 ? 1.12 : 1),
      squash: 0.55,
      life: 3.8 + save.upgrades.pillow * 0.25,
      maxLife: 3.8 + save.upgrades.pillow * 0.25
    });
    spawnFeathers(x, y, 10, "#9be7ff");
    AudioEngine.play("pillow_toss", { volume: 0.85, jitter: 0.12 });
    return true;
  }

  function spawnNoiseRing(x, y, maxR, color, label) {
    noiseRings.push({ x, y, r: 18, maxR, color, alpha: 1 });
    if (label) spawnPopup(x, y - 26, label, color, 24);
  }

  function spawnFeathers(x, y, count, tint) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 85 + Math.random() * 210;
      particles.push({
        kind: "feather",
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 70,
        rot: Math.random() * Math.PI * 2, vRot: (Math.random() - 0.5) * 11,
        life: 0.65 + Math.random() * 0.45, maxLife: 1.0,
        size: 9 + Math.random() * 7,
        color: tint || (i % 2 === 0 ? "#ffffff" : "#ffdf4d")
      });
    }
  }

  function spawnPopup(x, y, text, color, size) {
    popups.push({ x, y, text, color: color || "#ffffff", size: size || 25, life: 1.05, maxLife: 1.05 });
  }

  /* ==================== UPDATE LOOP ==================== */
  function update(dt) {
    animTime += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 32);
    if (screenFlash > 0) screenFlash = Math.max(0, screenFlash - dt * 2.2);
    if (wolfGustTimer > 0) wolfGustTimer = Math.max(0, wolfGustTimer - dt);
    if (bubbleShieldTimer > 0) bubbleShieldTimer = Math.max(0, bubbleShieldTimer - dt);
    if (teddyCuddleTimer > 0) teddyCuddleTimer = Math.max(0, teddyCuddleTimer - dt);
    if (calmSlumberTimer > 0) calmSlumberTimer = Math.max(0, calmSlumberTimer - dt);
    if (hushSlowTimer > 0) hushSlowTimer = Math.max(0, hushSlowTimer - dt);
    if (state === "playing") {
      for (const k of ["BUBBLE", "VORTEX", "HUSH"]) {
        if (powerCd[k] > 0) powerCd[k] = Math.max(0, powerCd[k] - dt);
      }
    }
    if (mattressBuck > 0) mattressBuck = Math.max(0, mattressBuck - dt * 2.2);
    if (pillowSwing.timer > 0) pillowSwing.timer = Math.max(0, pillowSwing.timer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) comboCount = 0;
    }

    // Hit-stop freeze-frame (keeps swipe trail & rings crisp while freezing motion for 40ms!)
    if (hitStop > 0) {
      hitStop = Math.max(0, hitStop - dt);
      return;
    }

    for (const s of swipeTrail) s.life -= dt * 4.5;
    swipeTrail = swipeTrail.filter(s => s.life > 0);

    for (const r of noiseRings) {
      r.r += (r.maxR - r.r) * Math.min(1, dt * 8);
      r.alpha -= dt * 1.85;
    }
    noiseRings = noiseRings.filter(r => r.alpha > 0.02);

    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "feather") {
        p.vy += 190 * dt;
        p.vx *= 0.96;
        p.rot += p.vRot * dt;
      } else if (p.kind === "tear") {
        p.vy += 460 * dt;
      } else if (p.kind === "coin") {
        p.vy += 380 * dt;
        p.vx *= 0.98;
      } else if (p.kind === "star") {
        p.rot += (p.vr || 0) * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }
    particles = particles.filter(p => p.life > 0);

    for (const pop of popups) { pop.life -= dt; pop.y -= 52 * dt; }
    popups = popups.filter(p => p.life > 0);

    if (state === "title") {
      if (platforms[0]) platforms[0].angle = Math.sin(animTime * 1.2) * 0.065;
      updateBaby(dt);
      return;
    }
    if (state === "waking") {
      // Dramatic 1.75s slow-mo beat so player clearly sees the baby wake up & what caused it!
      updateBaby(dt * 0.45);
      if (poppedPacifier) {
        poppedPacifier.vy += 880 * dt;
        poppedPacifier.x += poppedPacifier.vx * dt;
        poppedPacifier.y += poppedPacifier.vy * dt;
        poppedPacifier.angle += 9 * dt;
      }
      wakingTimer -= dt;
      if (wakingTimer <= 0) {
        state = "woke";
        poppedPacifier = null;
        showResultModal(false, 0);
      }
      return;
    }
    if (state === "sunrise") {
      // Joyous Morning Sunrise Babysitter Celebration beat!
      updateBaby(dt);
      if (Math.random() < dt * 28) {
        const cols = ["#ffdf4d", "#52e5a5", "#ff6b81", "#7be4ff", "#c8b6ff", "#ff9f43"];
        particles.push({
          kind: Math.random() < 0.35 ? "coin" : "feather",
          x: 80 + Math.random() * (WORLD - 160),
          y: 120 + Math.random() * 180,
          vx: (Math.random() - 0.5) * 260,
          vy: -140 - Math.random() * 180,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 12,
          life: 1.4, maxLife: 1.4,
          size: 11 + Math.random() * 6,
          color: cols[Math.floor(Math.random() * cols.length)]
        });
      }
      sunriseTimer -= dt;
      if (sunriseTimer <= 0) {
        state = "clear";
        showResultModal(true, sunriseInfo ? sunriseInfo.stars : 3);
      }
      return;
    }
    if (state === "woke") { updateBaby(dt); return; }
    if (state !== "playing") return;
    levelElapsed += dt;

    // Fever & steady Rock-a-bye Baby tempo (no slowdown drift!)
    if (feverTimer > 0) {
      feverTimer = Math.max(0, feverTimer - dt);
      wake = Math.max(0, wake - dt * 1.6);
      AudioEngine.setMusicRate(1.08);
    } else {
      AudioEngine.setMusicRate(1.0);
      if (save.upgrades.lullaby > 0) wake = Math.max(0, wake - dt * save.upgrades.lullaby * 0.22);
    }
    if (calmSlumberTimer > 0) {
      wake = Math.max(0, wake - dt * 1.4);
    }

    // Cloud Trampoline recharge
    if (cloudCharges < cloudMaxCharges) {
      const refillTime = Math.max(1.6, 3.3 - save.upgrades.clouds * 0.42);
      cloudRefill += dt / refillTime;
      if (cloudRefill >= 1) { cloudRefill = 0; cloudCharges++; }
    }

    for (const tr of trampolines) {
      tr.squash += (1 - tr.squash) * Math.min(1, dt * 11);
      tr.life -= dt;
    }
    trampolines = trampolines.filter(t => t.life > 0);

    // Chapter dynamic contraptions
    if (chapter.mode === "christmas" && platforms[0]) {
      const pl = platforms[0];
      pl.angle = Math.sin(animTime * 1.35) * 0.08;
      pl.cy = 486 + Math.sin(animTime * 1.75) * 7;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 8.4 + Math.random() * 2.2;
        spawnPopup(400, 195, "SLEIGH BELLS JINGLE!", "#ffdf4d", 25);
        AudioEngine.play("magic_harp", { volume: 0.62, rate: 1.18 });
        if (!bossPhase && chapter.loop >= 1) {
          spawnPest("gift_box", { x: 240 + Math.random() * 320, y: 120, vx: (Math.random() - 0.5) * 80, vy: 25 });
        } else if (chapter.loop === 0 && wake >= 45 && soothers.length === 0) {
          spawnSoother();
        }
      }
    } else if (chapter.mode === "bough" && platforms[0]) {
      const pl = platforms[0];
      boughSnapTimer -= dt;
      if (boughSnapTimer <= 0) {
        boughSnapTimer = 6.8 + Math.random() * 2.2;
        boughDrop = 1.0;
        spawnPopup(pl.cx, pl.cy - 70, "CREAK!", "#ffdf4d", 26);
        AudioEngine.play("impact_thud", { volume: 0.52, rate: 0.72 });
      }
      if (boughDrop > 0) {
        boughDrop = Math.max(0, boughDrop - dt * 0.78);
        pl.angle = Math.sin(boughDrop * Math.PI) * 0.45;
        pl.cy = 455 + Math.sin(boughDrop * Math.PI) * 32;
      } else {
        pl.angle = Math.sin(animTime * 1.45) * 0.16;
        pl.cy = 455;
      }
    } else if (chapter.mode === "pea" && platforms[0]) {
      const pl = platforms[0];
      const buck = Math.sin(mattressBuck * Math.PI * 5) * mattressBuck * 18;
      pl.angle = Math.sin(animTime * 1.4) * 0.12 + buck * 0.015;
      pl.cy = 455 - Math.abs(buck) * 0.8;
    } else if (chapter.mode === "roc" && roc) {
      roc.wingPhase += dt * 7.5;
      roc.x += roc.vx * dt;
      roc.y = 278 + Math.sin(animTime * 2.2) * 30;
      if (roc.x > WORLD - 115) roc.vx = -Math.abs(roc.vx);
      if (roc.x < 115) roc.vx = Math.abs(roc.vx);
      if (roc.dropCooldown > 0) roc.dropCooldown -= dt;
      if (baby.rocHeld) {
        roc.holdTimer -= dt;
        if (roc.holdTimer <= 0) {
          baby.rocHeld = false;
          roc.dropCooldown = 1.5;
          spawnPopup(roc.x, roc.y - 40, "WHOOPS!", "#ffdf4d", 24);
          AudioEngine.play("bird_squawk", { volume: 0.65, rate: 1.25 });
        }
      }
    } else if (chapter.mode === "beanstalk") {
      giantStompTimer -= dt;
      if (giantStompTimer < 1.7 && giantStompTimer > 0) giantWarning = 1 - (giantStompTimer / 1.7);
      else if (giantStompTimer <= 0) {
        giantStompTimer = Math.max(5.0, 7.2 - chapter.loop * 0.5);
        giantWarning = 0;
        screenShake = 14;
        AudioEngine.play("impact_thud", { volume: 0.95, rate: 0.62 });
        spawnNoiseRing(400, 480, 260, "#ffa502", "FEE-FI-FO-STOMP!");
        if (baby && baby.grounded) {
          addWake(18, true, "THE GIANT'S FOOTSTEP!", 400, 480);
          baby.vy = -440;
        } else if (baby) {
          addScore(65);
          spawnPopup(baby.x, baby.y - 52, "DODGED STOMP! +65", "#52e5a5", 24);
          AudioEngine.play("silent_save", { volume: 0.78 });
        }
      }
    } else if (chapter.mode === "midnight" && platforms[0]) {
      const pl = platforms[0];
      const swing = Math.sin(animTime * 1.45);
      pl.cx = 400 + swing * 155;
      pl.cy = 495 + Math.cos(swing * 0.8) * 18;
      pl.angle = -swing * 0.14;
    } else if (chapter.mode === "gingerbread" && platforms[0]) {
      const pl = platforms[0];
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 5.4 + Math.random() * 2.0;
        stageTiltTarget = stageTiltTarget >= 0 ? -0.27 : 0.27;
        spawnPopup(pl.cx, pl.cy - 68, "SLIPPERY ICING!", "#ff9ff3", 25);
        AudioEngine.play("pillow_toss", { volume: 0.55, rate: 0.85 });
      }
      pl.angle += (stageTiltTarget + Math.sin(animTime * 1.6) * 0.06 - pl.angle) * Math.min(1, dt * 3.0);
    } else if (chapter.mode === "rapunzel" && platforms[0]) {
      const pl = platforms[0];
      const swing = Math.sin(animTime * 1.55);
      pl.cx = 400 + swing * 140;
      pl.cy = 460 + Math.abs(swing) * -22;
      pl.angle = -swing * 0.16;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 6.2 + Math.random() * 2.0;
        spawnPopup(pl.cx, pl.cy - 72, "PRINCE TUG!", "#ffdf4d", 26);
        AudioEngine.play("pillow_bounce", { volume: 0.72, rate: 1.15 });
        if (baby && baby.grounded) {
          baby.vy = -440;
          baby.vx += (pl.cx > 400 ? -150 : 150);
        }
      }
    } else if (chapter.mode === "mermaid" && platforms[0]) {
      const pl = platforms[0];
      pl.cy = 492 + Math.sin(animTime * 1.85) * 26;
      pl.cx = 400 + Math.sin(animTime * 0.9) * 65;
      pl.angle = Math.cos(animTime * 1.85) * 0.11;
    } else if (chapter.mode === "carpet" && platforms[0]) {
      const pl = platforms[0];
      const t = animTime * 1.12;
      pl.cx = 400 + Math.sin(t) * 168;
      pl.cy = 468 + Math.sin(t * 2) * 34;
      pl.angle = Math.cos(t) * 0.16;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 6.5 + Math.random() * 2.0;
        spawnPopup(pl.cx, pl.cy - 68, "CARPET SWOOP!", "#ffdf4d", 25);
        AudioEngine.play("magic_harp", { volume: 0.55, rate: 1.1 });
        if (baby && baby.grounded) baby.vy = -340;
      }
    } else if (chapter.mode === "briar" && platforms[0]) {
      const pl = platforms[0];
      pl.cy = 474 + Math.sin(animTime * 1.35) * 28;
      pl.cx = 400 + Math.cos(animTime * 0.85) * 75;
      pl.angle = Math.sin(animTime * 1.1) * 0.09;
    } else if (chapter.mode === "hollow" && platforms[0]) {
      const pl = platforms[0];
      stageEventTimer -= dt;
      if (stageEventTimer < 1.5 && stageEventTimer > 0) {
        giantWarning = 1 - (stageEventTimer / 1.5);
        pl.cy = 486 + Math.sin(animTime * 42) * 3.5;
      } else if (stageEventTimer <= 0) {
        stageEventTimer = 5.6 + Math.random() * 1.8;
        giantWarning = 0;
        screenShake = 12;
        AudioEngine.play("boss_roar", { volume: 0.65, rate: 1.05 });
        AudioEngine.play("impact_thud", { volume: 0.85, rate: 0.78 });
        spawnNoiseRing(pl.cx, pl.cy, 220, "#ff9f43", "HORSEMAN GALLOP!");
        // The Headless Horseman swoops across the moonlit hollow & tosses a flaming pumpkin!
        if (!bossPhase) {
          const fromLeft = Math.random() < 0.5;
          spawnPest("horseman", {
            x: fromLeft ? -45 : WORLD + 45,
            y: 195 + Math.random() * 85,
            vx: fromLeft ? 285 : -285,
            vy: 0
          });
          spawnPest("pumpkin", {
            x: fromLeft ? 130 : WORLD - 130,
            y: 230,
            vx: fromLeft ? 190 : -190,
            vy: -240
          });
        }
        if (baby && baby.grounded) {
          baby.vy = -440;
          baby.vx += (Math.random() < 0.5 ? -135 : 135);
          addWake(14, true, "THE HEADLESS HORSEMAN'S GALLOP!", pl.cx, pl.cy);
        } else if (baby) {
          addScore(65);
          spawnPopup(baby.x, baby.y - 52, "DODGED HORSEMAN! +65", "#52e5a5", 24);
          AudioEngine.play("silent_save", { volume: 0.75 });
        }
      } else {
        pl.cy = 486;
        pl.angle = Math.sin(animTime * 1.65) * 0.08;
      }
    } else if (chapter.mode === "sinbad" && platforms[0]) {
      const pl = platforms[0];
      const swell = Math.sin(animTime * 1.65);
      pl.angle = swell * 0.24;
      pl.cy = 488 + Math.cos(animTime * 1.65) * 24;
      pl.cx = 400 + Math.sin(animTime * 0.82) * 58;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 6.2 + Math.random() * 1.8;
        spawnPopup(pl.cx, pl.cy - 76, "KRAKEN SWELL!", "#a55eea", 27);
        AudioEngine.play("impact_thud", { volume: 0.72, rate: 0.78 });
        if (!bossPhase) {
          const fromLeft = Math.random() < 0.5;
          spawnPest("kraken", { x: fromLeft ? -45 : WORLD + 45, y: 210 + Math.random() * 80, vx: fromLeft ? 210 : -210, vy: 0 });
        }
      }
    } else if (chapter.mode === "olympus" && platforms[0]) {
      const pl = platforms[0];
      pl.cy = 470 + Math.sin(animTime * 1.45) * 20;
      pl.angle = Math.sin(animTime * 1.1) * 0.08;
      giantStompTimer -= dt;
      if (giantStompTimer < 1.6 && giantStompTimer > 0) giantWarning = 1 - (giantStompTimer / 1.6);
      else if (giantStompTimer <= 0) {
        giantStompTimer = Math.max(4.6, 6.2 - chapter.loop * 0.4);
        giantWarning = 0;
        screenShake = 13;
        screenFlash = 0.22;
        AudioEngine.play("clock_bong", { volume: 0.92, rate: 0.72 });
        spawnNoiseRing(400, 320, 260, "#ffdf4d", "ZEUS THUNDER!");
        if (!bossPhase) {
          const fromLeft = Math.random() < 0.5;
          spawnPest("zeus", { x: fromLeft ? -45 : WORLD + 45, y: 185 + Math.random() * 75, vx: fromLeft ? 235 : -235, vy: 0 });
        }
        if (baby && baby.grounded) {
          addWake(16, true, "ZEUS'S THUNDERCLAP!", 400, 320);
          baby.vy = -420;
        } else if (baby) {
          addScore(70);
          spawnPopup(baby.x, baby.y - 52, "DODGED THUNDER! +70", "#52e5a5", 24);
        }
      }
    } else if (chapter.mode === "viking" && platforms[0]) {
      const pl = platforms[0];
      pl.cx = 400 + Math.sin(animTime * 1.15) * 95;
      pl.cy = 488 + Math.cos(animTime * 2.1) * 18;
      pl.angle = Math.sin(animTime * 1.9) * 0.17;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 5.8 + Math.random() * 1.8;
        screenShake = 11;
        AudioEngine.play("impact_thud", { volume: 0.85, rate: 0.65 });
        spawnPopup(pl.cx, pl.cy - 70, "THOR'S MJOLNIR BOOM!", "#7be4ff", 26);
        if (!bossPhase) {
          const fromLeft = Math.random() < 0.5;
          spawnPest("thor", { x: fromLeft ? -45 : WORLD + 45, y: 195 + Math.random() * 75, vx: fromLeft ? 245 : -245, vy: 0 });
        }
        if (baby && baby.grounded) {
          baby.vy = -410;
          baby.vx += (pl.cx > 400 ? -160 : 160);
        }
      }
    } else if (chapter.mode === "camelot" && platforms[0]) {
      const pl = platforms[0];
      const offset = baby ? clamp((baby.x - pl.cx) / 150, -1, 1) : 0;
      const targetAngle = offset * 0.24 + Math.sin(animTime * 1.45) * 0.06;
      pl.angle += (targetAngle - pl.angle) * Math.min(1, dt * 3.5);
      pl.cy = 476 + Math.abs(pl.angle) * 26;
      stageEventTimer -= dt;
      if (stageEventTimer <= 0) {
        stageEventTimer = 5.8 + Math.random() * 1.8;
        spawnPopup(pl.cx, pl.cy - 76, "MERLIN'S MAGIC!", "#7be4ff", 27);
        AudioEngine.play("magic_harp", { volume: 0.72, rate: 1.12 });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          particles.push({
            kind: "star",
            x: pl.cx + Math.cos(a) * 45, y: pl.cy - 12 + Math.sin(a) * 20,
            vx: Math.cos(a) * 110, vy: -50 - Math.random() * 60,
            rot: a, vr: 5, size: 7,
            color: i % 2 === 0 ? "#7be4ff" : "#ffdf4d",
            life: 0.75, maxLife: 0.75
          });
        }
        if (!bossPhase) {
          spawnPest("grail", { x: pl.cx + (Math.random() < 0.5 ? -150 : 150), y: 120, vx: (Math.random() - 0.5) * 90, vy: 35 });
        }
      }
    } else if (chapter.mode === "pagoda" && platforms[0]) {
      const pl = platforms[0];
      const swing = Math.sin(animTime * 1.5);
      pl.cx = 400 + swing * 150;
      pl.cy = 468 + Math.cos(swing * 0.9) * 22;
      pl.angle = -swing * 0.16;
    }

    // Endless Loop 2+ Stage Twist: WINDY NIGHT periodic gusts!
    if (chapter.twist && chapter.twist.id === "windy") {
      twistWindTimer -= dt;
      if (twistWindTimer <= 0) {
        twistWindTimer = 5.8 + Math.random() * 2.2;
        wolfGustTimer = 1.65;
        wolfGustDir = Math.random() < 0.5 ? 1 : -1;
        spawnPopup(400, 210, "WINDY NIGHT GUST!", "#7be4ff", 28);
        AudioEngine.play("wolf_huff", { volume: 0.65, rate: 1.05 });
      }
    }

    // Active 1-Tap Super Power: Star Vortex swirl & detonation!
    if (vortexEffect) {
      vortexEffect.timer -= dt;
      for (const h of hazards) {
        if (h.dead || h.whacked) continue;
        const dx = vortexEffect.x - h.x, dy = vortexEffect.y - h.y;
        const d = Math.hypot(dx, dy) || 1;
        h.magnetized = true;
        h.bubbled = false;
        h.vx += (dx / d) * 3400 * dt;
        h.vy += (dy / d) * 3400 * dt;
        h.vx *= 0.86; h.vy *= 0.86;
        h.angle += dt * 16;
      }
      if (vortexEffect.timer <= 0) {
        const vx0 = vortexEffect.x, vy0 = vortexEffect.y;
        vortexEffect = null;
        let blasted = 0;
        for (const h of hazards) {
          if (h.dead || !h.magnetized) continue;
          h.magnetized = false;
          const a = Math.atan2(h.y - vy0, h.x - vx0) + (Math.random() - 0.5) * 0.5;
          whackPest(h, Math.cos(a) * 1250, Math.sin(a) * 1250 - 260, 1280, blasted > 0);
          blasted++;
        }
        if (boss && !boss.defeated) {
          damageBoss(1.4, (boss.x - vx0) * 3, -320, "VORTEX BLAST!");
        }
        screenShake = 13;
        screenFlash = 0.25;
        spawnFeathers(vx0, vy0, 26, "#ffdf4d");
        spawnPopup(vx0, vy0 - 42, blasted > 0 ? `STARLIGHT BLAST x${blasted}!` : "STARLIGHT BLAST!", "#ffdf4d", 32);
        AudioEngine.play("magic_harp", { volume: 0.95, rate: 1.15 });
      }
    }

    // Update Fairy Bubbles
    for (const bub of bubbles) {
      bub.life -= dt;
      bub.x += bub.vx * dt;
      bub.y += bub.vy * dt;
      bub.r += (36 - bub.r) * Math.min(1, dt * 8);
      if (baby && Math.hypot(bub.x - baby.x, bub.y - baby.y) < bub.r + 36) {
        bubbleShieldTimer = Math.max(bubbleShieldTimer, 2.8);
        baby.vy = Math.min(baby.vy, -180);
        bub.life = 0;
        spawnPopup(baby.x, baby.y - 54, "BUBBLE SHIELD!", "#7be4ff", 22);
        AudioEngine.play("magic_harp", { volume: 0.65, rate: 1.2 });
        continue;
      }
      for (const h of hazards) {
        if (h.dead || h.whacked || h.bubbled) continue;
        if (Math.hypot(bub.x - h.x, bub.y - h.y) < bub.r + h.r) {
          h.bubbled = true;
          h.vx = (Math.random() - 0.5) * 35;
          h.vy = -85;
          bub.life = 0;
          AudioEngine.play("pop", { volume: 0.72, rate: 0.82 });
          spawnPopup(h.x, h.y - 30, "BUBBLED!", "#ff9ff3", 22);
          break;
        }
      }
      if (boss && !boss.defeated && Math.hypot(bub.x - boss.x, bub.y - boss.y) < bub.r + boss.r) {
        bub.life = 0;
        damageBoss(0.5, 0, -100, "BUBBLE HIT!");
      }
    }
    bubbles = bubbles.filter(b => b.life > 0);

    // Spawn regular pests (twin bursts ramp up from Tale 2 onwards for real arcade pressure!)
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const lvl = chapter.levelNum || 1;
      const bossPad = lvl >= 2 ? 1.45 : 1.75;
      spawnTimer = (bossPhase ? chapter.spawnEvery * bossPad : chapter.spawnEvery) * (0.76 + Math.random() * 0.40);
      spawnPest();
      if (!bossPhase) {
        const twinChance = lvl >= 2 ? Math.min(0.55, 0.18 + (lvl - 2) * 0.04) : 0;
        if (chapter.mode === "piper" && Math.random() < 0.55) {
          spawnPest("mouse");
        } else if (chapter.twist && chapter.twist.id === "double" && Math.random() < 0.65) {
          spawnPest();
        } else if (twinChance > 0 && Math.random() < twinChance) {
          spawnPest();
        }
      }
    }

    // Spawn Magical Soothers (Teddy Bear, Golden Pacifier, Warm Milk Bottle)
    // Rare clutch drops by default; Extra Bedtime Soothers boost doubles frequency!
    const clutchWake = activeBoosts.soothers ? 45 : 72;
    const maxSoothers = activeBoosts.soothers ? 2 : 1;
    if (wake >= clutchWake && soothers.length === 0 && sootherTimer > (activeBoosts.soothers ? 2.5 : 5.0)) {
      sootherTimer = activeBoosts.soothers ? 2.5 : 5.0;
    }
    sootherTimer -= dt;
    if (sootherTimer <= 0) {
      sootherTimer = activeBoosts.soothers
        ? (5.5 + Math.random() * 2.5)
        : (12.5 + Math.random() * 4.5);
      if (soothers.length < maxSoothers) spawnSoother();
    }
    for (const c of soothers) {
      c.phase += dt * 4.5;
      c.x += c.vx * dt;
      c.y += Math.sin(c.phase) * 35 * dt;
      if (c.x < -60 || c.x > WORLD + 60) c.dead = true;
      if (!c.dead && baby && Math.hypot(c.x - baby.x, c.y - baby.y) < c.r + 42) collectSoother(c);
    }
    soothers = soothers.filter(c => !c.dead);

    // Update collected soothers arcing joyfully into the baby's arms!
    for (const fs of flyingSoothers) {
      fs.t += dt;
      const u = clamp(fs.t / fs.dur, 0, 1);
      const tx = baby ? baby.x : 400;
      const ty = baby ? baby.y - 8 : 400;
      fs.x = fs.sx + (tx - fs.sx) * u;
      fs.y = fs.sy + (ty - fs.sy) * u - Math.sin(u * Math.PI) * 90;
      if (u >= 1) {
        fs.done = true;
        applySootherToBaby(fs.kind, tx, ty);
      }
    }
    flyingSoothers = flyingSoothers.filter(fs => !fs.done);

    // Update Fairy-Tale Boss!
    const enemyDt = hushSlowTimer > 0 ? dt * 0.48 : dt;
    if (boss) updateBoss(enemyDt);

    updateBaby(dt);
    updatePests(enemyDt);
    updateHud();
  }

  function updateBoss(dt) {
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt * 4);
    boss.squash += (1 - boss.squash) * Math.min(1, dt * 9);

    if (boss.defeated) {
      boss.x += boss.vx * dt;
      boss.y += boss.vy * dt;
      boss.vy += 580 * dt;
      boss.koTimer -= dt;
      if (boss.koTimer <= 0) {
        boss = null;
        triggerLevelClear();
      }
      return;
    }

    boss.x += boss.vx * dt;
    boss.y = 215 + Math.sin(animTime * 2.8) * 44;
    if (boss.x > WORLD - 105) { boss.vx = -Math.abs(boss.vx); boss.facing = -1; }
    if (boss.x < 105) { boss.vx = Math.abs(boss.vx); boss.facing = 1; }

    boss.attackTimer -= dt;
    if (boss.attackTimer <= 0) {
      const lvl = chapter.levelNum || 1;
      const rageFactor = boss.enraged ? 0.70 : 1.0;
      const frenzyFactor = (chapter.twist && chapter.twist.id === "frenzy") ? 0.78 : 1.0;
      const baseCd = lvl >= 2 ? Math.max(1.25, 2.05 - (lvl - 2) * 0.075) : 2.5;
      boss.attackTimer = Math.max(0.78, (baseCd - chapter.loop * 0.22) * rageFactor * frenzyFactor);
      boss.squash = 1.24;
      // Lob a whackable fairy-tale projectile toward the baby!
      const projType = chapter.hazards[0];
      const dx = (baby ? baby.x : 400) - boss.x;
      const dy = (baby ? baby.y : 400) - boss.y;
      const d = Math.hypot(dx, dy) || 1;
      const projSpd = lvl >= 2 ? Math.min(370, 290 + (lvl - 2) * 9) : 260;
      spawnPest(projType, {
        x: boss.x, y: boss.y + 30,
        vx: (dx / d) * projSpd, vy: (dy / d) * (projSpd * 0.62) - 140,
        fromBoss: true
      });
      AudioEngine.play(PEST_SPECS[boss.type].sfx || "boss_roar", { volume: 0.72, rate: boss.enraged ? 1.05 : 0.85 });
      spawnPopup(boss.x, boss.y - 68, boss.enraged ? "RAGE THROW!" : PEST_SPECS[boss.type].label, boss.enraged ? "#ff4757" : "#ffdf4d", 24);
    }
  }

  function updatePests(dt) {
    const g = 740;
    for (const h of hazards) {
      if (h.dead) continue;
      h.age += dt;
      if (h.hitFlash > 0) h.hitFlash = Math.max(0, h.hitFlash - dt * 5);
      const spec = PEST_SPECS[h.type];

      if (h.whacked) {
        h.vy += g * 0.55 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.angle += h.vAngle * dt;

        // PINBALL CHAIN-REACTION! Whacked pest slams into other pests!
        const pinballPad = 10 + (save.upgrades.pinball || 0) * 7;
        for (const other of hazards) {
          if (other === h || other.dead || other.whacked) continue;
          if (Math.hypot(h.x - other.x, h.y - other.y) < h.r + other.r + pinballPad) {
            whackPest(other, h.vx * 0.7 + (other.x - h.x) * 4, h.vy * 0.6 - 240, 1050, true);
          }
        }
        // REFLECTED PROJECTILE / WHACKED PEST SLAMS INTO THE BOSS!
        if (boss && !boss.defeated && Math.hypot(h.x - boss.x, h.y - boss.y) < h.r + boss.r) {
          h.dead = true;
          if (h.fromBoss) {
            const cb = Math.round(35 * chapter.rewardMult);
            levelCoins += cb; save.coins += cb;
            hitStop = 0.088;
            damageBoss(2.5, h.vx * 1.4, h.vy, "COUNTER CRIT! 2.5x");
            completeChallenge("counter1");
          } else {
            damageBoss(1.5, h.vx, h.vy, "COUNTER CRIT!");
          }
          continue;
        }
        if (h.x < -80 || h.x > WORLD + 80 || h.y < -80 || h.y > WORLD + 80) {
          h.dead = true;
          continue;
        }
        continue;
      }

      if (h.bubbled) {
        h.x += (h.vx + Math.sin(h.age * 4) * 28) * dt;
        h.y += h.vy * dt;
        h.angle = Math.sin(h.age * 5) * 0.25;
        if (h.y < -50) {
          registerShush(h, "FLOATED!");
          h.dead = true;
        }
        continue;
      }

      if (h.magnetized) {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        continue;
      }

      // Normal pest movement
      if (h.type === "wolf") {
        h.noiseTimer -= dt;
        if (h.noiseTimer <= 0) {
          wolfGustTimer = 1.3;
          wolfGustDir = h.facing;
          triggerPestNoise(h, 0.95);
          if (state !== "playing") return;
          if (baby) { baby.vx += wolfGustDir * 280; baby.vy -= 180; }
          h.dead = true;
          continue;
        }
      } else if (spec.fly) {
        h.x += h.vx * dt;
        h.y += (h.vy + Math.sin(h.age * 5) * 46) * dt;
        h.noiseTimer -= dt;
        if (h.noiseTimer <= 0 && h.x > 70 && h.x < WORLD - 70) {
          const lvl = chapter.levelNum || 1;
          h.noiseTimer = lvl >= 2 ? Math.max(1.30, 1.90 - (lvl - 2) * 0.055) : 2.15;
          triggerPestNoise(h, 0.85);
        }
        if (h.x < -120 || h.x > WORLD + 120) { h.dead = true; continue; }
      } else if (h.type === "frog" || h.type === "gingerbread" || h.type === "pumpkin" || h.type === "dragon" || h.type === "goldilocks" || h.type === "chameleon" || h.type === "magic_bean" || h.type === "snowman" || h.type === "xmas_cookie") {
        h.vy += g * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.y > chapter.floorY - h.r) {
          h.y = chapter.floorY - h.r;
          h.vy = h.type === "gingerbread" ? -470 : (h.type === "pumpkin" ? -485 : -440);
          const minAge = (chapter.levelNum === 1 && levelElapsed < 3.6) ? 1.85 : 0.35;
          if (h.x > 65 && h.x < WORLD - 65 && h.age > minAge) triggerPestNoise(h, 0.78);
        }
        if (h.x < -110 || h.x > WORLD + 110) { h.dead = true; continue; }
      } else if (h.type === "soldier" || h.type === "mouse" || h.type === "crab" || h.type === "knight" || h.type === "papa_bear" || h.type === "nutcracker") {
        h.x += h.vx * dt;
        const bobFreq = h.type === "mouse" ? 16 : (h.type === "crab" ? 12 : 9.5);
        const bobAmp = h.type === "mouse" ? 6 : 9;
        h.y = chapter.floorY - h.r - Math.abs(Math.sin(h.age * bobFreq)) * bobAmp;
        h.noiseTimer -= dt;
        if (h.noiseTimer <= 0 && h.x > 65 && h.x < WORLD - 65) {
          const lvl = chapter.levelNum || 1;
          const baseRepeat = h.type === "mouse" ? 1.85 : 2.05;
          h.noiseTimer = lvl >= 2 ? Math.max(1.22, baseRepeat * (0.88 - (lvl - 2) * 0.025)) : baseRepeat;
          triggerPestNoise(h, h.type === "mouse" ? 0.78 : 0.92);
        }
        if (h.x < -120 || h.x > WORLD + 120) { h.dead = true; continue; }
      } else {
        // Falling pests speed up meaningfully from Tale 2 onwards!
        const lvl = chapter.levelNum || 1;
        const fallScale = lvl >= 2 ? (1 + Math.min(0.48, 0.16 + (lvl - 2) * 0.032)) : 1.0;
        const fallG = (chapter.mode === "mermaid" ? 155 : 240) * fallScale;
        const maxVy = (chapter.mode === "mermaid" ? 210 : 285) * fallScale;
        if (wolfGustTimer > 0) h.vx += wolfGustDir * 280 * dt;
        h.vy = Math.min(maxVy, h.vy + fallG * dt);
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.angle += h.vAngle * dt;
        if (h.x < 40 + h.r) { h.x = 40 + h.r; h.vx = Math.abs(h.vx) * 0.75; }
        if (h.x > WORLD - 40 - h.r) { h.x = WORLD - 40 - h.r; h.vx = -Math.abs(h.vx) * 0.75; }

        if (h.type === "pea" && chapter.mode === "pea" && platforms[0]) {
          const pl = platforms[0];
          if (Math.abs(h.x - pl.cx) < pl.w * 0.56 && h.y > pl.cy - 20) {
            mattressBuck = 1.0;
            triggerPestNoise(h, 1.0);
            if (state !== "playing") return;
            if (baby) { baby.vy = -480; baby.vx = (Math.random() - 0.5) * 180; }
            h.dead = true;
            continue;
          }
        }
        if (h.y > chapter.floorY - h.r) {
          h.y = chapter.floorY - h.r;
          if (Math.abs(h.vy) > 130 && h.bounces < 2) {
            triggerPestNoise(h, h.bounces === 0 ? 1.0 : 0.6);
            h.bounces++;
          }
          const bouncyMult = (chapter.twist && chapter.twist.id === "bouncy") ? 0.85 : (h.type === "pea" ? 0.8 : 0.48);
          h.vy = -Math.abs(h.vy) * bouncyMult;
          h.vx *= 0.85;
          if (h.bounces >= 2 && h.age > 3.0) { h.dead = true; continue; }
        }
      }

      // Trampoline muffles falling pests too!
      for (const tr of trampolines) {
        if (Math.abs(h.x - tr.x) < tr.w * 0.55 + h.r * 0.5 && Math.abs(h.y - tr.y) < 34 + h.r * 0.5) {
          tr.squash = 0.62;
          whackPest(h, (h.x - tr.x) * 4, -650, 960, false);
          break;
        }
      }
      if (h.dead || h.whacked) continue;

      if (baby && h.type !== "wolf" && Math.hypot(h.x - baby.x, h.y - baby.y) < h.r + 38) {
        triggerPestNoise(h, 1.05);
        if (state !== "playing") return;
        baby.vx += (baby.x - h.x) * 2.5;
        baby.vy = -260;
        h.dead = true;
      }
    }
    hazards = hazards.filter(h => !h.dead);
  }

  function fireBubble(tx, ty) {
    AudioEngine.play("bubble_shoot", { volume: 0.78, jitter: 0.18 });
    bubbles.push({
      x: tx + (Math.random() - 0.5) * 16,
      y: ty + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 90,
      vy: -135 - Math.random() * 55,
      r: 14, life: 1.5
    });
  }

  function popBubbledPest(h) {
    h.dead = true;
    AudioEngine.play("pop", { volume: 0.9, jitter: 0.12 });
    registerShush(h, "CHAIN POP!");
    // Shockwave pops nearby bubbled pests!
    for (const other of hazards) {
      if (other !== h && !other.dead && other.bubbled && Math.hypot(other.x - h.x, other.y - h.y) < 220) {
        popBubbledPest(other);
      }
    }
  }

  /* ==================== VISCERAL SWIPE & TOOL INPUT ==================== */
  function checkSwipeHits(x1, y1, x2, y2, vx, vy, bonusReach) {
    const tale1Bonus = (chapter && chapter.levelNum === 1) ? 12 : 0;
    const reach = (46 + tale1Bonus + (bonusReach || 0) + save.upgrades.pillow * 3.5) * (feverTimer > 0 ? 1.15 : 1);
    const spd = Math.hypot(vx, vy);

    // Collect floating soothers along swipe!
    for (const c of soothers) {
      if (!c.dead && distToSegment(c.x, c.y, x1, y1, x2, y2) < c.r + reach * 0.7) {
        collectSoother(c);
      }
    }

    // WHACK Pests along swipe!
    let hitAny = false;
    for (const h of hazards) {
      if (h.dead || h.whacked || ptr.hitIds.has(h.id)) continue;
      if (distToSegment(h.x, h.y, x1, y1, x2, y2) < h.r + reach) {
        ptr.hitIds.add(h.id);
        if (h.bubbled) popBubbledPest(h);
        else whackPest(h, vx || (x2 - x1) || 1, vy || (y2 - y1) || -1, spd, false);
        hitAny = true;
      }
    }

    // WHACK Boss along swipe!
    if (boss && !boss.defeated && !ptr.hitIds.has("boss")) {
      if (distToSegment(boss.x, boss.y, x1, y1, x2, y2) < boss.r + reach) {
        ptr.hitIds.add("boss");
        damageBoss(1, vx, vy, "PILLOW WHACK!");
        hitAny = true;
      }
    }

    if (hitAny) {
      pillowSwing.active = true;
      pillowSwing.x = x2; pillowSwing.y = y2;
      pillowSwing.angle = Math.atan2(y2 - y1, x2 - x1);
      pillowSwing.timer = 0.22;
    }
    return hitAny;
  }

  function onPointerDown(e) {
    Platform.playerTouched();
    AudioEngine.unlock();
    if (state !== "playing") return;
    e.preventDefault();

    const pt = screenToWorld(e.clientX, e.clientY);
    ptr.down = true;
    ptr.hover = true;
    ptr.isTouch = e.pointerType === "touch";
    ptr.id = e.pointerId;
    ptr.x = pt.x; ptr.y = pt.y;
    ptr.startX = pt.x; ptr.startY = pt.y;
    ptr.prevX = pt.x; ptr.prevY = pt.y;
    ptr.vx = 0; ptr.vy = 0;
    ptr.distMoved = 0;
    ptr.hitIds.clear();
    ptr.bubbleCooldown = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}

    // Instant tap on Soother
    for (const c of soothers) {
      if (!c.dead && Math.hypot(pt.x - c.x, pt.y - c.y) < c.r + 34) { collectSoother(c); return; }
    }

    // Instant tap on any Bubbled pest -> CHAIN POP!
    for (const h of hazards) {
      if (!h.dead && h.bubbled && Math.hypot(pt.x - h.x, pt.y - h.y) < h.r + 36) {
        popBubbledPest(h);
        return;
      }
    }

    // Always-On Pillow-Bat & Rainbow Cloud Trampoline!
    swipeTrail.push({ x: pt.x, y: pt.y, life: 1.0 });
    // Direct quick-tap / click smack on a pest or Boss (generous desktop click hitbox!)
    const hit = checkSwipeHits(pt.x, pt.y, pt.x + 1, pt.y - 1, pt.x < 400 ? -750 : 750, -520, 14);
    if (hit) return;
    // Direct tap below the falling baby -> instant Rainbow Cloud Trampoline!
    if (baby && pt.y > baby.y + 15 && Math.abs(pt.x - baby.x) < 165) {
      spawnRainbowTrampoline(pt.x, pt.y);
    }
  }

  function onPointerMove(e) {
    const pt = screenToWorld(e.clientX, e.clientY);
    ptr.isTouch = e.pointerType === "touch";
    if (!ptr.isTouch) ptr.hover = true;

    if (!ptr.down) {
      ptr.x = pt.x; ptr.y = pt.y;
      return;
    }
    if (e.pointerId !== ptr.id || state !== "playing") return;
    e.preventDefault();
    const dx = pt.x - ptr.x, dy = pt.y - ptr.y;
    const step = Math.hypot(dx, dy);
    if (step < 1.5) return;

    ptr.prevX = ptr.x; ptr.prevY = ptr.y;
    ptr.x = pt.x; ptr.y = pt.y;
    ptr.vx = dx * 55; ptr.vy = dy * 55;
    ptr.distMoved += step;

    swipeTrail.push({ x: pt.x, y: pt.y, life: 1.0 });
    if (swipeTrail.length > 18) swipeTrail.shift();
    // Subtle stardust swipe glints at Pacifier Tier 3+ (capped so canvas stays crisp)
    const pTier = getPacifierTier();
    if (pTier >= 3 && step > 10 && Math.random() < (pTier === 5 ? 0.52 : pTier === 4 ? 0.36 : 0.24) && particles.length < 90) {
      const cols = pTier === 5
        ? ["#fff3a0", "#ffbe3b", "#ff85c0", "#8cf0ff"]
        : (pTier === 4 ? ["#b8f2ff", "#ffb8e6", "#fff3a0"] : ["#fff3a0", "#ffdf4d"]);
      particles.push({
        kind: "star",
        x: pt.x + (Math.random() - 0.5) * 18,
        y: pt.y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 55,
        vy: -25 - Math.random() * 45,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 6,
        size: 5 + Math.random() * 4.5,
        color: cols[Math.floor(Math.random() * cols.length)],
        life: 0.42, maxLife: 0.42
      });
    }
    checkSwipeHits(ptr.prevX, ptr.prevY, pt.x, pt.y, ptr.vx, ptr.vy);
  }

  function onPointerUp(e) {
    if (!ptr.down || e.pointerId !== ptr.id) return;
    if (state === "playing" && ptr.hitIds.size === 0 && ptr.distMoved > 38) {
      // Swipe through empty air drops a Rainbow Cloud Trampoline right along your swipe!
      const mx = (ptr.startX + ptr.x) * 0.5;
      const my = (ptr.startY + ptr.y) * 0.5;
      spawnRainbowTrampoline(mx, my);
    }
    ptr.down = false;
    ptr.hitIds.clear();
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    let t = len2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  /* ==================== ILLUSTRATED STORYBOOK RENDERER ==================== */
  function draw() {
    ctx.save();
    ctx.scale(view.dpr, view.dpr);

    const sx = screenShake > 0.2 ? (Math.random() - 0.5) * screenShake : 0;
    const sy = screenShake > 0.2 ? (Math.random() - 0.5) * screenShake : 0;

    // 1. Full-bleed Painted Storybook Background (cover-fit across ENTIRE screen, zero bars!)
    drawPaintedBackground(sx, sy);

    ctx.translate(view.offsetX + sx, view.offsetY + sy);
    ctx.scale(view.scale, view.scale);

    // Ambient floating fireflies / dust motes + Iconic Mythic World Landmarks!
    drawAmbientMagic();
    drawMythicBackdropDecor();

    // Wolf Gust wind streaks
    if (wolfGustTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 6; ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const wy = 160 + i * 70;
        const wx = ((animTime * 950 * wolfGustDir + i * 190) % 1000 + 1000) % 1000 - 100;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + wolfGustDir * 96, wy); ctx.stroke();
      }
      ctx.restore();
    }

    // Telegraphed rumble warning banner in Tale 5 (Beanstalk), Tale 13 (Sleepy Hollow), & Tale 15 (Olympus)
    if ((chapter.mode === "beanstalk" || chapter.mode === "hollow" || chapter.mode === "olympus") && giantWarning > 0 && state === "playing") {
      const warnTxt = chapter.mode === "hollow"
        ? "HEADLESS HORSEMAN COMING... BOUNCE!"
        : (chapter.mode === "olympus" ? "ZEUS THUNDER... BOUNCE BABY!" : "FEE-FI-FO... BOUNCE BABY!");
      ctx.save();
      ctx.globalAlpha = 0.55 + Math.sin(animTime * 22) * 0.45;
      ctx.font = "900 28px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText(warnTxt, 400, 175);
      ctx.fillStyle = chapter.mode === "hollow" ? "#ff9f43" : "#ffdf4d"; ctx.fillText(warnTxt, 400, 175);
      ctx.restore();
    }

    // 2. Stage Platforms (Bough cradle, 6-Mattress Tower, Bear Tables, Giant Table, Clock Pendulum)
    for (const pl of platforms) drawPlatform(pl);
    if (roc) drawRoc(roc);

    // 3. Rainbow Cloud Trampolines
    for (const tr of trampolines) drawTrampoline(tr);

    // 4. Floating Magical Soothers (+ collected ones arcing into the baby's arms)
    for (const c of soothers) drawSoother(c);
    for (const fs of flyingSoothers) drawSoother({ kind: fs.kind, x: fs.x, y: fs.y, phase: animTime * 10 });

    // 5. Illustrated Sleeping / Crying Baby!
    if (baby) drawIllustratedBaby(baby);

    // 6. Fairy-Tale Boss!
    if (boss) drawBoss(boss);

    // 7. Fairy-Tale Pests!
    for (const h of hazards) drawPest(h);

    // 8. Fairy Bubbles
    for (const bub of bubbles) {
      ctx.save();
      ctx.fillStyle = "rgba(155, 231, 255, 0.35)";
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath(); ctx.ellipse(bub.x - bub.r * 0.3, bub.y - bub.r * 0.3, bub.r * 0.3, bub.r * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 9. Active 1-Tap Super Power Visuals (Star Vortex swirl + Sandman Hush moonlight veil)
    if (vortexEffect && state === "playing") {
      ctx.save();
      ctx.translate(vortexEffect.x, vortexEffect.y);
      ctx.rotate(animTime * 9);
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 185);
      grad.addColorStop(0, "rgba(255, 223, 77, 0.72)");
      grad.addColorStop(0.55, "rgba(162, 155, 254, 0.34)");
      grad.addColorStop(1, "rgba(162, 155, 254, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(0, 0, 185, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (hushSlowTimer > 0 && state === "playing") {
      ctx.save();
      ctx.fillStyle = `rgba(145, 130, 255, ${0.11 + Math.sin(animTime * 5) * 0.03})`;
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
      ctx.restore();
    }

    // 10. Expanding Soundwave Rings
    for (const r of noiseRings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.82, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 11. Visceral Feather-Ribbon Swipe Trail + Swung Pillow-Bat + Bold Target Reticle!
    drawSwipeRibbon();
    if (pillowSwing.timer > 0 && ART.sprite_pillow) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pillowSwing.timer / 0.14);
      ctx.translate(pillowSwing.x, pillowSwing.y);
      ctx.rotate(pillowSwing.angle);
      const s = feverTimer > 0 ? 115 : 88;
      ctx.drawImage(ART.sprite_pillow, -s * 0.6, -s * 0.45, s * 1.2, s * 0.9);
      ctx.restore();
    }
    drawTargetReticle();

    // 12. Particles, Onboarding Cue, Popups
    drawParticles();
    if (state === "playing" && chapter.levelNum === 1 && tutorialStep < 2) drawOnboardingCue();

    for (const pop of popups) {
      const a = Math.min(1, pop.life / (pop.maxLife * 0.45));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${pop.size}px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    if (screenFlash > 0.02) {
      ctx.fillStyle = `rgba(255, 252, 230, ${screenFlash})`;
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);
    }

    // Dramatic Wake-Up Beat Overlay: Spotlight Culprit + Popped Pacifier + "WAAAH!" Bubble!
    if (state === "waking") {
      ctx.save();
      // Pulsing culprit callout ring + dashed arrow from culprit to baby!
      const cx = clamp(lastWakeCause.x, 75, WORLD - 75);
      const cy = clamp(lastWakeCause.y, 130, WORLD - 75);
      const pulse = 56 + Math.sin(animTime * 18) * 9;
      ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 7; ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.arc(cx, cy, pulse, 0, Math.PI * 2); ctx.stroke();
      if (baby && Math.hypot(cx - baby.x, cy - baby.y) > 75) {
        ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(baby.x, baby.y); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Popped golden pacifier flying out of baby's mouth!
      if (poppedPacifier) {
        ctx.save();
        ctx.translate(poppedPacifier.x, poppedPacifier.y);
        ctx.rotate(poppedPacifier.angle);
        ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 7, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Comic "WAAAH!" speech bubble above crying baby!
      if (baby) {
        const bx = clamp(baby.x, 140, WORLD - 140);
        const by = Math.max(175, baby.y - 108);
        const wobble = Math.sin(animTime * 24) * 3;
        ctx.fillStyle = "#fffef9"; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        roundRect(ctx, bx - 78, by - 28 + wobble, 156, 48, 20); ctx.fill(); ctx.stroke();
        ctx.font = "900 28px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#e84152"; ctx.fillText("WAAAH!!", bx, by + 5 + wobble);
      }

      // Clear cause banner at top so player immediately knows WHAT woke the baby!
      ctx.fillStyle = "rgba(43, 18, 28, 0.92)"; ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 5;
      roundRect(ctx, 130, 118, 540, 56, 18); ctx.fill(); ctx.stroke();
      ctx.font = "900 22px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#ffdf4d";
      ctx.fillText(`WOKEN BY ${lastWakeCause.label}!`, 400, 153);
      ctx.restore();
    }

    if (state === "sunrise" && sunriseInfo) {
      // Warm Morning Sunrise rays & Babysitter Payday Celebration banner!
      const prog = clamp(1 - sunriseTimer / 2.6, 0, 1);
      ctx.save();
      const sunGrad = ctx.createRadialGradient(400, 740, 30, 400, 680, 680);
      sunGrad.addColorStop(0, `rgba(255, 232, 130, ${0.62 * prog})`);
      sunGrad.addColorStop(0.5, `rgba(255, 168, 92, ${0.34 * prog})`);
      sunGrad.addColorStop(1, "rgba(255, 140, 180, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(view.left, view.top, view.right - view.left, view.bottom - view.top);

      // Rotating golden morning sunbeams
      ctx.save();
      ctx.translate(400, 680);
      ctx.rotate(animTime * 0.25);
      ctx.fillStyle = `rgba(255, 240, 160, ${0.16 * prog})`;
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, -780); ctx.lineTo(42, -780); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = "rgba(43, 28, 18, 0.92)"; ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5;
      roundRect(ctx, 115, 112, 570, 90, 22); ctx.fill(); ctx.stroke();
      ctx.textAlign = "center";
      ctx.font = "900 30px 'Trebuchet MS', sans-serif";
      ctx.fillStyle = "#ffdf4d";
      ctx.fillText(`MORNING SUNRISE! NIGHT ${sunriseInfo.nightNum} COMPLETE!`, 400, 152);
      ctx.font = "900 20px 'Trebuchet MS', sans-serif";
      ctx.fillStyle = "#52e5a5";
      ctx.fillText(`BABYSITTER TIP: +${sunriseInfo.nightTip} COINS${sunriseInfo.unlockedHalo ? " · GOLDEN HALO UNLOCKED!" : ""}`, 400, 186);
      ctx.restore();
    }

    if (feverTimer > 0 && state === "playing") {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 223, 77, ${0.5 + 0.35 * Math.sin(animTime * 10)})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(view.left + 7, view.top + 7, (view.right - view.left) - 14, (view.bottom - view.top) - 14);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawPaintedBackground(sx, sy) {
    const img = ART[chapter.bg];
    if (img) {
      const iw = img.naturalWidth || 1280, ih = img.naturalHeight || 720;
      const sc = Math.max((view.cssW + 24) / iw, (view.cssH + 24) / ih);
      const dw = iw * sc, dh = ih * sc;
      const dx = (view.cssW - dw) * 0.5 + sx * 0.5;
      const dy = (view.cssH - dh) * 0.5 + sy * 0.5;
      ctx.drawImage(img, dx, dy, dw, dh);
      // Subtle warm vignette for pop & readability
      const vig = ctx.createRadialGradient(view.cssW * 0.5, view.cssH * 0.48, view.cssW * 0.25, view.cssW * 0.5, view.cssH * 0.5, Math.max(view.cssW, view.cssH) * 0.72);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(14,12,28,0.28)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, view.cssW, view.cssH);

      // Animated golden clock hands right inside Cinderella's painted Midnight Clockface!
      if (chapter.id === "midnight") {
        ctx.save();
        ctx.translate(view.cssW * 0.5 + sx * 0.5, view.cssH * 0.44 + sy * 0.5);
        const r = Math.min(view.cssW, view.cssH) * 0.16;
        const prog = Math.min(1, shushed / Math.max(1, chapter.quota));
        const minA = -Math.PI / 2 - (1 - prog) * Math.PI * 1.4;
        const hrA = -Math.PI / 2 - (1 - prog) * 0.45;
        ctx.strokeStyle = INK; ctx.lineCap = "round";
        ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hrA) * r * 0.65, Math.sin(hrA) * r * 0.65); ctx.stroke();
        ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * r, Math.sin(minA) * r); ctx.stroke();
        ctx.strokeStyle = "#ffdf4d";
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hrA) * r * 0.65, Math.sin(hrA) * r * 0.65); ctx.stroke();
        ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * r, Math.sin(minA) * r); ctx.stroke();
        ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#192447";
      ctx.fillRect(0, 0, view.cssW, view.cssH);
    }
  }

  function drawMythicBackdropDecor() {
    if (!chapter) return;
    ctx.save();
    if (chapter.mode === "christmas") {
      // Unmistakable falling crystalline Snowflakes + soft drifting snow flurries & warm hearth embers over the painted Christmas Hearth!
      for (let i = 0; i < 36; i++) {
        const fx = ((i * 89 + Math.sin(animTime * (0.75 + (i % 3) * 0.25) + i * 1.9) * 38) % 760) + 20;
        const fy = ((animTime * (28 + (i % 5) * 11) + i * 53) % 690) + 55;
        const isCrystal = (i % 3 === 0);
        ctx.save();
        ctx.translate(fx, fy);
        if (isCrystal) {
          ctx.rotate(animTime * (0.6 + (i % 2) * 0.5) + i);
          const sr = 5.5 + (i % 3) * 2.2;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
          ctx.lineWidth = 2.0; ctx.lineCap = "round";
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * -sr, Math.sin(ang) * -sr);
            ctx.lineTo(Math.cos(ang) * sr, Math.sin(ang) * sr);
            ctx.stroke();
          }
          ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, 2.0, 0, Math.PI * 2); ctx.fill();
        } else {
          const fr = 2.6 + (i % 3) * 1.8;
          ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
          ctx.beginPath(); ctx.arc(0, 0, fr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      // Subtle warm golden embers rising near the fireplace hearth on the right
      for (let i = 0; i < 6; i++) {
        const ex = 640 + Math.sin(animTime * 1.8 + i * 2.1) * 34;
        const ey = 640 - ((animTime * (26 + (i % 3) * 9) + i * 44) % 190);
        const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 7.5);
        eg.addColorStop(0, "rgba(255, 232, 130, 0.72)");
        eg.addColorStop(1, "rgba(255, 140, 40, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(ex, ey, 7.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (chapter.mode === "pea") {
      // Princess & the Pea: Ornate Royal Velvet Bed Canopy & Golden Princess Crown overhead!
      ctx.fillStyle = "#c41e3a"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(255, 118); ctx.quadraticCurveTo(400, 96, 545, 118); ctx.lineTo(525, 148); ctx.quadraticCurveTo(400, 134, 275, 148); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.moveTo(378, 122); ctx.lineTo(374, 100); ctx.lineTo(390, 110); ctx.lineTo(400, 94); ctx.lineTo(410, 110); ctx.lineTo(426, 100); ctx.lineTo(422, 122); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (chapter.mode === "beanstalk") {
      // Giant's Cloud Table: Giant Boot Shadow dropping during FEE-FI-FO stomp warning!
      if (giantWarning > 0) {
        ctx.save();
        ctx.globalAlpha = 0.25 + giantWarning * 0.45;
        ctx.fillStyle = "#1b1429";
        const bw = 120 + giantWarning * 110;
        ctx.beginPath(); ctx.ellipse(400, 505, bw, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (chapter.mode === "midnight") {
      // Cinderella's Midnight Clocktower: Animated gleaming Golden Clock Hands ticking dramatically toward 12:00!
      const prog = clamp(shushed / Math.max(1, chapter.quota), 0, 1);
      const cx = 400, cy = 328;
      // Minute hand sweeps from 11:35 (-150 deg) smoothly up to 12:00 (-90 deg)!
      const minAng = -Math.PI * 0.5 - (1 - prog) * 1.45 + Math.sin(animTime * 4) * 0.015;
      const hrAng = -Math.PI * 0.5 - (1 - prog) * 0.14;
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hrAng) * 58, cy + Math.sin(hrAng) * 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 86, cy + Math.sin(minAng) * 86); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hrAng) * 58, cy + Math.sin(hrAng) * 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 86, cy + Math.sin(minAng) * 86); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (chapter.mode === "gingerbread") {
      // Hansel & Gretel: Giant swirling Peppermint Lollipops framing the candy cottage!
      for (const [lx, col] of [[92, "#ff4757"], [708, "#52e5a5"]]) {
        ctx.strokeStyle = INK; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(lx, 710); ctx.lineTo(lx, 560); ctx.stroke();
        ctx.strokeStyle = "#fffef9"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(lx, 710); ctx.lineTo(lx, 560); ctx.stroke();
        ctx.fillStyle = "#fffef9"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(lx, 535, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(lx, 535, 22, 0, Math.PI * 1.45); ctx.stroke();
        ctx.beginPath(); ctx.arc(lx, 535, 11, Math.PI * 0.5, Math.PI * 1.9); ctx.stroke();
      }
    } else if (chapter.mode === "rapunzel") {
      // Rapunzel's Tower: Warm glowing Royal Sky Lanterns gently floating upward into the night sky!
      for (let i = 0; i < 7; i++) {
        const lx = 115 + i * 95 + Math.sin(animTime * 0.9 + i * 1.7) * 18;
        const ly = 720 - ((animTime * (22 + (i % 3) * 8) + i * 115) % 620);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = "rgba(255, 210, 90, 0.35)";
        ctx.beginPath(); ctx.arc(lx, ly, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffbe3b"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        roundRect(ctx, lx - 9, ly - 12, 18, 22, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff7b2"; ctx.beginPath(); ctx.arc(lx, ly + 1, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (chapter.mode === "piper") {
      // Pied Piper's Village: Enchanted golden musical-note ribbon winding across the twilight sky!
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = 60 + t * 680;
        const y = 215 + Math.sin(t * 9 - animTime * 2.5) * 26;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const nx = 140 + i * 130;
        const ny = 215 + Math.sin(((nx - 60) / 680) * 9 - animTime * 2.5) * 26;
        ctx.fillStyle = "#ffdf4d";
        ctx.beginPath(); ctx.arc(nx, ny, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(nx + 4, ny - 18, 3, 18);
      }
    } else if (chapter.mode === "mermaid") {
      // Mermaid's Undersea Kingdom: Rising glowing sea-bubbles & gentle coral silhouettes!
      for (let i = 0; i < 9; i++) {
        const bx = 95 + i * 78 + Math.sin(animTime * 1.4 + i) * 16;
        const by = 720 - ((animTime * (34 + (i % 3) * 10) + i * 85) % 620);
        const br = 7 + (i % 3) * 4;
        ctx.fillStyle = "rgba(180, 245, 255, 0.25)"; ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (chapter.mode === "briar") {
      // Sleeping Beauty's Spire: 3 Twinkling Pastel Fairy Godmother Orbs (Pink, Green, Blue) dancing in orbit!
      const fairies = [
        { col: "#ff85c0", ph: 0 },
        { col: "#52e5a5", ph: 2.1 },
        { col: "#70d6ff", ph: 4.2 }
      ];
      for (const f of fairies) {
        const fx = 400 + Math.cos(animTime * 1.15 + f.ph) * 255;
        const fy = 265 + Math.sin(animTime * 1.85 + f.ph) * 65;
        ctx.fillStyle = f.col; ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.arc(fx, fy, 18, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.92; ctx.fillStyle = "#fffef9";
        drawMiniStar(fx, fy, 7.5);
      }
    } else if (chapter.mode === "bears") {
      // Three Bears' Cabin iconography: Framed Bear Family Portraits above the hearth + Three Quilted Bear Beds!
      const portraits = [
        { x: 288, y: 205, r: 26, col: "#7c4a26", label: "PAPA" },
        { x: 400, y: 185, r: 24, col: "#a46334", label: "MAMA" },
        { x: 512, y: 205, r: 20, col: "#c98448", label: "BABY" }
      ];
      for (const p of portraits) {
        ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff5dc";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1, 0, Math.PI * 2); ctx.fill();
        // Cute bear ears & face inside oval frame
        ctx.fillStyle = p.col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x - p.r * 0.55, p.y - p.r * 0.55, p.r * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x + p.r * 0.55, p.y - p.r * 0.55, p.r * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f4d0a4";
        ctx.beginPath(); ctx.ellipse(p.x, p.y + p.r * 0.18, p.r * 0.34, p.r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(p.x - p.r * 0.22, p.y - p.r * 0.08, 2.5, 0, Math.PI * 2); ctx.arc(p.x + p.r * 0.22, p.y - p.r * 0.08, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y + p.r * 0.1, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // Three cozy Bear Chairs tucked along the cabin floor in Big / Medium / Small sizes!
      const chairs = [
        { x: 96,  y: 665, s: 1.08, col: "#e74c3c" },
        { x: 400, y: 672, s: 0.90, col: "#3498db" },
        { x: 704, y: 680, s: 0.72, col: "#ffbe3b" }
      ];
      for (const ch of chairs) {
        ctx.save();
        ctx.translate(ch.x, ch.y);
        ctx.scale(ch.s, ch.s);
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillStyle = "#8c5228";
        roundRect(ctx, -28, -56, 56, 36, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ch.col;
        roundRect(ctx, -30, -24, 60, 14, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#6b3c1b";
        ctx.fillRect(-24, -10, 9, 32); ctx.strokeRect(-24, -10, 9, 32);
        ctx.fillRect(15, -10, 9, 32); ctx.strokeRect(15, -10, 9, 32);
        ctx.restore();
      }
    } else if (chapter.mode === "sinbad") {
      // Animated curling purple Kraken tentacles peeking from the waves behind Sinbad's ship!
      for (const [bx, dir, ph] of [[78, 1, 0], [722, -1, 1.9]]) {
        const sway = Math.sin(animTime * 2.2 + ph) * 22;
        ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(bx, 740); ctx.bezierCurveTo(bx + dir * 20, 620, bx + dir * 60 + sway, 560, bx + dir * 24 + sway * 1.2, 505); ctx.stroke();
        ctx.strokeStyle = "#8c52ff"; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(bx, 740); ctx.bezierCurveTo(bx + dir * 20, 620, bx + dir * 60 + sway, 560, bx + dir * 24 + sway * 1.2, 505); ctx.stroke();
        ctx.fillStyle = "#d9b8ff";
        for (let t = 0.25; t <= 0.85; t += 0.2) {
          const sx = bx + dir * 32 * t + sway * t * 0.8;
          const sy = 710 - t * 185;
          ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (chapter.mode === "olympus") {
      // Glowing Golden Parthenon Temple Pediment & Radiant Starlight Winged Pegasus soaring across Olympus!
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(140, 142); ctx.lineTo(400, 82); ctx.lineTo(660, 142); ctx.closePath(); ctx.stroke();
      // Soaring Constellation Winged Pegasus gliding peacefully across the starry sky!
      const px = ((animTime * 38) % 960) - 80;
      const py = 215 + Math.sin(animTime * 2.0) * 18;
      const flap = Math.sin(animTime * 6.5) * 16;
      ctx.save();
      ctx.translate(px, py);
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = "rgba(255, 245, 196, 0.55)";
      ctx.strokeStyle = "#fff8c4"; ctx.lineWidth = 2.6;
      // Wings
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-24, -42 + flap, -46, -16 + flap); ctx.quadraticCurveTo(-18, 2, -4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Sleek galloping horse silhouette
      ctx.beginPath(); ctx.ellipse(0, 4, 24, 11, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(30, -18); ctx.lineTo(38, -12); ctx.lineTo(24, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      drawMiniStar(-18, -14 + flap * 0.5, 5);
      drawMiniStar(28, -16, 4.5);
      ctx.restore();
    } else if (chapter.mode === "viking") {
      // Shimmering Rainbow Bifrost Bridge arching grandly across the Northern Lights fjord sky!
      const colors = ["rgba(255,95,126,0.34)", "rgba(255,190,59,0.34)", "rgba(82,229,165,0.36)", "rgba(84,210,255,0.38)", "rgba(165,94,234,0.36)"];
      for (let i = 0; i < colors.length; i++) {
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(400, 650, 415 - i * 11, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    } else if (chapter.mode === "pagoda") {
      // Radiant Golden Celestial Dragon undulating serenely through the starry mountain sky!
      ctx.globalAlpha = 0.52;
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 14; ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const dx = 110 + t * 580;
        const dy = 215 + Math.sin(t * 7.2 - animTime * 2.4) * 34;
        if (i === 0) ctx.moveTo(dx, dy);
        else ctx.lineTo(dx, dy);
      }
      ctx.stroke();
      ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const dx = 110 + t * 580;
        const dy = 215 + Math.sin(t * 7.2 - animTime * 2.4) * 34;
        if (i === 0) ctx.moveTo(dx, dy);
        else ctx.lineTo(dx, dy);
      }
      ctx.stroke();
      // Dragon head with glowing golden whiskers at right tip
      const hx = 695, hy = 215 + Math.sin(7.2 - animTime * 2.4) * 34;
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(hx, hy, 18, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(hx + 6, hy - 3, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbientMagic() {
    ctx.save();
    if (chapter.mode === "mermaid") {
      // Buoyant rising underwater lagoon bubbles!
      for (let i = 0; i < 12; i++) {
        const bx = 70 + ((i * 119) % 660) + Math.sin(animTime * 1.8 + i) * 18;
        const by = WORLD - (((animTime * (45 + (i % 4) * 14) + i * 95) % 720));
        const r = 5 + (i % 4) * 3;
        ctx.strokeStyle = "rgba(190, 245, 255, 0.58)";
        ctx.fillStyle = "rgba(190, 245, 255, 0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }
    for (let i = 0; i < 10; i++) {
      const fx = 90 + ((i * 113) % 620) + Math.sin(animTime * 1.3 + i * 1.7) * 34;
      const fy = 150 + ((i * 83) % 480) + Math.cos(animTime * 1.6 + i) * 24;
      const a = 0.28 + 0.42 * Math.sin(animTime * 3.2 + i);
      ctx.fillStyle = chapter.mode === "briar"
        ? `rgba(255, 143, 185, ${a + 0.15})`
        : `rgba(255, 242, 155, ${a})`;
      ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPlatform(pl) {
    ctx.save();
    ctx.translate(pl.cx, pl.cy);
    ctx.rotate(pl.angle);
    const hw = pl.w * 0.5, hh = pl.h * 0.5;
    ctx.strokeStyle = INK; ctx.lineWidth = 5;

    if (pl.kind === "sleigh_cradle") {
      // Painterly Plush Royal Christmas Sleigh Cradle combining our illustrated pillow cushion + rich gilded sleigh craft!
      // Soft grounding shadow beneath the sleigh
      ctx.fillStyle = "rgba(18, 10, 26, 0.34)";
      ctx.beginPath(); ctx.ellipse(0, hh + 24, hw + 18, 12, 0, 0, Math.PI * 2); ctx.fill();

      // Ornate gilded gold sleigh runners with curved scroll tip & warm highlight
      ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-hw - 12, hh + 16); ctx.lineTo(hw + 10, hh + 16);
      ctx.bezierCurveTo(hw + 38, hh + 16, hw + 42, hh - 18, hw + 18, hh - 16);
      ctx.stroke();
      const rg = ctx.createLinearGradient(-hw, hh + 16, hw + 30, hh - 14);
      rg.addColorStop(0, "#d4941a"); rg.addColorStop(0.5, "#fff0a6"); rg.addColorStop(1, "#e5a624");
      ctx.strokeStyle = rg; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-hw - 12, hh + 16); ctx.lineTo(hw + 10, hh + 16);
      ctx.bezierCurveTo(hw + 38, hh + 16, hw + 42, hh - 18, hw + 18, hh - 16);
      ctx.stroke();
      // Decorative scrolled runner struts
      for (const sx of [-hw + 44, hw - 44]) {
        ctx.strokeStyle = INK; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(sx, hh - 4); ctx.quadraticCurveTo(sx - 6, hh + 6, sx - 8, hh + 15); ctx.stroke();
        ctx.strokeStyle = "#f9ca24"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(sx, hh - 4); ctx.quadraticCurveTo(sx - 6, hh + 6, sx - 8, hh + 15); ctx.stroke();
      }

      // Real painted Royal Pillow nestled cozily inside the sleigh back so baby rests on plush illustrated art!
      if (ART.sprite_pillow) {
        ctx.drawImage(ART.sprite_pillow, -hw + 8, -hh - 44, pl.w - 16, 76);
      }

      // Deeply shaded curved ruby-velvet sleigh cradle hull wrapping warmly in front of the pillow
      ctx.strokeStyle = INK; ctx.lineWidth = 4.8; ctx.lineJoin = "round";
      const sg = ctx.createLinearGradient(0, -hh - 26, 0, hh + 8);
      sg.addColorStop(0, "#e63946"); sg.addColorStop(0.42, "#b5172a"); sg.addColorStop(1, "#5c0916");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-hw - 16, -hh - 28);
      ctx.bezierCurveTo(-hw - 4, -hh - 2, -hw + 22, -hh + 2, -hw + 52, -hh + 2);
      ctx.lineTo(hw - 44, -hh + 2);
      ctx.bezierCurveTo(hw - 12, -hh + 2, hw + 12, -hh - 6, hw + 20, -hh - 22);
      ctx.bezierCurveTo(hw + 14, hh + 8, hw - 16, hh + 8, hw - 40, hh + 8);
      ctx.lineTo(-hw + 36, hh + 8);
      ctx.bezierCurveTo(-hw - 4, hh + 8, -hw - 20, hh - 4, -hw - 16, -hh - 28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Glossy top gold filigree border & scroll accents along the sleigh curve
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.8; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-hw - 10, -hh - 20);
      ctx.bezierCurveTo(-hw, -hh + 4, -hw + 26, -hh + 7, -hw + 52, -hh + 7);
      ctx.lineTo(hw - 44, -hh + 7);
      ctx.bezierCurveTo(hw - 16, -hh + 7, hw + 6, -hh, hw + 15, -hh - 16);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 232, 145, 0.72)"; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-hw + 34, 10); ctx.quadraticCurveTo(0, 16, hw - 34, 10); ctx.stroke();

      // Shaded painterly holly sprig & gleaming gold sleigh bells centered on the sleigh side
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      const hlg = ctx.createLinearGradient(-18, 0, 18, 12);
      hlg.addColorStop(0, "#38b068"); hlg.addColorStop(1, "#165c32");
      ctx.fillStyle = hlg;
      ctx.beginPath(); ctx.ellipse(-13, 6, 13, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(13, 6, 13, 6, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff3b5c";
      ctx.beginPath(); ctx.arc(0, 5, 5, 0, Math.PI * 2); ctx.arc(-5.5, 9, 4, 0, Math.PI * 2); ctx.arc(5.5, 9, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath(); ctx.arc(-1.5, 3.5, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (pl.kind === "bough") {
      if (ART.sprite_bough) {
        // Illustrated Pixar-storybook mossy oak bough & carved wooden baby cradle!
        ctx.drawImage(ART.sprite_bough, -245, -72, 490, 129);
      } else {
        const g = ctx.createLinearGradient(0, -hh, 0, hh + 12);
        g.addColorStop(0, "#9b643d"); g.addColorStop(1, "#5c3820");
        ctx.fillStyle = g;
        roundRect(ctx, -hw - 190, -hh + 4, pl.w + 205, pl.h + 6, 15); ctx.fill(); ctx.stroke();
        const cg = ctx.createLinearGradient(0, -hh - 24, 0, 8);
        cg.addColorStop(0, "#f5c07a"); cg.addColorStop(1, "#b8763a");
        ctx.fillStyle = cg;
        roundRect(ctx, -hw * 0.68, -hh - 20, pl.w * 1.36, 30, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#38b068";
        ctx.beginPath(); ctx.ellipse(hw + 14, -4, 24, 12, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (pl.kind === "mattresses") {
      const colors = [
        ["#ff8fa3", "#d64161"], ["#8ec5ff", "#3b82f6"], ["#ffe57f", "#e0a800"],
        ["#c4b5fd", "#7c3aed"], ["#6ee7b7", "#10b981"], ["#fdba74", "#ea580c"]
      ];
      for (let i = 0; i < 6; i++) {
        const sway = Math.sin(animTime * 2 + i * 0.6) * (6 - i) * 1.4;
        const my = -hh + i * 41;
        const mg = ctx.createLinearGradient(0, my, 0, my + 39);
        mg.addColorStop(0, colors[i][0]); mg.addColorStop(1, colors[i][1]);
        roundRect(ctx, -hw + sway, my, pl.w, 39, 15);
        ctx.fillStyle = mg; ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath(); ctx.arc(sway - 55, my + 19.5, 4.5, 0, Math.PI * 2); ctx.arc(sway + 55, my + 19.5, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      // Iconic Glowing Green Pea squished right underneath the bottom mattress!
      const peaGlow = 18 + Math.sin(animTime * 5) * 4;
      ctx.fillStyle = "rgba(46, 213, 115, 0.45)";
      ctx.beginPath(); ctx.arc(0, -hh + 6 * 41 + 4, peaGlow, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2ed573"; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -hh + 6 * 41 + 4, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b8ffcf"; ctx.beginPath(); ctx.arc(-3.5, -hh + 6 * 41 + 1, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (pl.kind === "bear_table" || pl.kind === "giant_table") {
      const legW = pl.kind === "giant_table" ? 38 : 24;
      ctx.fillStyle = "#6b4126";
      ctx.fillRect(-hw + 26, hh, legW, chapter.floorY - pl.cy - hh);
      ctx.strokeRect(-hw + 26, hh, legW, chapter.floorY - pl.cy - hh);
      ctx.fillRect(hw - 26 - legW, hh, legW, chapter.floorY - pl.cy - hh);
      ctx.strokeRect(hw - 26 - legW, hh, legW, chapter.floorY - pl.cy - hh);
      const tg = ctx.createLinearGradient(0, -hh, 0, hh);
      tg.addColorStop(0, "#e2a669"); tg.addColorStop(1, "#9a5d2c");
      roundRect(ctx, -hw, -hh, pl.w, pl.h + 4, 10);
      ctx.fillStyle = tg; ctx.fill(); ctx.stroke();
      // Giant's Cloud Table: Giant Bag of Gold Coins + Gleaming Golden Egg resting at the ends of the table!
      if (pl.kind === "giant_table") {
        // Overflowing leather sack of Giant Gold on left
        ctx.fillStyle = "#c8864c"; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.ellipse(-hw + 44, -hh - 16, 22, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffdf4d";
        ctx.beginPath(); ctx.arc(-hw + 38, -hh - 32, 6, 0, Math.PI * 2); ctx.arc(-hw + 50, -hh - 31, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Giant Golden Egg gleaming on right
        ctx.fillStyle = "#ffdf4d";
        ctx.beginPath(); ctx.ellipse(hw - 42, -hh - 16, 15, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffbe0"; ctx.beginPath(); ctx.ellipse(hw - 47, -hh - 22, 4, 7, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      // Three Bears' Cabin: Red-and-white gingham runner + Big / Medium / Small Steaming Porridge Bowls!
      if (pl.kind === "bear_table") {
        ctx.fillStyle = "#ff4757";
        roundRect(ctx, -hw + 14, -hh + 3, pl.w - 28, 12, 5); ctx.fill();
        ctx.fillStyle = "#fffef9";
        for (let gx = -hw + 22; gx < hw - 22; gx += 26) ctx.fillRect(gx, -hh + 3, 12, 12);
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        roundRect(ctx, -hw + 14, -hh + 3, pl.w - 28, 12, 5); ctx.stroke();
        const bowls = pl.cx < 400
          ? [{ x: -64, r: 22, col: "#e74c3c" }]
          : [{ x: -46, r: 17, col: "#3498db" }, { x: 58, r: 13, col: "#ffdf4d" }];
        for (const bw of bowls) {
          // Rising cozy porridge steam curls
          const sw = Math.sin(animTime * 4 + bw.x) * 4;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)"; ctx.lineWidth = 3; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(bw.x - 5, -hh - bw.r * 0.7); ctx.quadraticCurveTo(bw.x - 8 + sw, -hh - bw.r * 1.4, bw.x - 3, -hh - bw.r * 2.0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bw.x + 5, -hh - bw.r * 0.6); ctx.quadraticCurveTo(bw.x + 8 - sw, -hh - bw.r * 1.3, bw.x + 4, -hh - bw.r * 1.85); ctx.stroke();
          // Wooden spoon sticking out
          ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(bw.x + 4, -hh - 8); ctx.lineTo(bw.x + bw.r * 0.85, -hh - bw.r * 1.15); ctx.stroke();
          ctx.strokeStyle = "#d99b52"; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(bw.x + 4, -hh - 8); ctx.lineTo(bw.x + bw.r * 0.85, -hh - bw.r * 1.15); ctx.stroke();
          // Porridge bowl & creamy oat top
          ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.fillStyle = bw.col;
          ctx.beginPath(); ctx.arc(bw.x, -hh - bw.r * 0.55, bw.r, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff5d6";
          ctx.beginPath(); ctx.ellipse(bw.x, -hh - bw.r * 0.55, bw.r, bw.r * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    } else if (pl.kind === "pendulum") {
      ctx.strokeStyle = "#f9ca24"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, -390); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      const vg = ctx.createLinearGradient(0, -hh, 0, hh);
      vg.addColorStop(0, "#e84a5f"); vg.addColorStop(1, "#8c1d35");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 16);
      ctx.fillStyle = vg; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(-hw + 14, 0, 8, 0, Math.PI * 2); ctx.arc(hw - 14, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (pl.kind === "gingerbread_roof") {
      // Candy-frosted gingerbread roof beam with peppermint buttons & scalloped icing!
      const gg = ctx.createLinearGradient(0, -hh, 0, hh);
      gg.addColorStop(0, "#d48844"); gg.addColorStop(1, "#8f4e1c");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 14);
      ctx.fillStyle = gg; ctx.fill(); ctx.stroke();
      // White sugar icing drips along top
      ctx.fillStyle = "#fffef9";
      ctx.beginPath();
      ctx.moveTo(-hw + 8, -hh);
      ctx.lineTo(hw - 8, -hh);
      for (let x = hw - 18; x >= -hw + 18; x -= 34) {
        ctx.quadraticCurveTo(x + 9, -hh + 22, x - 8, -hh + 8);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Peppermint candy studs
      for (const px of [-hw + 30, 0, hw - 30]) {
        ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(px, 4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px, 4, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pl.kind === "rapunzel_braid") {
      // Twin gleaming golden hair braids descending from the tower above!
      for (const bx of [-hw + 32, hw - 32]) {
        ctx.strokeStyle = INK; ctx.lineWidth = 17;
        ctx.beginPath(); ctx.moveTo(bx, -hh); ctx.lineTo(bx, -420); ctx.stroke();
        ctx.strokeStyle = "#ffd32a"; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(bx, -hh); ctx.lineTo(bx, -420); ctx.stroke();
        ctx.strokeStyle = "#e1a300"; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(bx, -hh); ctx.lineTo(bx, -420); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      const bg = ctx.createLinearGradient(0, -hh, 0, hh);
      bg.addColorStop(0, "#ffe46b"); bg.addColorStop(1, "#d99816");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 14);
      ctx.fillStyle = bg; ctx.fill(); ctx.stroke();
      // Pink floral blossoms tucked into the braid!
      for (const fx of [-hw + 32, 0, hw - 32]) {
        ctx.fillStyle = "#ff85c0"; ctx.beginPath(); ctx.arc(fx, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff5b8"; ctx.beginPath(); ctx.arc(fx, 0, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pl.kind === "piper_bridge") {
      // Enchanted cobblestone village bridge with arched stone piers!
      ctx.fillStyle = "#7f8c9a";
      ctx.fillRect(-hw + 34, hh - 4, 44, chapter.floorY - pl.cy - hh + 8);
      ctx.strokeRect(-hw + 34, hh - 4, 44, chapter.floorY - pl.cy - hh + 8);
      ctx.fillRect(hw - 78, hh - 4, 44, chapter.floorY - pl.cy - hh + 8);
      ctx.strokeRect(hw - 78, hh - 4, 44, chapter.floorY - pl.cy - hh + 8);
      const sg = ctx.createLinearGradient(0, -hh, 0, hh);
      sg.addColorStop(0, "#d2dae2"); sg.addColorStop(1, "#808e9b");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 10);
      ctx.fillStyle = sg; ctx.fill(); ctx.stroke();
      for (let x = -hw + 40; x < hw - 20; x += 52) {
        ctx.strokeStyle = "rgba(43,33,30,0.45)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, -hh + 3); ctx.lineTo(x, hh - 3); ctx.stroke();
      }
    } else if (pl.kind === "pearl_shell") {
      // Shimmering giant pink & mother-of-pearl clam cradle!
      const pg = ctx.createLinearGradient(0, -hh - 12, 0, hh + 12);
      pg.addColorStop(0, "#ffe0f0"); pg.addColorStop(0.5, "#ff99c8"); pg.addColorStop(1, "#c44569");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-hw, -hh + 4);
      ctx.quadraticCurveTo(0, -hh - 16, hw, -hh + 4);
      ctx.quadraticCurveTo(hw - 20, hh + 24, 0, hh + 22);
      ctx.quadraticCurveTo(-hw + 20, hh + 24, -hw, -hh + 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pearlescent flutes & glowing pearls
      for (const px of [-68, 0, 68]) {
        ctx.fillStyle = "#fffef9"; ctx.beginPath(); ctx.arc(px, 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (pl.kind === "magic_carpet") {
      // Ornate Aladdin flying crimson-and-gold magic carpet with fluttering corner tassels!
      const cg = ctx.createLinearGradient(-hw, 0, hw, 0);
      cg.addColorStop(0, "#b71540"); cg.addColorStop(0.5, "#eb2f06"); cg.addColorStop(1, "#b71540");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 10);
      ctx.fillStyle = cg; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4;
      roundRect(ctx, -hw + 10, -hh + 6, pl.w - 20, pl.h - 12, 5); ctx.stroke();
      // Fluttering gold tassels at both ends
      const wave = Math.sin(animTime * 9) * 6;
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = "#ffdf4d";
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.arc(side * (hw + 10), 4 + wave * side, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (pl.kind === "briar_bed") {
      // Levitating enchanted Royal Rose-Canopy Bed with golden fairy aura!
      ctx.fillStyle = "rgba(255, 223, 77, 0.25)";
      ctx.beginPath(); ctx.ellipse(0, 6, hw + 22, hh + 14, 0, 0, Math.PI * 2); ctx.fill();
      const rg = ctx.createLinearGradient(0, -hh, 0, hh);
      rg.addColorStop(0, "#fff0f6"); rg.addColorStop(0.55, "#ff85b3"); rg.addColorStop(1, "#9c1f52");
      roundRect(ctx, -hw, -hh, pl.w, pl.h + 4, 14);
      ctx.fillStyle = rg; ctx.fill(); ctx.stroke();
      // Golden royal headboard posts & blooming roses
      ctx.fillStyle = "#ffdf4d";
      roundRect(ctx, -hw - 6, -hh - 18, 18, pl.h + 24, 7); ctx.fill(); ctx.stroke();
      roundRect(ctx, hw - 12, -hh - 18, 18, pl.h + 24, 7); ctx.fill(); ctx.stroke();
      for (const rx of [-hw + 3, hw - 3, 0]) {
        ctx.fillStyle = "#ff3b5c"; ctx.beginPath(); ctx.arc(rx, -hh - 6, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (pl.kind === "hollow_bridge") {
      // Sleepy Hollow rocking harvest pumpkin-wagon carriage with spoked wheels & glowing jack-o'-lanterns!
      ctx.fillStyle = "#5c361e";
      for (const wx of [-hw + 44, hw - 44]) {
        ctx.beginPath(); ctx.arc(wx, hh + 12, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(wx, hh + 12, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        for (let a = 0; a < Math.PI; a += Math.PI / 3) {
          ctx.beginPath();
          ctx.moveTo(wx + Math.cos(a + animTime * 2) * 18, hh + 12 + Math.sin(a + animTime * 2) * 18);
          ctx.lineTo(wx - Math.cos(a + animTime * 2) * 18, hh + 12 - Math.sin(a + animTime * 2) * 18);
          ctx.stroke();
        }
        ctx.fillStyle = "#5c361e";
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      const bg = ctx.createLinearGradient(0, -hh, 0, hh);
      bg.addColorStop(0, "#a86c3e"); bg.addColorStop(1, "#543018");
      roundRect(ctx, -hw, -hh, pl.w, pl.h + 4, 12);
      ctx.fillStyle = bg; ctx.fill(); ctx.stroke();
      // Glowing carved Jack-o'-Lantern carriage lamps at each end!
      for (const lx of [-hw + 14, hw - 14]) {
        ctx.fillStyle = "#ff8c24";
        ctx.beginPath(); ctx.ellipse(lx, -hh - 10, 14, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#38b068"; ctx.fillRect(lx - 2.5, -hh - 24, 5, 6);
        ctx.fillStyle = "#fff7a8";
        ctx.beginPath(); ctx.arc(lx - 4, -hh - 12, 2.3, 0, Math.PI * 2); ctx.arc(lx + 4, -hh - 12, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(lx, -hh - 8, 5, 0.2, Math.PI - 0.2); ctx.fill();
      }
    } else if (pl.kind === "sinbad_deck") {
      // Carved Arabian Nights golden-wood ship deck & curved gilded railings!
      const sg = ctx.createLinearGradient(0, -hh, 0, hh + 8);
      sg.addColorStop(0, "#e5a958"); sg.addColorStop(0.55, "#a66324"); sg.addColorStop(1, "#5c3312");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-hw - 12, -hh); ctx.lineTo(hw + 12, -hh);
      ctx.quadraticCurveTo(hw - 16, hh + 14, 0, hh + 14);
      ctx.quadraticCurveTo(-hw + 16, hh + 14, -hw - 12, -hh);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-hw + 12, 0); ctx.lineTo(hw - 12, 0); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      for (const lx of [-hw + 6, hw - 6]) {
        ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(lx, -hh - 8, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (pl.kind === "marble_crib") {
      // Mount Olympus: Apollo's Winged Golden Sun-Chariot Cradle with fluttering Pegasus wings!
      const flap = Math.sin(animTime * 6.5) * 0.22;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.translate(hw - 4, -2);
        ctx.rotate(-0.18 + flap);
        ctx.fillStyle = "#fffef9"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.bezierCurveTo(18, -38, 62, -40, 56, -12);
        ctx.bezierCurveTo(44, 2, 22, 6, 0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4, 6); ctx.bezierCurveTo(22, 2, 46, 12, 34, 22);
        ctx.bezierCurveTo(20, 24, 10, 16, 0, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Golden spoked chariot wheels
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      for (const wx of [-hw + 44, hw - 44]) {
        ctx.beginPath(); ctx.arc(wx, hh + 10, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffef8"; ctx.beginPath(); ctx.arc(wx, hh + 10, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffdf4d";
      }
      // Fluted ivory & gleaming gold Greek chariot body
      const mg = ctx.createLinearGradient(0, -hh, 0, hh);
      mg.addColorStop(0, "#fff8c4"); mg.addColorStop(0.5, "#ffdf4d"); mg.addColorStop(1, "#c78b00");
      roundRect(ctx, -hw, -hh, pl.w, pl.h + 2, 12);
      ctx.fillStyle = mg; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef8";
      roundRect(ctx, -hw + 14, -hh + 5, pl.w - 28, pl.h - 8, 6); ctx.fill(); ctx.stroke();
      // Central golden Zeus bolt crest
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(-6, 1); ctx.lineTo(1, 1); ctx.lineTo(-3, 11); ctx.lineTo(7, -1); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (pl.kind === "viking_boat") {
      // Thor's Dragon-Headed Viking Longship with carved golden dragon figurehead prow & Norse shields!
      const vg = ctx.createLinearGradient(0, -hh, 0, hh + 12);
      vg.addColorStop(0, "#c8864c"); vg.addColorStop(1, "#58361c");
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(-hw - 18, -hh - 14); ctx.quadraticCurveTo(-hw, -hh + 6, -hw + 12, -hh);
      ctx.lineTo(hw - 12, -hh); ctx.quadraticCurveTo(hw, -hh + 6, hw + 22, -hh - 26);
      ctx.quadraticCurveTo(hw + 14, hh + 16, 0, hh + 16);
      ctx.quadraticCurveTo(-hw + 8, hh + 16, -hw - 18, -hh - 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Carved golden Dragon Figurehead on right prow!
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath();
      ctx.moveTo(hw + 10, -hh - 18); ctx.quadraticCurveTo(hw + 32, -hh - 36, hw + 44, -hh - 20);
      ctx.quadraticCurveTo(hw + 34, -hh - 10, hw + 24, -hh - 12); ctx.quadraticCurveTo(hw + 20, -hh - 4, hw + 8, -hh - 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(hw + 28, -hh - 22, 3.2, 0, Math.PI * 2); ctx.fill();
      // Round painted Viking shields
      const shieldCols = ["#ff5252", "#54a0ff", "#ffdf4d", "#52e5a5"];
      for (let i = 0; i < 4; i++) {
        const sx = -hw + 48 + i * ((pl.w - 96) / 3);
        ctx.fillStyle = shieldCols[i]; ctx.beginPath(); ctx.arc(sx, 2, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffef9"; ctx.beginPath(); ctx.arc(sx, 2, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pl.kind === "camelot_shield") {
      // Enchanted King Arthur's Round Table with glowing azure runes, golden compass trim & floating Holy Grail aura!
      ctx.fillStyle = "rgba(123, 228, 255, 0.26)";
      ctx.beginPath(); ctx.ellipse(0, 8, hw + 22, hh + 14, 0, 0, Math.PI * 2); ctx.fill();
      // Carved stone base column
      ctx.fillStyle = "#596275";
      roundRect(ctx, -34, hh - 4, 68, 30, 8); ctx.fill(); ctx.stroke();
      // Rich curved royal oak & crimson-gold Round Table slab
      const cg = ctx.createLinearGradient(0, -hh, 0, hh);
      cg.addColorStop(0, "#d49a52"); cg.addColorStop(0.55, "#8f5320"); cg.addColorStop(1, "#522b0e");
      roundRect(ctx, -hw, -hh, pl.w, pl.h + 4, 15);
      ctx.fillStyle = cg; ctx.fill(); ctx.stroke();
      // Royal crimson runner & gilded Arthurian trim
      ctx.fillStyle = "#c41e3a";
      roundRect(ctx, -hw + 14, -hh + 4, pl.w - 28, pl.h - 4, 8); ctx.fill();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4;
      roundRect(ctx, -hw + 12, -hh + 3, pl.w - 24, pl.h - 2, 9); ctx.stroke();
      // Glowing azure magic runes & central golden sword-crest emblem
      ctx.fillStyle = "#7be4ff";
      for (const rx of [-hw + 44, -hw + 82, hw - 82, hw - 44]) {
        drawMiniStar(rx, 2, 5.5);
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(0, 2, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7be4ff";
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(3, 8); ctx.lineTo(-3, 8); ctx.closePath(); ctx.fill();
    } else if (pl.kind === "pagoda_swing") {
      // Celestial Pagoda scarlet-and-gold lacquer swing hung from twin golden silk cords!
      for (const sx of [-hw + 28, hw - 28]) {
        ctx.strokeStyle = INK; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(sx, -hh); ctx.lineTo(sx, -420); ctx.stroke();
        ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(sx, -hh); ctx.lineTo(sx, -420); ctx.stroke();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      const pg = ctx.createLinearGradient(0, -hh, 0, hh);
      pg.addColorStop(0, "#ff4d4d"); pg.addColorStop(1, "#990f1b");
      roundRect(ctx, -hw, -hh, pl.w, pl.h, 12);
      ctx.fillStyle = pg; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-hw + 14, 0); ctx.lineTo(hw - 14, 0); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      for (const lx of [-hw + 14, hw - 14]) {
        ctx.fillStyle = "#ff6b6b"; ctx.beginPath(); ctx.ellipse(lx, hh + 12, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffdf4d"; ctx.fillRect(lx - 5, hh + 2, 10, 4);
      }
    }
    ctx.restore();
  }

  function drawTrampoline(tr) {
    ctx.save();
    ctx.translate(tr.x, tr.y);
    ctx.scale(2 - tr.squash, tr.squash);
    if (tr.life < 1.0) ctx.globalAlpha = Math.max(0.28, tr.life);

    // Shimmering pastel Rainbow Trampoline aura underneath our illustrated Royal Pillow!
    const hw = tr.w * 0.5;
    for (const [dy, col] of [[16, "#ff6b81"], [10, "#ffdf4d"], [4, "#52e5a5"], [-2, "#54d2ff"]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-hw + 12, dy); ctx.quadraticCurveTo(0, dy + 16, hw - 12, dy); ctx.stroke();
    }
    if (ART.sprite_pillow) {
      ctx.drawImage(ART.sprite_pillow, -hw, -38, tr.w, 72);
    } else {
      ctx.fillStyle = "#fffdf7"; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      roundRect(ctx, -hw, -22, tr.w, 44, 20); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawIllustratedBaby(b) {
    ctx.save();
    // Soft grounded shadow
    if (b.y > chapter.floorY - 220) {
      const shA = clamp(1 - (chapter.floorY - b.y) / 240, 0.1, 0.45);
      ctx.fillStyle = `rgba(20, 15, 30, ${shA})`;
      ctx.beginPath(); ctx.ellipse(b.x, chapter.floorY + 2, 46 * (0.6 + shA), 11, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    const isCrying = state === "woke" || state === "waking";
    const breath = isCrying
      ? 1 + Math.sin(b.cryPhase) * 0.065
      : 1 + Math.sin(animTime * 2.8) * 0.03;
    ctx.scale(b.squash * breath, b.stretch / breath);

    if (isCrying) {
      ctx.translate(Math.sin(b.cryPhase * 2.2) * 3.5, Math.abs(Math.sin(b.cryPhase)) * -5);
    } else if (b.stirFlash > 0.1) {
      ctx.translate(Math.sin(animTime * 55) * 4, 0);
    }

    // Golden Fairy Wings cosmetic worn behind the baby!
    if (save.equippedHat === "wings") {
      const flap = Math.sin(animTime * 8) * 0.16;
      ctx.save();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(flap);
        ctx.fillStyle = "rgba(255, 223, 140, 0.85)";
        ctx.beginPath();
        ctx.moveTo(12, 4);
        ctx.quadraticCurveTo(64, -36, 70, -4);
        ctx.quadraticCurveTo(64, 24, 18, 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(175, 238, 255, 0.82)";
        ctx.beginPath();
        ctx.moveTo(14, 14);
        ctx.quadraticCurveTo(54, 12, 50, 34);
        ctx.quadraticCurveTo(32, 44, 14, 24);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    const babyImg = (isCrying && ART.baby_cry) ? ART.baby_cry : ART.baby_sleep;
    if (babyImg) {
      ctx.drawImage(babyImg, -54, -68, 108, 138);
    }

    // Proportional wake-driven eyes on baby_sleep.png:
    // Closed serene lashes at 0% wake -> drowsy half-lidded squint -> wide-eyed alert at 85%+ wake!
    if (!isCrying && wake >= 8) {
      drawBabyWakeEyes(b, wake);
    }

    // Equipped Baby Hat cosmetic perched on top of the baby's head (festive Santa Hat auto-worn on Christmas Eve if none equipped!)
    const activeHat = (save.equippedHat && save.equippedHat !== "none")
      ? save.equippedHat
      : (chapter && chapter.mode === "christmas" ? "santa_hat" : "none");
    if (activeHat && activeHat !== "none" && activeHat !== "wings") {
      drawBabyHat(activeHat);
    }

    // Cute cuddled Teddy Bear tucked beside the baby after grabbing a Teddy soother!
    if (!isCrying && teddyCuddleTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, teddyCuddleTimer);
      ctx.translate(-36, 16);
      ctx.rotate(-0.22 + Math.sin(animTime * 3.5) * 0.06);
      if (ART.sprite_teddy) {
        ctx.drawImage(ART.sprite_teddy, -24, -28, 48, 56);
      } else {
        ctx.scale(0.62, 0.62);
        drawTeddyIcon();
      }
      ctx.restore();
    }

    // Soft golden Calm Slumber glow when soothed by a Golden Pacifier or Warm Milk!
    if (!isCrying && calmSlumberTimer > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 223, 77, ${0.42 + Math.sin(animTime * 6) * 0.2})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(0, -4, 58, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (!isCrying && wake >= 65) {
      // Sweaty pulsing danger ring around baby!
      ctx.strokeStyle = `rgba(255, 71, 87, ${0.45 + Math.sin(animTime * 16) * 0.35})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -6, 62, 0, Math.PI * 2); ctx.stroke();
    }

    // Soundproof Fairy Bubble Shield!
    if (bubbleShieldTimer > 0) {
      ctx.fillStyle = "rgba(123, 228, 255, 0.22)";
      ctx.strokeStyle = "#9be7ff"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -6, 72 + Math.sin(animTime * 6) * 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.ellipse(-26, -34, 16, 8, -0.6, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function drawBabyWakeEyes(b, wakePct) {
    const rawOpen = clamp((wakePct - 8) / 84, 0, 1);
    // Occasional gentle drowsy blink while sleepy (< 68% wake)
    let blinkScale = 1.0;
    if (wakePct < 68) {
      const cycle = (animTime * 0.32) % 1;
      if (cycle > 0.92) {
        const u = (cycle - 0.92) / 0.08;
        blinkScale = Math.abs(Math.cos(u * Math.PI));
      }
    }
    const open = rawOpen * blinkScale;

    // Glancing gaze toward the nearest active noisy pest (or darting nervously when nearly awake!)
    let lookX = 0, lookY = 0;
    let nearest = null, bestD = 9999;
    for (const h of hazards) {
      if (h.dead || h.whacked) continue;
      const d = Math.hypot(h.x - b.x, h.y - b.y);
      if (d < bestD) { bestD = d; nearest = h; }
    }
    if (nearest) {
      const a = Math.atan2(nearest.y - b.y, nearest.x - b.x);
      lookX = Math.cos(a) * (1.2 + rawOpen * 1.4);
      lookY = Math.sin(a) * (0.9 + rawOpen * 1.0);
    } else if (wakePct > 70) {
      lookX = Math.sin(animTime * 7) * 1.8;
    }

    // Exact eye sockets measured from baby_sleep.png (204x280 drawn at -54,-68,108,138)
    const eyes = [
      { cx: -16.4, cy: -20.5, rx: 7.4 },
      { cx:  10.1, cy: -20.5, rx: 6.6 }
    ];
    const maskAlpha = clamp(rawOpen * 3.4, 0, 1);

    ctx.save();
    for (let i = 0; i < eyes.length; i++) {
      const e = eyes[i];
      // 1. Softly mask the painted closed-lash arc with exact baby_sleep skin tone (#fdccae)
      ctx.save();
      ctx.globalAlpha = maskAlpha;
      ctx.fillStyle = "#fdccae";
      ctx.beginPath();
      ctx.ellipse(e.cx, e.cy + 0.5, e.rx + 2.2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Proportional vertical eye aperture: tiny sleepy slit -> half-lidded -> wide open!
      const ry = 1.2 + open * 6.8;
      if (ry > 1.4) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(e.cx, e.cy, e.rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#fffdf9";
        ctx.fill();
        ctx.clip();

        // Expressive baby-blue iris + dark pupil + sparkling white catchlight
        const px = e.cx + lookX;
        const py = e.cy + lookY + (1 - open) * 1.2;
        const irisR = Math.min(e.rx * 0.66, 4.7);
        ctx.fillStyle = "#3f88d6";
        ctx.beginPath(); ctx.arc(px, py, irisR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(px, py, irisR * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(px - 1.5, py - 1.6, 1.5, 0, Math.PI * 2); ctx.fill();

        // Drooping sleepy upper eyelid that lifts smoothly as wake rises!
        const droopH = (1 - open) * (ry * 1.15);
        if (droopH > 0.6) {
          ctx.fillStyle = "#f4b998";
          ctx.fillRect(e.cx - e.rx - 2, e.cy - ry - 2, e.rx * 2 + 4, droopH);
          ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(e.cx - e.rx - 1, e.cy - ry + droopH);
          ctx.quadraticCurveTo(e.cx, e.cy - ry + droopH + 1.5, e.cx + e.rx + 1, e.cy - ry + droopH);
          ctx.stroke();
        }
        ctx.restore();

        // Crisp dark cartoon eye outline & top lash curve
        ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(e.cx, e.cy, e.rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(e.cx, e.cy + 0.6, e.rx + 0.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else {
        // Closed blink slit
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(e.cx - e.rx + 1, e.cy);
        ctx.quadraticCurveTo(e.cx, e.cy + 1.8, e.cx + e.rx - 1, e.cy);
        ctx.stroke();
      }

      // 3. Subtle worried brow pinch once baby is >55% awake
      if (wakePct >= 55) {
        const worry = clamp((wakePct - 55) / 40, 0, 1);
        const dir = i === 0 ? 1 : -1;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.3; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(e.cx - dir * 5.5, e.cy - 9.5 + worry * 1.5);
        ctx.lineTo(e.cx + dir * 4.5, e.cy - 11.5 - worry * 2.2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBabyHat(hatId) {
    ctx.save();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    if (hatId === "santa_hat") {
      // Cozy crimson velvet Santa Hat with fluffy white fur trim & bouncy pom-pom!
      const bob = Math.sin(animTime * 4.5) * 2.5;
      ctx.translate(-4, -48);
      ctx.rotate(-0.12);
      ctx.fillStyle = "#e83444";
      ctx.beginPath();
      ctx.moveTo(-21, 2); ctx.quadraticCurveTo(-8, -32, 16, -24 + bob);
      ctx.quadraticCurveTo(28, -18 + bob, 26, -6 + bob);
      ctx.quadraticCurveTo(15, -10, 20, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      roundRect(ctx, -24, -4, 48, 12, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(27, -5 + bob, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (hatId === "crown") {
      ctx.translate(-5, -56);
      ctx.rotate(-0.12);
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath();
      ctx.moveTo(-16, 6); ctx.lineTo(-19, -12); ctx.lineTo(-7, -3);
      ctx.lineTo(0, -17); ctx.lineTo(7, -3); ctx.lineTo(19, -12);
      ctx.lineTo(16, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(0, -3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#54d2ff"; ctx.beginPath(); ctx.arc(-9, 0, 2.4, 0, Math.PI * 2); ctx.arc(9, 0, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (hatId === "bunny") {
      const bob = Math.sin(animTime * 4) * 0.08;
      ctx.translate(-4, -52);
      for (const [ox, ang] of [[-12, -0.35 - bob], [12, 0.35 + bob]]) {
        ctx.save();
        ctx.translate(ox, 0);
        ctx.rotate(ang);
        ctx.fillStyle = "#fffef9";
        ctx.beginPath(); ctx.ellipse(0, -16, 8, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffb8d0";
        ctx.beginPath(); ctx.ellipse(0, -15, 4, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (hatId === "wizard") {
      ctx.translate(-4, -50);
      ctx.rotate(-0.1);
      ctx.fillStyle = "#3c40c6";
      ctx.beginPath(); ctx.ellipse(0, 4, 28, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-19, 3); ctx.quadraticCurveTo(-8, -32, 12, -38); ctx.quadraticCurveTo(10, -14, 19, 3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      drawMiniStar(-2, -12, 6);
      drawMiniStar(6, -24, 4);
    } else if (hatId === "halo") {
      const floatY = -66 + Math.sin(animTime * 4.5) * 3;
      ctx.translate(-4, floatY);
      ctx.fillStyle = "rgba(255, 223, 77, 0.32)";
      ctx.beginPath(); ctx.ellipse(0, 0, 29, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 23, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 23, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      drawMiniStar(-22, -2, 5);
      drawMiniStar(22, -2, 5);
    } else if (hatId === "laurel") {
      // Gleaming Olympian Gold Laurel wreath!
      ctx.translate(-4, -46);
      ctx.fillStyle = "#ffdf4d";
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.scale(side, 1);
          const a = -0.55 + i * 0.34;
          ctx.translate(Math.cos(a) * 23, Math.sin(a) * 9 - 2);
          ctx.rotate(a - 0.5);
          ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.fillStyle = "#fff8c4";
      drawMiniStar(0, -14, 5.5);
    }
    ctx.restore();
  }

  function drawTeddyIcon() {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    // Cute round teddy ears
    ctx.fillStyle = "#b97a45";
    ctx.beginPath(); ctx.arc(-11, -15, 7, 0, Math.PI * 2); ctx.arc(11, -15, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath(); ctx.arc(-11, -15, 3.5, 0, Math.PI * 2); ctx.arc(11, -15, 3.5, 0, Math.PI * 2); ctx.fill();
    // Plump teddy body & paws
    ctx.fillStyle = "#c98952";
    ctx.beginPath(); ctx.ellipse(0, 10, 14, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-14, 7, 5.5, 0, Math.PI * 2); ctx.arc(14, 7, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cozy pink heart on tummy
    ctx.fillStyle = "#ff85b3";
    ctx.beginPath(); ctx.arc(-3, 9, 3.2, 0, Math.PI * 2); ctx.arc(3, 9, 3.2, 0, Math.PI * 2); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill();
    // Round head + cream snout + button eyes
    ctx.fillStyle = "#d19058";
    ctx.beginPath(); ctx.arc(0, -6, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f6d8bc";
    ctx.beginPath(); ctx.ellipse(0, -2, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-5, -8, 2.2, 0, Math.PI * 2); ctx.arc(5, -8, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -3.5, 3, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawBoss(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const dir = b.facing >= 0 ? 1 : -1;
    ctx.scale(dir * (2 - b.squash), b.squash);

    // Glowing golden or fiery-enraged Boss aura
    if (b.enraged) {
      const pulse = 1 + Math.sin(animTime * 16) * 0.1;
      ctx.fillStyle = b.hitFlash > 0.1 ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 45, 75, 0.45)";
      ctx.beginPath(); ctx.arc(0, 0, (b.r + 24) * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, (b.r + 22) * pulse, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = b.hitFlash > 0.1 ? "rgba(255, 255, 255, 0.75)" : "rgba(255, 71, 87, 0.25)";
      ctx.beginPath(); ctx.arc(0, 0, b.r + 18, 0, Math.PI * 2); ctx.fill();
    }

    const img = b.sprite ? ART[b.sprite] : null;
    if (img) {
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const h = b.r * 2.25;
      const w = h * aspect;
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    } else {
      drawCustomProp(b.type, 2.2);
    }

    // Royal Boss Crown hovering on top!
    ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, -b.r + 4); ctx.lineTo(-32, -b.r - 24); ctx.lineTo(-10, -b.r - 10);
    ctx.lineTo(0, -b.r - 30); ctx.lineTo(10, -b.r - 10); ctx.lineTo(32, -b.r - 24);
    ctx.lineTo(26, -b.r + 4); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawPest(h) {
    ctx.save();
    ctx.translate(h.x, h.y);

    // Boss Counter-Reflect golden telegraph ring ("WHACK BACK!" for 2.5x COUNTER CRIT!)
    if (h.fromBoss && !h.whacked && !h.bubbled) {
      const pulse = 1 + Math.sin(animTime * 16) * 0.1;
      ctx.save();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 5; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.arc(0, 0, (h.r + 14) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "900 13px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 4; ctx.strokeStyle = INK;
      ctx.strokeText("WHACK BACK!", 0, -h.r - 16);
      ctx.fillStyle = "#ffdf4d"; ctx.fillText("WHACK BACK!", 0, -h.r - 16);
      ctx.restore();
    } else if (feverTimer > 0 && !h.whacked && !h.bubbled) {
      // Supercharged Magic Harp Fever golden piñata glow!
      ctx.fillStyle = "rgba(255, 223, 77, 0.34)";
      ctx.beginPath(); ctx.arc(0, 0, h.r + 14 + Math.sin(animTime * 14) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, h.r + 12, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.rotate(h.angle);
    const spec = PEST_SPECS[h.type];
    const img = spec.sprite ? ART[spec.sprite] : null;

    if (img) {
      const dir = h.facing >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const dh = h.r * 2.4;
      const dw = dh * aspect;
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      drawCustomProp(h.type, 1.0);
    }

    // Impact white hit flash
    if (h.hitFlash > 0.1) {
      ctx.fillStyle = `rgba(255,255,255,${h.hitFlash * 0.7})`;
      ctx.beginPath(); ctx.arc(0, 0, h.r + 6, 0, Math.PI * 2); ctx.fill();
    }

    // Trapped inside shimmering Fairy Bubble!
    if (h.bubbled) {
      ctx.fillStyle = "rgba(255, 159, 243, 0.34)";
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, h.r + 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.beginPath(); ctx.ellipse(-14, -18, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCustomProp(type, scale) {
    ctx.save();
    ctx.scale(scale, scale);
    ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    if (type === "pea") {
      const g = ctx.createRadialGradient(-6, -6, 3, 0, 0, 20);
      g.addColorStop(0, "#b8ffcf"); g.addColorStop(0.45, "#2ed573"); g.addColorStop(1, "#0f8c43");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "humpty") {
      const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 28);
      g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e8d5b7");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#54a0ff";
      ctx.beginPath(); ctx.arc(0, 8, 21, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(9, 13); ctx.lineTo(9, 6); ctx.lineTo(-9, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-7, -7, 3.2, 0, Math.PI * 2); ctx.arc(7, -7, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === "witch") {
      ctx.fillStyle = "#8c5a3c";
      roundRect(ctx, -32, -4, 64, 9, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f6b93b";
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-50, -16); ctx.lineTo(-50, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#6c3ce9";
      ctx.beginPath(); ctx.ellipse(4, -5, 18, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(4, -32); ctx.lineTo(17, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === "golden_egg") {
      const g = ctx.createRadialGradient(-8, -10, 3, 0, 0, 28);
      g.addColorStop(0, "#fffbe0"); g.addColorStop(0.45, "#ffdf4d"); g.addColorStop(1, "#c78b00");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 29, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "bell") {
      const g = ctx.createLinearGradient(-22, -24, 22, 24);
      g.addColorStop(0, "#fff2a8"); g.addColorStop(0.5, "#f9ca24"); g.addColorStop(1, "#b87900");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-18, -22, 0, -24); ctx.quadraticCurveTo(18, -22, 20, 14); ctx.lineTo(26, 20); ctx.lineTo(-26, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d35400"; ctx.beginPath(); ctx.arc(0, 22, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "slipper") {
      const g = ctx.createLinearGradient(-20, -12, 22, 16);
      g.addColorStop(0, "#e3f8ff"); g.addColorStop(1, "#54d2ff");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-22, 12); ctx.lineTo(-22, -12); ctx.lineTo(-12, -12); ctx.quadraticCurveTo(0, 4, 24, 6); ctx.quadraticCurveTo(26, 16, 12, 16); ctx.lineTo(-22, 16); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (type === "cauldron") {
      // Bubbling iron witch's cauldron with bright green potion bubbles!
      ctx.fillStyle = "#52e5a5";
      ctx.beginPath(); ctx.arc(-9, -20, 9, 0, Math.PI * 2); ctx.arc(7, -24, 11, 0, Math.PI * 2); ctx.arc(16, -15, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const g = ctx.createRadialGradient(-8, -4, 4, 0, 4, 28);
      g.addColorStop(0, "#57606f"); g.addColorStop(1, "#232730");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 6, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, -23, -15, 46, 10, 5); ctx.fill(); ctx.stroke();
    } else if (type === "gingerbread") {
      // Cheeky frosted Gingerbread Man!
      ctx.fillStyle = "#c97a3a";
      ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, -14, -2, 28, 22, 9); ctx.fill(); ctx.stroke();
      roundRect(ctx, -26, -1, 14, 9, 4); ctx.fill(); ctx.stroke();
      roundRect(ctx, 12, -1, 14, 9, 4); ctx.fill(); ctx.stroke();
      roundRect(ctx, -12, 16, 10, 14, 5); ctx.fill(); ctx.stroke();
      roundRect(ctx, 2, 16, 10, 14, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-5, -16, 3, 0, Math.PI * 2); ctx.arc(5, -16, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.arc(0, 5, 3.5, 0, Math.PI * 2); ctx.arc(0, 13, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === "mouse") {
      // Speedy Pied Piper Mouse with big pink ears & curled tail!
      ctx.strokeStyle = "#ff9ff3"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-18, 8); ctx.quadraticCurveTo(-34, 4, -28, -10); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.fillStyle = "#b2bec3";
      ctx.beginPath(); ctx.ellipse(0, 5, 20, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-6, -10, 10, 0, Math.PI * 2); ctx.arc(8, -10, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff9ff3";
      ctx.beginPath(); ctx.arc(-6, -10, 5.5, 0, Math.PI * 2); ctx.arc(8, -10, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(19, 3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(10, 1, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (type === "crab") {
      // Snapping Coral Royal Crab with raised claws!
      ctx.fillStyle = "#ff5252";
      ctx.beginPath(); ctx.arc(-22, -16, 11, 0.3, Math.PI * 1.7); ctx.lineTo(-22, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(22, -16, 11, Math.PI + 0.3, Math.PI * 2.7); ctx.lineTo(22, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 6, 24, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-8, -11, 6, 0, Math.PI * 2); ctx.arc(8, -11, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-8, -11, 2.8, 0, Math.PI * 2); ctx.arc(8, -11, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (type === "lamp") {
      // Rattling Golden Genie Lamp with swirling violet magic smoke!
      ctx.fillStyle = "rgba(162, 155, 254, 0.72)";
      ctx.beginPath(); ctx.arc(24, -14, 11, 0, Math.PI * 2); ctx.arc(32, -24, 8, 0, Math.PI * 2); ctx.fill();
      const lg = ctx.createLinearGradient(-24, -14, 24, 18);
      lg.addColorStop(0, "#fff3a0"); lg.addColorStop(0.5, "#ffca28"); lg.addColorStop(1, "#c78b00");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-22, 4); ctx.quadraticCurveTo(-10, -14, 8, -8); ctx.lineTo(26, -10);
      ctx.quadraticCurveTo(16, 14, -4, 16); ctx.quadraticCurveTo(-22, 14, -22, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-22, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(-2, -14, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "spindle") {
      // Enchanted Glowing Briar Spindle!
      ctx.fillStyle = "rgba(255, 133, 192, 0.35)";
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(6, 26); ctx.lineTo(-6, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4d94";
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fff0f6"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(12, 6); ctx.moveTo(-12, 6); ctx.lineTo(12, -2); ctx.stroke();
    } else if (type === "pumpkin") {
      // Glowing grinning Sleepy Hollow Jack-o'-Lantern!
      ctx.fillStyle = "#38b068";
      roundRect(ctx, -4, -30, 8, 12, 3); ctx.fill(); ctx.stroke();
      const pg = ctx.createRadialGradient(-8, -6, 4, 0, 2, 28);
      pg.addColorStop(0, "#ffcf56"); pg.addColorStop(0.55, "#ff7b1c"); pg.addColorStop(1, "#c44500");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(0, 2, 27, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff7a8";
      ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-4, -2); ctx.lineTo(-10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(4, -2); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 6, 12, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === "bat") {
      // Swooping midnight cartoon bat with bright golden eyes!
      const flap = Math.sin(animTime * 16) * 8;
      ctx.fillStyle = "#5f3dc4";
      ctx.beginPath();
      ctx.moveTo(0, -4); ctx.quadraticCurveTo(-22, -22 + flap, -34, -2 + flap);
      ctx.quadraticCurveTo(-18, 12, 0, 6);
      ctx.quadraticCurveTo(18, 12, 34, -2 + flap);
      ctx.quadraticCurveTo(22, -22 + flap, 0, -4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3c2378";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(-4.5, -2, 3.2, 0, Math.PI * 2); ctx.arc(4.5, -2, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === "cannonball") {
      // Rumbling pirate cannonball with sizzling spark fuse!
      const cg = ctx.createRadialGradient(-8, -8, 3, 0, 2, 25);
      cg.addColorStop(0, "#636e72"); cg.addColorStop(0.55, "#2d3436"); cg.addColorStop(1, "#14171a");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 3, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#d4a373"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(6, -18); ctx.quadraticCurveTo(14, -28, 22, -24); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 2.5;
      drawMiniStar(22, -24, 8); ctx.stroke();
    } else if (type === "lightning") {
      // Crackling golden Zeus thunderbolt + mini storm cloud puff!
      ctx.fillStyle = "#dff6ff";
      ctx.beginPath(); ctx.arc(-10, -14, 12, 0, Math.PI * 2); ctx.arc(8, -14, 13, 0, Math.PI * 2); ctx.arc(0, -20, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath();
      ctx.moveTo(4, -12); ctx.lineTo(-10, 6); ctx.lineTo(1, 6); ctx.lineTo(-7, 27);
      ctx.lineTo(14, 2); ctx.lineTo(3, 2); ctx.lineTo(12, -12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === "raven") {
      // Swooping Odin Raven with golden beak!
      const flap = Math.sin(animTime * 14) * 7;
      ctx.fillStyle = "#2c3a5e";
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.quadraticCurveTo(-24, -22 + flap, -34, 2 + flap);
      ctx.quadraticCurveTo(-14, 14, 0, 8);
      ctx.quadraticCurveTo(14, 14, 34, 2 + flap);
      ctx.quadraticCurveTo(24, -22 + flap, 0, -2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(4, -4, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffbe3b";
      ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(26, -2); ctx.lineTo(14, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7be4ff"; ctx.beginPath(); ctx.arc(8, -6, 3, 0, Math.PI * 2); ctx.fill();
    } else if (type === "hammer") {
      // Rune-carved Mjolnir War-Hammer with electric cyan glow!
      ctx.fillStyle = "rgba(123, 228, 255, 0.32)";
      ctx.beginPath(); ctx.arc(0, -6, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8c5a3c";
      roundRect(ctx, -6, -2, 12, 30, 5); ctx.fill(); ctx.stroke();
      const hg = ctx.createLinearGradient(-24, -22, 24, 2);
      hg.addColorStop(0, "#eef5ff"); hg.addColorStop(0.55, "#9aaec4"); hg.addColorStop(1, "#546a82");
      ctx.fillStyle = hg;
      roundRect(ctx, -26, -24, 52, 26, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#54d2ff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(8, -11); ctx.lineTo(-8, -5); ctx.stroke();
    } else if (type === "knight") {
      // Clanking silver Camelot Helmet with fluttering crimson plume!
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-18, -36, -26, -16); ctx.quadraticCurveTo(-12, -16, 0, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
      const kg = ctx.createLinearGradient(-20, -18, 20, 20);
      kg.addColorStop(0, "#ffffff"); kg.addColorStop(0.55, "#b2bec3"); kg.addColorStop(1, "#636e72");
      ctx.fillStyle = kg;
      ctx.beginPath(); ctx.arc(0, 2, 22, Math.PI, 0); ctx.lineTo(22, 20); ctx.lineTo(-22, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      roundRect(ctx, -14, 0, 28, 6, 3); ctx.fill();
      ctx.fillStyle = "#ffdf4d";
      ctx.fillRect(-3, -18, 6, 38);
    } else if (type === "excalibur") {
      // Gleaming Enchanted Excalibur Blade with azure-gold magic aura & jeweled crossguard!
      ctx.rotate(-0.45);
      ctx.fillStyle = "rgba(123, 228, 255, 0.36)";
      ctx.beginPath(); ctx.ellipse(0, -4, 16, 36, 0, 0, Math.PI * 2); ctx.fill();
      // Silver-azure blade
      const bg = ctx.createLinearGradient(-8, -32, 8, 12);
      bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.5, "#b8f2ff"); bg.addColorStop(1, "#54a0ff");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(7, -20); ctx.lineTo(6, 10); ctx.lineTo(-6, 10); ctx.lineTo(-7, -20);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden crossguard & sapphire pommel
      ctx.fillStyle = "#ffdf4d";
      roundRect(ctx, -18, 8, 36, 8, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3c40c6";
      roundRect(ctx, -4.5, 16, 9, 13, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(0, 31, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7be4ff";
      ctx.beginPath(); ctx.arc(0, 12, 3.6, 0, Math.PI * 2); ctx.fill();
    } else if (type === "grail") {
      // Radiant Golden Holy Grail Chalice with glowing golden aura & ruby centerpiece!
      ctx.fillStyle = "rgba(255, 223, 77, 0.42)";
      ctx.beginPath(); ctx.arc(0, -2, 30, 0, Math.PI * 2); ctx.fill();
      const gg = ctx.createLinearGradient(-18, -22, 18, 24);
      gg.addColorStop(0, "#fff8c4"); gg.addColorStop(0.5, "#ffdf4d"); gg.addColorStop(1, "#c78b00");
      ctx.fillStyle = gg;
      // Stem & base
      roundRect(ctx, -5, 4, 10, 16, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 22, 16, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cup bowl
      ctx.beginPath();
      ctx.moveTo(-19, -20); ctx.lineTo(19, -20);
      ctx.quadraticCurveTo(18, 6, 0, 8);
      ctx.quadraticCurveTo(-18, 6, -19, -20);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Ruby & sparkling light above rim
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.arc(0, -7, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      drawMiniStar(0, -25, 6.5);
    } else if (type === "firecracker") {
      // Popping scarlet & gold Pagoda Festival Firecracker!
      ctx.rotate(-0.25);
      ctx.fillStyle = "#ff3b5c";
      roundRect(ctx, -12, -20, 24, 40, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.fillRect(-12, -12, 24, 6); ctx.fillRect(-12, 6, 24, 6);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.strokeRect(-12, -12, 24, 6); ctx.strokeRect(-12, 6, 24, 6);
      ctx.strokeStyle = "#fff5b8"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(6, -30, 14, -28); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; drawMiniStar(14, -28, 7.5);
    } else if (type === "trident") {
      // Poseidon's Glowing Azure-Gold Trident!
      ctx.rotate(-0.42);
      ctx.fillStyle = "rgba(84, 210, 255, 0.34)";
      ctx.beginPath(); ctx.ellipse(0, -8, 22, 32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, -24); ctx.quadraticCurveTo(-16, -4, 0, -4); ctx.quadraticCurveTo(16, -4, 16, -24); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, -24); ctx.quadraticCurveTo(-16, -4, 0, -4); ctx.quadraticCurveTo(16, -4, 16, -24); ctx.stroke();
      ctx.fillStyle = "#7be4ff"; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      for (const [px, py] of [[0, -32], [-16, -27], [16, -27]]) {
        ctx.beginPath(); ctx.moveTo(px, py - 6); ctx.lineTo(px + 5, py + 5); ctx.lineTo(px - 5, py + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (type === "lyre") {
      // Apollo's Golden Greek Lyre Harp!
      ctx.fillStyle = "rgba(255, 223, 77, 0.35)";
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffdf4d";
      roundRect(ctx, -18, 10, 36, 12, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.bezierCurveTo(-24, -4, -22, -24, -10, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 12); ctx.bezierCurveTo(24, -4, 22, -24, 10, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -18); ctx.lineTo(15, -18); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.bezierCurveTo(-24, -4, -22, -24, -10, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 12); ctx.bezierCurveTo(24, -4, 22, -24, 10, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -18); ctx.lineTo(15, -18); ctx.stroke();
      ctx.strokeStyle = "#fffef9"; ctx.lineWidth = 2;
      for (const sx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(sx, -17); ctx.lineTo(sx, 11); ctx.stroke(); }
    } else if (type === "thor") {
      // Jolly Cartoon Thor with Winged Silver Helmet, Fiery Red Beard, Crimson Cape & Mjolnir!
      ctx.fillStyle = "rgba(123, 228, 255, 0.34)";
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
      // Fluttering crimson cape
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-34, 14, -28, 30); ctx.lineTo(18, 28); ctx.quadraticCurveTo(26, 12, 10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Torso & armor
      ctx.fillStyle = "#2f3640";
      roundRect(ctx, -16, 4, 32, 22, 8); ctx.fill(); ctx.stroke();
      // Head & fiery red beard
      ctx.fillStyle = "#ffd3b6";
      ctx.beginPath(); ctx.arc(0, -6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e67e22";
      ctx.beginPath(); ctx.moveTo(-14, -2); ctx.quadraticCurveTo(0, 22, 14, -2); ctx.quadraticCurveTo(0, 6, -14, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Winged silver Viking helmet!
      ctx.fillStyle = "#dfe4ea";
      ctx.beginPath(); ctx.arc(0, -12, 16, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(-29, -28); ctx.lineTo(-22, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -14); ctx.lineTo(29, -28); ctx.lineTo(22, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing Mjolnir raised in hand!
      ctx.fillStyle = "#8c5a3c"; roundRect(ctx, 18, -14, 6, 18, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b8d0e8"; roundRect(ctx, 10, -24, 22, 12, 4); ctx.fill(); ctx.stroke();
    } else if (type === "warhorn") {
      // Curved Ivory & Gold Viking War-Horn!
      ctx.fillStyle = "#fff5e4";
      ctx.beginPath();
      ctx.moveTo(-24, -14); ctx.quadraticCurveTo(-8, 22, 24, 8);
      ctx.lineTo(20, -10); ctx.quadraticCurveTo(-2, 4, -18, -18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      roundRect(ctx, 12, -10, 9, 20, 3); ctx.fill(); ctx.stroke();
      roundRect(ctx, -24, -18, 9, 8, 3); ctx.fill(); ctx.stroke();
    } else if (type === "wukong") {
      // Cheeky Cartoon Sun Wukong (Monkey King) riding a Golden Cloud with his Golden Ruyi Staff!
      // Golden fluffy cloud
      ctx.fillStyle = "#fff5c2";
      ctx.beginPath(); ctx.arc(-14, 18, 12, 0, Math.PI * 2); ctx.arc(0, 16, 15, 0, Math.PI * 2); ctx.arc(15, 18, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing golden Ruyi staff across shoulders
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(34, -14); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(34, -14); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      // Scarlet royal tunic & face
      ctx.fillStyle = "#ff3b5c";
      roundRect(ctx, -13, -4, 26, 20, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d98c3e";
      ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffe0b2";
      ctx.beginPath(); ctx.ellipse(0, -11, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
      // Gleaming Golden Circlet Headband!
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(0, -18, 13, Math.PI + 0.3, -0.3); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-4.5, -13, 2.3, 0, Math.PI * 2); ctx.arc(4.5, -13, 2.3, 0, Math.PI * 2); ctx.fill();
    } else if (type === "gong") {
      // Giant Gleaming Golden Celestial Temple Gong in Scarlet Frame!
      ctx.fillStyle = "#d63031";
      roundRect(ctx, -26, -26, 52, 8, 4); ctx.fill(); ctx.stroke();
      const gg = ctx.createRadialGradient(-4, -2, 3, 0, 2, 24);
      gg.addColorStop(0, "#fff8c4"); gg.addColorStop(0.45, "#ffdf4d"); gg.addColorStop(1, "#c78b00");
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, 4, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e67e22";
      ctx.beginPath(); ctx.arc(0, 4, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "porridge") {
      // Steaming Too-Hot Porridge Bowl with clattering wooden spoon!
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      const sw = Math.sin(animTime * 8) * 4;
      ctx.beginPath(); ctx.moveTo(-8, -14); ctx.quadraticCurveTo(-12 + sw, -24, -6, -32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -14); ctx.quadraticCurveTo(10 - sw, -24, 5, -32); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(24, -28); ctx.stroke();
      ctx.strokeStyle = "#d99b52"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(24, -28); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.fillStyle = "#ff5252";
      ctx.beginPath(); ctx.arc(0, -2, 24, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff5d6";
      ctx.beginPath(); ctx.ellipse(0, -2, 24, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "rocking_chair") {
      // Creaking Baby Bear's Wooden Rocking Chair!
      ctx.rotate(Math.sin(animTime * 10) * 0.25);
      ctx.fillStyle = "#a86c3e";
      roundRect(ctx, -18, -26, 36, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffbe3b";
      roundRect(ctx, -22, -6, 44, 10, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#6b3c1b";
      ctx.fillRect(-16, 4, 7, 16); ctx.strokeRect(-16, 4, 7, 16);
      ctx.fillRect(9, 4, 7, 16); ctx.strokeRect(9, 4, 7, 16);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 8, 28, 0.35, Math.PI - 0.35); ctx.stroke();
      ctx.strokeStyle = "#d99b52"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 8, 28, 0.35, Math.PI - 0.35); ctx.stroke();
    } else if (type === "goldilocks") {
      // Cheeky Giggling Goldilocks with bouncy golden ringlets & sky-blue bow!
      ctx.fillStyle = "#ffdf4d";
      for (const [cx, cy] of [[-18, -6], [18, -6], [-16, 10], [16, 10], [-10, -20], [10, -20], [0, -22]]) {
        ctx.beginPath(); ctx.arc(cx, cy, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#ffe0c2";
      ctx.beginPath(); ctx.arc(0, -2, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Sky-blue ribbon bow on top!
      ctx.fillStyle = "#54d2ff";
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-14, -27); ctx.lineTo(-12, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(14, -27); ctx.lineTo(12, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -18, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Rosy cheeks & cheeky grin
      ctx.fillStyle = "#ff85b3";
      ctx.beginPath(); ctx.arc(-9, 2, 3.2, 0, Math.PI * 2); ctx.arc(9, 2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-6, -4, 2.6, 0, Math.PI * 2); ctx.arc(6, -4, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 2, 5.5, 0.15, Math.PI - 0.15); ctx.stroke();
    } else if (type === "papa_bear") {
      // Grumpy-Cute Cartoon Papa Bear wearing a Red Flannel Nightcap & Plaid Vest!
      ctx.fillStyle = "#7c4a26";
      ctx.beginPath(); ctx.arc(-20, -20, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(20, -20, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f4d0a4";
      ctx.beginPath(); ctx.arc(-20, -20, 5, 0, Math.PI * 2); ctx.arc(20, -20, 5, 0, Math.PI * 2); ctx.fill();
      // Big cozy bear body & red plaid nightshirt
      ctx.fillStyle = "#e74c3c";
      roundRect(ctx, -20, 8, 40, 22, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8c5228";
      ctx.beginPath(); ctx.arc(0, -4, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Snout & black bear nose
      ctx.fillStyle = "#f4d0a4";
      ctx.beginPath(); ctx.ellipse(0, 4, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Expressive grumpy eyebrows & eyes
      ctx.beginPath(); ctx.arc(-8, -9, 3, 0, Math.PI * 2); ctx.arc(8, -9, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(-14, -15); ctx.lineTo(-4, -12); ctx.moveTo(14, -15); ctx.lineTo(4, -12); ctx.stroke();
      // Striped bedtime nightcap!
      ctx.fillStyle = "#ff4757";
      ctx.beginPath(); ctx.moveTo(-16, -21); ctx.quadraticCurveTo(0, -44, 24, -30); ctx.quadraticCurveTo(10, -22, 14, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9"; ctx.beginPath(); ctx.arc(25, -29, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "magic_bean") {
      // Glowing Sprouting Jack's Magic Bean!
      ctx.fillStyle = "rgba(82, 229, 165, 0.35)"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2ed573";
      ctx.beginPath(); ctx.ellipse(0, 4, 18, 13, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7bed9f";
      ctx.beginPath(); ctx.ellipse(-7, -14, 9, 5, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(7, -14, 9, 5, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "frying_pan") {
      // Clanging Rapunzel Cast-Iron Frying Pan!
      ctx.rotate(-0.45);
      ctx.fillStyle = "#57606f";
      roundRect(ctx, -5, 10, 10, 22, 4); ctx.fill(); ctx.stroke();
      const fg = ctx.createRadialGradient(-6, -6, 3, 0, -4, 22);
      fg.addColorStop(0, "#747d8c"); fg.addColorStop(1, "#2f3542");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, -4, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#a4b0be"; ctx.beginPath(); ctx.arc(-6, -10, 5, 0, Math.PI * 2); ctx.fill();
    } else if (type === "chameleon") {
      // Cheeky Bouncing Green Tower Chameleon with curled tail!
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.fillStyle = "#2ed573";
      ctx.beginPath(); ctx.arc(-18, 6, 9, 0, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 2, 20, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(10, -4, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(12, -4, 3, 0, Math.PI * 2); ctx.fill();
    } else if (type === "flute") {
      // Enchanted Golden Pied Piper Flute with musical notes!
      ctx.rotate(-0.35);
      ctx.fillStyle = "#ffdf4d";
      roundRect(ctx, -28, -5, 56, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      for (const fx of [-10, 0, 10, 18]) { ctx.beginPath(); ctx.arc(fx, 0, 2.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#ff9ff3"; drawMiniStar(26, -14, 6);
    } else if (type === "cheese") {
      // Rolling Golden Swiss Cheese Wedge!
      ctx.fillStyle = "#ffbe3b";
      ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(22, 14); ctx.lineTo(14, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e67e22";
      ctx.beginPath(); ctx.arc(-4, 4, 4.5, 0, Math.PI * 2); ctx.arc(9, 7, 3.5, 0, Math.PI * 2); ctx.arc(6, -6, 3, 0, Math.PI * 2); ctx.fill();
    } else if (type === "jellyfish") {
      // Glowing Pink Undersea Jellyfish with trailing tentacles!
      ctx.strokeStyle = "#ff9ff3"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (const tx of [-12, -4, 4, 12]) {
        ctx.beginPath(); ctx.moveTo(tx, 4); ctx.quadraticCurveTo(tx + Math.sin(animTime * 8 + tx) * 6, 16, tx, 26); ctx.stroke();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.fillStyle = "#ff85c0";
      ctx.beginPath(); ctx.arc(0, 4, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      ctx.beginPath(); ctx.arc(-7, -4, 3.2, 0, Math.PI * 2); ctx.arc(7, -4, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === "clam") {
      // Singing Giant Pink Clam with Glowing Pearl inside!
      ctx.fillStyle = "#ff85b3";
      ctx.beginPath(); ctx.arc(0, -2, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 6, 22, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      ctx.beginPath(); ctx.arc(0, 2, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "treasure") {
      // Overflowing Aladdin Cave of Wonders Treasure Chest!
      ctx.fillStyle = "#a86c3e";
      roundRect(ctx, -22, -6, 44, 24, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(-10, -8, 8, 0, Math.PI * 2); ctx.arc(0, -11, 9, 0, Math.PI * 2); ctx.arc(11, -8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(0, -10, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffdf4d"; roundRect(ctx, -6, 2, 12, 9, 2); ctx.fill(); ctx.stroke();
    } else if (type === "briar_rose") {
      // Enchanted Sleeping Beauty Briar Rose Blossom!
      ctx.fillStyle = "#2ed573";
      ctx.beginPath(); ctx.ellipse(-16, 10, 12, 6, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(16, 10, 12, 6, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff3b5c";
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 2.5) {
        ctx.beginPath(); ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10 - 2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#ffdf4d"; ctx.beginPath(); ctx.arc(0, -2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "xmas_cookie") {
      // Frosted Christmas Tree Sugar Cookie with icing, colorful sprinkles & cute smile!
      ctx.fillStyle = "#d98c3e";
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(20, -4); ctx.lineTo(12, -4); ctx.lineTo(25, 18);
      ctx.lineTo(6, 18); ctx.lineTo(6, 28); ctx.lineTo(-6, 28); ctx.lineTo(-6, 18);
      ctx.lineTo(-25, 18); ctx.lineTo(-12, -4); ctx.lineTo(-20, -4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Sweet emerald icing layer
      ctx.fillStyle = "#2ed573";
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(15, -4); ctx.lineTo(8, -4); ctx.lineTo(20, 14);
      ctx.lineTo(-20, 14); ctx.lineTo(-8, -4); ctx.lineTo(-15, -4);
      ctx.closePath(); ctx.fill();
      // Golden star topper + festive sprinkles & cute eyes
      ctx.fillStyle = "#ffdf4d"; drawMiniStar(0, -24, 7.5); ctx.stroke();
      ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(-9, 8, 3.2, 0, Math.PI * 2); ctx.arc(10, 9, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#54d2ff"; ctx.beginPath(); ctx.arc(0, 10, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-5, -2, 2.5, 0, Math.PI * 2); ctx.arc(5, -2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 1, 4.5, 0.15, Math.PI - 0.15); ctx.stroke();
    } else if (type === "gift_box") {
      // Bouncing Colorful Christmas Gift Box with Golden Ribbon Bow!
      ctx.fillStyle = "#ff4757";
      roundRect(ctx, -22, -16, 44, 38, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2ed573";
      roundRect(ctx, -25, -22, 50, 11, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.fillRect(-5, -22, 10, 44); ctx.strokeRect(-5, -22, 10, 44);
      ctx.beginPath(); ctx.ellipse(-10, -26, 10, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10, -26, 10, 6, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -24, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "jingle_bell") {
      // Gleaming Golden Sleigh Bell with Crimson Ribbon Bow!
      const swing = Math.sin(animTime * 11) * 0.22;
      ctx.rotate(swing);
      const jg = ctx.createRadialGradient(-6, -2, 3, 0, 4, 24);
      jg.addColorStop(0, "#fff8c4"); jg.addColorStop(0.5, "#ffdf4d"); jg.addColorStop(1, "#c78b00");
      ctx.fillStyle = jg;
      ctx.beginPath(); ctx.arc(0, 6, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-7, 10, 3.5, 0, Math.PI * 2); ctx.arc(7, 10, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-7, 8.5, 14, 3);
      ctx.fillStyle = "#ff3b5c";
      ctx.beginPath(); ctx.ellipse(-11, -15, 10, 6, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(11, -15, 10, 6, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (type === "nutcracker") {
      // Classic Red-and-Gold Christmas Toy Nutcracker Soldier!
      ctx.fillStyle = "#2b211e";
      roundRect(ctx, -14, -36, 28, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(0, -25, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe0c2";
      roundRect(ctx, -14, -14, 28, 18, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffef9";
      ctx.beginPath(); ctx.ellipse(-7, -2, 8, 4, -0.2, 0, Math.PI * 2); ctx.ellipse(7, -2, 8, 4, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-5.5, -8, 2.5, 0, Math.PI * 2); ctx.arc(5.5, -8, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e83444";
      roundRect(ctx, -16, 4, 32, 24, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-12, 11); ctx.lineTo(12, 11); ctx.moveTo(-12, 18); ctx.lineTo(12, 18); ctx.stroke();
    }
    ctx.restore();
  }

  function drawRoc(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    const dir = e.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    const flap = Math.sin(e.wingPhase) * 28;
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillStyle = "#7a5230";
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-56, -56 + flap, -94, -16 + flap); ctx.quadraticCurveTo(-48, 8, -10, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#ff6b81"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-18, 18); ctx.quadraticCurveTo(0, 74, 18, 18); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillStyle = "#a36c42";
    ctx.beginPath(); ctx.ellipse(0, 0, 45, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fffdf7"; ctx.beginPath(); ctx.arc(38, -12, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffdf4d";
    ctx.beginPath(); ctx.moveTo(28, -32); ctx.lineTo(20, -48); ctx.lineTo(36, -35); ctx.lineTo(38, -50); ctx.lineTo(44, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffbe3b";
    ctx.beginPath(); ctx.moveTo(54, -18); ctx.quadraticCurveTo(76, -12, 66, 2); ctx.lineTo(52, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(44, -16, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(46, -16, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#bc8252";
    ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-36, -68 - flap, -86, -26 - flap); ctx.quadraticCurveTo(-40, 14, 4, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawSoother(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    const pulse = 1 + Math.sin(c.phase * 1.4) * 0.11;
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    if (c.kind === "teddy") {
      // Glowing pastel sleep bubble + Illustrated Storybook Teddy Bear!
      ctx.fillStyle = "rgba(255, 184, 208, 0.44)"; ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 37, 0, Math.PI * 2); ctx.stroke();
      if (ART.sprite_teddy) {
        ctx.drawImage(ART.sprite_teddy, -26, -30, 52, 60);
      } else {
        drawTeddyIcon();
      }
    } else if (c.kind === "pacifier") {
      // Glowing golden sleep bubble + Storybook Golden Pacifier!
      ctx.fillStyle = "rgba(255, 223, 77, 0.42)"; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      // Soft translucent nipple tip
      ctx.fillStyle = "#ffeaa7";
      ctx.beginPath(); ctx.ellipse(0, -13, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden pacifier shield
      const pg = ctx.createLinearGradient(-18, -8, 18, 10);
      pg.addColorStop(0, "#fff3a0"); pg.addColorStop(1, "#f5b700");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden pull ring
      ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(0, 11, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 11, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (c.kind === "bottle") {
      // Glowing sky-blue sleep bubble + Warm Fairy Milk Bottle!
      ctx.fillStyle = "rgba(123, 228, 255, 0.42)"; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(-0.28);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      // Milk bottle body
      ctx.fillStyle = "#fffef9";
      roundRect(ctx, -11, -6, 22, 26, 7); ctx.fill(); ctx.stroke();
      // Measurement ticks
      ctx.strokeStyle = "#74b9ff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(4, 2); ctx.moveTo(-4, 8); ctx.lineTo(4, 8); ctx.moveTo(-4, 14); ctx.lineTo(4, 14); ctx.stroke();
      // Collar & amber nipple
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.fillStyle = "#74b9ff";
      roundRect(ctx, -12, -13, 24, 9, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.ellipse(0, -19, 6, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (c.kind === "harp") {
      ctx.fillStyle = "rgba(255, 209, 102, 0.38)"; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.moveTo(-14, 18); ctx.lineTo(-14, -20); ctx.quadraticCurveTo(16, -20, 18, 0); ctx.lineTo(10, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      for (const sx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(sx, -14); ctx.lineTo(sx, 14); ctx.stroke(); }
    } else {
      ctx.fillStyle = "rgba(123, 228, 255, 0.4)"; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ff9ff3"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-14, 18); ctx.lineTo(8, -8); ctx.stroke();
      ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      drawMiniStar(10, -10, 13); ctx.stroke();
    }
    ctx.restore();
  }

  function getPacifierTier() {
    const lvl = (chapter && chapter.levelNum) ? chapter.levelNum : (save.level || 1);
    const taleTier = lvl >= 12 ? 5 : (lvl >= 9 ? 4 : (lvl >= 6 ? 3 : (lvl >= 3 ? 2 : 1)));
    const shopTier = 1 + Math.floor((save.upgrades.pillow || 0) / 2);
    return clamp(Math.max(taleTier, shopTier), 1, 5);
  }

  function drawTargetReticle() {
    const showAim = state === "playing" && ptr.hover && !ptr.isTouch;
    document.body.classList.toggle("aiming", showAim);
    if (!showAim) return;

    const tier = getPacifierTier();
    const reach = (38 + save.upgrades.pillow * 3.5) * (feverTimer > 0 ? 1.15 : 1);
    let lockedOn = false;
    for (const h of hazards) {
      if (!h.dead && !h.whacked && Math.hypot(ptr.x - h.x, ptr.y - h.y) < h.r + reach) {
        lockedOn = true; break;
      }
    }
    if (!lockedOn && boss && !boss.defeated && Math.hypot(ptr.x - boss.x, ptr.y - boss.y) < boss.r + reach) {
      lockedOn = true;
    }
    if (!lockedOn) {
      for (const c of soothers) {
        if (!c.dead && Math.hypot(ptr.x - c.x, ptr.y - c.y) < c.r + reach * 0.7) {
          lockedOn = true; break;
        }
      }
    }

    const baseScale = 1.0 + (tier - 1) * 0.035;
    const pulse = lockedOn ? (1.15 + Math.sin(animTime * 20) * 0.06) : 1.0;
    const sc = baseScale * pulse * (ptr.down ? 0.88 : 1.0);
    const tilt = ptr.down
      ? -0.42
      : (lockedOn ? -0.20 + Math.sin(animTime * 22) * 0.14 : -0.22 + Math.sin(animTime * 3.5) * 0.05);

    ctx.save();
    ctx.translate(ptr.x, ptr.y);

    // 1. Soft dreamy lullaby halo behind pacifier (upgrades with tier + flares when locked on)
    const glowR = (lockedOn ? 38 : 28) + (tier - 1) * 3;
    const glowGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
    if (lockedOn || feverTimer > 0 || tier === 5) {
      glowGrad.addColorStop(0, "rgba(255, 223, 77, 0.54)");
      glowGrad.addColorStop(0.62, tier >= 4 ? "rgba(255, 148, 212, 0.26)" : "rgba(255, 175, 96, 0.22)");
      glowGrad.addColorStop(1, "rgba(255, 223, 77, 0)");
    } else if (tier === 4) {
      glowGrad.addColorStop(0, "rgba(255, 176, 232, 0.44)");
      glowGrad.addColorStop(0.65, "rgba(140, 235, 255, 0.20)");
      glowGrad.addColorStop(1, "rgba(140, 235, 255, 0)");
    } else if (tier === 3) {
      glowGrad.addColorStop(0, "rgba(255, 224, 115, 0.44)");
      glowGrad.addColorStop(0.65, "rgba(255, 190, 92, 0.16)");
      glowGrad.addColorStop(1, "rgba(255, 224, 115, 0)");
    } else if (tier === 2) {
      glowGrad.addColorStop(0, "rgba(196, 168, 255, 0.44)");
      glowGrad.addColorStop(0.68, "rgba(220, 210, 255, 0.16)");
      glowGrad.addColorStop(1, "rgba(196, 168, 255, 0)");
    } else {
      glowGrad.addColorStop(0, "rgba(156, 231, 255, 0.36)");
      glowGrad.addColorStop(0.7, "rgba(255, 255, 255, 0.12)");
      glowGrad.addColorStop(1, "rgba(156, 231, 255, 0)");
    }
    ctx.fillStyle = glowGrad;
    ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();

    // Tier 5: Celestial rotating golden sunburst halo ring
    if (tier === 5) {
      ctx.save();
      ctx.rotate(animTime * 0.9);
      ctx.strokeStyle = "rgba(255, 235, 128, 0.78)";
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(0, 0, 31 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Orbiting twinkling fairy stars (on lock-on, Fever, or ambient shimmer at Tier 4-5)
    const showStars = lockedOn || feverTimer > 0 || tier >= 4;
    if (showStars) {
      const starCount = (lockedOn || feverTimer > 0) ? (tier >= 4 ? 5 : 4) : (tier === 5 ? 3 : 2);
      const spin = animTime * (lockedOn ? 3.6 : 1.7);
      for (let i = 0; i < starCount; i++) {
        const a = spin + (i * Math.PI * 2) / starCount;
        const dist = (lockedOn ? 30 : 28) + (tier >= 4 ? 4 : 0) + Math.sin(animTime * 12 + i) * 2.5;
        ctx.save();
        ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
        ctx.fillStyle = i % 3 === 0 ? "#fff3a0" : (i % 3 === 1 ? "#ffb8e6" : "#a8f0ff");
        ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
        drawMiniStar(0, 0, lockedOn ? 5.6 : 4.2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.rotate(tilt);
    ctx.scale(sc, sc);

    // Tier 4 & 5: Fluttering translucent fairy wings attached to the sides of the shield!
    if (tier >= 4) {
      const flap = Math.sin(animTime * (lockedOn ? 18 : 9)) * 0.22;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.translate(18, -2);
        ctx.rotate(-0.22 + flap);
        const wingGrad = ctx.createLinearGradient(0, -10, 18, 8);
        if (tier === 5) {
          wingGrad.addColorStop(0, "rgba(255, 245, 165, 0.92)");
          wingGrad.addColorStop(0.55, "rgba(255, 182, 224, 0.85)");
          wingGrad.addColorStop(1, "rgba(160, 240, 255, 0.78)");
        } else {
          wingGrad.addColorStop(0, "rgba(225, 250, 255, 0.90)");
          wingGrad.addColorStop(1, "rgba(255, 184, 232, 0.82)");
        }
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        // Upper wing petal
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(6, -15, 21, -14, 18, -2);
        ctx.bezierCurveTo(16, 4, 6, 4, 0, 1);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Lower wing petal
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.bezierCurveTo(6, 1, 15, 6, 12, 12);
        ctx.bezierCurveTo(8, 15, 2, 10, 0, 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Soft translucent silicone nipple tip (warm honey at T1-2, golden pearl at T3-5)
    ctx.fillStyle = tier >= 3 ? "#fff4c2" : "#fff1c1";
    ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-6.5, -9);
    ctx.bezierCurveTo(-10, -21, -5, -28, 0, -28);
    ctx.bezierCurveTo(5, -28, 10, -21, 6.5, -9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Glossy highlight on nipple
    ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
    ctx.beginPath(); ctx.ellipse(-2.5, -20, 2.2, 4.5, -0.2, 0, Math.PI * 2); ctx.fill();

    // Curved butterfly pacifier shield (distinct storybook palette per tier + golden flare when locked on)
    const shieldGrad = ctx.createLinearGradient(-22, -12, 22, 12);
    if (lockedOn) {
      shieldGrad.addColorStop(0, "#fff7b8");
      shieldGrad.addColorStop(0.55, "#ffbe3b");
      shieldGrad.addColorStop(1, "#ff78b4");
    } else if (feverTimer > 0 || tier === 5) {
      shieldGrad.addColorStop(0, "#fff9c4");
      shieldGrad.addColorStop(0.5, "#ffd152");
      shieldGrad.addColorStop(1, "#ff87b8");
    } else if (tier === 4) {
      shieldGrad.addColorStop(0, "#c8f7ff");
      shieldGrad.addColorStop(0.52, "#e5b8ff");
      shieldGrad.addColorStop(1, "#ff99d6");
    } else if (tier === 3) {
      shieldGrad.addColorStop(0, "#fff4b8");
      shieldGrad.addColorStop(0.55, "#ffc845");
      shieldGrad.addColorStop(1, "#e8941c");
    } else if (tier === 2) {
      shieldGrad.addColorStop(0, "#f5eeff");
      shieldGrad.addColorStop(0.55, "#bfa1ff");
      shieldGrad.addColorStop(1, "#8462e8");
    } else {
      shieldGrad.addColorStop(0, "#d8f6ff");
      shieldGrad.addColorStop(0.55, "#74d4ff");
      shieldGrad.addColorStop(1, "#4ea8de");
    }
    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.bezierCurveTo(10, -14.5, 22, -10, 22, 0);
    ctx.bezierCurveTo(22, 10, 10, 13.5, 0, 10.5);
    ctx.bezierCurveTo(-10, 13.5, -22, 10, -22, 0);
    ctx.bezierCurveTo(-22, -10, -10, -14.5, 0, -10.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Cute vent cutouts on the left & right shield wings
    ctx.fillStyle = "rgba(42, 31, 61, 0.28)";
    ctx.beginPath(); ctx.ellipse(-13.5, 0, 3.2, 4.2, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13.5, 0, 3.2, 4.2, 0.2, 0, Math.PI * 2); ctx.fill();

    // Top glossy shine across shield
    ctx.strokeStyle = "rgba(255, 255, 255, 0.68)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, 2, 15, -2.55, -0.59); ctx.stroke();

    // Tier 3 & 5: Tiny gleaming Royal Crown perched right on the top rim of the shield!
    if (tier === 3 || tier === 5) {
      ctx.save();
      ctx.translate(0, -11);
      ctx.fillStyle = "#ffdf4d";
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-7.5, 2);
      ctx.lineTo(-9, -6.5);
      ctx.lineTo(-3.5, -2);
      ctx.lineTo(0, -8.5);
      ctx.lineTo(3.5, -2);
      ctx.lineTo(9, -6.5);
      ctx.lineTo(7.5, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = tier === 5 ? "#ff5d8f" : "#67d8ff";
      ctx.beginPath(); ctx.arc(0, -2.5, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Cute pull ring dangling beneath shield
    ctx.strokeStyle = INK; ctx.lineWidth = 7.2;
    ctx.beginPath(); ctx.arc(0, 13, 10.5, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = (lockedOn || feverTimer > 0 || tier >= 3) ? "#fff3a0" : (tier === 2 ? "#ece2ff" : "#fffdf7");
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 13, 10.5, 0.15, Math.PI - 0.15); ctx.stroke();

    // Center knob button right at (0, 0) for crisp exact aim precision
    const btnFill = lockedOn
      ? "#ff5d8f"
      : (tier === 5 ? "#ff6b9d" : tier === 4 ? "#ff85c0" : tier === 3 ? "#fff3b0" : tier === 2 ? "#463578" : "#fffef9");
    ctx.fillStyle = btnFill;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 0, 7.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Tier-specific center emblem right at exact aim point (0, 0)
    if (tier === 2 && !lockedOn) {
      // Glowing golden crescent moon emblem
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(0.5, 0, 4.1, 0.35, Math.PI * 2 - 0.35); ctx.fill();
      ctx.fillStyle = btnFill;
      ctx.beginPath(); ctx.arc(2.4, -0.6, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (tier >= 3 || lockedOn) {
      // Twinkling 4-point star jewel in center
      ctx.fillStyle = lockedOn ? "#fff9cc" : (tier === 3 ? "#ff7849" : "#fff9cc");
      drawMiniStar(0, 0, 4.6);
    } else {
      ctx.fillStyle = "#ffdf4d";
      ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function drawSwipeRibbon() {
    if (swipeTrail.length < 2) return;
    const tier = getPacifierTier();
    const ribbonCol = feverTimer > 0
      ? "#ffdf4d"
      : (tier === 5 ? "#ffdf4d" : tier === 4 ? "#ffb8e6" : tier === 3 ? "#ffe999" : tier === 2 ? "#e8dcff" : "#ffffff");
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < swipeTrail.length; i++) {
      const a = swipeTrail[i - 1], b = swipeTrail[i];
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.strokeStyle = ribbonCol;
      ctx.lineWidth = 6 + b.life * 18;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of particles) {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
      ctx.save();
      ctx.globalAlpha = a;
      if (p.kind === "zzz") {
        ctx.font = `900 ${p.size}px 'Trebuchet MS', sans-serif`; ctx.textAlign = "center";
        ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText("Z", p.x, p.y);
        ctx.fillStyle = "#dff6ff"; ctx.fillText("Z", p.x, p.y);
      } else if (p.kind === "note") {
        ctx.translate(p.x, p.y);
        ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 4, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(6, -16); ctx.lineTo(15, -12); ctx.stroke();
      } else if (p.kind === "tear") {
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = "#67d8ff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-p.size * 1.1, 0);
        ctx.quadraticCurveTo(0, -p.size * 0.9, p.size, 0);
        ctx.quadraticCurveTo(0, p.size * 0.9, -p.size * 1.1, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === "heart") {
        ctx.translate(p.x, p.y);
        const s = p.size * 0.52;
        ctx.fillStyle = "#ff85b3";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, s * 1.2);
        ctx.bezierCurveTo(-s * 1.6, 0, -s * 1.4, -s * 1.3, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 1.4, -s * 1.3, s * 1.6, 0, 0, s * 1.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === "coin") {
        ctx.translate(p.x, p.y);
        const spin = Math.max(0.28, Math.abs(Math.cos(animTime * 14 + p.x)));
        ctx.scale(spin, 1);
        ctx.fillStyle = "#ffdf4d"; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff8c4";
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === "star") {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color || "#fff3a0"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        drawMiniStar(0, 0, p.size);
        ctx.stroke();
      } else {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawOnboardingCue() {
    ctx.save();
    const targetH = hazards.find(h => !h.dead && !h.whacked);
    if (tutorialStep === 0 && targetH) {
      const h = targetH;
      const t = (animTime * 1.9) % 1;
      const pulse = 1 + Math.sin(animTime * 8) * 0.10;
      const sx = h.x - 85, sy = h.y + 45;
      const ex = h.x + 95, ey = h.y - 55;
      ctx.strokeStyle = "rgba(255,223,77,0.92)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(h.x, h.y, (h.r + 18) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffdf4d"; ctx.lineWidth = 7; ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#fffdf7"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(sx + (ex - sx) * t, sy + (ey - sy) * t, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const cueLabel = ptr.isTouch ? (LOCALE[lang]?.hintSwipeTouch || T("hintSwipe")) : T("hintSwipe");
      ctx.font = "900 22px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText(cueLabel, h.x, h.y - 56);
      ctx.fillStyle = "#ffdf4d"; ctx.fillText(cueLabel, h.x, h.y - 56);
    } else if (tutorialStep === 1 && baby && baby.y > 410) {
      ctx.font = "900 21px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText(T("hintBounce"), baby.x, baby.y + 84);
      ctx.fillStyle = "#7be4ff"; ctx.fillText(T("hintBounce"), baby.x, baby.y + 84);
    }
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawMiniStar(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.48;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  /* ==================== UI / HUD / TOOL DOCK / MODALS ==================== */
  const el = id => document.getElementById(id);

  function syncToolDock() {
    for (const key of ["BUBBLE", "VORTEX", "HUSH"]) {
      const def = POWER_DEFS[key];
      const btn = el(def.id);
      if (!btn) continue;
      const unlocked = Boolean(save.unlockedTools[key]);
      const cd = powerCd[key] || 0;
      const cooling = unlocked && cd > 0.05;
      btn.classList.toggle("locked", !unlocked);
      btn.classList.toggle("cooling", cooling);
      btn.classList.toggle("ready", unlocked && !cooling);
      const mask = el(def.mask);
      if (mask) mask.style.height = cooling ? `${Math.round((cd / def.cd) * 100)}%` : "0%";
      const txt = el(def.text);
      if (txt) txt.textContent = cooling ? `${Math.ceil(cd)}s` : "";
    }
  }

  function applyLocalizedText() {
    el("titleHeading").textContent = T("title");
    el("titleSub").textContent = T("subtitle");
    el("playBtnLabel").textContent = T("play");
    el("pauseHeading").textContent = T("paused");
    el("resumeBtn").textContent = T("resume");
    el("restartPauseBtn").textContent = T("restart");
    el("shopHeading").textContent = T("shop");
    el("lbHeading").textContent = T("leaderboard");
    el("feverLabel").textContent = T("fever");
  }

  function canAffordAnyShopItem() {
    for (const def of UPGRADES) {
      if ((save.upgrades[def.id] || 0) < def.max && save.coins >= upgradeCost(def)) return true;
    }
    for (const p of POWER_SHOP_ITEMS) {
      if (!save.unlockedTools[p.key] && save.coins >= p.cost) return true;
    }
    for (const hat of BABY_HATS) {
      if (!hat.trophy && !(save.cosmetics && save.cosmetics[hat.id]) && save.coins >= hat.cost) return true;
    }
    return false;
  }

  function lerpRgb(c1, c2, t) {
    const u = clamp(t, 0, 1);
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * u);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * u);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * u);
    return `rgb(${r},${g},${b})`;
  }

  function formatNightClock(frac) {
    // 12-Tale night spans 8 PM -> 7 AM -> SUNRISE!
    if (frac >= 0.99) return "SUNRISE!";
    const hrs = Math.floor(frac * 11); // 0..10 -> 8 PM .. 6 AM
    const h24 = (20 + hrs) % 24;
    if (h24 === 0) return "12 AM";
    return h24 > 12 ? `${h24 - 12} PM` : `${h24} AM`;
  }

  function updateNightSky(prefix, frac) {
    const f = clamp(frac, 0, 1);
    const topStop = el(`${prefix}SkyTop`);
    const botStop = el(`${prefix}SkyBot`);
    const dawnEl = el(`${prefix}SkyDawn`);
    const starsEl = el(`${prefix}SkyStars`);
    const moonEl = el(`${prefix}SkyMoon`);
    const sunEl = el(`${prefix}SkySun`);
    if (!topStop || !moonEl || !sunEl) return;

    // Sky color shifts smoothly: deep midnight -> indigo -> rosy pre-dawn -> golden morning!
    let topCol, botCol;
    if (f < 0.55) {
      const u = f / 0.55;
      topCol = lerpRgb([11, 17, 52], [35, 42, 108], u);
      botCol = lerpRgb([28, 42, 98], [94, 66, 138], u);
    } else if (f < 0.85) {
      const u = (f - 0.55) / 0.30;
      topCol = lerpRgb([35, 42, 108], [96, 86, 168], u);
      botCol = lerpRgb([94, 66, 138], [248, 138, 106], u);
    } else {
      const u = (f - 0.85) / 0.15;
      topCol = lerpRgb([96, 86, 168], [108, 188, 245], u);
      botCol = lerpRgb([248, 138, 106], [255, 224, 122], u);
    }
    topStop.setAttribute("stop-color", topCol);
    botStop.setAttribute("stop-color", botCol);

    // Dawn horizon glow blooms past halfway
    if (dawnEl) dawnEl.setAttribute("opacity", String(clamp((f - 0.45) / 0.45, 0, 1).toFixed(2)));
    // Twinkling stars fade out as morning arrives
    if (starsEl) starsEl.setAttribute("opacity", String(clamp(1 - (f - 0.55) / 0.38, 0, 1).toFixed(2)));

    // Crescent Moon arcs across the night sky from left (x=14) to right (x=96) and sets behind the hills!
    const moonU = clamp(f / 0.84, 0, 1);
    const moonX = 14 + moonU * 82;
    const moonY = 16.5 - Math.sin(moonU * Math.PI) * 10.5 + (moonU > 0.72 ? (moonU - 0.72) * 38 : 0);
    const moonOp = clamp(1 - (f - 0.72) / 0.18, 0, 1);
    moonEl.setAttribute("transform", `translate(${moonX.toFixed(1)}, ${moonY.toFixed(1)})`);
    moonEl.setAttribute("opacity", String(moonOp.toFixed(2)));

    // Golden Morning Sun rises up over the right hills from 55% -> 100%!
    const sunU = clamp((f - 0.52) / 0.48, 0, 1);
    const sunX = 104 + sunU * 6;
    const sunY = 26 - sunU * 16.5;
    sunEl.setAttribute("transform", `translate(${sunX.toFixed(1)}, ${sunY.toFixed(1)})`);
    sunEl.setAttribute("opacity", String(clamp(sunU * 1.4, 0, 1).toFixed(2)));
  }

  function updateHud() {
    document.body.classList.toggle("on-title", state === "title");
    el("levelBadge").textContent = `${T("level")} ${chapter.levelNum}`;
    el("coinCount").textContent = save.coins;
    el("scoreCount").textContent = score;
    const chChip = el("titleChapterChip");
    if (chChip) chChip.textContent = `${T("level")} ${chapter.levelNum}: ${T(chapter.nameKey)}`;

    const q = Math.min(chapter.quota, shushed);
    el("napFill").style.width = `${Math.round((q / Math.max(1, chapter.quota)) * 100)}%`;
    const qt = el("quotaText");
    if (qt) qt.textContent = bossPhase ? "BOSS!" : `${q}/${chapter.quota}`;

    // Living Passing Night Sky Window (8 PM midnight -> arcing moon -> rosy dawn -> rising morning sun!)
    const srText = el("sunriseText");
    if (srText) {
      const taleIdx = (chapter.levelNum - 1) % CHAPTERS.length;
      const inTale = (state === "clear" || state === "sunrise")
        ? 1
        : (bossPhase
          ? 0.78 + 0.22 * (1 - (boss ? Math.max(0, boss.hp) / Math.max(1, boss.maxHp) : 0))
          : 0.78 * (q / Math.max(1, chapter.quota)));
      const nightFrac = clamp((taleIdx + inTale) / CHAPTERS.length, 0, 1);
      updateNightSky("hud", nightFrac);
      srText.textContent = formatNightClock(nightFrac);
    }

    el("wakeFill").style.width = `${Math.min(100, Math.round(wake))}%`;
    el("wakeWrap").classList.toggle("danger", wake >= 65);

    const fPct = feverTimer > 0 ? Math.round((feverTimer / (4.5 + save.upgrades.lullaby * 0.55)) * 100) : Math.round(feverCharge);
    el("feverFill").style.width = `${fPct}%`;
    el("feverWrap").classList.toggle("fever-active", feverTimer > 0);
    el("feverWrap").style.opacity = (feverCharge > 0 || feverTimer > 0) ? "1" : "0.78";

    const bossWrap = el("bossBarWrap");
    if (bossWrap) {
      bossWrap.classList.toggle("visible", Boolean(boss && !boss.defeated && state === "playing"));
      bossWrap.classList.toggle("enraged", Boolean(boss && boss.enraged));
      if (boss) {
        const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
        el("bossNameText").textContent = boss.enraged ? `${boss.name} · ENRAGED!` : boss.name;
        el("bossHpText").textContent = `${pct}%`;
        el("bossFill").style.width = `${pct}%`;
      }
    }

    const twistBadge = el("twistBadge");
    if (twistBadge) {
      if (chapter.twist) {
        twistBadge.style.display = "inline-flex";
        twistBadge.textContent = `LOOP ${chapter.loop + 1} · ${chapter.twist.label}`;
      } else {
        twistBadge.style.display = "none";
      }
    }

    const pipWrap = el("cloudPips");
    if (pipWrap) {
      let html = "";
      for (let i = 0; i < cloudMaxCharges; i++) {
        html += `<span class="cloud-pip${i < cloudCharges ? " ready" : ""}"></span>`;
      }
      pipWrap.innerHTML = html;
    }

    const muted = AudioEngine.isEffectivelyMuted();
    el("muteIconOn").style.display = muted ? "none" : "block";
    el("muteIconOff").style.display = muted ? "block" : "none";

    const lbBtn = el("lbBtn");
    if (lbBtn) lbBtn.style.display = Platform.leaderboardType() === "not_available" ? "none" : "flex";

    const ptLabel = el("ptLevelLabel");
    if (ptLabel) ptLabel.textContent = `${T("level")} ${chapter.levelNum}`;
    syncToolDock();

    // Pulsing shop badge whenever the player can afford an upgrade or Baby Hat!
    const canShop = canAffordAnyShopItem();
    const sBadge = el("shopBadge");
    if (sBadge) sBadge.classList.toggle("show", canShop);
    const rsBadge = el("resultShopBadge");
    if (rsBadge) rsBadge.classList.toggle("show", canShop);

    // Compact Per-Tale Bonus Challenge Pill
    const chPill = el("challengePill");
    if (chPill) {
      if (activeChallenge && state === "playing") {
        chPill.style.display = "inline-flex";
        chPill.classList.toggle("done", activeChallenge.done);
        el("challengeText").textContent = activeChallenge.done
          ? `DONE! +${Math.round(activeChallenge.reward * chapter.rewardMult)}`
          : activeChallenge.label;
      } else {
        chPill.style.display = "none";
      }
    }
  }

  let bannerTimer = null;
  function showChapterBanner(lvl, name, isBossBanner) {
    const b = el("chapterBanner");
    const loopTag = chapter.loop > 0 ? ` · LOOP ${chapter.loop + 1}` : "";
    el("bannerLevel").textContent = `${T("level")} ${lvl}${loopTag}`;
    el("bannerName").textContent = name;
    const bt = el("bannerTwist");
    if (bt) {
      if (!isBossBanner && chapter.twist) {
        bt.style.display = "block";
        bt.textContent = `${chapter.twist.label}: ${chapter.twist.desc}`;
      } else {
        bt.style.display = "none";
      }
    }
    b.classList.add("show");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => b.classList.remove("show"), chapter.twist && !isBossBanner ? 2800 : 2200);
  }

  function hideAllModals() {
    for (const id of ["titleOverlay", "pauseModal", "resultModal", "shopModal", "lbModal", "taleModal", "helpModal"]) {
      const node = el(id);
      if (node) node.classList.remove("open");
    }
  }

  function showResultModal(won, stars) {
    hideAllModals();
    const m = el("resultModal");
    const isNight = Boolean(won && sunriseInfo);
    el("resultTitle").textContent = isNight
      ? (sunriseInfo.isFairyFinale
          ? "FAIRY-TALE SUNRISE!"
          : (sunriseInfo.nightNum === 1 ? "MYTHIC DAWN COMPLETE!" : `NIGHT ${sunriseInfo.nightNum} COMPLETE!`))
      : (won ? T("levelClear") : T("wokeUp"));
    el("resultTitle").className = won ? "modal-title win" : "modal-title lose";
    el("resultSub").textContent = isNight
      ? (sunriseInfo.isFairyFinale
          ? `You cleared all 12 Fairy Tales! Ready for Book III: Myths & Legends?`
          : `You kept the baby asleep through all 18 Tales & Myths! Huge Babysitter Payday!`)
      : (won ? T("clearSub") : `Woken by ${lastWakeCause.label}! ${T("wokeSub")}`);

    const nb = el("resultNightBadge");
    if (nb) {
      if (isNight) {
        nb.classList.add("show");
        nb.textContent = sunriseInfo.unlockedTrophy
          ? `BABYSITTER PAYDAY: +${sunriseInfo.nightTip} COINS · ${sunriseInfo.unlockedTrophy} UNLOCKED & WORN!`
          : `BABYSITTER PAYDAY: +${sunriseInfo.nightTip} BONUS COINS · +${sunriseInfo.bonusScore || (2000 * sunriseInfo.nightNum)} SCORE!`;
      } else {
        nb.classList.remove("show");
      }
    }

    const rsw = el("resultSunriseWrap");
    if (rsw) {
      if (won) {
        const doneInNight = ((chapter.levelNum - 1) % CHAPTERS.length) + 1;
        const frac = isNight ? 1 : (doneInNight / CHAPTERS.length);
        rsw.classList.add("show");
        updateNightSky("res", frac);
        el("resultSunriseLabel").textContent = isNight
          ? (sunriseInfo.isFairyFinale ? `FAIRY-TALE SUNRISE REACHED! (12/12)` : `MYTHIC SUNRISE REACHED! (${CHAPTERS.length}/${CHAPTERS.length})`)
          : `${formatNightClock(frac)} · ${doneInNight}/${CHAPTERS.length} TALES TO SUNRISE`;
      } else {
        rsw.classList.remove("show");
      }
    }
    el("resultStats").innerHTML = `
      <div class="stat-box"><span>${T("score")}</span><b>${score}</b></div>
      <div class="stat-box"><span>${T("coins")}</span><b>+${levelCoins}</b></div>
      <div class="stat-box"><span>${T("best")}</span><b>${save.bestScore}</b></div>
    `;

    const starsEl = el("resultStars");
    starsEl.style.display = won ? "flex" : "none";
    if (won) {
      starsEl.innerHTML = [1, 2, 3].map(n =>
        `<svg class="star-svg ${n <= stars ? "earned" : ""}" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 3l5.2 10.6 11.7 1.7-8.5 8.2 2 11.6L20 29.6 9.6 35.1l2-11.6-8.5-8.2 11.7-1.7z" stroke="#2b211e" stroke-width="3" stroke-linejoin="round"/>
        </svg>`
      ).join("");
    }

    const primary = el("resultPrimaryBtn");
    primary.textContent = isNight
      ? (sunriseInfo.isFairyFinale ? "ENTER BOOK III: MYTHS!" : `START NIGHT ${sunriseInfo.nightNum + 1} (TWISTS!)`)
      : (won ? T("nextLevel") : T("retry"));
    primary.onclick = async () => {
      AudioEngine.play("coin_upgrade", { volume: 0.75 });
      if (chapter.levelNum > 1) {
        await Platform.interstitial(won ? "level_complete" : "level_retry");
      }
      startLevel(won ? chapter.levelNum + 1 : chapter.levelNum, !won);
    };

    const adBtn = el("resultAdBtn");
    const canReward = Platform.isRewardedSupported();
    if (won && canReward && !doubledThisWin && levelCoins > 0) {
      adBtn.style.display = "flex";
      el("resultAdLabel").textContent = T("watchAdDouble");
      adBtn.disabled = false;
      adBtn.onclick = async () => {
        adBtn.disabled = true;
        const earned = await Platform.rewarded("double_coins");
        if (earned) {
          doubledThisWin = true;
          save.coins += levelCoins;
          levelCoins *= 2;
          persistSave();
          AudioEngine.play("coin_upgrade", { volume: 0.95 });
          el("resultAdLabel").textContent = T("doubled");
          el("resultStats").querySelectorAll("b")[1].textContent = `+${levelCoins}`;
          updateHud();
        } else { adBtn.disabled = false; }
      };
    } else if (!won && canReward && !reviveUsedThisAttempt) {
      adBtn.style.display = "flex";
      el("resultAdLabel").textContent = T("watchAdRevive");
      adBtn.disabled = false;
      adBtn.onclick = async () => {
        adBtn.disabled = true;
        const earned = await Platform.rewarded("snooze_revive");
        if (earned) {
          reviveUsedThisAttempt = true;
          wake = 24;
          bubbleShieldTimer = 5.0;
          state = "playing";
          hideAllModals();
          hazards = [];
          AudioEngine.setMusicRate(1.0);
          AudioEngine.duckMusic(false);
          AudioEngine.play("magic_harp", { volume: 0.92 });
          spawnPopup(WORLD * 0.5, 280, "SANDMAN REVIVE!", "#52e5a5", 30);
          updateHud();
        } else { adBtn.disabled = false; }
      };
    } else {
      adBtn.style.display = "none";
    }

    m.classList.add("open");
  }

  function renderShop() {
    el("shopCoins").textContent = save.coins;
    const tUp = el("shopTabUpgrades"), tBoost = el("shopTabBoosts"), tHat = el("shopTabHats");
    if (tUp) tUp.classList.toggle("active", shopTab === "upgrades");
    if (tBoost) tBoost.classList.toggle("active", shopTab === "boosts");
    if (tHat) tHat.classList.toggle("active", shopTab === "hats");

    const list = el("shopList");
    list.innerHTML = "";
    if (shopTab === "boosts") {
      if (!save.pendingBoosts) save.pendingBoosts = {};
      // Permanent Super Power unlocks (Vortex / Hush)
      for (const p of POWER_SHOP_ITEMS) {
        const owned = Boolean(save.unlockedTools[p.key]);
        const canBuy = !owned && save.coins >= p.cost;
        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-info">
            <div class="shop-name">${escapeHtml(p.name)} <span class="shop-lvl">${owned ? "UNLOCKED" : "POWER"}</span></div>
            <div class="shop-desc">${escapeHtml(p.desc)}</div>
          </div>
          <button class="btn-cartoon btn-buy" ${(owned || !canBuy) ? "disabled" : ""}>
            ${owned ? "OWNED" : p.cost}
          </button>
        `;
        row.querySelector("button").onclick = () => {
          if (owned || save.coins < p.cost) return;
          save.coins -= p.cost;
          save.unlockedTools[p.key] = true;
          persistSave();
          AudioEngine.play("magic_harp", { volume: 0.9 });
          Platform.trackEvent("upgrade_purchased", { upgrade_id: `power_${p.key.toLowerCase()}`, level: 1 });
          syncToolDock();
          renderShop();
          updateHud();
        };
        list.appendChild(row);
      }
      // Single-Tale consumable Nursery Boosts
      const midTale = prevStateBeforeModal === "playing";
      for (const b of TALE_BOOSTS) {
        const armed = Boolean((midTale && activeBoosts[b.id]) || save.pendingBoosts[b.id]);
        const canBuy = !armed && save.coins >= b.cost;
        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-info">
            <div class="shop-name">${escapeHtml(b.name)}${armed ? ' <span class="shop-lvl">ACTIVE</span>' : ' <span class="shop-lvl">1 TALE</span>'}</div>
            <div class="shop-desc">${escapeHtml(b.desc)}</div>
          </div>
          <button class="btn-cartoon btn-buy" ${(armed || !canBuy) ? "disabled" : ""}>
            ${armed ? "ACTIVE" : b.cost}
          </button>
        `;
        row.querySelector("button").onclick = () => {
          if (armed || save.coins < b.cost) return;
          save.coins -= b.cost;
          if (midTale) {
            activeBoosts[b.id] = true;
            if (b.id === "shield") bubbleShieldTimer = Math.max(bubbleShieldTimer, 10.0);
            else if (b.id === "fever") feverCharge = Math.min(100, feverCharge + 50);
            else if (b.id === "soothers") sootherTimer = Math.min(sootherTimer, 1.5);
          } else {
            save.pendingBoosts[b.id] = true;
          }
          persistSave();
          AudioEngine.play("coin_upgrade", { volume: 0.9 });
          Platform.trackEvent("upgrade_purchased", { upgrade_id: `boost_${b.id}`, level: 1 });
          renderShop();
          updateHud();
        };
        list.appendChild(row);
      }
      return;
    }
    if (shopTab === "hats") {
      if (!save.cosmetics) save.cosmetics = { none: true };
      for (const hat of BABY_HATS) {
        const owned = Boolean(save.cosmetics[hat.id]);
        const equipped = (save.equippedHat || "none") === hat.id;
        const canBuy = !owned && !hat.trophy && save.coins >= hat.cost;
        const row = document.createElement("div");
        row.className = "shop-item";
        const btnLabel = equipped ? "WORN" : (owned ? "WEAR" : (hat.trophy ? (hat.id === "laurel" ? "TALE 19" : "TALE 13") : hat.cost));
        row.innerHTML = `
          <div class="shop-info">
            <div class="shop-name">${escapeHtml(hat.name)}${equipped ? ' <span class="shop-lvl">EQUIPPED</span>' : ""}</div>
            <div class="shop-desc">${escapeHtml(hat.desc)}</div>
          </div>
          <button class="btn-cartoon btn-buy" ${(equipped || (!owned && !canBuy)) ? "disabled" : ""}>
            ${btnLabel}
          </button>
        `;
        row.querySelector("button").onclick = () => {
          if (equipped) return;
          if (!owned) {
            if (save.coins < hat.cost) return;
            save.coins -= hat.cost;
            save.cosmetics[hat.id] = true;
            Platform.trackEvent("upgrade_purchased", { upgrade_id: `hat_${hat.id}`, level: 1 });
          }
          save.equippedHat = hat.id;
          persistSave();
          AudioEngine.play("magic_harp", { volume: 0.85, rate: 1.08 });
          renderShop();
          updateHud();
        };
        list.appendChild(row);
      }
      return;
    }

    for (const def of UPGRADES) {
      const lvl = save.upgrades[def.id] || 0;
      const maxed = lvl >= def.max;
      const cost = upgradeCost(def);
      const canBuy = !maxed && save.coins >= cost;
      const row = document.createElement("div");
      row.className = "shop-item";
      row.innerHTML = `
        <div class="shop-info">
          <div class="shop-name">${T(def.nameKey)} <span class="shop-lvl">Lv ${lvl}/${def.max}</span></div>
          <div class="shop-desc">${T(def.descKey)}</div>
        </div>
        <button class="btn-cartoon btn-buy" ${canBuy ? "" : "disabled"}>
          ${maxed ? T("maxed") : cost}
        </button>
      `;
      row.querySelector("button").onclick = () => {
        if (maxed || save.coins < cost) return;
        save.coins -= cost;
        save.upgrades[def.id] = lvl + 1;
        persistSave();
        AudioEngine.play("coin_upgrade", { volume: 0.9 });
        Platform.trackEvent("upgrade_purchased", { upgrade_id: def.id, level: save.upgrades[def.id] });
        cloudMaxCharges = 2 + save.upgrades.clouds;
        cloudCharges = Math.min(cloudMaxCharges, cloudCharges + 1);
        renderShop();
        updateHud();
      };
      list.appendChild(row);
    }
  }

  let prevStateBeforeModal = "playing";
  function openShop() {
    prevStateBeforeModal = state;
    if (state === "playing") state = "paused";
    renderShop();
    el("shopModal").classList.add("open");
  }
  function closeShop() {
    el("shopModal").classList.remove("open");
    if (prevStateBeforeModal === "playing" && !Platform.paused) state = "playing";
  }

  async function openLeaderboard() {
    const type = Platform.leaderboardType();
    if (type === "not_available") return;
    if (type === "native_popup" || type === "native") { await Platform.showLeaderboard(); return; }
    prevStateBeforeModal = state;
    if (state === "playing") state = "paused";
    const list = el("lbList");
    list.innerHTML = `<div class="lb-empty">...</div>`;
    el("lbModal").classList.add("open");
    const entries = await Platform.topScores();
    const myId = Platform.playerId();
    if (!entries.length) { list.innerHTML = `<div class="lb-empty">${T("best")}: ${save.bestScore}</div>`; return; }
    list.innerHTML = entries.slice(0, 10).map((e, i) => `
      <div class="lb-row${e.id && e.id === myId ? " me" : ""}">
        <span class="lb-rank">#${e.rank || i + 1}</span>
        <span class="lb-name">${escapeHtml(e.name || "Player")}</span>
        <span class="lb-score">${Math.floor(e.score || 0)}</span>
      </div>
    `).join("");
  }
  function closeLeaderboard() {
    el("lbModal").classList.remove("open");
    if (prevStateBeforeModal === "playing" && !Platform.paused) state = "playing";
  }

  function openTalePicker() {
    prevStateBeforeModal = state;
    if (state === "playing") state = "paused";
    const starsMap = save.taleStars || {};
    const totalEarned = Object.values(starsMap).reduce((a, b) => a + b, 0);
    const totalEl = el("taleStarsTotal");
    if (totalEl) totalEl.textContent = `${totalEarned}/${CHAPTERS.length * 3}`;

    const miniStarSvg = earned => `<svg class="mini-star${earned ? " earned" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5-4.7-4.6 6.5-.9z" stroke="#2b211e" stroke-width="2" stroke-linejoin="round"/></svg>`;

    const grid = el("taleGrid");
    const renderCards = (startIdx, endIdx) => CHAPTERS.slice(startIdx, endIdx).map((ch, offset) => {
      const idx = startIdx + offset;
      const lvl = idx + 1;
      const earned = starsMap[String(lvl)] || 0;
      const isCurrent = ((chapter.levelNum - 1) % CHAPTERS.length) === idx && chapter.loop === 0;
      return `
        <button class="tale-card-btn${isCurrent ? " active" : ""}" data-lvl="${lvl}" type="button">
          <div class="tale-card-top">
            <span class="tale-card-num">${T("level")} ${lvl}</span>
            <span class="tale-card-stars">${[1, 2, 3].map(n => miniStarSvg(n <= earned)).join("")}</span>
          </div>
          <span class="tale-card-name">${escapeHtml(T(ch.nameKey))}</span>
        </button>
      `;
    }).join("");

    const encoreLvl = chapter.loop >= 1 ? chapter.levelNum + 1 : (CHAPTERS.length + 1);
    const encoreLabel = chapter.loop >= 1
      ? `ENDLESS ENCORE · JUMP TO TALE ${encoreLvl} (LOOP ${Math.floor((encoreLvl - 1) / CHAPTERS.length) + 1} TWISTS)`
      : `ENDLESS ENCORE · PLAY TALE ${CHAPTERS.length + 1}+ (LOOP 2 TWISTS!)`;

    grid.innerHTML = `
      <div class="tale-book-hdr">HOLIDAY SPECIAL · CHRISTMAS EVE (1)</div>
      ${renderCards(0, 1)}
      <div class="tale-book-hdr">BOOK I · CLASSIC NURSERY TALES (2–7)</div>
      ${renderCards(1, 7)}
      <div class="tale-book-hdr">BOOK II · ENCHANTED REALMS (8–13)</div>
      ${renderCards(7, 13)}
      <div class="tale-book-hdr">BOOK III · MYTHS &amp; LEGENDS (14–19)</div>
      ${renderCards(13, 19)}
      <button class="tale-encore-btn" data-lvl="${encoreLvl}" type="button">
        <span>${encoreLabel}</span>
        <small>Active Stage Twists · Enraged Bosses · 1.5x+ Coins &amp; Score</small>
      </button>
    `;
    grid.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        AudioEngine.unlock();
        AudioEngine.play("coin_upgrade", { volume: 0.75 });
        jumpToLevel(Number(btn.dataset.lvl) || 1);
      };
    });
    el("taleModal").classList.add("open");
  }
  function closeTalePicker() {
    el("taleModal").classList.remove("open");
    if (prevStateBeforeModal === "playing" && !Platform.paused) state = "playing";
  }

  function openHelp() {
    prevStateBeforeModal = state;
    if (state === "playing") state = "paused";
    el("helpModal").classList.add("open");
  }
  function closeHelp() {
    el("helpModal").classList.remove("open");
    if (prevStateBeforeModal === "playing" && !Platform.paused) state = "playing";
  }

  function jumpToLevel(lvl) {
    AudioEngine.setPaused(false);
    startLevel(Math.max(1, Math.floor(lvl || 1)), false);
  }
  function resetToTaleOne() {
    score = 0;
    save.level = 1;
    persistSave();
    AudioEngine.setPaused(false);
    startLevel(1, false);
  }

  window.__dwtbJumpLevel = jumpToLevel;
  window.__dwtbRestartGame = resetToTaleOne;
  window.__dwtbGetLevel = () => chapter.levelNum;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  }

  /* ==================== MAIN RAF LOOP ==================== */
  let lastTs = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    const rawDtMs = ts - lastTs;
    lastTs = ts;

    Platform.recordFrame(rawDtMs, state === "playing");
    const dt = Math.min(0.04, Math.max(0.001, rawDtMs / 1000));
    if (!Platform.paused && state !== "paused") update(dt);
    draw();

    if (!firstFrameSent) {
      firstFrameSent = true;
      Platform.setLoadingProgress(100);
      Platform.gameReady();
      startLazyPreloadRemaining();
    }
  }

  /* ==================== BOOTSTRAP ==================== */
  async function boot() {
    await Platform.init();
    Platform.setLoadingProgress(10);

    lang = Platform.language();
    if (!LOCALE[lang]) lang = "en";
    AudioEngine.setPlatformAudio(Platform.audioEnabled());

    Platform.onAudioChange(enabled => { AudioEngine.setPlatformAudio(enabled); updateHud(); });
    Platform.onPause(() => {
      AudioEngine.setPaused(true);
      if (state === "playing") { state = "paused"; el("pauseModal").classList.add("open"); }
    });
    Platform.onResume(() => AudioEngine.setPaused(false));

    const loadedSave = await Platform.load();

    if (loadedSave && typeof loadedSave === "object") {
      save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loadedSave,
        taleStars: { ...(loadedSave.taleStars || {}) },
        upgrades: { ...DEFAULT_SAVE.upgrades, ...(loadedSave.upgrades || {}) },
        cosmetics: { none: true, ...(loadedSave.cosmetics || {}) },
        equippedHat: loadedSave.equippedHat || "none",
        pendingBoosts: { ...(loadedSave.pendingBoosts || {}) },
        unlockedTools: {
          ...DEFAULT_SAVE.unlockedTools,
          ...(loadedSave.unlockedTools || {}),
          BUBBLE: true,
          VORTEX: Boolean((loadedSave.unlockedTools && (loadedSave.unlockedTools.VORTEX || loadedSave.unlockedTools.MAGNET)))
        }
      };
      if (!loadedSave.xmas2026Seen) {
        save.level = 1;
        save.xmas2026Seen = true;
        persistSave();
      }
      AudioEngine.setUserMuted(Boolean(save.muted));
    }

    // Fast startup: only preload core + starting Tale assets before gameReady (~1.4 MiB instead of 7.65 MiB)
    const initialImgSet = new Set(CORE_IMG_KEYS);
    collectChapterImageKeys(getChapterForLevel(save.level || 1)).forEach(k => initialImgSet.add(k));

    let imgPct = 0, audPct = 0;
    const syncProg = () => Platform.setLoadingProgress(10 + (imgPct * 0.55 + audPct * 0.30));

    await Promise.all([
      preloadImages([...initialImgSet], p => { imgPct = p; syncProg(); }),
      AudioEngine.preload(p => { audPct = p; syncProg(); })
    ]);

    applyLocalizedText();
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", () => setTimeout(resize, 80));

    canvas.addEventListener("pointerdown", onPointerDown, { passive: false });
    canvas.addEventListener("pointerleave", () => { if (!ptr.down) ptr.hover = false; });
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", e => e.preventDefault());

    // Bottom 1-Tap Super Powers Dock + Desktop 1/2/3 hotkeys (keycaps hidden on touch devices!)
    const dock = el("toolDock");
    if (dock) {
      dock.addEventListener("pointerdown", e => e.stopPropagation());
      for (const key of ["BUBBLE", "VORTEX", "HUSH"]) {
        const btn = el(POWER_DEFS[key].id);
        if (!btn) continue;
        btn.onclick = e => {
          e.stopPropagation();
          AudioEngine.unlock();
          castPower(key);
        };
      }
    }
    window.addEventListener("keydown", e => {
      if (state !== "playing" || e.repeat) return;
      if (e.key === "1") castPower("BUBBLE");
      else if (e.key === "2") castPower("VORTEX");
      else if (e.key === "3") castPower("HUSH");
    });

    el("playBtn").onclick = () => {
      AudioEngine.unlock();
      AudioEngine.play("coin_upgrade", { volume: 0.85 });
      startLevel(save.level || 1, false);
    };
    el("muteBtn").onclick = () => {
      AudioEngine.unlock();
      const next = !AudioEngine.isUserMuted();
      AudioEngine.setUserMuted(next);
      save.muted = next;
      persistSave();
      updateHud();
    };
    el("pauseBtn").onclick = () => {
      if (state !== "playing") return;
      state = "paused";
      AudioEngine.setPaused(true);
      el("pauseModal").classList.add("open");
    };
    el("resumeBtn").onclick = () => {
      el("pauseModal").classList.remove("open");
      AudioEngine.setPaused(false);
      if (state === "paused") state = "playing";
    };
    el("closePauseBtn").onclick = el("resumeBtn").onclick;
    el("restartPauseBtn").onclick = async () => {
      el("pauseModal").classList.remove("open");
      AudioEngine.setPaused(false);
      if (chapter.levelNum > 1) await Platform.interstitial("restart");
      startLevel(chapter.levelNum, true);
    };
    el("newGameBtn").onclick = () => {
      AudioEngine.unlock();
      AudioEngine.play("coin_upgrade", { volume: 0.8 });
      resetToTaleOne();
    };
    el("restartHudBtn").onclick = () => {
      AudioEngine.unlock();
      AudioEngine.play("coin_upgrade", { volume: 0.75 });
      AudioEngine.setPaused(false);
      startLevel(chapter.levelNum, true);
    };
    el("levelBadge").onclick = () => { AudioEngine.unlock(); openTalePicker(); };
    if (el("sunriseWrap")) el("sunriseWrap").onclick = () => { AudioEngine.unlock(); openTalePicker(); };
    el("closeTaleBtn").onclick = closeTalePicker;
    if (el("helpBtn")) el("helpBtn").onclick = () => { AudioEngine.unlock(); openHelp(); };
    if (el("titleHelpBtn")) el("titleHelpBtn").onclick = e => { e.stopPropagation(); AudioEngine.unlock(); openHelp(); };
    if (el("titleFooterHelpBtn")) el("titleFooterHelpBtn").onclick = e => { e.stopPropagation(); AudioEngine.unlock(); openHelp(); };
    if (el("pauseHelpBtn")) el("pauseHelpBtn").onclick = e => { e.stopPropagation(); AudioEngine.unlock(); openHelp(); };
    if (el("closeHelpBtn")) el("closeHelpBtn").onclick = closeHelp;
    if (el("helpGotItBtn")) el("helpGotItBtn").onclick = closeHelp;
    el("shopBtn").onclick = () => { AudioEngine.unlock(); openShop(); };
    el("resultShopBtn").onclick = () => { AudioEngine.unlock(); openShop(); };
    el("closeShopBtn").onclick = closeShop;
    if (el("shopTabUpgrades")) el("shopTabUpgrades").onclick = () => { shopTab = "upgrades"; renderShop(); };
    if (el("shopTabBoosts")) el("shopTabBoosts").onclick = () => { shopTab = "boosts"; renderShop(); };
    if (el("shopTabHats")) el("shopTabHats").onclick = () => { shopTab = "hats"; renderShop(); };
    el("lbBtn").onclick = () => { AudioEngine.unlock(); openLeaderboard(); };
    el("closeLbBtn").onclick = closeLeaderboard;

    // Local Playtest Bar (< TALE X > | Restart | Reload)
    const isLocalPreview = (
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1" ||
      new URLSearchParams(location.search).has("dev")
    );
    const ptBar = el("playtestBar");
    if (ptBar && isLocalPreview) {
      ptBar.classList.add("visible");
      ptBar.addEventListener("pointerdown", e => e.stopPropagation());
      el("ptPrevBtn").onclick = e => {
        e.stopPropagation(); AudioEngine.unlock();
        AudioEngine.play("coin_upgrade", { volume: 0.65 });
        jumpToLevel(Math.max(1, chapter.levelNum - 1));
      };
      el("ptNextBtn").onclick = e => {
        e.stopPropagation(); AudioEngine.unlock();
        AudioEngine.play("coin_upgrade", { volume: 0.65 });
        jumpToLevel(chapter.levelNum + 1);
      };
      el("ptLevelLabel").style.cursor = "pointer";
      el("ptLevelLabel").onclick = e => { e.stopPropagation(); AudioEngine.unlock(); openTalePicker(); };
      el("ptRestartBtn").onclick = e => {
        e.stopPropagation(); AudioEngine.unlock();
        AudioEngine.play("coin_upgrade", { volume: 0.8 });
        resetToTaleOne();
      };
      el("ptReloadBtn").onclick = e => {
        e.stopPropagation();
        const u = new URL(window.location.href);
        u.searchParams.set("_r", String(Date.now()));
        window.location.replace(u.toString());
      };
    }

    chapter = getChapterForLevel(save.level || 1);
    unlockToolsForLevel(chapter.levelNum);
    buildStage(chapter);
    state = "title";
    el("titleOverlay").classList.add("open");
    updateHud();

    document.body.classList.add("ready");
    requestAnimationFrame(frame);
  }

  boot();
})();
