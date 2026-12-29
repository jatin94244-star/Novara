export const LANGUAGES = [
  {
    id: "japanese",
    iso: "ja",
    code: "JA",
    name: "Japanese",
    native: "日本語",
    speechLang: "ja-JP",
    certName: "JLPT",
    certLevels: ["N5", "N4", "N3", "N2", "N1"],
    placeholder: "例：私は学生です。",
  },
  {
    id: "korean",
    iso: "ko",
    code: "KO",
    name: "Korean",
    native: "한국어",
    speechLang: "ko-KR",
    certName: "TOPIK",
    certLevels: ["I-1", "I-2", "II-3", "II-4", "II-5"],
    placeholder: "예: 저는 학생입니다.",
  },
  {
    id: "spanish",
    iso: "es",
    code: "ES",
    name: "Spanish",
    native: "Español",
    speechLang: "es-ES",
    certName: "DELE",
    certLevels: ["A1", "A2", "B1", "B2", "C1"],
    placeholder: "Ej.: Me gustaría un café, por favor.",
  },
  {
    id: "french",
    iso: "fr",
    code: "FR",
    name: "French",
    native: "Français",
    speechLang: "fr-FR",
    certName: "DELF",
    certLevels: ["A1", "A2", "B1", "B2", "C1"],
    placeholder: "Ex. : Je voudrais un café, s'il vous plaît.",
  },
  {
    id: "german",
    iso: "de",
    code: "DE",
    name: "German",
    native: "Deutsch",
    speechLang: "de-DE",
    certName: "Goethe",
    certLevels: ["A1", "A2", "B1", "B2", "C1"],
    placeholder: "z. B.: Ich lerne jeden Tag Deutsch.",
  },
  {
    id: "mandarin",
    iso: "zh",
    code: "ZH",
    name: "Mandarin",
    native: "中文",
    speechLang: "zh-CN",
    certName: "HSK",
    certLevels: ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5"],
    placeholder: "例：我想喝一杯咖啡。",
  },
  {
    id: "italian",
    iso: "it",
    code: "IT",
    name: "Italian",
    native: "Italiano",
    speechLang: "it-IT",
    certName: "CILS",
    certLevels: ["A1", "A2", "B1", "B2", "C1"],
    placeholder: "Es.: Vorrei un caffè, per favore.",
  },
  {
    id: "english",
    iso: "en",
    code: "EN",
    name: "English",
    native: "English",
    speechLang: "en-US",
    certName: "CEFR",
    certLevels: ["A2", "B1", "B2", "C1", "C2"],
    placeholder: "e.g., Could you recommend a good book?",
  },
];

export const LANGUAGE_BY_NAME = Object.fromEntries(
  LANGUAGES.map((lang) => [lang.name, lang])
);

export const LANGUAGE_BY_ID = Object.fromEntries(
  LANGUAGES.map((lang) => [lang.id, lang])
);

export function getLanguageMeta(nameOrId) {
  if (!nameOrId) return LANGUAGES[0];
  const key = String(nameOrId).trim();
  if (LANGUAGE_BY_NAME[key]) return LANGUAGE_BY_NAME[key];
  const lower = key.toLowerCase();
  return (
    LANGUAGE_BY_ID[lower] ||
    LANGUAGES.find((l) => l.iso === lower || l.name.toLowerCase() === lower) ||
    LANGUAGES[0]
  );
}

export const LEVELS = [
  { id: "beginner", title: "Beginner", description: "Starting from the foundations" },
  { id: "elementary", title: "Elementary", description: "Building everyday phrases" },
  { id: "intermediate", title: "Intermediate", description: "Holding natural conversations" },
  { id: "advanced", title: "Advanced", description: "Refining nuance and fluency" },
];

function makeLesson(id, title, subtitle, level, xp, duration, vocabulary, questions) {
  return { id, title, subtitle, level, maxXP: xp, xp, duration, vocabulary, questions };
}

export const CURRICULUM_LESSONS = {
  Japanese: [
    makeLesson(1, "Greetings & Politeness", "Essential Japanese greetings for daily encounters.", "Beginner", 100, "6 min",
      [
        { jp: "こんにちは", romaji: "Konnichiwa", meaning: "Hello" },
        { jp: "おはよう", romaji: "Ohayou", meaning: "Good morning" },
        { jp: "ありがとう", romaji: "Arigatou", meaning: "Thank you" },
        { jp: "さようなら", romaji: "Sayounara", meaning: "Goodbye" },
      ],
      [
        { question: "What does 「こんにちは」 mean?", options: ["Hello", "Thank you", "Good night", "Sorry"], answer: "Hello", explanation: "こんにちは is the standard daytime greeting." },
        { question: "What does 「ありがとう」 mean?", options: ["Goodbye", "Thank you", "Hello", "Sorry"], answer: "Thank you", explanation: "ありがとう expresses gratitude casually; add ございます for politeness." },
        { question: "Which phrase means Good morning?", options: ["おはよう", "こんばんは", "ありがとう", "さようなら"], answer: "おはよう", explanation: "おはよう (or おはようございます) means good morning." },
        { question: "Which phrase means Goodbye?", options: ["こんにちは", "ありがとう", "さようなら", "おはよう"], answer: "さようなら", explanation: "さようなら means goodbye." },
      ]
    ),
    makeLesson(2, "Introduce Yourself", "Share your name and polite self-introductions.", "Beginner", 100, "7 min",
      [
        { jp: "わたし", romaji: "Watashi", meaning: "I / Me" },
        { jp: "なまえ", romaji: "Namae", meaning: "Name" },
        { jp: "はじめまして", romaji: "Hajimemashite", meaning: "Nice to meet you" },
        { jp: "です", romaji: "Desu", meaning: "Am / Is / Are" },
      ],
      [
        { question: "How do you say 'I am Alex' politely?", options: ["わたしは アレックスです", "ありがとう アレックス", "おはよう アレックス", "さようなら アレックス"], answer: "わたしは アレックスです", explanation: "わたしは〜です is the core self-introduction pattern." },
        { question: "What does 「はじめまして」 mean?", options: ["Good night", "Nice to meet you", "Thank you", "See you"], answer: "Nice to meet you", explanation: "はじめまして is used when meeting someone for the first time." },
        { question: "What does 「わたし」 mean?", options: ["You", "Friend", "I / Me", "Teacher"], answer: "I / Me", explanation: "わたし is the standard neutral pronoun for I/me." },
        { question: "Which word means name?", options: ["なまえ", "ともだち", "せんせい", "がくせい"], answer: "なまえ", explanation: "なまえ means name." },
      ]
    ),
    makeLesson(3, "Everyday Routines", "Talk about morning habits, school, and meals.", "Elementary", 100, "8 min",
      [
        { jp: "あさ", romaji: "Asa", meaning: "Morning" },
        { jp: "がっこう", romaji: "Gakkou", meaning: "School" },
        { jp: "たべます", romaji: "Tabemasu", meaning: "Eat" },
        { jp: "ねます", romaji: "Nemasu", meaning: "Sleep" },
      ],
      [
        { question: "What does 「あさ」 mean?", options: ["Morning", "Night", "Food", "School"], answer: "Morning", explanation: "あさ means morning." },
        { question: "What does 「たべます」 mean?", options: ["Sleep", "Eat", "Go", "Study"], answer: "Eat", explanation: "たべます is the polite non-past form of to eat." },
        { question: "What does 「ねます」 mean?", options: ["Wake up", "Eat", "Sleep", "Work"], answer: "Sleep", explanation: "ねます means to sleep or go to bed." },
        { question: "What does 「がっこう」 mean?", options: ["Home", "School", "Station", "Office"], answer: "School", explanation: "がっこう means school." },
      ]
    ),
    makeLesson(4, "Food & Cafés", "Order drinks and make polite requests.", "Elementary", 100, "8 min",
      [
        { jp: "みず", romaji: "Mizu", meaning: "Water" },
        { jp: "おちゃ", romaji: "Ocha", meaning: "Tea" },
        { jp: "コーヒー", romaji: "Koohii", meaning: "Coffee" },
        { jp: "ください", romaji: "Kudasai", meaning: "Please / I'd like" },
      ],
      [
        { question: "What does 「みず」 mean?", options: ["Rice", "Water", "Tea", "Coffee"], answer: "Water", explanation: "みず means water." },
        { question: "How do you say coffee in Japanese?", options: ["コーヒー", "おちゃ", "みず", "ごはん"], answer: "コーヒー", explanation: "コーヒー is written in katakana for coffee." },
        { question: "What does 「おちゃ」 mean?", options: ["Coffee", "Tea", "Water", "Juice"], answer: "Tea", explanation: "おちゃ refers to green tea or tea generally." },
        { question: "What does 「ください」 mean when ordering?", options: ["Please / I'd like", "Goodbye", "Sorry", "Where?"], answer: "Please / I'd like", explanation: "〜をください politely requests an item." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask prices and compare items in stores.", "Intermediate", 125, "9 min",
      [
        { jp: "これ", romaji: "Kore", meaning: "This" },
        { jp: "いくら", romaji: "Ikura", meaning: "How much" },
        { jp: "たかい", romaji: "Takai", meaning: "Expensive / High" },
        { jp: "やすい", romaji: "Yasui", meaning: "Inexpensive" },
      ],
      [
        { question: "What does 「いくらですか」 mean?", options: ["Where is it?", "How much is it?", "What is this?", "Can I go?"], answer: "How much is it?", explanation: "いくらですか asks the price." },
        { question: "What does 「これ」 mean?", options: ["That", "This", "Where", "Who"], answer: "This", explanation: "これ refers to something close to the speaker." },
        { question: "What does 「たかい」 mean?", options: ["Cheap", "Expensive / High", "Small", "New"], answer: "Expensive / High", explanation: "たかい means expensive or high." },
        { question: "Which word means inexpensive?", options: ["やすい", "たかい", "これ", "どこ"], answer: "やすい", explanation: "やすい means cheap or inexpensive." },
      ]
    ),
    makeLesson(6, "Transit & Directions", "Navigate stations, trains, and street directions.", "Advanced", 125, "10 min",
      [
        { jp: "えき", romaji: "Eki", meaning: "Station" },
        { jp: "でんしゃ", romaji: "Densha", meaning: "Train" },
        { jp: "どこ", romaji: "Doko", meaning: "Where" },
        { jp: "みぎ", romaji: "Migi", meaning: "Right" },
      ],
      [
        { question: "What does 「えき」 mean?", options: ["Airport", "Station", "Hotel", "School"], answer: "Station", explanation: "えき means train station." },
        { question: "What does 「でんしゃ」 mean?", options: ["Bus", "Train", "Taxi", "Plane"], answer: "Train", explanation: "でんしゃ means electric train." },
        { question: "What does 「どこ」 mean?", options: ["Who", "What", "Where", "When"], answer: "Where", explanation: "どこ asks for location." },
        { question: "What does 「みぎ」 mean?", options: ["Left", "Right", "Straight", "Back"], answer: "Right", explanation: "みぎ means right (ひだり is left)." },
      ]
    ),
  ],

  Korean: [
    makeLesson(1, "Greetings & Respect", "Warm Korean greetings and polite expressions.", "Beginner", 100, "6 min",
      [
        { jp: "안녕하세요", romaji: "Annyeonghaseyo", meaning: "Hello" },
        { jp: "감사합니다", romaji: "Gamsahamnida", meaning: "Thank you" },
        { jp: "죄송합니다", romaji: "Joesonghamnida", meaning: "I'm sorry" },
        { jp: "안녕히 가세요", romaji: "Annyeonghi gaseyo", meaning: "Goodbye" },
      ],
      [
        { question: "What does 「안녕하세요」 mean?", options: ["Hello", "Goodbye", "Thank you", "Excuse me"], answer: "Hello", explanation: "안녕하세요 is the standard polite greeting." },
        { question: "How do you say 'Thank you' formally?", options: ["감사합니다", "미안해요", "안녕하세요", "네"], answer: "감사합니다", explanation: "감사합니다 is polite and widely used." },
        { question: "What does 「죄송합니다」 express?", options: ["Gratitude", "Apology", "Surprise", "Greeting"], answer: "Apology", explanation: "죄송합니다 means I am sorry / excuse me." },
        { question: "When someone is leaving, what do you say?", options: ["안녕히 가세요", "안녕하세요", "감사합니다", "네"], answer: "안녕히 가세요", explanation: "안녕히 가세요 literally means 'go in peace'." },
      ]
    ),
    makeLesson(2, "Self-Introduction", "Introduce yourself clearly in polite Korean.", "Beginner", 100, "7 min",
      [
        { jp: "저는", romaji: "Jeoneun", meaning: "I (humble topic)" },
        { jp: "이름", romaji: "Ireum", meaning: "Name" },
        { jp: "반갑습니다", romaji: "Bangapseumnida", meaning: "Nice to meet you" },
        { jp: "학생", romaji: "Haksaeng", meaning: "Student" },
      ],
      [
        { question: "What does 「반갑습니다」 mean?", options: ["Nice to meet you", "See you tomorrow", "Thank you", "Good morning"], answer: "Nice to meet you", explanation: "반갑습니다 expresses gladness at meeting someone." },
        { question: "Which word means 'student'?", options: ["학생", "선생님", "친구", "이름"], answer: "학생", explanation: "학생 means student." },
        { question: "What does 「이름」 mean?", options: ["Age", "Name", "Country", "Job"], answer: "Name", explanation: "이름 means name." },
        { question: "Which pronoun introduces yourself humbly?", options: ["저는", "너는", "우리", "여기"], answer: "저는", explanation: "저는 is the humble form of 'I' with topic marker 는." },
      ]
    ),
    makeLesson(3, "Daily Habits", "Describe eating, studying, and daily schedules.", "Elementary", 100, "8 min",
      [
        { jp: "아침", romaji: "Achim", meaning: "Morning / Breakfast" },
        { jp: "먹어요", romaji: "Meogeoyo", meaning: "Eat" },
        { jp: "공부해요", romaji: "Gongbuhaeyo", meaning: "Study" },
        { jp: "자요", romaji: "Jayo", meaning: "Sleep" },
      ],
      [
        { question: "What does 「공부해요」 mean?", options: ["Study", "Work", "Eat", "Walk"], answer: "Study", explanation: "공부하다 conjugates to 공부해요 in polite present." },
        { question: "What does 「먹어요」 mean?", options: ["Drink", "Eat", "Read", "Sleep"], answer: "Eat", explanation: "먹어요 comes from 먹다 (to eat)." },
        { question: "Which word means morning?", options: ["아침", "저녁", "밤", "오늘"], answer: "아침", explanation: "아침 means morning (and also breakfast)." },
        { question: "What does 「자요」 mean?", options: ["Sleep", "Run", "Go", "Speak"], answer: "Sleep", explanation: "자요 comes from 자다 (to sleep)." },
      ]
    ),
    makeLesson(4, "Cafés & Ordering", "Order drinks and food politely in Seoul.", "Elementary", 100, "8 min",
      [
        { jp: "물", romaji: "Mul", meaning: "Water" },
        { jp: "커피", romaji: "Keopi", meaning: "Coffee" },
        { jp: "주세요", romaji: "Juseyo", meaning: "Please give me" },
        { jp: "맛있어요", romaji: "Masisseoyo", meaning: "It is delicious" },
      ],
      [
        { question: "How do you ask politely for an item?", options: ["주세요", "가세요", "있어요", "몰라요"], answer: "주세요", explanation: "N + 주세요 means 'Please give me N'." },
        { question: "What does 「맛있어요」 mean?", options: ["It's spicy", "It's delicious", "It's cold", "It's expensive"], answer: "It's delicious", explanation: "맛있어요 means tasty/delicious." },
        { question: "Which word means water?", options: ["물", "차", "우유", "주스"], answer: "물", explanation: "물 means water." },
        { question: "What is 「커피」?", options: ["Tea", "Coffee", "Bread", "Cake"], answer: "Coffee", explanation: "커피 is coffee." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask how much items cost and compare options.", "Intermediate", 125, "9 min",
      [
        { jp: "이거", romaji: "Igeo", meaning: "This one" },
        { jp: "얼마예요", romaji: "Eolmayeyo", meaning: "How much is it?" },
        { jp: "비싸요", romaji: "Bissayo", meaning: "Expensive" },
        { jp: "싸요", romaji: "Ssayo", meaning: "Cheap" },
      ],
      [
        { question: "How do you ask 'How much is it?'", options: ["얼마예요?", "어디예요?", "뭐예요?", "누구예요?"], answer: "얼마예요?", explanation: "얼마예요? asks for the price." },
        { question: "What does 「비싸요」 mean?", options: ["Cheap", "Expensive", "New", "Big"], answer: "Expensive", explanation: "비싸다 -> 비싸요 means expensive." },
        { question: "What does 「이거」 mean?", options: ["That", "This one", "Here", "Who"], answer: "This one", explanation: "이거 is conversational for 이것 (this thing)." },
        { question: "Which word means cheap?", options: ["싸요", "비싸요", "커요", "작아요"], answer: "싸요", explanation: "싸다 -> 싸요 means inexpensive." },
      ]
    ),
    makeLesson(6, "Transit & Directions", "Find subway stations and ask directions.", "Advanced", 125, "10 min",
      [
        { jp: "지하철역", romaji: "Jihacheoryeok", meaning: "Subway station" },
        { jp: "어디", romaji: "Eodi", meaning: "Where" },
        { jp: "오른쪽", romaji: "Oreunjjok", meaning: "Right side" },
        { jp: "왼쪽", romaji: "Oenjjok", meaning: "Left side" },
      ],
      [
        { question: "What does 「어디」 mean?", options: ["When", "Where", "Why", "How"], answer: "Where", explanation: "어디 means where." },
        { question: "Which means right side?", options: ["오른쪽", "왼쪽", "앞", "뒤"], answer: "오른쪽", explanation: "오른쪽 is right; 왼쪽 is left." },
        { question: "What is a 「지하철역」?", options: ["Airport", "Bus stop", "Subway station", "Hotel"], answer: "Subway station", explanation: "지하철 is subway and 역 is station." },
        { question: "What does 「왼쪽」 mean?", options: ["Right side", "Left side", "Straight", "Inside"], answer: "Left side", explanation: "왼쪽 means left side." },
      ]
    ),
  ],

  Spanish: [
    makeLesson(1, "Greetings & Courtesy", "Natural Spanish greetings for any time of day.", "Beginner", 100, "6 min",
      [
        { jp: "Hola", romaji: "OH-lah", meaning: "Hello" },
        { jp: "Buenos días", romaji: "BWEH-nos DEE-as", meaning: "Good morning" },
        { jp: "Gracias", romaji: "GRAH-syas", meaning: "Thank you" },
        { jp: "Hasta luego", romaji: "AHS-ta LWEH-go", meaning: "See you later" },
      ],
      [
        { question: "How do you say 'Good morning' in Spanish?", options: ["Buenos días", "Buenas noches", "Hasta luego", "Gracias"], answer: "Buenos días", explanation: "Buenos días is used throughout the morning." },
        { question: "What does 'Gracias' mean?", options: ["Please", "Sorry", "Thank you", "Hello"], answer: "Thank you", explanation: "Gracias means thank you." },
        { question: "What does 'Hasta luego' mean?", options: ["Nice to meet you", "See you later", "Good morning", "Excuse me"], answer: "See you later", explanation: "Hasta luego is a friendly farewell." },
        { question: "Which word means Hello?", options: ["Hola", "Adiós", "Por favor", "Perdón"], answer: "Hola", explanation: "Hola means hello." },
      ]
    ),
    makeLesson(2, "Introductions", "Share your name and greet new acquaintances.", "Beginner", 100, "7 min",
      [
        { jp: "Me llamo", romaji: "meh YAH-mo", meaning: "My name is" },
        { jp: "Mucho gusto", romaji: "MOO-cho GOOS-to", meaning: "Nice to meet you" },
        { jp: "Soy de", romaji: "soy deh", meaning: "I am from" },
        { jp: "¿Cómo estás?", romaji: "KOH-mo es-TAS", meaning: "How are you?" },
      ],
      [
        { question: "How do you say 'My name is Clara'?", options: ["Me llamo Clara", "Mucho gusto Clara", "Soy de Clara", "Hasta luego Clara"], answer: "Me llamo Clara", explanation: "Me llamo literally means 'I call myself'." },
        { question: "What does 'Mucho gusto' mean?", options: ["Thank you very much", "Nice to meet you", "See you soon", "Excuse me"], answer: "Nice to meet you", explanation: "Mucho gusto is standard when meeting someone." },
        { question: "What does 'Soy de' introduce?", options: ["Your origin", "Your age", "Your favorite food", "Your phone number"], answer: "Your origin", explanation: "Soy de + city/country states where you are from." },
        { question: "What does '¿Cómo estás?' ask?", options: ["What is your name?", "Where are you?", "How are you?", "How old are you?"], answer: "How are you?", explanation: "¿Cómo estás? asks how someone is doing." },
      ]
    ),
    makeLesson(3, "Daily Routine", "Talk about eating, studying, and daily verbs.", "Elementary", 100, "8 min",
      [
        { jp: "Mañana", romaji: "mah-NYAH-nah", meaning: "Morning / Tomorrow" },
        { jp: "Como", romaji: "KOH-mo", meaning: "I eat" },
        { jp: "Estudio", romaji: "es-TOO-dyo", meaning: "I study" },
        { jp: "Duermo", romaji: "DWER-mo", meaning: "I sleep" },
      ],
      [
        { question: "What does 'Estudio' mean?", options: ["I study", "I sleep", "I work", "I walk"], answer: "I study", explanation: "Estudio is the 1st-person singular of estudiar." },
        { question: "What does 'Como' mean?", options: ["I drink", "I eat", "I run", "I read"], answer: "I eat", explanation: "Como comes from comer (to eat)." },
        { question: "What does 'Duermo' mean?", options: ["I wake up", "I sleep", "I cook", "I travel"], answer: "I sleep", explanation: "Duermo is the stem-changing present of dormir." },
        { question: "Which word means morning or tomorrow?", options: ["Mañana", "Noche", "Tarde", "Hoy"], answer: "Mañana", explanation: "Por la mañana means in the morning; mañana means tomorrow." },
      ]
    ),
    makeLesson(4, "Cafés & Ordering", "Order drinks and snacks naturally.", "Elementary", 100, "8 min",
      [
        { jp: "Agua", romaji: "AH-gwa", meaning: "Water" },
        { jp: "Café", romaji: "kah-FEH", meaning: "Coffee" },
        { jp: "Por favor", romaji: "por fah-VOR", meaning: "Please" },
        { jp: "La cuenta", romaji: "lah KWEN-ta", meaning: "The bill" },
      ],
      [
        { question: "How do you ask for the bill?", options: ["La cuenta, por favor", "El agua, gracias", "Buenos días", "Hasta luego"], answer: "La cuenta, por favor", explanation: "La cuenta means the check/bill." },
        { question: "What does 'Por favor' mean?", options: ["You're welcome", "Please", "Excuse me", "Thank you"], answer: "Please", explanation: "Por favor means please." },
        { question: "Which word means water?", options: ["Agua", "Té", "Leche", "Vino"], answer: "Agua", explanation: "Agua means water." },
        { question: "What is 'Café'?", options: ["Tea", "Coffee", "Soup", "Bread"], answer: "Coffee", explanation: "Café means coffee (or café)." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask prices and shop with confidence.", "Intermediate", 125, "9 min",
      [
        { jp: "¿Cuánto cuesta?", romaji: "KWAN-to KWES-ta", meaning: "How much does it cost?" },
        { jp: "Caro", romaji: "KAH-ro", meaning: "Expensive" },
        { jp: "Barato", romaji: "bah-RAH-to", meaning: "Inexpensive" },
        { jp: "Tarjeta", romaji: "tar-HEH-ta", meaning: "Card" },
      ],
      [
        { question: "How do you ask the price?", options: ["¿Cuánto cuesta?", "¿Dónde está?", "¿Qué hora es?", "¿Cómo te llamas?"], answer: "¿Cuánto cuesta?", explanation: "¿Cuánto cuesta? asks how much something costs." },
        { question: "What does 'Barato' mean?", options: ["Expensive", "Inexpensive", "Heavy", "Small"], answer: "Inexpensive", explanation: "Barato means cheap/affordable." },
        { question: "What does 'Caro' mean?", options: ["Fast", "Expensive", "Free", "Open"], answer: "Expensive", explanation: "Caro means expensive." },
        { question: "What does 'Tarjeta' mean when paying?", options: ["Cash", "Receipt", "Card", "Bag"], answer: "Card", explanation: "Tarjeta (de crédito/débito) means card." },
      ]
    ),
    makeLesson(6, "Travel & Directions", "Navigate stations, streets, and turns.", "Advanced", 125, "10 min",
      [
        { jp: "Estación", romaji: "es-tah-SYON", meaning: "Station" },
        { jp: "¿Dónde está?", romaji: "DON-deh es-TA", meaning: "Where is it?" },
        { jp: "A la derecha", romaji: "a la deh-REH-cha", meaning: "To the right" },
        { jp: "A la izquierda", romaji: "a la is-KYER-da", meaning: "To the left" },
      ],
      [
        { question: "How do you ask 'Where is the station?'", options: ["¿Dónde está la estación?", "¿Cuánto cuesta la estación?", "¿Cómo está?", "Por favor"], answer: "¿Dónde está la estación?", explanation: "¿Dónde está...? asks the location of a place." },
        { question: "What does 'A la derecha' mean?", options: ["To the left", "To the right", "Straight ahead", "Behind"], answer: "To the right", explanation: "Derecha means right." },
        { question: "What does 'A la izquierda' mean?", options: ["To the left", "To the right", "Upstairs", "Inside"], answer: "To the left", explanation: "Izquierda means left." },
        { question: "What is an 'Estación'?", options: ["Hotel", "Station", "Street", "Museum"], answer: "Station", explanation: "Estación de tren/metro means station." },
      ]
    ),
  ],

  French: [
    makeLesson(1, "Greetings & Politeness", "Polite French greetings for everyday life.", "Beginner", 100, "6 min",
      [
        { jp: "Bonjour", romaji: "bohn-ZHOOR", meaning: "Hello / Good day" },
        { jp: "Merci", romaji: "mehr-SEE", meaning: "Thank you" },
        { jp: "S'il vous plaît", romaji: "seel voo PLEH", meaning: "Please" },
        { jp: "Au revoir", romaji: "oh ruh-VWAR", meaning: "Goodbye" },
      ],
      [
        { question: "What does 'Bonjour' mean?", options: ["Hello / Good day", "Good night", "Thank you", "Sorry"], answer: "Hello / Good day", explanation: "Bonjour is the essential daytime greeting in French." },
        { question: "How do you say 'Please' politely?", options: ["S'il vous plaît", "Merci", "Bonjour", "Pardon"], answer: "S'il vous plaît", explanation: "S'il vous plaît is used with strangers and in shops." },
        { question: "What does 'Merci' mean?", options: ["Goodbye", "Thank you", "Please", "Welcome"], answer: "Thank you", explanation: "Merci means thank you." },
        { question: "What does 'Au revoir' mean?", options: ["Hello", "Goodbye", "See you tonight", "Excuse me"], answer: "Goodbye", explanation: "Au revoir means goodbye." },
      ]
    ),
    makeLesson(2, "Introducing Yourself", "State your name and ask how someone is.", "Beginner", 100, "7 min",
      [
        { jp: "Je m'appelle", romaji: "zhuh mah-PEL", meaning: "My name is" },
        { jp: "Enchanté(e)", romaji: "ahn-shahn-TAY", meaning: "Nice to meet you" },
        { jp: "Comment allez-vous ?", romaji: "koh-mahn tah-lay-VOO", meaning: "How are you?" },
        { jp: "Je suis", romaji: "zhuh SWEE", meaning: "I am" },
      ],
      [
        { question: "How do you say 'My name is Claire'?", options: ["Je m'appelle Claire", "Au revoir Claire", "Merci Claire", "Bonjour Claire"], answer: "Je m'appelle Claire", explanation: "Je m'appelle introduces your name." },
        { question: "What does 'Enchanté(e)' mean?", options: ["Excuse me", "Nice to meet you", "See you soon", "Good evening"], answer: "Nice to meet you", explanation: "Enchanté(e) means pleased to meet you." },
        { question: "What does 'Je suis' mean?", options: ["I have", "I am", "I go", "I want"], answer: "I am", explanation: "Je suis is the 1st-person singular of être." },
        { question: "Which asks 'How are you?' politely?", options: ["Comment allez-vous ?", "Où est-ce ?", "Combien ?", "Pourquoi ?"], answer: "Comment allez-vous ?", explanation: "Comment allez-vous ? uses polite vous." },
      ]
    ),
    makeLesson(3, "Everyday Life", "Talk about daily habits and routines.", "Elementary", 100, "8 min",
      [
        { jp: "Le matin", romaji: "luh mah-TAN", meaning: "The morning" },
        { jp: "Je mange", romaji: "zhuh MAHNZH", meaning: "I eat" },
        { jp: "J'étudie", romaji: "zhay-too-DEE", meaning: "I study" },
        { jp: "Je dors", romaji: "zhuh DOR", meaning: "I sleep" },
      ],
      [
        { question: "What does 'Je mange' mean?", options: ["I eat", "I sleep", "I read", "I run"], answer: "I eat", explanation: "Manger -> je mange (I eat)." },
        { question: "What does 'J'étudie' mean?", options: ["I work", "I study", "I speak", "I live"], answer: "I study", explanation: "Étudier -> j'étudie (I study)." },
        { question: "What does 'Le matin' mean?", options: ["The evening", "The morning", "The night", "Today"], answer: "The morning", explanation: "Le matin means the morning." },
        { question: "What does 'Je dors' mean?", options: ["I leave", "I sleep", "I listen", "I write"], answer: "I sleep", explanation: "Dormir -> je dors (I sleep)." },
      ]
    ),
    makeLesson(4, "Bistro & Cafés", "Order coffee, water, and pastries politely.", "Elementary", 100, "8 min",
      [
        { jp: "Je voudrais", romaji: "zhuh voo-DREH", meaning: "I would like" },
        { jp: "Un café", romaji: "uhn kah-FAY", meaning: "A coffee" },
        { jp: "De l'eau", romaji: "duh LOH", meaning: "Some water" },
        { jp: "L'addition", romaji: "lah-dee-SYON", meaning: "The bill" },
      ],
      [
        { question: "What is the polite way to order?", options: ["Je voudrais...", "Je dors...", "Au revoir...", "Où est..."], answer: "Je voudrais...", explanation: "Je voudrais means 'I would like'." },
        { question: "How do you ask for the bill?", options: ["L'addition, s'il vous plaît", "Un café, merci", "De l'eau", "Enchanté"], answer: "L'addition, s'il vous plaît", explanation: "L'addition is the bill/check." },
        { question: "What does 'De l'eau' mean?", options: ["Coffee", "Water", "Bread", "Milk"], answer: "Water", explanation: "Eau means water." },
        { question: "What does 'Un café' mean?", options: ["A tea", "A coffee", "A juice", "A croissant"], answer: "A coffee", explanation: "Un café orders an espresso/coffee." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask prices and shop in boutiques.", "Intermediate", 125, "9 min",
      [
        { jp: "C'est combien ?", romaji: "seh kohn-BYAN", meaning: "How much is it?" },
        { jp: "Cher", romaji: "SHEHR", meaning: "Expensive" },
        { jp: "Pas cher", romaji: "pah SHEHR", meaning: "Inexpensive" },
        { jp: "Par carte", romaji: "par KART", meaning: "By card" },
      ],
      [
        { question: "How do you ask 'How much is it?'", options: ["C'est combien ?", "Où est-ce ?", "Qui est-ce ?", "Comment ?"], answer: "C'est combien ?", explanation: "C'est combien ? is natural and idiomatic." },
        { question: "What does 'Cher' mean?", options: ["Cheap", "Expensive", "Small", "New"], answer: "Expensive", explanation: "Cher / chère means expensive." },
        { question: "What does 'Pas cher' mean?", options: ["Expensive", "Inexpensive", "Sold out", "Closed"], answer: "Inexpensive", explanation: "Pas cher literally means 'not expensive'." },
        { question: "What does 'Par carte' mean?", options: ["In cash", "By card", "By train", "For free"], answer: "By card", explanation: "Payer par carte means pay by card." },
      ]
    ),
    makeLesson(6, "Travel & Directions", "Get around stations and ask directions.", "Advanced", 125, "10 min",
      [
        { jp: "La gare", romaji: "lah GAR", meaning: "Train station" },
        { jp: "Où est", romaji: "oo EH", meaning: "Where is" },
        { jp: "À droite", romaji: "ah DRWAT", meaning: "To the right" },
        { jp: "À gauche", romaji: "ah GOHSH", meaning: "To the left" },
      ],
      [
        { question: "What does 'La gare' mean?", options: ["The airport", "The train station", "The hotel", "The street"], answer: "The train station", explanation: "La gare is the train station." },
        { question: "What does 'À droite' mean?", options: ["To the left", "To the right", "Straight ahead", "Far"], answer: "To the right", explanation: "À droite means to the right." },
        { question: "What does 'À gauche' mean?", options: ["To the left", "To the right", "Near", "Behind"], answer: "To the left", explanation: "À gauche means to the left." },
        { question: "How do you begin 'Where is...'?", options: ["Où est", "C'est combien", "Je suis", "Bonjour"], answer: "Où est", explanation: "Où est + place asks where something is." },
      ]
    ),
  ],

  German: [
    makeLesson(1, "Greetings & Politeness", "Polite German greetings and everyday courtesy.", "Beginner", 100, "6 min",
      [
        { jp: "Hallo", romaji: "HAH-lo", meaning: "Hello" },
        { jp: "Guten Morgen", romaji: "GOO-ten MOR-gen", meaning: "Good morning" },
        { jp: "Danke", romaji: "DAHN-kuh", meaning: "Thank you" },
        { jp: "Auf Wiedersehen", romaji: "owf VEE-der-zay-en", meaning: "Goodbye" },
      ],
      [
        { question: "What does 'Guten Morgen' mean?", options: ["Good morning", "Good night", "Thank you", "Goodbye"], answer: "Good morning", explanation: "Guten Morgen is used in the morning." },
        { question: "What does 'Danke' mean?", options: ["Please", "Sorry", "Thank you", "Hello"], answer: "Thank you", explanation: "Danke (or Danke schön) means thank you." },
        { question: "What does 'Auf Wiedersehen' mean?", options: ["Goodbye", "Nice to meet you", "Excuse me", "Good morning"], answer: "Goodbye", explanation: "Auf Wiedersehen is the polite way to say goodbye." },
        { question: "Which word means Hello?", options: ["Hallo", "Bitte", "Tschüss", "Nein"], answer: "Hallo", explanation: "Hallo means hello." },
      ]
    ),
    makeLesson(2, "Self-Introduction", "Introduce yourself and ask how people are.", "Beginner", 100, "7 min",
      [
        { jp: "Ich heiße", romaji: "ikh HY-suh", meaning: "My name is" },
        { jp: "Freut mich", romaji: "FROYT mikh", meaning: "Nice to meet you" },
        { jp: "Wie geht es Ihnen?", romaji: "vee gayt es EE-nen", meaning: "How are you? (formal)" },
        { jp: "Ich komme aus", romaji: "ikh KOM-uh ows", meaning: "I come from" },
      ],
      [
        { question: "How do you say 'My name is Lukas'?", options: ["Ich heiße Lukas", "Danke Lukas", "Guten Morgen Lukas", "Auf Wiedersehen Lukas"], answer: "Ich heiße Lukas", explanation: "Ich heiße literally means 'I am called'." },
        { question: "What does 'Freut mich' mean?", options: ["Excuse me", "Nice to meet you", "See you later", "Thank you"], answer: "Nice to meet you", explanation: "Freut mich means pleased to meet you." },
        { question: "What does 'Ich komme aus' introduce?", options: ["Your hometown/country", "Your age", "Your favorite food", "Your job"], answer: "Your hometown/country", explanation: "Ich komme aus + place indicates origin." },
        { question: "Which asks 'How are you?' formally?", options: ["Wie geht es Ihnen?", "Wo ist das?", "Was kostet das?", "Warum?"], answer: "Wie geht es Ihnen?", explanation: "Ihnen is the formal dative form of Sie." },
      ]
    ),
    makeLesson(3, "Everyday Routines", "Describe eating, learning, and sleeping.", "Elementary", 100, "8 min",
      [
        { jp: "Morgen", romaji: "MOR-gen", meaning: "Morning / Tomorrow" },
        { jp: "Ich esse", romaji: "ikh ES-uh", meaning: "I eat" },
        { jp: "Ich lerne", romaji: "ikh LER-nuh", meaning: "I learn" },
        { jp: "Ich schlafe", romaji: "ikh SHLAH-fuh", meaning: "I sleep" },
      ],
      [
        { question: "What does 'Ich lerne' mean?", options: ["I learn", "I sleep", "I drive", "I eat"], answer: "I learn", explanation: "Lernen -> ich lerne (I learn / study)." },
        { question: "What does 'Ich esse' mean?", options: ["I drink", "I eat", "I read", "I run"], answer: "I eat", explanation: "Essen -> ich esse (I eat)." },
        { question: "What does 'Ich schlafe' mean?", options: ["I wake up", "I work", "I sleep", "I cook"], answer: "I sleep", explanation: "Schlafen -> ich schlafe (I sleep)." },
        { question: "Which word means morning or tomorrow?", options: ["Morgen", "Abend", "Nacht", "Heute"], answer: "Morgen", explanation: "Der Morgen is morning; morgen means tomorrow." },
      ]
    ),
    makeLesson(4, "Cafés & Ordering", "Order coffee and water politely in German.", "Elementary", 100, "8 min",
      [
        { jp: "Ich hätte gern", romaji: "ikh HET-uh gern", meaning: "I would like" },
        { jp: "Kaffee", romaji: "KAH-fay", meaning: "Coffee" },
        { jp: "Wasser", romaji: "VAH-ser", meaning: "Water" },
        { jp: "Bitte", romaji: "BIT-uh", meaning: "Please / You're welcome" },
      ],
      [
        { question: "How do you politely say 'I would like'?", options: ["Ich hätte gern", "Ich schlafe", "Auf Wiedersehen", "Wo ist"], answer: "Ich hätte gern", explanation: "Ich hätte gern is polite when ordering." },
        { question: "What does 'Wasser' mean?", options: ["Wine", "Water", "Tea", "Bread"], answer: "Water", explanation: "Wasser means water." },
        { question: "What does 'Bitte' mean?", options: ["Sorry", "Please / You're welcome", "Goodbye", "Wait"], answer: "Please / You're welcome", explanation: "Bitte serves as please and you're welcome." },
        { question: "What is 'Kaffee'?", options: ["Coffee", "Cake", "Milk", "Sugar"], answer: "Coffee", explanation: "Kaffee means coffee." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask how much something costs.", "Intermediate", 125, "9 min",
      [
        { jp: "Was kostet das?", romaji: "vas KOS-tet das", meaning: "How much does that cost?" },
        { jp: "Teuer", romaji: "TOY-er", meaning: "Expensive" },
        { jp: "Günstig", romaji: "GÜN-stikh", meaning: "Affordable / Cheap" },
        { jp: "Mit Karte", romaji: "mit KAR-tuh", meaning: "By card" },
      ],
      [
        { question: "How do you ask the price?", options: ["Was kostet das?", "Wo ist der Bahnhof?", "Wie geht's?", "Wer ist das?"], answer: "Was kostet das?", explanation: "Was kostet das? asks for the price." },
        { question: "What does 'Teuer' mean?", options: ["Cheap", "Expensive", "Fast", "Small"], answer: "Expensive", explanation: "Teuer means expensive." },
        { question: "What does 'Günstig' mean?", options: ["Affordable", "Broken", "Heavy", "Closed"], answer: "Affordable", explanation: "Günstig means reasonably priced / affordable." },
        { question: "What does 'Mit Karte' mean?", options: ["With cash", "By card", "By bus", "With sugar"], answer: "By card", explanation: "Mit Karte zahlen means to pay by card." },
      ]
    ),
    makeLesson(6, "Transit & Directions", "Find train stations and navigate streets.", "Advanced", 125, "10 min",
      [
        { jp: "Bahnhof", romaji: "BAHN-hohf", meaning: "Train station" },
        { jp: "Wo ist", romaji: "vo ist", meaning: "Where is" },
        { jp: "Rechts", romaji: "rekhts", meaning: "Right" },
        { jp: "Links", romaji: "links", meaning: "Left" },
      ],
      [
        { question: "What is a 'Bahnhof'?", options: ["Airport", "Train station", "Hotel", "Museum"], answer: "Train station", explanation: "Bahnhof means train station." },
        { question: "What does 'Rechts' mean?", options: ["Left", "Right", "Straight", "Back"], answer: "Right", explanation: "Rechts means right." },
        { question: "What does 'Links' mean?", options: ["Right", "Left", "Near", "Far"], answer: "Left", explanation: "Links means left." },
        { question: "How do you start 'Where is...'?", options: ["Wo ist", "Was ist", "Wer ist", "Wie ist"], answer: "Wo ist", explanation: "Wo ist asks where something is located." },
      ]
    ),
  ],

  Mandarin: [
    makeLesson(1, "Greetings & Gratitude", "Essential Mandarin tones and polite greetings.", "Beginner", 100, "6 min",
      [
        { jp: "你好", romaji: "Nǐ hǎo", meaning: "Hello" },
        { jp: "早上好", romaji: "Zǎoshang hǎo", meaning: "Good morning" },
        { jp: "谢谢", romaji: "Xièxie", meaning: "Thank you" },
        { jp: "再见", romaji: "Zàijiàn", meaning: "Goodbye" },
      ],
      [
        { question: "What does 「你好」 mean?", options: ["Hello", "Thank you", "Goodbye", "Sorry"], answer: "Hello", explanation: "你好 (nǐ hǎo) is the everyday greeting." },
        { question: "What does 「谢谢」 mean?", options: ["Please", "Thank you", "Hello", "Goodbye"], answer: "Thank you", explanation: "谢谢 (xièxie) means thank you." },
        { question: "Which phrase means Good morning?", options: ["早上好", "再见", "谢谢", "不客气"], answer: "早上好", explanation: "早上好 means good morning." },
        { question: "What does 「再见」 mean?", options: ["Goodbye", "Hello", "Thank you", "Welcome"], answer: "Goodbye", explanation: "再见 literally means 'see again'." },
      ]
    ),
    makeLesson(2, "Self-Introduction", "Introduce your name and origin naturally.", "Beginner", 100, "7 min",
      [
        { jp: "我叫", romaji: "Wǒ jiào", meaning: "My name is" },
        { jp: "很高兴认识你", romaji: "Hěn gāoxìng rènshi nǐ", meaning: "Nice to meet you" },
        { jp: "我是", romaji: "Wǒ shì", meaning: "I am" },
        { jp: "学生", romaji: "Xuésheng", meaning: "Student" },
      ],
      [
        { question: "How do you say 'My name is Lin'?", options: ["我叫林", "谢谢林", "再见林", "你好林"], answer: "我叫林", explanation: "我叫 + name introduces your name." },
        { question: "What does 「我是」 mean?", options: ["I am", "I have", "I go", "I want"], answer: "I am", explanation: "是 (shì) links a subject and noun." },
        { question: "What does 「学生」 mean?", options: ["Teacher", "Student", "Friend", "Doctor"], answer: "Student", explanation: "学生 (xuésheng) means student." },
        { question: "What does 「很高兴认识你」 mean?", options: ["Nice to meet you", "See you tomorrow", "Good morning", "Thank you"], answer: "Nice to meet you", explanation: "很高兴认识你 means glad to meet you." },
      ]
    ),
    makeLesson(3, "Daily Life", "Talk about meals, studying, and rest.", "Elementary", 100, "8 min",
      [
        { jp: "早上", romaji: "Zǎoshang", meaning: "Morning" },
        { jp: "吃", romaji: "Chī", meaning: "Eat" },
        { jp: "学习", romaji: "Xuéxí", meaning: "Study" },
        { jp: "睡觉", romaji: "Shuìjiào", meaning: "Sleep" },
      ],
      [
        { question: "What does 「学习」 mean?", options: ["Study", "Eat", "Sleep", "Walk"], answer: "Study", explanation: "学习 means to study or learn." },
        { question: "What does 「吃」 mean?", options: ["Drink", "Eat", "Read", "Go"], answer: "Eat", explanation: "吃 means to eat." },
        { question: "What does 「睡觉」 mean?", options: ["Wake up", "Sleep", "Study", "Work"], answer: "Sleep", explanation: "睡觉 means to sleep." },
        { question: "Which word means morning?", options: ["早上", "晚上", "今天", "明天"], answer: "早上", explanation: "早上 refers to early morning." },
      ]
    ),
    makeLesson(4, "Cafés & Ordering", "Order water, tea, and coffee politely.", "Elementary", 100, "8 min",
      [
        { jp: "水", romaji: "Shuǐ", meaning: "Water" },
        { jp: "茶", romaji: "Chá", meaning: "Tea" },
        { jp: "咖啡", romaji: "Kāfēi", meaning: "Coffee" },
        { jp: "请给我", romaji: "Qǐng gěi wǒ", meaning: "Please give me" },
      ],
      [
        { question: "What does 「水」 mean?", options: ["Tea", "Water", "Coffee", "Milk"], answer: "Water", explanation: "水 (shuǐ) means water." },
        { question: "What does 「茶」 mean?", options: ["Tea", "Coffee", "Juice", "Rice"], answer: "Tea", explanation: "茶 (chá) means tea." },
        { question: "How do you politely ask for an item?", options: ["请给我", "再见", "哪里", "多少钱"], answer: "请给我", explanation: "请给我 + item means 'please give me...'." },
        { question: "What is 「咖啡」?", options: ["Tea", "Coffee", "Water", "Bread"], answer: "Coffee", explanation: "咖啡 (kāfēi) means coffee." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask prices and compare items.", "Intermediate", 125, "9 min",
      [
        { jp: "这个", romaji: "Zhège", meaning: "This one" },
        { jp: "多少钱", romaji: "Duōshao qián", meaning: "How much?" },
        { jp: "贵", romaji: "Guì", meaning: "Expensive" },
        { jp: "便宜", romaji: "Piányi", meaning: "Inexpensive" },
      ],
      [
        { question: "How do you ask 'How much money?'", options: ["多少钱？", "在哪里？", "你是谁？", "几点？"], answer: "多少钱？", explanation: "多少钱 asks for the price." },
        { question: "What does 「贵」 mean?", options: ["Cheap", "Expensive", "New", "Good"], answer: "Expensive", explanation: "贵 (guì) means expensive." },
        { question: "What does 「便宜」 mean?", options: ["Expensive", "Inexpensive", "Large", "Far"], answer: "Inexpensive", explanation: "便宜 (piányi) means affordable/cheap." },
        { question: "What does 「这个」 mean?", options: ["That one", "This one", "Where", "Who"], answer: "This one", explanation: "这个 means this one." },
      ]
    ),
    makeLesson(6, "Travel & Directions", "Find stations and ask which way to turn.", "Advanced", 125, "10 min",
      [
        { jp: "地铁站", romaji: "Dìtiězhàn", meaning: "Subway station" },
        { jp: "在哪里", romaji: "Zài nǎlǐ", meaning: "Where is it?" },
        { jp: "右边", romaji: "Yòubiān", meaning: "Right side" },
        { jp: "左边", romaji: "Zuǒbiān", meaning: "Left side" },
      ],
      [
        { question: "What is a 「地铁站」?", options: ["Airport", "Subway station", "Hotel", "School"], answer: "Subway station", explanation: "地铁 is subway and 站 is station." },
        { question: "How do you ask 'Where is it?'", options: ["在哪里？", "多少钱？", "叫什么？", "好吗？"], answer: "在哪里？", explanation: "在 + 哪里 asks location." },
        { question: "What does 「右边」 mean?", options: ["Left side", "Right side", "Front", "Back"], answer: "Right side", explanation: "右边 is right side." },
        { question: "What does 「左边」 mean?", options: ["Left side", "Right side", "Upstairs", "Inside"], answer: "Left side", explanation: "左边 is left side." },
      ]
    ),
  ],

  Italian: [
    makeLesson(1, "Greetings & Courtesy", "Warm Italian greetings and polite expressions.", "Beginner", 100, "6 min",
      [
        { jp: "Ciao", romaji: "CHOW", meaning: "Hi / Bye (informal)" },
        { jp: "Buongiorno", romaji: "bwon-JOR-no", meaning: "Good morning / Good day" },
        { jp: "Grazie", romaji: "GRAHT-syeh", meaning: "Thank you" },
        { jp: "Arrivederci", romaji: "ah-ree-veh-DER-chee", meaning: "Goodbye" },
      ],
      [
        { question: "What does 'Buongiorno' mean?", options: ["Good morning / Good day", "Good night", "Thank you", "Sorry"], answer: "Good morning / Good day", explanation: "Buongiorno is polite during daytime." },
        { question: "What does 'Grazie' mean?", options: ["Please", "Thank you", "Hello", "Excuse me"], answer: "Thank you", explanation: "Grazie means thank you." },
        { question: "What does 'Arrivederci' mean?", options: ["Goodbye", "Nice to meet you", "Welcome", "See you tonight"], answer: "Goodbye", explanation: "Arrivederci is a polite farewell." },
        { question: "Which greeting is casual?", options: ["Ciao", "Per favore", "Scusi", "Prego"], answer: "Ciao", explanation: "Ciao is friendly and informal for hi and bye." },
      ]
    ),
    makeLesson(2, "Introductions", "Share your name and greet politely.", "Beginner", 100, "7 min",
      [
        { jp: "Mi chiamo", romaji: "mee KYAH-mo", meaning: "My name is" },
        { jp: "Piacere", romaji: "pyah-CHEH-reh", meaning: "Nice to meet you" },
        { jp: "Come sta?", romaji: "KOH-meh STAH", meaning: "How are you? (formal)" },
        { jp: "Sono di", romaji: "SOH-no dee", meaning: "I am from" },
      ],
      [
        { question: "How do you say 'My name is Marco'?", options: ["Mi chiamo Marco", "Grazie Marco", "Buongiorno Marco", "Arrivederci Marco"], answer: "Mi chiamo Marco", explanation: "Mi chiamo introduces your name." },
        { question: "What does 'Piacere' mean?", options: ["Excuse me", "Nice to meet you", "Good evening", "Thank you"], answer: "Nice to meet you", explanation: "Piacere means pleased to meet you." },
        { question: "What does 'Sono di' state?", options: ["Your origin", "Your favorite color", "Your age", "Your work"], answer: "Your origin", explanation: "Sono di + city states where you are from." },
        { question: "What does 'Come sta?' ask?", options: ["Where are you?", "How are you?", "What is this?", "How much?"], answer: "How are you?", explanation: "Come sta? is the polite form of 'How are you?'." },
      ]
    ),
    makeLesson(3, "Everyday Routines", "Talk about morning habits and studying.", "Elementary", 100, "8 min",
      [
        { jp: "Mattina", romaji: "maht-TEE-na", meaning: "Morning" },
        { jp: "Mangio", romaji: "MAHN-jo", meaning: "I eat" },
        { jp: "Studio", romaji: "STOO-dyo", meaning: "I study" },
        { jp: "Dormo", romaji: "DOR-mo", meaning: "I sleep" },
      ],
      [
        { question: "What does 'Studio' mean?", options: ["I study", "I sleep", "I walk", "I eat"], answer: "I study", explanation: "Studiare -> studio (I study)." },
        { question: "What does 'Mangio' mean?", options: ["I drink", "I eat", "I read", "I run"], answer: "I eat", explanation: "Mangiare -> mangio (I eat)." },
        { question: "What does 'Dormo' mean?", options: ["I sleep", "I wake up", "I speak", "I work"], answer: "I sleep", explanation: "Dormire -> dormo (I sleep)." },
        { question: "Which word means morning?", options: ["Mattina", "Sera", "Notte", "Oggi"], answer: "Mattina", explanation: "La mattina means the morning." },
      ]
    ),
    makeLesson(4, "Cafés & Ordering", "Order espresso and water at an Italian bar.", "Elementary", 100, "8 min",
      [
        { jp: "Vorrei", romaji: "vor-RAY", meaning: "I would like" },
        { jp: "Un caffè", romaji: "oon kaf-FEH", meaning: "A coffee" },
        { jp: "Acqua", romaji: "AHK-wa", meaning: "Water" },
        { jp: "Per favore", romaji: "per fah-VOH-reh", meaning: "Please" },
      ],
      [
        { question: "How do you say 'I would like'?", options: ["Vorrei", "Dormo", "Arrivederci", "Dove"], answer: "Vorrei", explanation: "Vorrei is polite when ordering." },
        { question: "What does 'Acqua' mean?", options: ["Wine", "Water", "Bread", "Milk"], answer: "Water", explanation: "Acqua means water." },
        { question: "What does 'Per favore' mean?", options: ["Thank you", "Please", "Excuse me", "Goodbye"], answer: "Please", explanation: "Per favore means please." },
        { question: "What is 'Un caffè'?", options: ["A tea", "A coffee", "A juice", "A dessert"], answer: "A coffee", explanation: "Un caffè orders an espresso." },
      ]
    ),
    makeLesson(5, "Shopping & Prices", "Ask prices and shop with ease.", "Intermediate", 125, "9 min",
      [
        { jp: "Quanto costa?", romaji: "KWAN-to KOS-ta", meaning: "How much does it cost?" },
        { jp: "Caro", romaji: "KAH-ro", meaning: "Expensive" },
        { jp: "Economico", romaji: "eh-ko-NOH-mee-ko", meaning: "Affordable" },
        { jp: "Con carta", romaji: "kon KAR-ta", meaning: "By card" },
      ],
      [
        { question: "How do you ask the price?", options: ["Quanto costa?", "Dov'è?", "Come stai?", "Chi è?"], answer: "Quanto costa?", explanation: "Quanto costa? asks how much an item costs." },
        { question: "What does 'Caro' mean?", options: ["Cheap", "Expensive", "Small", "New"], answer: "Expensive", explanation: "Caro means expensive (or dear)." },
        { question: "What does 'Economico' mean?", options: ["Expensive", "Affordable", "Broken", "Heavy"], answer: "Affordable", explanation: "Economico means reasonably priced." },
        { question: "What does 'Con carta' mean?", options: ["In cash", "By card", "By train", "For free"], answer: "By card", explanation: "Pagare con carta means pay by card." },
      ]
    ),
    makeLesson(6, "Travel & Directions", "Ask for the train station and directions.", "Advanced", 125, "10 min",
      [
        { jp: "Stazione", romaji: "staht-SYOH-neh", meaning: "Station" },
        { jp: "Dov'è", romaji: "doh-VEH", meaning: "Where is" },
        { jp: "A destra", romaji: "ah DES-tra", meaning: "To the right" },
        { jp: "A sinistra", romaji: "ah see-NEES-tra", meaning: "To the left" },
      ],
      [
        { question: "What does 'Stazione' mean?", options: ["Airport", "Station", "Hotel", "Museum"], answer: "Station", explanation: "La stazione is the train station." },
        { question: "What does 'A destra' mean?", options: ["To the left", "To the right", "Straight", "Behind"], answer: "To the right", explanation: "A destra means to the right." },
        { question: "What does 'A sinistra' mean?", options: ["To the left", "To the right", "Near", "Upstairs"], answer: "To the left", explanation: "A sinistra means to the left." },
        { question: "How do you ask 'Where is...'?", options: ["Dov'è", "Quanto", "Come", "Quando"], answer: "Dov'è", explanation: "Dov'è is a contraction of dove è (where is)." },
      ]
    ),
  ],

  English: [
    makeLesson(1, "Professional Greetings", "Warm, natural openings for work and daily life.", "Beginner", 100, "6 min",
      [
        { jp: "Good morning", romaji: "Polite opening", meaning: "Morning greeting" },
        { jp: "Nice to meet you", romaji: "First meeting", meaning: "Polite introduction" },
        { jp: "I appreciate it", romaji: "Natural gratitude", meaning: "Thank you warmly" },
        { jp: "Have a great day", romaji: "Warm closing", meaning: "Friendly farewell" },
      ],
      [
        { question: "Which phrase expresses warm gratitude naturally?", options: ["I appreciate it", "Excuse me", "Never mind", "No problem"], answer: "I appreciate it", explanation: "'I appreciate it' sounds warm and professional." },
        { question: "When do you say 'Nice to meet you'?", options: ["When meeting for the first time", "When ordering food", "When asking directions", "When apologizing"], answer: "When meeting for the first time", explanation: "Used on first introductions." },
        { question: "Which is a polite farewell?", options: ["Have a great day", "Good morning", "How much is this?", "Excuse me"], answer: "Have a great day", explanation: "A friendly closing remark." },
        { question: "Which greeting fits before noon?", options: ["Good morning", "Good night", "See you yesterday", "Farewell"], answer: "Good morning", explanation: "Used during morning hours." },
      ]
    ),
    makeLesson(2, "Clear Introductions", "Talk about your role, background, and goals.", "Beginner", 100, "7 min",
      [
        { jp: "I work as", romaji: "Profession", meaning: "Introduce your role" },
        { jp: "I'm originally from", romaji: "Origin", meaning: "Share your hometown" },
        { jp: "I'm learning", romaji: "Current focus", meaning: "State what you study" },
        { jp: "What brings you here?", romaji: "Small talk", meaning: "Engage someone politely" },
      ],
      [
        { question: "How do you naturally share where you grew up?", options: ["I'm originally from...", "I am going to...", "How much is...", "Excuse me for..."], answer: "I'm originally from...", explanation: "'Originally from' sounds natural in conversation." },
        { question: "Which starts friendly networking conversation?", options: ["What brings you here?", "Where is the exit?", "Give me coffee", "Good night"], answer: "What brings you here?", explanation: "Open-ended and polite small talk." },
        { question: "Which introduces your occupation?", options: ["I work as...", "I sleep at...", "I cost...", "I turn left..."], answer: "I work as...", explanation: "Followed by your role or title." },
        { question: "What does 'I'm learning' express?", options: ["An ongoing skill", "A past address", "A price", "A direction"], answer: "An ongoing skill", explanation: "Present continuous describes active learning." },
      ]
    ),
    makeLesson(3, "Everyday Nuance", "Upgrade basic verbs into natural phrasing.", "Elementary", 100, "8 min",
      [
        { jp: "Grab a coffee", romaji: "Idiomatic", meaning: "Get coffee casually" },
        { jp: "Catch up", romaji: "Phrasal verb", meaning: "Reconnect and share updates" },
        { jp: "Figure out", romaji: "Phrasal verb", meaning: "Solve or understand" },
        { jp: "Look forward to", romaji: "Anticipation", meaning: "Excited for something ahead" },
      ],
      [
        { question: "What does 'catch up' mean with a friend?", options: ["Reconnect and share news", "Run faster", "Cancel plans", "Pay a bill"], answer: "Reconnect and share news", explanation: "'Let's catch up soon' means let's reconnect." },
        { question: "What does 'figure out' mean?", options: ["Solve or understand", "Forget completely", "Leave early", "Order dinner"], answer: "Solve or understand", explanation: "Example: 'I figured out the grammar rule.'" },
        { question: "Which phrase fits 'I ___ meeting you'?", options: ["look forward to", "give up", "turn left", "cost"], answer: "look forward to", explanation: "Followed by a noun or -ing verb." },
        { question: "What does 'grab a coffee' mean?", options: ["Casually get coffee", "Spill coffee", "Grow coffee", "Refuse coffee"], answer: "Casually get coffee", explanation: "Natural everyday phrasing." },
      ]
    ),
    makeLesson(4, "Polite Requests", "Sound courteous in cafés, hotels, and meetings.", "Elementary", 100, "8 min",
      [
        { jp: "Could I have", romaji: "Polite request", meaning: "Ordering politely" },
        { jp: "Would you mind", romaji: "High politeness", meaning: "Asking a favor" },
        { jp: "Just checking", romaji: "Softener", meaning: "Gentle follow-up" },
        { jp: "No rush", romaji: "Reassurance", meaning: "Take your time" },
      ],
      [
        { question: "Which is most polite when ordering?", options: ["Could I have an oat latte, please?", "Give me a latte.", "Latte now.", "Want latte."], answer: "Could I have an oat latte, please?", explanation: "'Could I have...' softens a request naturally." },
        { question: "What does 'Would you mind opening the window?' do?", options: ["Asks politely for a favor", "Gives an order", "Refuses help", "Apologizes"], answer: "Asks politely for a favor", explanation: "'Would you mind + -ing' is courteous." },
        { question: "When do you say 'No rush'?", options: ["To reassure someone to take their time", "To tell someone to hurry", "To ask the time", "To complain"], answer: "To reassure someone to take their time", explanation: "Friendly reassurance." },
        { question: "Why use 'Just checking' in an email?", options: ["To follow up gently", "To cancel an order", "To demand payment", "To greet strangers"], answer: "To follow up gently", explanation: "'Just' softens follow-up messages." },
      ]
    ),
    makeLesson(5, "Discussions & Opinions", "Express agreement, nuance, and perspective.", "Intermediate", 125, "9 min",
      [
        { jp: "From my perspective", romaji: "Framing", meaning: "Sharing your viewpoint" },
        { jp: "That makes sense", romaji: "Validation", meaning: "Agreeing logically" },
        { jp: "On the other hand", romaji: "Contrast", meaning: "Introducing another angle" },
        { jp: "To be fair", romaji: "Nuance", meaning: "Acknowledging balance" },
      ],
      [
        { question: "Which phrase introduces a contrasting point?", options: ["On the other hand", "That makes sense", "Nice to meet you", "Good morning"], answer: "On the other hand", explanation: "Balances an argument smoothly." },
        { question: "What does 'That makes sense' show?", options: ["Understanding and agreement", "Confusion", "Disagreement", "Anger"], answer: "Understanding and agreement", explanation: "Validates the speaker's reasoning." },
        { question: "How do you frame your opinion diplomatically?", options: ["From my perspective", "You are wrong", "Listen only to me", "Stop talking"], answer: "From my perspective", explanation: "Signals personal perspective respectfully." },
        { question: "What does 'To be fair' signal?", options: ["Adding balanced nuance", "Asking for directions", "Ending a call", "Ordering food"], answer: "Adding balanced nuance", explanation: "Acknowledges an opposing valid point." },
      ]
    ),
    makeLesson(6, "Executive Clarity", "Write and speak with concise precision.", "Advanced", 125, "10 min",
      [
        { jp: "To summarize", romaji: "Synthesis", meaning: "Distill key takeaways" },
        { jp: "The key takeaway", romaji: "Focus", meaning: "Most important point" },
        { jp: "Moving forward", romaji: "Action", meaning: "Next steps ahead" },
        { jp: "Let's align on", romaji: "Collaboration", meaning: "Agree on shared plan" },
      ],
      [
        { question: "What does 'The key takeaway' highlight?", options: ["The main conclusion", "Restaurant takeout", "An error message", "A password"], answer: "The main conclusion", explanation: "Highlights the essential point to remember." },
        { question: "What does 'Let's align on next steps' mean?", options: ["Let's agree on what we'll do next", "Let's stand in a line", "Let's cancel everything", "Let's argue"], answer: "Let's agree on what we'll do next", explanation: "Common in collaborative planning." },
        { question: "Which transitions to future action?", options: ["Moving forward", "Yesterday", "Never mind", "On the contrary"], answer: "Moving forward", explanation: "Directs focus to upcoming actions." },
        { question: "Which begins a concise wrap-up?", options: ["To summarize", "Excuse me", "By the way", "Once upon a time"], answer: "To summarize", explanation: "Signals a concise recap." },
      ]
    ),
  ],
};

export const GRAMMAR_TOPICS = {
  Japanese: [
    {
      id: "ja-wa-ga",
      title: "Topic Marker は (wa) vs Subject が (ga)",
      level: "beginner",
      pattern: "[Topic] は ... / [Subject] が ...",
      summary: "Distinguish known conversation topics from new or emphasized subjects.",
      explanation: "は marks what the sentence is about ('as for X'), while が identifies or emphasizes the grammatical subject doing or being something, especially with question words and new information.",
      examples: [
        { target: "私は学生です。", reading: "Watashi wa gakusei desu.", english: "As for me, I am a student." },
        { target: "誰が来ますか？", reading: "Dare ga kimasu ka?", english: "Who is coming?" },
      ],
      xp: 20,
    },
    {
      id: "ja-wo-ni-de",
      title: "Action Particles を, に, and で",
      level: "beginner",
      pattern: "[Object] を [Verb] / [Location] で [Action]",
      summary: "Connect verbs to direct objects, destinations, and action locations.",
      explanation: "を marks the direct object of an action, に marks a destination or specific point in time, and で marks the place where an action occurs or the tool used.",
      examples: [
        { target: "カフェでコーヒーを飲みます。", reading: "Kafe de koohii wo nomimasu.", english: "I drink coffee at the café." },
        { target: "七時に駅に行きます。", reading: "Shichi-ji ni eki ni ikimasu.", english: "I go to the station at 7 o'clock." },
      ],
      xp: 20,
    },
    {
      id: "ja-te-form",
      title: "Connecting Actions with 〜て form",
      level: "intermediate",
      pattern: "[Verb-て], [Verb-て], [Final Verb]",
      summary: "Link sequential actions and build polite requests with 〜てください.",
      explanation: "The te-form chains events in chronological order and combines with ください for requests or いる for ongoing states.",
      examples: [
        { target: "朝起きて、コーヒーを飲みます。", reading: "Asa okite, koohii wo nomimasu.", english: "I wake up in the morning and drink coffee." },
        { target: "ゆっくり話してください。", reading: "Yukkuri hanashite kudasai.", english: "Please speak slowly." },
      ],
      xp: 25,
    },
    {
      id: "ja-tai",
      title: "Expressing Desires with 〜たいです",
      level: "intermediate",
      pattern: "[Verb-stem] + たいです",
      summary: "State what you want to do naturally using the verb stem.",
      explanation: "Attach たいです to the polite masu-stem of a verb to express your own desire. It conjugates like an i-adjective (たくない for negative).",
      examples: [
        { target: "京都に行きたいです。", reading: "Kyouto ni ikitai desu.", english: "I want to go to Kyoto." },
        { target: "日本語を話したいです。", reading: "Nihongo wo hanashitai desu.", english: "I want to speak Japanese." },
      ],
      xp: 25,
    },
    {
      id: "ja-keigo",
      title: "Softening Requests with 〜ていただけますか",
      level: "advanced",
      pattern: "[Verb-て] + いただけますか",
      summary: "Ask favors gracefully in professional or formal Japanese.",
      explanation: "Using the potential humble form いただけますか turns a direct request into a respectful question ('Could I possibly have you...?').",
      examples: [
        { target: "もう一度説明していただけますか。", reading: "Mou ichido setsumei shite itadakemasu ka.", english: "Could you explain that one more time?" },
      ],
      xp: 30,
    },
  ],

  Korean: [
    {
      id: "ko-eun-neun",
      title: "Topic Markers 은 / 는 vs Subject 이 / 가",
      level: "beginner",
      pattern: "[Noun] + 은/는 ... / [Noun] + 이/가 ...",
      summary: "Choose the right marker based on final consonants and emphasis.",
      explanation: "Attach 은/이 after a final consonant (받침) and 는/가 after a vowel. 은/는 frames the topic or contrast; 이/가 highlights the subject.",
      examples: [
        { target: "저는 한국어를 배워요.", reading: "Jeoneun hangugeoreul baewoyo.", english: "I learn Korean." },
        { target: "날씨가 좋아요.", reading: "Nalssiga joayo.", english: "The weather is nice." },
      ],
      xp: 20,
    },
    {
      id: "ko-ayo-eoyo",
      title: "Polite Present Tense -아/어요",
      level: "beginner",
      pattern: "[Verb Stem] + 아요 / 어요 / 해요",
      summary: "Conjugate everyday verbs using vowel harmony.",
      explanation: "Stems ending in ㅏ or ㅗ take -아요; other vowels take -어요; 하다 verbs become 해요.",
      examples: [
        { target: "카페에 가요.", reading: "Kapee gayo.", english: "I go to the café." },
        { target: "집에서 공부해요.", reading: "Jibeseo gongbuhaeyo.", english: "I study at home." },
      ],
      xp: 20,
    },
    {
      id: "ko-go-sipda",
      title: "Expressing Wants with -고 싶어요",
      level: "intermediate",
      pattern: "[Verb Stem] + 고 싶어요",
      summary: "Say what you want to do across any verb stem.",
      explanation: "Attach -고 싶어요 directly to any verb stem regardless of final consonant.",
      examples: [
        { target: "서울에 가고 싶어요.", reading: "Seoure gago sipeoyo.", english: "I want to go to Seoul." },
      ],
      xp: 25,
    },
    {
      id: "ko-eul-su-itda",
      title: "Ability & Possibility -(으)ㄹ 수 있어요",
      level: "advanced",
      pattern: "[Verb Stem] + -(으)ㄹ 수 있어요 / 없어요",
      summary: "Express what you can or cannot do.",
      explanation: "Use -ㄹ 수 있어요 after vowels and -을 수 있어요 after consonants.",
      examples: [
        { target: "조금 말할 수 있어요.", reading: "Jogeum malhal su isseoyo.", english: "I can speak a little." },
      ],
      xp: 30,
    },
  ],

  Spanish: [
    {
      id: "es-ser-estar",
      title: "Ser vs. Estar",
      level: "beginner",
      pattern: "Ser (identity/traits) vs. Estar (location/states)",
      summary: "Master Spanish's two 'to be' verbs without guesswork.",
      explanation: "Use ser for identity, origin, time, and inherent characteristics; use estar for physical location, emotions, and temporary conditions.",
      examples: [
        { target: "Soy estudiante y estoy en Madrid.", reading: "Identity + Location", english: "I am a student and I am in Madrid." },
        { target: "El café está caliente.", reading: "Temporary state", english: "The coffee is hot." },
      ],
      xp: 20,
    },
    {
      id: "es-gustar",
      title: "Expressing Likes with Gustar",
      level: "beginner",
      pattern: "(A mí) me gusta + [singular/verb] / me gustan + [plural]",
      summary: "Structure preferences correctly from the object's perspective.",
      explanation: "Instead of 'I like X', Spanish says 'X pleases me', so the verb agrees with what is liked.",
      examples: [
        { target: "Me gusta practicar español.", reading: "Infinitive verb", english: "I like practicing Spanish." },
        { target: "Me gustan los libros.", reading: "Plural noun", english: "I like books." },
      ],
      xp: 20,
    },
    {
      id: "es-preterite-imperfect",
      title: "Preterite vs. Imperfect Past",
      level: "intermediate",
      pattern: "Completed action (Preterite) vs. Habit/Scene (Imperfect)",
      summary: "Tell stories naturally in the past tense.",
      explanation: "Preterite marks bounded completed events; imperfect describes ongoing backgrounds or repeated past habits.",
      examples: [
        { target: "Ayer fui al café mientras llovía.", reading: "Preterite + Imperfect", english: "Yesterday I went to the café while it was raining." },
      ],
      xp: 25,
    },
    {
      id: "es-subjunctive",
      title: "Present Subjunctive Basics",
      level: "advanced",
      pattern: "Espero que / Quiero que + [Subjunctive]",
      summary: "Express wishes, recommendations, and uncertainty naturally.",
      explanation: "Triggered after expressions of desire, emotion, doubt, or recommendations when the subject changes.",
      examples: [
        { target: "Espero que tengas un buen día.", reading: "tener -> tengas", english: "I hope you have a good day." },
      ],
      xp: 30,
    },
  ],

  French: [
    {
      id: "fr-articles",
      title: "Definite, Indefinite & Partitive Articles",
      level: "beginner",
      pattern: "le/la/les · un/une/des · du/de la/de l'",
      summary: "Choose articles cleanly for countable and uncountable nouns.",
      explanation: "Partitive articles (du, de la, de l') express 'some' with food, drinks, and abstract nouns.",
      examples: [
        { target: "Je bois du café le matin.", reading: "Partitive + Definite", english: "I drink coffee in the morning." },
      ],
      xp: 20,
    },
    {
      id: "fr-passe-compose",
      title: "Passé Composé (Avoir vs. Être)",
      level: "intermediate",
      pattern: "[avoir/être] + [Past Participle]",
      summary: "Narrate completed past actions accurately.",
      explanation: "Most verbs take avoir; motion/state-change verbs (aller, venir, partir, arriver) and reflexives take être and agree in gender/number.",
      examples: [
        { target: "Je suis allé à Paris et j'ai visité le musée.", reading: "être + avoir", english: "I went to Paris and visited the museum." },
      ],
      xp: 25,
    },
    {
      id: "fr-conditionnel",
      title: "Politeness with the Conditional",
      level: "advanced",
      pattern: "Je voudrais / Pourriez-vous...",
      summary: "Soften requests in cafés, hotels, and business settings.",
      explanation: "Using the conditional of vouloir or pouvoir makes requests gracious rather than blunt.",
      examples: [
        { target: "Pourriez-vous parler un peu plus lentement ?", reading: "pouvoir conditional", english: "Could you speak a little more slowly?" },
      ],
      xp: 30,
    },
  ],

  German: [
    {
      id: "de-v2",
      title: "V2 Word Order (Verb-Second Rule)",
      level: "beginner",
      pattern: "[Time/Topic] + [Conjugated Verb] + [Subject] + ...",
      summary: "Place the conjugated verb in the second slot of main clauses.",
      explanation: "Whenever a time or place phrase opens a German statement, the subject moves right after the verb so the verb remains in position two.",
      examples: [
        { target: "Heute lerne ich Deutsch.", reading: "Time + Verb + Subject", english: "Today I am learning German." },
      ],
      xp: 20,
    },
    {
      id: "de-cases",
      title: "Nominative vs. Accusative Articles",
      level: "intermediate",
      pattern: "der -> den (masculine accusative)",
      summary: "Mark direct objects clearly in masculine nouns.",
      explanation: "Only masculine singular articles change between nominative (der/ein) and accusative (den/einen).",
      examples: [
        { target: "Ich trinke einen Kaffee.", reading: "der Kaffee -> einen Kaffee", english: "I am drinking a coffee." },
      ],
      xp: 25,
    },
    {
      id: "de-weil",
      title: "Subordinate Clauses with weil & dass",
      level: "advanced",
      pattern: "..., weil [Subject] ... [Verb at end].",
      summary: "Send conjugated verbs to the end of subordinate clauses.",
      explanation: "Subordinating conjunctions like weil ('because') and dass ('that') move the finite verb to the final position.",
      examples: [
        { target: "Ich übe jeden Tag, weil ich fließend sprechen möchte.", reading: "Verb-final clause", english: "I practice every day because I want to speak fluently." },
      ],
      xp: 30,
    },
  ],

  Mandarin: [
    {
      id: "zh-svo-time",
      title: "Time-Before-Verb Word Order",
      level: "beginner",
      pattern: "[Subject] + [Time] + [Place] + [Verb] + [Object]",
      summary: "Build clean Mandarin sentences without verb conjugations.",
      explanation: "Mandarin verbs never conjugate; instead, time expressions sit before the action and place phrases sit before the verb.",
      examples: [
        { target: "我今天在家学习中文。", reading: "Wǒ jīntiān zài jiā xuéxí Zhōngwén.", english: "Today I study Chinese at home." },
      ],
      xp: 20,
    },
    {
      id: "zh-le",
      title: "Completed Action Particle 了 (le)",
      level: "intermediate",
      pattern: "[Subject] + [Verb] + 了 + [Object]",
      summary: "Signal completion or a new state cleanly.",
      explanation: "Placed after a verb, 了 marks completion; at the end of a sentence, it often signals a change of state.",
      examples: [
        { target: "我喝了一杯咖啡。", reading: "Wǒ hē le yì bēi kāfēi.", english: "I drank a cup of coffee." },
      ],
      xp: 25,
    },
    {
      id: "zh-ba",
      title: "Handling Objects with 把 (bǎ)",
      level: "advanced",
      pattern: "[Subject] + 把 + [Object] + [Verb + Result]",
      summary: "Emphasize what happens to a specific object.",
      explanation: "The 把 construction places a definite object before the verb to highlight the resulting change or action performed on it.",
      examples: [
        { target: "请把门关上。", reading: "Qǐng bǎ mén guānshang.", english: "Please close the door." },
      ],
      xp: 30,
    },
  ],

  Italian: [
    {
      id: "it-present-are",
      title: "Present Tense -are / -ere / -ire Verbs",
      level: "beginner",
      pattern: "-o, -i, -a/-e, -iamo, -ate/-ete/-ite, -ano/-ono",
      summary: "Conjugate regular Italian verbs and drop redundant pronouns.",
      explanation: "Because Italian endings already identify the subject, pronouns like io or tu are usually omitted unless emphasized.",
      examples: [
        { target: "Parlo italiano ogni giorno.", reading: "parlare -> parlo", english: "I speak Italian every day." },
      ],
      xp: 20,
    },
    {
      id: "it-passato-prossimo",
      title: "Passato Prossimo (avere / essere)",
      level: "intermediate",
      pattern: "[avere/essere] + [Participio Passato]",
      summary: "Speak naturally about yesterday and recent events.",
      explanation: "Verbs of movement or state change pair with essere and match the subject's gender and number.",
      examples: [
        { target: "Sono andato al bar e ho preso un espresso.", reading: "essere + avere", english: "I went to the café and had an espresso." },
      ],
      xp: 25,
    },
    {
      id: "it-condizionale",
      title: "Polite Requests with Vorrei / Potrei",
      level: "advanced",
      pattern: "Vorrei... / Mi potrebbe aiutare?",
      summary: "Sound refined in shops, restaurants, and travel.",
      explanation: "Conditional forms soften requests gracefully compared to bare present tense.",
      examples: [
        { target: "Mi potrebbe indicare la stazione?", reading: "potere conditional", english: "Could you point me to the station?" },
      ],
      xp: 30,
    },
  ],

  English: [
    {
      id: "en-perfect-vs-past",
      title: "Present Perfect vs. Simple Past",
      level: "beginner",
      pattern: "have/has + V3 (life experience / relevance) vs. V2 (finished time)",
      summary: "Choose between 'I visited' and 'I have visited' accurately.",
      explanation: "Use Simple Past with finished time anchors (yesterday, in 2022); use Present Perfect for open-ended experience or present relevance.",
      examples: [
        { target: "I visited Tokyo last year, and I have never forgotten it.", reading: "Past anchor + Open period", english: "Finished past event linked to ongoing memory." },
      ],
      xp: 20,
    },
    {
      id: "en-conditionals",
      title: "Second Conditional for Hypotheticals",
      level: "intermediate",
      pattern: "If + [Past Simple], [would + Base Verb]",
      summary: "Discuss hypothetical scenarios and polite suggestions.",
      explanation: "Even though the if-clause uses past tense, it refers to an imagined present or future situation.",
      examples: [
        { target: "If I had more time, I would practice speaking every morning.", reading: "Imagined present", english: "Hypothetical reflection." },
      ],
      xp: 25,
    },
    {
      id: "en-hedging",
      title: "Diplomatic Hedging in Meetings",
      level: "advanced",
      pattern: "It might be worth... / Tend to / Somewhat",
      summary: "Deliver critical feedback with clarity and tact.",
      explanation: "Modal softeners keep constructive feedback collaborative without weakening your core recommendation.",
      examples: [
        { target: "It might be worth simplifying the onboarding flow before launch.", reading: "Diplomatic framing", english: "Polite product recommendation." },
      ],
      xp: 30,
    },
  ],
};

export const VOCABULARY_DECKS = {
  Japanese: [
    { id: 1, term: "こんにちは", reading: "Konnichiwa", meaning: "Hello", category: "Greetings", example: "こんにちは！お元気ですか？", exampleMeaning: "Hello! How are you?" },
    { id: 2, term: "ありがとう", reading: "Arigatou", meaning: "Thank you", category: "Greetings", example: "ありがとうございます。", exampleMeaning: "Thank you very much." },
    { id: 3, term: "おはよう", reading: "Ohayou", meaning: "Good morning", category: "Greetings", example: "おはようございます。", exampleMeaning: "Good morning." },
    { id: 4, term: "わたし", reading: "Watashi", meaning: "I / Me", category: "Basics", example: "わたしはがくせいです。", exampleMeaning: "I am a student." },
    { id: 5, term: "がくせい", reading: "Gakusei", meaning: "Student", category: "Basics", example: "わたしはがくせいです。", exampleMeaning: "I am a student." },
    { id: 6, term: "ともだち", reading: "Tomodachi", meaning: "Friend", category: "People", example: "ともだちと話します。", exampleMeaning: "I talk with my friend." },
    { id: 7, term: "みず", reading: "Mizu", meaning: "Water", category: "Food", example: "みずをください。", exampleMeaning: "Water, please." },
    { id: 8, term: "ごはん", reading: "Gohan", meaning: "Rice / Meal", category: "Food", example: "ごはんを食べます。", exampleMeaning: "I eat a meal." },
    { id: 9, term: "おいしい", reading: "Oishii", meaning: "Delicious", category: "Food", example: "ラーメンはおいしいです。", exampleMeaning: "Ramen is delicious." },
    { id: 10, term: "えき", reading: "Eki", meaning: "Station", category: "Travel", example: "えきはどこですか？", exampleMeaning: "Where is the station?" },
    { id: 11, term: "でんしゃ", reading: "Densha", meaning: "Train", category: "Travel", example: "でんしゃに乗ります。", exampleMeaning: "I take the train." },
    { id: 12, term: "いくら", reading: "Ikura", meaning: "How much?", category: "Shopping", example: "これはいくらですか？", exampleMeaning: "How much is this?" },
  ],
  Korean: [
    { id: 101, term: "안녕하세요", reading: "Annyeonghaseyo", meaning: "Hello", category: "Greetings", example: "안녕하세요! 잘 지내셨어요?", exampleMeaning: "Hello! Have you been well?" },
    { id: 102, term: "감사합니다", reading: "Gamsahamnida", meaning: "Thank you", category: "Greetings", example: "도와주셔서 감사합니다.", exampleMeaning: "Thank you for helping me." },
    { id: 103, term: "학생", reading: "Haksaeng", meaning: "Student", category: "Basics", example: "저는 대학생입니다.", exampleMeaning: "I am a university student." },
    { id: 104, term: "친구", reading: "Chingu", meaning: "Friend", category: "People", example: "친구와 커피를 마셔요.", exampleMeaning: "I drink coffee with a friend." },
    { id: 105, term: "물", reading: "Mul", meaning: "Water", category: "Food", example: "물 좀 주세요.", exampleMeaning: "Please give me some water." },
    { id: 106, term: "맛있어요", reading: "Masisseoyo", meaning: "Delicious", category: "Food", example: "비빔밥이 정말 맛있어요.", exampleMeaning: "Bibimbap is really delicious." },
    { id: 107, term: "지하철", reading: "Jihacheol", meaning: "Subway", category: "Travel", example: "지하철역이 어디예요?", exampleMeaning: "Where is the subway station?" },
    { id: 108, term: "얼마예요", reading: "Eolmayeyo", meaning: "How much?", category: "Shopping", example: "이거 얼마예요?", exampleMeaning: "How much is this?" },
  ],
  Spanish: [
    { id: 201, term: "Hola", reading: "OH-lah", meaning: "Hello", category: "Greetings", example: "¡Hola! ¿Cómo estás hoy?", exampleMeaning: "Hello! How are you today?" },
    { id: 202, term: "Gracias", reading: "GRAH-syas", meaning: "Thank you", category: "Greetings", example: "Muchas gracias por tu ayuda.", exampleMeaning: "Thank you very much for your help." },
    { id: 203, term: "Estudiante", reading: "es-too-DYAN-teh", meaning: "Student", category: "Basics", example: "Soy estudiante de idiomas.", exampleMeaning: "I am a language student." },
    { id: 204, term: "Amigo", reading: "ah-MEE-go", meaning: "Friend", category: "People", example: "Hablo con mi amigo.", exampleMeaning: "I talk with my friend." },
    { id: 205, term: "Agua", reading: "AH-gwa", meaning: "Water", category: "Food", example: "Un vaso de agua, por favor.", exampleMeaning: "A glass of water, please." },
    { id: 206, term: "Delicioso", reading: "deh-lee-SYOH-so", meaning: "Delicious", category: "Food", example: "Este café está delicioso.", exampleMeaning: "This coffee is delicious." },
    { id: 207, term: "Estación", reading: "es-tah-SYON", meaning: "Station", category: "Travel", example: "¿Dónde está la estación?", exampleMeaning: "Where is the station?" },
    { id: 208, term: "¿Cuánto cuesta?", reading: "KWAN-to KWES-ta", meaning: "How much?", category: "Shopping", example: "¿Cuánto cuesta esta chaqueta?", exampleMeaning: "How much does this jacket cost?" },
  ],
  French: [
    { id: 301, term: "Bonjour", reading: "bohn-ZHOOR", meaning: "Hello", category: "Greetings", example: "Bonjour, comment allez-vous ?", exampleMeaning: "Hello, how are you?" },
    { id: 302, term: "Merci", reading: "mehr-SEE", meaning: "Thank you", category: "Greetings", example: "Merci beaucoup pour votre aide.", exampleMeaning: "Thank you very much for your help." },
    { id: 303, term: "Étudiant", reading: "ay-too-DYAHN", meaning: "Student", category: "Basics", example: "Je suis étudiant à Lyon.", exampleMeaning: "I am a student in Lyon." },
    { id: 304, term: "Ami", reading: "ah-MEE", meaning: "Friend", category: "People", example: "Je déjeune avec mon ami.", exampleMeaning: "I have lunch with my friend." },
    { id: 305, term: "Eau", reading: "OH", meaning: "Water", category: "Food", example: "Une carafe d'eau, s'il vous plaît.", exampleMeaning: "A carafe of water, please." },
    { id: 306, term: "Délicieux", reading: "day-lee-SYUH", meaning: "Delicious", category: "Food", example: "Ce croissant est délicieux.", exampleMeaning: "This croissant is delicious." },
    { id: 307, term: "Gare", reading: "GAR", meaning: "Train station", category: "Travel", example: "Où est la gare la plus proche ?", exampleMeaning: "Where is the nearest station?" },
    { id: 308, term: "Combien", reading: "kohn-BYAN", meaning: "How much?", category: "Shopping", example: "C'est combien, s'il vous plaît ?", exampleMeaning: "How much is it, please?" },
  ],
  German: [
    { id: 401, term: "Hallo", reading: "HAH-lo", meaning: "Hello", category: "Greetings", example: "Hallo! Wie geht es dir?", exampleMeaning: "Hello! How are you?" },
    { id: 402, term: "Danke", reading: "DAHN-kuh", meaning: "Thank you", category: "Greetings", example: "Danke für deine Hilfe.", exampleMeaning: "Thank you for your help." },
    { id: 403, term: "Student", reading: "shtoo-DENT", meaning: "Student", category: "Basics", example: "Ich bin Student in Berlin.", exampleMeaning: "I am a student in Berlin." },
    { id: 404, term: "Freund", reading: "FROYNT", meaning: "Friend", category: "People", example: "Ich treffe meinen Freund.", exampleMeaning: "I am meeting my friend." },
    { id: 405, term: "Wasser", reading: "VAH-ser", meaning: "Water", category: "Food", example: "Ein Glas Wasser, bitte.", exampleMeaning: "A glass of water, please." },
    { id: 406, term: "Lecker", reading: "LEK-er", meaning: "Delicious", category: "Food", example: "Das Essen ist sehr lecker.", exampleMeaning: "The food is very delicious." },
    { id: 407, term: "Bahnhof", reading: "BAHN-hohf", meaning: "Train station", category: "Travel", example: "Wo ist der Bahnhof?", exampleMeaning: "Where is the train station?" },
    { id: 408, term: "Was kostet", reading: "vas KOS-tet", meaning: "How much?", category: "Shopping", example: "Was kostet das Ticket?", exampleMeaning: "How much does the ticket cost?" },
  ],
  Mandarin: [
    { id: 501, term: "你好", reading: "Nǐ hǎo", meaning: "Hello", category: "Greetings", example: "你好，请问你贵姓？", exampleMeaning: "Hello, may I ask your surname?" },
    { id: 502, term: "谢谢", reading: "Xièxie", meaning: "Thank you", category: "Greetings", example: "非常谢谢你。", exampleMeaning: "Thank you very much." },
    { id: 503, term: "学生", reading: "Xuésheng", meaning: "Student", category: "Basics", example: "我是语言学生。", exampleMeaning: "I am a language student." },
    { id: 504, term: "朋友", reading: "Péngyou", meaning: "Friend", category: "People", example: "我和朋友喝茶。", exampleMeaning: "I drink tea with my friend." },
    { id: 505, term: "水", reading: "Shuǐ", meaning: "Water", category: "Food", example: "请给我一杯水。", exampleMeaning: "Please give me a glass of water." },
    { id: 506, term: "好吃", reading: "Hǎochī", meaning: "Delicious", category: "Food", example: "这个面条真好吃。", exampleMeaning: "These noodles are delicious." },
    { id: 507, term: "地铁站", reading: "Dìtiězhàn", meaning: "Subway station", category: "Travel", example: "地铁站在哪里？", exampleMeaning: "Where is the subway station?" },
    { id: 508, term: "多少钱", reading: "Duōshao qián", meaning: "How much?", category: "Shopping", example: "这杯咖啡多少钱？", exampleMeaning: "How much is this coffee?" },
  ],
  Italian: [
    { id: 601, term: "Buongiorno", reading: "bwon-JOR-no", meaning: "Good day", category: "Greetings", example: "Buongiorno! Come sta?", exampleMeaning: "Good morning! How are you?" },
    { id: 602, term: "Grazie", reading: "GRAHT-syeh", meaning: "Thank you", category: "Greetings", example: "Grazie mille per l'aiuto.", exampleMeaning: "Thanks a lot for the help." },
    { id: 603, term: "Studente", reading: "stoo-DEN-teh", meaning: "Student", category: "Basics", example: "Sono studente a Roma.", exampleMeaning: "I am a student in Rome." },
    { id: 604, term: "Amico", reading: "ah-MEE-ko", meaning: "Friend", category: "People", example: "Esco con il mio amico.", exampleMeaning: "I go out with my friend." },
    { id: 605, term: "Acqua", reading: "AHK-wa", meaning: "Water", category: "Food", example: "Un bicchiere d'acqua, per favore.", exampleMeaning: "A glass of water, please." },
    { id: 606, term: "Buonissimo", reading: "bwoh-NEES-see-mo", meaning: "Delicious", category: "Food", example: "Questo gelato è buonissimo.", exampleMeaning: "This gelato is delicious." },
    { id: 607, term: "Stazione", reading: "staht-SYOH-neh", meaning: "Station", category: "Travel", example: "Dov'è la stazione centrale?", exampleMeaning: "Where is the central station?" },
    { id: 608, term: "Quanto costa", reading: "KWAN-to KOS-ta", meaning: "How much?", category: "Shopping", example: "Quanto costa questo libro?", exampleMeaning: "How much is this book?" },
  ],
  English: [
    { id: 701, term: "Appreciate", reading: "uh-PREE-shee-ayt", meaning: "Value / Be grateful for", category: "Greetings", example: "I really appreciate your patience.", exampleMeaning: "Polite gratitude in work or life." },
    { id: 702, term: "Collaborate", reading: "kuh-LAB-uh-rayt", meaning: "Work jointly", category: "Basics", example: "Let's collaborate on the proposal.", exampleMeaning: "Invite teamwork professionally." },
    { id: 703, term: "Colleague", reading: "KOL-eeg", meaning: "Coworker", category: "People", example: "My colleague shared the notes.", exampleMeaning: "Peer in a professional team." },
    { id: 704, term: "Sparkling", reading: "SPAR-kling", meaning: "Carbonated water", category: "Food", example: "Could I have sparkling water, please?", exampleMeaning: "Common restaurant preference." },
    { id: 705, term: "Itinerary", reading: "eye-TIN-uh-rer-ee", meaning: "Planned travel route", category: "Travel", example: "I updated our flight itinerary.", exampleMeaning: "Schedule for a trip." },
    { id: 706, term: "Receipt", reading: "ri-SEET", meaning: "Proof of purchase", category: "Shopping", example: "Could I get a digital receipt?", exampleMeaning: "Silent 'p' in pronunciation." },
  ],
};

export const SCENARIO_TEMPLATES = [
  { id: "cafe", title: "Café", description: "Order drinks and pastries naturally." },
  { id: "restaurant", title: "Restaurant", description: "Get seated and order a full meal." },
  { id: "meeting", title: "First Meeting", description: "Introduce yourself and make small talk." },
  { id: "shopping", title: "Shopping", description: "Ask prices, sizes, and payment options." },
  { id: "travel", title: "Travel", description: "Navigate transit and ask for directions." },
  { id: "hotel", title: "Hotel Check-in", description: "Confirm reservations and room requests." },
  { id: "interview", title: "Interview", description: "Answer introductory professional questions." },
  { id: "daily", title: "Daily Life", description: "Have an open, natural everyday chat." },
];

const SCENARIO_STARTERS = {
  Japanese: {
    cafe: ["こんにちは。ご注文はお決まりですか？", "Hello. Have you decided on your order?"],
    restaurant: ["いらっしゃいませ。何名様ですか？", "Welcome. How many people are in your party?"],
    meeting: ["こんにちは。お名前は何ですか？", "Hello. What is your name?"],
    shopping: ["いらっしゃいませ。何かお探しですか？", "Welcome. Are you looking for anything?"],
    travel: ["こんにちは。どちらへ行きたいですか？", "Hello. Where would you like to go?"],
    hotel: ["いらっしゃいませ。ご予約はありますか？", "Welcome. Do you have a reservation?"],
    interview: ["では、自己紹介をお願いします。", "Alright, please introduce yourself."],
    daily: ["こんにちは。今日は何をしていますか？", "Hello. What are you doing today?"],
  },
  Korean: {
    cafe: ["안녕하세요! 무엇을 주문하시겠어요?", "Hello! What would you like to order?"],
    restaurant: ["어서 오세요. 몇 분이세요?", "Welcome. How many people?"],
    meeting: ["안녕하세요! 성함이 어떻게 되세요?", "Hello! What is your name?"],
    shopping: ["어서 오세요. 어떤 걸 찾으세요?", "Welcome. What are you looking for?"],
    travel: ["안녕하세요. 어디로 가고 싶으세요?", "Hello. Where would you like to go?"],
    hotel: ["환영합니다. 예약하셨나요?", "Welcome. Do you have a reservation?"],
    interview: ["간단하게 자기소개 부탁드립니다.", "Please give a brief self-introduction."],
    daily: ["안녕하세요! 오늘 하루 어때요?", "Hello! How is your day going?"],
  },
  Spanish: {
    cafe: ["¡Hola! ¿Qué le gustaría pedir hoy?", "Hello! What would you like to order today?"],
    restaurant: ["¡Bienvenido! ¿Mesa para cuántas personas?", "Welcome! A table for how many people?"],
    meeting: ["¡Hola! ¿Cómo te llamas?", "Hello! What is your name?"],
    shopping: ["¡Bienvenido! ¿Busca algo en especial?", "Welcome! Are you looking for anything special?"],
    travel: ["¡Hola! ¿A dónde le gustaría ir?", "Hello! Where would you like to go?"],
    hotel: ["Buenas tardes. ¿Tiene una reservación?", "Good afternoon. Do you have a reservation?"],
    interview: ["Para empezar, hábleme un poco de usted.", "To begin, tell me a little about yourself."],
    daily: ["¡Hola! ¿Qué has hecho hoy?", "Hello! What have you been doing today?"],
  },
  French: {
    cafe: ["Bonjour ! Qu'est-ce que je vous sers ?", "Hello! What can I get for you?"],
    restaurant: ["Bienvenue ! Une table pour combien de personnes ?", "Welcome! A table for how many?"],
    meeting: ["Bonjour ! Comment vous appelez-vous ?", "Hello! What is your name?"],
    shopping: ["Bonjour ! Je peux vous renseigner ?", "Hello! May I help you find something?"],
    travel: ["Bonjour ! Où souhaitez-vous aller ?", "Hello! Where would you like to go?"],
    hotel: ["Bonsoir. Avez-vous une réservation ?", "Good evening. Do you have a reservation?"],
    interview: ["Pour commencer, pouvez-vous vous présenter ?", "To start, could you introduce yourself?"],
    daily: ["Bonjour ! Qu'est-ce que vous faites aujourd'hui ?", "Hello! What are you doing today?"],
  },
  German: {
    cafe: ["Hallo! Was möchten Sie bestellen?", "Hello! What would you like to order?"],
    restaurant: ["Willkommen! Für wie viele Personen?", "Welcome! For how many people?"],
    meeting: ["Hallo! Wie heißen Sie?", "Hello! What is your name?"],
    shopping: ["Guten Tag! Kann ich Ihnen helfen?", "Good day! May I help you?"],
    travel: ["Hallo! Wohin möchten Sie fahren?", "Hello! Where would you like to travel?"],
    hotel: ["Guten Tag! Haben Sie eine Reservierung?", "Good day! Do you have a reservation?"],
    interview: ["Bitte stellen Sie sich kurz vor.", "Please introduce yourself briefly."],
    daily: ["Hallo! Was machst du heute?", "Hello! What are you doing today?"],
  },
  Mandarin: {
    cafe: ["你好！请问您想喝点什么？", "Hello! What would you like to drink?"],
    restaurant: ["欢迎光临！请问几位？", "Welcome! How many in your party?"],
    meeting: ["你好！请问你叫什么名字？", "Hello! What is your name?"],
    shopping: ["您好，请问想买点什么？", "Hello, what are you looking to buy?"],
    travel: ["你好！请问你想去哪里？", "Hello! Where would you like to go?"],
    hotel: ["欢迎入住，请问有预订吗？", "Welcome, do you have a reservation?"],
    interview: ["请先简单介绍一下你自己。", "Please briefly introduce yourself first."],
    daily: ["你好！你今天在忙什么呢？", "Hello! What are you up to today?"],
  },
  Italian: {
    cafe: ["Buongiorno! Cosa desidera ordinare?", "Good morning! What would you like to order?"],
    restaurant: ["Benvenuti! Tavolo per quante persone?", "Welcome! A table for how many?"],
    meeting: ["Ciao! Come ti chiami?", "Hi! What is your name?"],
    shopping: ["Buongiorno! Posso aiutarla?", "Good day! May I help you?"],
    travel: ["Ciao! Dove vorresti andare?", "Hi! Where would you like to go?"],
    hotel: ["Buonasera. Ha una prenotazione?", "Good evening. Do you have a reservation?"],
    interview: ["Per iniziare, ci parli un po' di lei.", "To start, tell us a bit about yourself."],
    daily: ["Ciao! Cosa fai di bello oggi?", "Hi! What are you up to today?"],
  },
  English: {
    cafe: ["Hi there! What can I get started for you today?", "Friendly barista greeting."],
    restaurant: ["Welcome in! Do you have a reservation, or table for one?", "Restaurant host greeting."],
    meeting: ["Hi, great to meet you! What brings you to this event?", "Networking icebreaker."],
    shopping: ["Welcome! Let me know if you'd like help finding a size.", "Retail assistance."],
    travel: ["Hello! Where are you heading today?", "Travel assistance."],
    hotel: ["Good afternoon! Checking in under which name?", "Front desk greeting."],
    interview: ["Thanks for joining us! Could you walk me through your background?", "Interview opening."],
    daily: ["Hey! How has your week been going so far?", "Casual everyday conversation."],
  },
};

export function getScenariosForLanguage(languageName) {
  const starters = SCENARIO_STARTERS[languageName] || SCENARIO_STARTERS.Japanese;
  return SCENARIO_TEMPLATES.map((tpl) => {
    const [starter, english] = starters[tpl.id] || ["Hello!", "Hello!"];
    return { ...tpl, starter, english };
  });
}

export function getTutorQuickPrompts(languageName) {
  const name = languageName || "Japanese";
  return [
    { id: "greetings", title: "Natural Greetings", prompt: `Teach me natural ${name} greetings for different times of day.` },
    { id: "intro", title: "Self-Introduction", prompt: `Help me introduce myself naturally in ${name}.` },
    { id: "travel", title: "Travel Essentials", prompt: `Teach me 5 practical ${name} phrases for traveling.` },
    { id: "grammar", title: "Core Grammar", prompt: `Explain an essential beginner ${name} grammar pattern with examples.` },
  ];
}

export function getGrammarExamples(languageName) {
  const map = {
    Japanese: ["私は学生です。", "コーヒーをください。", "これは何ですか？", "日本語を勉強します。"],
    Korean: ["저는 학생입니다.", "커피 한 잔 주세요.", "지하철역이 어디예요?", "한국어를 매일 공부해요."],
    Spanish: ["Me gustaría un café.", "Soy estudiante de español.", "¿Dónde está la estación?", "Ayer fui al mercado."],
    French: ["Je voudrais un café.", "Je suis étudiant à Lyon.", "Où est la gare ?", "J'ai visité le musée."],
    German: ["Ich lerne jeden Tag Deutsch.", "Ich hätte gern einen Kaffee.", "Wo ist der Bahnhof?", "Heute gehe ich ins Café."],
    Mandarin: ["我是语言学生。", "请给我一杯咖啡。", "地铁站在哪里？", "我昨天去了公园。"],
    Italian: ["Vorrei un caffè, per favore.", "Parlo italiano ogni giorno.", "Dov'è la stazione?", "Sono andato al ristorante."],
    English: ["Could I have an oat latte, please?", "I have been learning for two months.", "If I had more time, I would read more.", "On the other hand, practice matters most."],
  };
  return map[languageName] || map.Japanese;
}
