import type { AppState } from './types';
import { vocabulary } from './vocabulary';

export const initialState: AppState = {
  user: { name: '', patronymic: '', surname: '', photo: '', email: '', currentLevel: 'A0', goal: '', dailyDuration: 25, studyDays: [1,2,3,5], reminderTime: '19:00', reminderEnabled: true },
  onboarded: false, theme: 'system', lessonStep: 0, completedLessons: 0, wordsLearned: 0, streak: 0,
  weekly: [0, 0, 0, 0, 0, 0, 0], testComplete: false,
  words: vocabulary
};

export interface LessonStep {
  title: string;
  kicker: string;
  body: string;
  detail?: string;
  detailTranslation?: string;
  answers?: string[];
  correct?: number;
  audioText?: string;
  explanation?: string;
  answerNotes?: string[];
}

export const lessonPrograms: LessonStep[][] = [
  [
    { title:'Повторение', kicker:'Разминка', body:'Выберите перевод слова “hello”', answers:['пока','привет','спасибо'], correct:1, explanation:'Hello — нейтральное приветствие. Оно переводится как «привет» или «здравствуйте».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'introduce', detail:'/ˌɪntrəˈdjuːs/', detailTranslation:'представлять, знакомить' },
    { title:'Глагол to be', kicker:'Грамматика', body:'После I используйте форму am.', detail:'I am a student.', detailTranslation:'Я студент.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'I ___ glad to meet you.', answers:['am','is','are'], correct:0, explanation:'Глагол to be меняет форму в зависимости от подлежащего. С местоимением I всегда используется am: I am glad.', answerNotes:['','Is используется с he, she и it, поэтому форма is не подходит к местоимению I','Are используется с you, we и they, поэтому форма are не подходит к местоимению I'] },
    { title:'Аудирование', kicker:'Короткий диалог', body:'What is the speaker’s name?', answers:['Anna','Alex','Mia'], correct:1, audioText:'Hello! My name is Alex. Nice to meet you.', explanation:'В диалоге звучит фраза “My name is Alex”, поэтому говорящего зовут Alex.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'Выберите правильную фразу', answers:['She are Anna','She is Anna','She am Anna'], correct:1, explanation:'С местоимением she глагол to be принимает форму is: She is Anna.', answerNotes:['Are используется с you, we и they, но не с she','','Am используется только с I, поэтому сочетание she am неверно'] },
  ],
  [
    { title:'Семья', kicker:'Разминка', body:'Выберите перевод слова “sister”', answers:['сестра','брат','мама'], correct:0, explanation:'Sister означает «сестра». Brother — «брат», mother — «мама».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'parents', detail:'/ˈpeərənts/', detailTranslation:'родители' },
    { title:'Глагол have', kicker:'Грамматика', body:'Have означает «иметь».', detail:'I have a brother.', detailTranslation:'У меня есть брат.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'She ___ two sisters.', answers:['have','has','is'], correct:1, explanation:'В Present Simple глагол have меняется на has после he, she и it. Поэтому правильно: She has two sisters.', answerNotes:['Have используется после I, you, we и they. После she нужна форма третьего лица has','','Is — форма глагола to be со значением «быть». Здесь говорится о том, что у неё есть сёстры, поэтому нужен глагол have в форме has'] },
    { title:'Аудирование', kicker:'Короткий рассказ', body:'How many brothers does Ben have?', answers:['One','Two','Three'], correct:0, audioText:'Ben has one brother and two sisters.', explanation:'В записи сказано “one brother”, значит у Бена один брат.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'They ___ a big family.', answers:['has','have','is'], correct:1, explanation:'С местоимением they используется начальная форма have. Форма has нужна только после he, she и it.', answerNotes:['Has используется с he, she и it. Для множественного they нужна форма have','','Is не согласуется с they и не передаёт значение обладания. Здесь нужно сказать, что у них есть большая семья'] },
  ],
  [
    { title:'Распорядок дня', kicker:'Разминка', body:'Выберите перевод слова “morning”', answers:['вечер','утро','день'], correct:1, explanation:'Morning — это утро. Evening означает «вечер», day — «день».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'wake up', detail:'/weɪk ʌp/', detailTranslation:'просыпаться' },
    { title:'Present Simple', kicker:'Грамматика', body:'С he и she к глаголу обычно добавляется -s.', detail:'She works every day.', detailTranslation:'Она работает каждый день.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'Tom ___ at seven.', answers:['wake up','wakes up','waking'], correct:1, explanation:'Tom можно заменить местоимением he. В Present Simple после he к смысловому глаголу добавляется окончание -s: Tom wakes up.', answerNotes:['Wake up без окончания используется после I, you, we и they. Tom — третье лицо единственного числа, поэтому нужно wakes up','','Waking — форма с окончанием -ing. Для неё нужен вспомогательный глагол, например is waking, которого в предложении нет'] },
    { title:'Аудирование', kicker:'Распорядок дня', body:'When does Kate start work?', answers:['At eight','At nine','At ten'], correct:1, audioText:'Kate wakes up at seven and starts work at nine.', explanation:'В записи сказано “starts work at nine”, поэтому правильный ответ — At nine.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'We ___ breakfast at home.', answers:['has','have','having'], correct:1, explanation:'После we в Present Simple используется начальная форма have: We have breakfast.', answerNotes:['Has употребляется после he, she и it. С we используется have','','Having — форма с окончанием -ing. Без вспомогательного глагола она не образует правильное сказуемое в этом предложении'] },
  ],
  [
    { title:'Еда и напитки', kicker:'Разминка', body:'Выберите перевод слова “water”', answers:['вода','молоко','кофе'], correct:0, explanation:'Water означает «вода». Milk — «молоко», coffee — «кофе».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'breakfast', detail:'/ˈbrekfəst/', detailTranslation:'завтрак' },
    { title:'Some и any', kicker:'Грамматика', body:'Some чаще используется в утверждениях.', detail:'I would like some tea.', detailTranslation:'Я хотел бы чаю.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'I would like ___ water.', answers:['some','many','a'], correct:0, explanation:'Water — неисчисляемое существительное. В утвердительной просьбе перед неопределённым количеством воды используется some.', answerNotes:['','Many употребляется с исчисляемыми существительными во множественном числе, например many bottles. Само слово water неисчисляемое','Артикль a означает один предмет и ставится только перед исчисляемым существительным в единственном числе. Нельзя сказать a water без подразумеваемой ёмкости'] },
    { title:'Аудирование', kicker:'В кафе', body:'What does Mia order?', answers:['Tea','Coffee','Juice'], correct:1, audioText:'Mia orders a coffee and a cheese sandwich.', explanation:'В записи Миа заказывает “a coffee”, поэтому правильный ответ — Coffee.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'Do you have ___ milk?', answers:['some','any','an'], correct:1, explanation:'В обычных вопросах о неопределённом количестве используется any. Milk — неисчисляемое существительное: Do you have any milk?', answerNotes:['Some чаще употребляется в утверждениях. В нейтральном общем вопросе здесь выбирают any','','An ставится перед исчисляемым существительным в единственном числе, которое начинается с гласного звука. Milk неисчисляемое'] },
  ],
  [
    { title:'Город', kicker:'Разминка', body:'Выберите перевод слова “street”', answers:['площадь','улица','станция'], correct:1, explanation:'Street означает «улица». Square — «площадь», station — «станция».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'turn left', detail:'/tɜːn left/', detailTranslation:'повернуть налево' },
    { title:'Предлоги места', kicker:'Грамматика', body:'Next to означает «рядом с».', detail:'The bank is next to the café.', detailTranslation:'Банк находится рядом с кафе.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'The station is ___ the hotel.', answers:['next to','yesterday','slowly'], correct:0, explanation:'После is нужно указать положение станции относительно отеля. Предлог next to означает «рядом с»: next to the hotel.', answerNotes:['','Yesterday означает «вчера» и указывает время, а в предложении требуется обозначить место','Slowly означает «медленно» и описывает способ действия. Оно не может показать расположение станции'] },
    { title:'Аудирование', kicker:'Маршрут', body:'Where should Alex turn?', answers:['Left','Right','Back'], correct:0, audioText:'Go straight and turn left at the bank.', explanation:'В записи звучит “turn left”, поэтому нужно повернуть налево.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'Выберите фразу «идите прямо»', answers:['Go straight','Turn back','Sit down'], correct:0, explanation:'Go означает «идти», а straight — «прямо». Вместе Go straight означает «идите прямо».', answerNotes:['','Turn back означает «поверните назад» или «вернитесь», поэтому направление отличается','Sit down означает «сядьте» и не является указанием продолжать движение'] },
  ],
  [
    { title:'Путешествие', kicker:'Разминка', body:'Выберите перевод слова “journey”', answers:['встреча','путешествие','расписание'], correct:1, explanation:'Journey означает «путешествие» или «поездка».' },
    { title:'Новая лексика', kicker:'4 новых слова', body:'arrive', detail:'/əˈraɪv/', detailTranslation:'прибывать' },
    { title:'Past Simple', kicker:'Грамматика', body:'Для правильных глаголов добавьте окончание -ed.', detail:'We arrived yesterday.', detailTranslation:'Мы приехали вчера.' },
    { title:'Практика', kicker:'Заполните пропуск', body:'We ___ in London yesterday.', answers:['arrive','arrived','arrives'], correct:1, explanation:'Слово yesterday показывает, что действие произошло в прошлом. Для правильного глагола arrive форма Past Simple образуется окончанием -ed: arrived.', answerNotes:['Arrive — начальная форма для настоящего времени. Она не показывает завершённое действие в прошлом','','Arrives используется в Present Simple после he, she и it. Здесь подлежащее we и указано прошлое время'] },
    { title:'Аудирование', kicker:'Короткий диалог', body:'Where did Mia go yesterday?', answers:['To work','To the airport','To school'], correct:1, audioText:'Mia went to the airport yesterday. She arrived at nine o’clock.', explanation:'В записи сказано “went to the airport”, поэтому Миа ездила в аэропорт.' },
    { title:'Мини-проверка', kicker:'Закрепление', body:'He ___ the hotel at nine.', answers:['leave','left','leaved'], correct:1, explanation:'Leave — неправильный глагол. Его форма Past Simple не образуется окончанием -ed, а полностью меняется на left.', answerNotes:['Leave — начальная форма настоящего времени. Для завершённого действия в прошлом нужна форма left','','Формы leaved в английском языке нет, потому что leave является неправильным глаголом'] },
  ],
];

const extendedLessonTopics = [
  { topic:'Покупки', word:'price', translation:'цена', phrase:'How much is this?', phraseTranslation:'Сколько это стоит?', question:'Where is the fitting room?', answers:['Где примерочная?','Где касса?','Какой размер?'], correct:0 },
  { topic:'Работа', word:'colleague', translation:'коллега', phrase:'I work from home.', phraseTranslation:'Я работаю из дома', question:'What time does the meeting start?', answers:['Когда закончится встреча?','Во сколько начинается встреча?','Где проходит встреча?'], correct:1 },
  { topic:'Здоровье', word:'appointment', translation:'приём, запись', phrase:'I have a headache.', phraseTranslation:'У меня болит голова', question:'Where does it hurt?', answers:['Где болит?','Как вас зовут?','Когда вы пришли?'], correct:0 },
  { topic:'Дом', word:'neighbour', translation:'сосед', phrase:'The keys are on the table.', phraseTranslation:'Ключи лежат на столе', question:'Which room is upstairs?', answers:['Kitchen','Bedroom','Bathroom'], correct:1 },
  { topic:'Погода', word:'forecast', translation:'прогноз', phrase:'It is going to rain.', phraseTranslation:'Собирается дождь', question:'What will the weather be like?', answers:['Какая будет погода?','Который час?','Как прошла поездка?'], correct:0 },
  { topic:'Досуг', word:'hobby', translation:'увлечение', phrase:'I enjoy reading.', phraseTranslation:'Мне нравится читать', question:'What does Emma do at weekends?', answers:['She works','She goes hiking','She studies'], correct:1 },
  { topic:'Образование', word:'assignment', translation:'задание', phrase:'I need to finish my homework.', phraseTranslation:'Мне нужно закончить домашнюю работу', question:'When is the exam?', answers:['On Monday','In the library','With my teacher'], correct:0 },
  { topic:'Телефон и интернет', word:'message', translation:'сообщение', phrase:'Could you send me the link?', phraseTranslation:'Можешь прислать мне ссылку?', question:'Why is Anna calling?', answers:['To invite Ben','To send a file','To ask the time'], correct:1 },
  { topic:'Природа', word:'environment', translation:'окружающая среда', phrase:'We should save water.', phraseTranslation:'Нам следует экономить воду', question:'What should people recycle?', answers:['Plastic and paper','Only food','Nothing'], correct:0 },
  { topic:'Отношения', word:'support', translation:'поддерживать', phrase:'Thank you for your help.', phraseTranslation:'Спасибо за помощь', question:'How does Tom help his friend?', answers:['He listens to him','He leaves early','He changes the subject'], correct:0 },
  { topic:'Культура', word:'exhibition', translation:'выставка', phrase:'The museum opens at ten.', phraseTranslation:'Музей открывается в десять', question:'What did Lisa visit?', answers:['A concert','An exhibition','A stadium'], correct:1 },
  { topic:'Экстренные ситуации', word:'emergency', translation:'чрезвычайная ситуация', phrase:'Please call an ambulance.', phraseTranslation:'Пожалуйста, вызовите скорую', question:'What number should Ben call?', answers:['The emergency number','The hotel','The restaurant'], correct:0 },
] as const;

lessonPrograms.push(...extendedLessonTopics.map((lesson) => [
  { title:lesson.topic, kicker:'Разминка', body:`Выберите перевод слова “${lesson.word}”`, answers:[lesson.translation,'другое значение','не знаю'], correct:0, explanation:`${lesson.word} переводится как «${lesson.translation}». Это базовое слово темы «${lesson.topic}»` },
  { title:'Новая лексика', kicker:'Новые слова', body:lesson.word, detailTranslation:lesson.translation },
  { title:'Полезная фраза', kicker:'Говорим естественно', body:lesson.phrase, detailTranslation:lesson.phraseTranslation },
  { title:'Практика', kicker:'Проверьте понимание', body:lesson.question, answers:[...lesson.answers], correct:lesson.correct, explanation:`Правильный вариант — «${lesson.answers[lesson.correct]}». Он точно передаёт смысл вопроса по теме «${lesson.topic}»` },
  { title:'Аудирование', kicker:'Короткий диалог', body:lesson.question, answers:[...lesson.answers], correct:lesson.correct, audioText:`Listen carefully. ${lesson.phrase} ${lesson.question} ${lesson.answers[lesson.correct]}.`, explanation:`В записи прямо звучит ключевая информация: ${lesson.answers[lesson.correct]}` },
  { title:'Закрепление', kicker:'Мини-проверка', body:`Что означает “${lesson.word}”?`, answers:['другое значение',lesson.translation,'пропустить'], correct:1, explanation:`Слово ${lesson.word} означает «${lesson.translation}»` },
]));

export const modules = [
  { title:'Знакомство и общение', lessonCount:8, focus:'Базовые фразы и глагол to be' },
  { title:'Семья и отношения', lessonCount:8, focus:'Люди, описание и глагол have' },
  { title:'Распорядок дня', lessonCount:9, focus:'Present Simple и время' },
  { title:'Еда и кафе', lessonCount:8, focus:'Заказ, продукты, some и any' },
  { title:'Город и транспорт', lessonCount:10, focus:'Маршруты и предлоги места' },
  { title:'Путешествия', lessonCount:10, focus:'Аэропорт, отель и Past Simple' },
  { title:'Покупки и услуги', lessonCount:8, focus:'Цена, размер и вежливые вопросы' },
  { title:'Работа и карьера', lessonCount:10, focus:'Встречи, задачи и деловая речь' },
  { title:'Здоровье и безопасность', lessonCount:9, focus:'Самочувствие и экстренные ситуации' },
  { title:'Дом и повседневные дела', lessonCount:8, focus:'Быт, обязанности и просьбы' },
  { title:'Досуг и культура', lessonCount:8, focus:'Интересы, события и впечатления' },
  { title:'Образование и технологии', lessonCount:10, focus:'Учёба, интернет и общение' },
  { title:'Мнения и аргументы', lessonCount:10, focus:'Связная речь и сравнения' },
  { title:'Итоговый разговорный курс', lessonCount:10, focus:'Диалоги из реальных ситуаций' },
];
