import { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import {
  House,
  GraduationCap,
  LibraryBig,
  ChartSpline,
  CircleUserRound,
  Flame,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  Moon,
  Sun,
  Monitor,
  LockKeyhole,
  Check,
  RotateCcw,
  ArrowLeft,
  Headphones,
  Settings2,
  Mic,
  Languages,
  ArrowRightLeft,
  Target,
  Trophy,
  CalendarDays,
  Camera,
  Pencil,
  Eye,
  EyeOff,
  Clock3,
  BookCheck,
  Info,
  ShieldCheck,
  Search,
  Star,
  X,
  Sparkles,
} from "lucide-react";
import { lessonPrograms, modules } from "./data";

const totalCourseLessons = modules.reduce((sum, module) => sum + module.lessonCount, 0);
import { vocabulary, vocabularyCategories } from "./vocabulary";
import { loadState, placementLevel, saveState } from "./store";
import type { AppState, Screen, ThemeMode } from "./types";
import { PersonalDictionary } from "./PersonalDictionary";

const nav = [
  ["home", "Главная", House],
  ["learn", "Обучение", GraduationCap],
  ["words", "Словарь", LibraryBig],
  ["progress", "Прогресс", ChartSpline],
  ["profile", "Профиль", CircleUserRound],
] as const;

function Ring({ value, size = 48 }: { value: number; size?: number }) {
  return (
    <div
      className="ring"
      style={
        {
          "--p": `${value * 3.6}deg`,
          width: size,
          height: size,
        } as React.CSSProperties
      }
    >
      <b>{value}%</b>
    </div>
  );
}

function pluralRu(value: number, one: string, few: string, many: string) {
  const mod100 = value % 100;
  const mod10 = value % 10;
  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

const nextLevelFor = (level: AppState["user"]["currentLevel"]) => ({ A0: "A1", A1: "A2", A2: "B1", B1: "B2" }[level]);

function BackHeader({ onBack }: { onBack: () => void }) {
  return (
    <button className="back-link" onClick={onBack}>
      <ArrowLeft />
      Назад
    </button>
  );
}
interface LocalSpeechApi {
  speak(options: { text: string; lang: string; rate: number }): Promise<void>;
  listen(options: { lang: string }): Promise<{ text: string }>;
}

const LocalSpeech = registerPlugin<LocalSpeechApi>("LocalSpeech");

async function speakNatural(text: string, lang: "en-US" | "ru-RU") {
  if (Capacitor.isNativePlatform()) {
    await LocalSpeech.speak({ text, lang, rate: 0.9 });
    return;
  }
if (!("speechSynthesis" in window)) throw new Error("Озвучивание недоступно");
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const preferred =
    voices.find(
      (v) =>
        v.lang.startsWith(lang.slice(0, 2)) &&
        /Samantha|Ava|Daniel|Google|Natural|Premium/i.test(v.name),
    ) || voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
  if (preferred) utterance.voice = preferred;
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.02;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}


const normalizeLookup = (value: string) =>
  value.trim().toLocaleLowerCase("ru-RU").replace(/[«»“”"'.,!?;:]+/g, "").replace(/\s+/g, " ");

const commonRussianNames = new Set("александр алексей андрей антон артем борис вадим валентин валерий виктор владимир георгий григорий данил даниил денис дмитрий евгений егор иван игорь илья кирилл константин лев леонид максим михаил никита николай олег павел петр роман руслан сергей станислав степан тимур федор юрий ярослав александра алина алиса алла анастасия анна валентина валерия вера виктория галина дарья диана ева екатерина елена елизавета ирина карина ксения любовь людмила маргарита марина мария надежда наталья ольга полина светлана софия таисия тамара татьяна юлия яна".split(" "));
const transliterateRussian = (value: string) => {
  const table: Record<string, string> = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
  const normalized = normalizeLookup(value);
  const result = [...normalized].map((letter) => table[letter] ?? letter).join("");
  return result ? result[0].toUpperCase() + result.slice(1) : result;
};



function Header({
  state,
  onStreak,
  onProfile,
}: {
  state: AppState;
  onStreak: () => void;
  onProfile: () => void;
}) {
  return (
    <header className="top">
      <div>
        <span className="eyebrow">Привет, {state.user.name}</span>
        <h1>Продолжим путь?</h1>
      </div>
      <button
        className="streak"
        onClick={onStreak}
        aria-label={`Серия: ${state.streak} дней. Открыть прогресс`}
      >
        <Flame size={16} /> {state.streak}
      </button>
      <button
        className="avatar"
        onClick={onProfile}
        aria-label="Открыть профиль"
      >
        {state.user.photo ? <img src={state.user.photo} alt="" /> : state.user.name.slice(0, 1).toUpperCase()}
      </button>
    </header>
  );
}

function HomeScreen({
  state,
  onLesson,
  onNavigate,
}: {
  state: AppState;
  onLesson: () => void;
  onNavigate: (s: Screen) => void;
}) {
  const levelProgress = Math.min(100, Math.round((state.completedLessons / totalCourseLessons) * 100));
  const reviewCount = state.words.filter((word) => word.status === "review" || Boolean(word.nextReviewAt && word.nextReviewAt <= Date.now())).length;
  const isNewUser = state.completedLessons === 0;
  const lessonCards = [
    { title: "Знакомство и первые фразы", description: "Начните с базовых фраз и настройте персональный темп обучения", detail: "Глагол to be — знакомство" },
    { title: "Семья и близкие", description: "Научитесь кратко рассказывать о семье и задавать простые вопросы", detail: "Семья — глагол have" },
    { title: "Распорядок дня", description: "Расскажите о привычных действиях и своём обычном дне", detail: "Present Simple — ежедневные действия" },
    { title: "Еда и напитки", description: "Закажите еду и поддержите простой разговор в кафе", detail: "Some и any — заказ в кафе" },
    { title: "Город и маршрут", description: "Спросите дорогу и поймите простые указания в городе", detail: "Предлоги места — направления" },
    { title: "Past Simple: говорим о прошлом", description: "Расскажите, куда ходили и что делали вчера", detail: "Past Simple — правильные глаголы" },
  ];
  const currentLesson = lessonCards[state.completedLessons % lessonCards.length];
  return (
    <>
      <Header
        state={state}
        onStreak={() => onNavigate("progress")}
        onProfile={() => onNavigate("profile")}
      />
      <section className="today-card">
        <div className="today-head">
          <span><small>ВАШЕ ЗАНЯТИЕ НА СЕГОДНЯ</small><b>{currentLesson.title}</b></span>
          <span className="duration"><Clock3 />25 мин</span>
        </div>
        <p>{currentLesson.description}</p>
        <div className="lesson-plan">
          <div className={isNewUser ? "current" : ""}><i>1</i><span><b>Знакомство</b><small>{isNewUser ? "Ваш первый урок" : "Пройденный этап"}</small></span>{!isNewUser && <Check />}</div>
          <div className={isNewUser ? "" : "current"}><i>2</i><span><b>Новая тема</b><small>{isNewUser ? "Откроется после знакомства" : currentLesson.detail}</small></span><span>{state.lessonStep + 1}/6</span></div>
          <div><i>3</i><span><b>Практика</b><small>Фразы и короткое аудирование</small></span></div>
        </div>
        <button className="primary today-action" onClick={onLesson}>{state.lessonStep === 5 ? "Завершить урок" : "Продолжить занятие"} <span><ChevronRight size={19} /></span></button>
        <small className="resume-note">{isNewUser ? "Прогресс начнёт сохраняться после первого ответа" : state.lessonStep === 5 ? "Последний этап — завершите урок, чтобы открыть следующий" : `Продолжим с этапа ${state.lessonStep + 1} — прогресс сохранён`}</small>
      </section>
      <section className="home-actions">
        <button onClick={() => onNavigate("words")}><span className="row-icon purple"><RotateCcw /></span><span><b>{reviewCount ? "Повторить слова" : "Открыть словарь"}</b><small>{reviewCount ? `${reviewCount} слов ждут повторения` : "Пока нет слов для повторения"}</small></span><ChevronRight /></button>
        <button onClick={() => onNavigate("learn")}><span className="row-icon orange"><BookCheck /></span><span><b>Открыть план обучения</b><small>Все темы и следующие уроки</small></span><ChevronRight /></button>
      </section>
      <button className="home-level" onClick={() => onNavigate("progress")}>
        <span><small>ПРОГРЕСС УРОВНЯ</small><b>{state.user.currentLevel} <em>→ {nextLevelFor(state.user.currentLevel)}</em></b></span><strong>{levelProgress}%</strong><ChevronRight />
        <i><span style={{ width: `${levelProgress}%` }} /></i>
        <small>Посмотреть подробную статистику</small>
      </button>
    </>
  );
}

function LearnScreen({
  state,
  onLesson,
  onBack,
}: {
  state: AppState;
  onLesson: () => void;
  onBack: () => void;
}) {
  const totalLessons = totalCourseLessons;
  const moduleStarts = modules.map((_, index) =>
    modules.slice(0, index).reduce((sum, module) => sum + module.lessonCount, 0),
  );
  const activeModuleIndex = modules.findIndex(
    (module, index) => state.completedLessons < moduleStarts[index] + module.lessonCount,
  );
  const activeModule = activeModuleIndex === -1 ? modules.length - 1 : activeModuleIndex;
  const [expandedModule, setExpandedModule] = useState<number | null>(activeModule);
  const routeProgress = Math.min(100, Math.round((state.completedLessons / totalLessons) * 100));
  const completedInModule = Math.min(
    modules[activeModule].lessonCount,
    Math.max(0, state.completedLessons - moduleStarts[activeModule]),
  );
  const lessonWord = pluralRu(state.completedLessons, "урок завершён", "урока завершено", "уроков завершено");
  return (
    <>
      <BackHeader onBack={onBack} />
      <div className="page-title">
        <span className="eyebrow">ВАШ МАРШРУТ — {state.user.currentLevel}</span>
        <h1>План обучения</h1>
        <p>Проходите модули сверху вниз — следующая тема открывается после завершения текущей</p>
      </div>
      <section className="learning-guide">
        <div><span>1</span><p><b>Проходите уроки</b><small>Лексика, грамматика и практика</small></p></div>
        <i />
        <div><span>2</span><p><b>Закройте модуль</b><small>Нужно набрать не менее 80%</small></p></div>
        <i />
        <div><span>3</span><p><b>Откройте новую тему</b><small>Маршрут продолжится автоматически</small></p></div>
      </section>
      <section className="route-progress-card">
        <div className="route-summary"><span><b>Ваш прогресс</b><small>{state.completedLessons ? `${state.completedLessons} ${lessonWord}` : "Начните первый урок"}</small></span><strong>{routeProgress}%</strong></div>
        <div className="route-progress-track" aria-label={`Прогресс уровня ${routeProgress}%`}><i style={{ width: `${routeProgress}%` }} /></div>
        <div className="route-progress-meta"><span>Текущий курс: {completedInModule}/{modules[activeModule].lessonCount}</span><span>{state.completedLessons}/{totalLessons} уроков маршрута</span></div>
      </section>
      <div className="learning-route">
        {modules.map((m, i) => {
          const status = i < activeModule ? "completed" : i === activeModule ? "active" : "locked";
          const completedHere = status === "completed" ? m.lessonCount : status === "active" ? completedInModule : 0;
          return (
          <article key={m.title} className={`${status} ${expandedModule === i ? "expanded" : ""}`}>
            <div className="route-line"><span /></div>
            <div className="module-index">
              {status === "completed" ? (
                <Check />
              ) : status === "locked" ? (
                <LockKeyhole />
              ) : (
                i + 1
              )}
            </div>
            <button className="module-main" onClick={() => setExpandedModule(expandedModule === i ? null : i)} aria-expanded={expandedModule === i}>
              <span className="module-status">{status === "completed" ? "Пройдено" : status === "active" ? (completedHere ? "Продолжить" : "Начать") : "Закрыто"}</span>
              <h3>{m.title}</h3>
              <p>{m.lessonCount} уроков · {m.focus}</p>
              <ChevronRight />
            </button>
            {expandedModule === i && <div className="module-details">
              <p>{status === "locked" ? `Курс откроется после завершения «${modules[i - 1]?.title}»` : `${completedHere} из ${m.lessonCount} уроков завершено`}</p>
              {status === "active" ? <button className="module-action" onClick={onLesson}>{completedHere ? "Продолжить курс" : "Начать курс"}<ChevronRight /></button> : status === "completed" ? <div className="unlock-info"><Check /><span><b>Курс завершён</b><small>Все уроки доступны для повторения</small></span></div> : <div className="unlock-info"><LockKeyhole /><span><b>Сначала завершите предыдущий курс</b><small>Следующий курс откроется автоматически</small></span></div>}
            </div>}
          </article>
        )})}
      </div>
      <section className="checkpoint"><span className="row-icon blue"><Target /></span><span><b>Итоговая проверка уровня {state.user.currentLevel}</b><small>Откроется после {modules.length} курсов — проходной результат 80%</small></span><LockKeyhole /></section>
    </>
  );
}

function WordsScreen({
  state,
  setState,
  onBack,
}: {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onBack: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const [query, setQuery] = useState("");
  const [transitioning, setTransitioning] = useState<"again" | "hard" | "known" | null>(null);
  const [wordFlight, setWordFlight] = useState<{ text: string; quality: "again" | "hard" | "known"; left: number; top: number; dx: number; dy: number; cardDx: number; cardDy: number; angle: number; distance: number } | null>(null);
  const wordTitleRef = useRef<HTMLHeadingElement>(null);
  const wordCardRef = useRef<HTMLElement>(null);
  const gradeButtonRefs = useRef<Record<"again" | "hard" | "known", HTMLButtonElement | null>>({ again: null, hard: null, known: null });
  const [studyFilter, setStudyFilter] = useState<"all" | "review" | "learning" | "known" | "favorite">(() =>
    state.words.some((word) => word.status === "review" || Boolean(word.nextReviewAt && word.nextReviewAt <= Date.now())) ? "review" : "all",
  );
  const wordsStartRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<{
    type: "all" | "level" | "topic";
    value: string;
    label: string;
  }>({ type: "all", value: "", label: "Все доступные слова" });
  const filtered = useMemo(() => {
    const normalizedQuery = normalizeLookup(query);
    const now = Date.now();
    const matches = state.words.filter((word) => {
      const catalogMatch = filter.type === "all" ||
        (filter.type === "level" ? word.level === filter.value : word.topics?.includes(filter.value) || word.category === filter.value);
      const searchMatch = !normalizedQuery || normalizeLookup(`${word.text} ${word.translation}`).includes(normalizedQuery);
      const studyMatch = studyFilter === "all" ||
        (studyFilter === "favorite" ? Boolean(word.favorite) :
          studyFilter === "review" ? word.status === "review" || Boolean(word.nextReviewAt && word.nextReviewAt <= now) :
            studyFilter === "learning" ? word.status === "learning" : ["recognize", "known"].includes(word.status));
      return catalogMatch && searchMatch && studyMatch;
    });
    if (!normalizedQuery) return matches;
    const score = (word: typeof matches[number]) => {
      const text = normalizeLookup(word.text);
      const translations = word.translation.split(/[,;/]/).map(normalizeLookup);
      if (text === normalizedQuery || translations.includes(normalizedQuery)) return 0;
      if (text.startsWith(normalizedQuery) || translations.some((value) => value.startsWith(normalizedQuery))) return 1;
      return 2;
    };
    return matches.sort((a, b) => score(a) - score(b));
  }, [state.words, filter, query, studyFilter]);
  const word = filtered.length ? filtered[index % filtered.length] : undefined;
  const answer = (quality: "again" | "hard" | "known") => {
    if (!word || transitioning) return;
    const previousInterval = word.reviewInterval ?? 0;
    const nextInterval = quality === "again" ? 10 / 1440 : quality === "hard" ? Math.max(1, previousInterval * 2) : Math.max(4, previousInterval * 4);
    const titleRect = wordTitleRef.current?.getBoundingClientRect();
    const cardRect = wordCardRef.current?.getBoundingClientRect();
    const buttonRect = gradeButtonRefs.current[quality]?.getBoundingClientRect();
    if (titleRect && cardRect && buttonRect) {
      const left = titleRect.left + titleRect.width / 2;
      const top = titleRect.top + titleRect.height / 2;
      const dx = buttonRect.left + buttonRect.width / 2 - left;
      const dy = buttonRect.top + buttonRect.height / 2 - top;
      setWordFlight({ text: word.text, quality, left, top, dx, dy, cardDx: buttonRect.left + buttonRect.width / 2 - (cardRect.left + cardRect.width / 2), cardDy: buttonRect.top + buttonRect.height / 2 - (cardRect.top + cardRect.height / 2), angle: Math.atan2(dy, dx) * 180 / Math.PI, distance: Math.hypot(dx, dy) });
    }
    setTransitioning(quality);
    window.setTimeout(() => {
      setState((s) => ({
        ...s,
        words: s.words.map((w) =>
          w.id === word.id
            ? {
                ...w,
                status: quality === "again" ? "review" : quality === "hard" ? "learning" : "known",
                correct: w.correct + (quality === "known" ? 1 : 0),
                incorrect: w.incorrect + (quality === "again" ? 1 : 0),
                reviewInterval: nextInterval,
                nextReviewAt: Date.now() + nextInterval * 86_400_000,
              }
            : w,
        ),
      }));
      setRevealed(false);
      setIndex((i) => i + 1);
      setTransitioning(null);
      setWordFlight(null);
    }, 950);
  };
  const toggleFavorite = () => {
    if (!word) return;
    setState((current) => ({
    ...current,
    words: current.words.map((item) => item.id === word.id ? { ...item, favorite: !item.favorite } : item),
    }));
  };
  const speak = () => word && speakNatural(word.text, "en-US");
  const choose = (
    type: "all" | "level" | "topic",
    value: string,
    label: string,
  ) => {
    setFilter({ type, value, label });
    setIndex(0);
    setRevealed(false);
    window.setTimeout(() => {
      wordsStartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };
  const levels = ["A0", "A1", "A2", "B1", "B2+"].map((level) => [
    level,
    state.words
      .filter((word) => word.level === level)
      .length.toLocaleString("ru-RU"),
  ]);
  const nameSuggestion = useMemo(() => {
    const normalized = normalizeLookup(query);
    if (!normalized || normalized.includes(" ") || !commonRussianNames.has(normalized)) return null;
    return { english: transliterateRussian(normalized), russian: normalized[0].toUpperCase() + normalized.slice(1) };
  }, [query]);

  return (
    <>
      <BackHeader onBack={onBack} />
      <div className="page-title">
        <span className="eyebrow">ВАШ СЛОВАРНЫЙ ЗАПАС</span>
        <h1>Словарь</h1>
        <p>
          <b>{state.words.length.toLocaleString("ru-RU")} слов в каталоге</b> —
          выберите уровень или жизненную тему
        </p>
      </div>
      <PersonalDictionary words={state.words} onAdd={(cards) => {
        setState((current) => ({ ...current, words: [...current.words, ...cards] }));
        setStudyFilter("all");
        setQuery(cards[0].text);
        setIndex(0);
        setRevealed(false);
        setFilter({ type: "all", value: "", label: "Все доступные слова" });
      }} />
      <details className="catalog" open>
        <summary>
          <span><b>По уровню</b><small>Нажмите, чтобы открыть или закрыть</small></span>
          <span>весь каталог</span>
          <ChevronRight />
        </summary>
        <div className="catalog-buttons">
          <button className={filter.type === "all" ? "selected" : ""} aria-pressed={filter.type === "all"} onClick={() => choose("all", "", "Все доступные слова")}>
            <span>
              Все слова<small>Полный частотный каталог</small>
            </span>
            <b>{state.words.length.toLocaleString("ru-RU")}</b>
            <ChevronRight />
          </button>
          {levels.map(([level, count]) => (
            <button
              key={level}
              className={filter.type === "level" && filter.value === level ? "selected" : ""}
              aria-pressed={filter.type === "level" && filter.value === level}
              onClick={() => choose("level", level, `Уровень ${level}`)}
            >
              <span>
                Уровень {level}
                <small>
                  {level === "B2+"
                    ? "Дополнительный каталог"
                    : "Учебная программа"}
                </small>
              </span>
              <b>{count}</b>
              <ChevronRight />
            </button>
          ))}
        </div>
      </details>
      <details className="catalog">
        <summary>
          <span><b>По жизненной теме</b><small>Нажмите, чтобы открыть или закрыть</small></span>
          <span>{vocabularyCategories.length - 1} тема</span>
          <ChevronRight />
        </summary>
        <div className="catalog-buttons">
          {vocabularyCategories
            .filter((c) => c.name !== "Частотное ядро")
            .map((c) => (
              <button
                key={c.name}
                className={filter.type === "topic" && filter.value === c.name ? "selected" : ""}
                aria-pressed={filter.type === "topic" && filter.value === c.name}
                onClick={() => choose("topic", c.name, c.name)}
              >
                <span>
                  {c.name}
                  <small>Тематическая подборка</small>
                </span>
                <b>{c.count}</b>
                <ChevronRight />
              </button>
            ))}
        </div>
      </details>
      <section className="dictionary-tools">
        <label className="word-search">
          <Search />
          <input value={query} onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            setIndex(0);
            if (value.trim()) {
              setFilter({ type: "all", value: "", label: "Все доступные слова" });
              setStudyFilter("all");
              setRevealed(false);
            }
          }} placeholder="Найти слово или перевод" />
          {query && <button type="button" onClick={() => { setQuery(""); setIndex(0); }} aria-label="Очистить поиск"><X /></button>}
        </label>
        <div className="word-filters" aria-label="Статус слов">
          {([
            ["all", "Все"], ["review", "Повторить"], ["learning", "Изучаю"], ["known", "Знаю"], ["favorite", "Избранное"],
          ] as const).map(([value, label]) => <button key={value} className={studyFilter === value ? "active" : ""} onClick={() => { setStudyFilter(value); setIndex(0); }}>{label}</button>)}
        </div>
      </section>
      <div className="active-filter" ref={wordsStartRef} key={`${filter.type}-${filter.value}`}>
        <span><small>{query.trim() ? "Найдено по запросу" : "Слова для изучения"}</small><strong>{query.trim() ? `«${query.trim()}»` : filter.label}</strong></span>
        <b>{(filtered.length || (nameSuggestion ? 1 : 0)).toLocaleString("ru-RU")} {pluralRu(filtered.length || (nameSuggestion ? 1 : 0), "слово", "слова", "слов")}</b>
      </div>
      {word ? <><article
        key={word.id}
        ref={wordCardRef}
        className={`word-card${transitioning ? ` leaving-${transitioning}` : ""}`}
        style={wordFlight ? { "--card-flight-x": `${wordFlight.cardDx}px`, "--card-flight-y": `${wordFlight.cardDy}px` } as React.CSSProperties : undefined}
        onClick={() => setRevealed((visible) => !visible)}
        role="button"
        tabIndex={0}
        aria-expanded={revealed}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setRevealed((visible) => !visible);
          }
        }}
      >
        <span>
          {[word.level, word.category, word.part].filter(Boolean).join(" — ")}
        </span>
        <button
          className="sound"
          onClick={(e) => {
            e.stopPropagation();
            speak();
          }}
          aria-label="Произнести"
        >
          <Volume2 />
        </button>
        <button className={`favorite${word.favorite ? " active" : ""}`} onClick={(event) => { event.stopPropagation(); toggleFavorite(); }} aria-label={word.favorite ? "Удалить из избранного" : "Добавить в избранное"}>
          <Star fill={word.favorite ? "currentColor" : "none"} />
        </button>
        <h2 ref={wordTitleRef}>{word.text}</h2>
        <p>{word.transcription}</p>
        {revealed ? (
          <div className="reveal">
            <h3>{word.translation}</h3>
            <p>{withoutTrailingDot(word.example)}</p>
            <small>{withoutTrailingDot(word.exampleTranslation)}</small>
          </div>
        ) : (
          <small>Нажмите, чтобы увидеть перевод</small>
        )}
      </article>
      <div className="answer-row review-actions">
        <button ref={(node) => { gradeButtonRefs.current.again = node; }} className={transitioning === "again" ? "selected" : ""} disabled={Boolean(transitioning)} data-grade="again" onClick={() => answer("again")} aria-label="Повторить слово через 10 минут"><span><b>Повторить</b><small>через 10 минут</small></span></button>
        <button ref={(node) => { gradeButtonRefs.current.hard = node; }} className={transitioning === "hard" ? "selected" : ""} disabled={Boolean(transitioning)} data-grade="hard" onClick={() => answer("hard")} aria-label="Я ещё учу это слово, повторить завтра"><span><b>Ещё учу</b><small>завтра</small></span></button>
        <button ref={(node) => { gradeButtonRefs.current.known = node; }} className={transitioning === "known" ? "selected" : ""} disabled={Boolean(transitioning)} data-grade="known" onClick={() => answer("known")} aria-label="Слово запомнено, повторить через 4 дня"><span><b>Запомнил</b><small>через 4 дня</small></span></button>
      </div>
      <p className="hint">
        Интервал следующего повторения рассчитывается по вашему ответу
      </p>
      {wordFlight && <div className={`word-flight ${wordFlight.quality}`} style={{ left: wordFlight.left, top: wordFlight.top, "--flight-x": `${wordFlight.dx}px`, "--flight-y": `${wordFlight.dy}px`, "--flight-angle": `${wordFlight.angle}deg`, "--flight-distance": `${wordFlight.distance}px` } as React.CSSProperties} aria-hidden="true"><i /><span>{wordFlight.text}</span><i /></div>}
      </> : nameSuggestion ? <section className="name-result">
        <small>ИМЯ СОБСТВЕННОЕ</small><h2>{nameSuggestion.english}</h2><p>{nameSuggestion.russian}</p>
        <div><span lang="en">My name is {nameSuggestion.english}</span><em>Меня зовут {nameSuggestion.russian}</em></div>
        <b>Имена не переводятся — они записываются латиницей</b>
      </section> : <section className="dictionary-empty"><Search /><b>Слово не найдено в учебном словаре</b><p>Проверьте написание или добавьте свой перевод</p><button className="show-all" onClick={() => { setQuery(""); setStudyFilter("all"); }}>Показать все слова</button></section>}
    </>
  );
}

function ProgressScreen({ state, onLesson }: { state: AppState; onLesson: () => void }) {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [selectedDay, setSelectedDay] = useState(3);
  const [detail, setDetail] = useState<"words" | "lessons" | "minutes" | "grammar">("words");
  const [expanded, setExpanded] = useState<"streak" | "goal" | null>(null);
  const weeklyTotal = state.weekly.reduce((sum, value) => sum + value, 0);
  const activity = period === "week" ? state.weekly : [0, 0, 0, weeklyTotal];
  const labels = period === "week" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : ["Нед 1", "Нед 2", "Нед 3", "Нед 4"];
  const fullLabels = period === "week" ? ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"] : ["1–7 августа", "8–14 августа", "15–21 августа", "22–28 августа"];
  const total = activity.reduce((a, b) => a + b, 0);
  const maxActivity = Math.max(1, ...activity);
  const levelProgress = Math.min(100, Math.round((state.completedLessons / totalCourseLessons) * 100));
  const answers = state.words.reduce((sum, word) => sum + word.correct + word.incorrect, 0);
  const correctAnswers = state.words.reduce((sum, word) => sum + word.correct, 0);
  const grammarAccuracy = answers ? Math.round((correctAnswers / answers) * 100) : 0;
  const activeDays = state.weekly.filter((minutes) => minutes > 0).length;
  const dueWords = state.words.filter((word) => word.status === "review" || Boolean(word.nextReviewAt && word.nextReviewAt <= Date.now())).length;
  const difficultWords = state.words.filter((word) => word.incorrect > word.correct).length;
  const weeklyGoal = state.user.studyDays.length || 4;
  const minutesLabel = (value: number) => {
    const mod100 = value % 100;
    const mod10 = value % 10;
    if (mod100 >= 11 && mod100 <= 14) return `${value} минут`;
    if (mod10 === 1) return `${value} минута`;
    if (mod10 >= 2 && mod10 <= 4) return `${value} минуты`;
    return `${value} минут`;
  };
  const changeText = total ? "Данные обновляются по вашим занятиям" : "Пока нет учебной активности";
  const selectPeriod = (next: "week" | "month") => {
    setPeriod(next);
    setSelectedDay(next === "week" ? 3 : 3);
    setDetail("minutes");
  };
  const details = {
    words: state.wordsLearned ? `${state.wordsLearned} ${pluralRu(state.wordsLearned, "слово уже закреплено", "слова уже закреплено", "слов уже закреплено")}` : "Изученные слова появятся после первого занятия",
    lessons: `${state.completedLessons} ${pluralRu(state.completedLessons, "урок завершён", "урока завершено", "уроков завершено")} — следующий займёт около 25 минут`,
    minutes: total ? `${minutesLabel(total)} за ${period === "week" ? "эту неделю" : "последние 4 недели"} — ${period === "week" ? "лучший день" : "лучшая неделя"}: ${minutesLabel(Math.max(...activity))}` : "Время занятий появится после первого урока",
    grammar: answers ? `${grammarAccuracy}% правильных ответов по вашим упражнениям` : "Точность появится после первых ответов",
  };
  const metrics = [
    ["words", state.wordsLearned, pluralRu(state.wordsLearned, "слово изучено", "слова изучено", "слов изучено")],
    ["lessons", state.completedLessons, pluralRu(state.completedLessons, "урок", "урока", "уроков")],
    ["minutes", total, period === "week" ? "минут за неделю" : "минут за месяц"],
    ["grammar", `${grammarAccuracy}%`, "точность ответов"],
  ] as const;
  return (
    <>
      <div className="page-title">
        <span className="eyebrow">РЕЗУЛЬТАТЫ</span>
        <h1>Ваш прогресс</h1>
        <p>
          Расчёт основан на ответах и проверках, а не только на открытых уроках
        </p>
      </div>
      <div className="period-switch" aria-label="Период статистики">
        <button className={period === "week" ? "active" : ""} onClick={() => selectPeriod("week")}><b>Неделя</b><small>7 дней</small></button>
        <button className={period === "month" ? "active" : ""} onClick={() => selectPeriod("month")}><b>Месяц</b><small>4 недели</small></button>
      </div>
      <div className="period-result" aria-live="polite"><span>Показана статистика: <b>{period === "week" ? "эта неделя" : "последние 4 недели"}</b></span><strong>{changeText}</strong></div>
      <section className="progress-hero">
        <Ring value={levelProgress} size={96} />
        <div>
          <h2>{state.user.currentLevel} → {nextLevelFor(state.user.currentLevel)}</h2>
          <p>{state.completedLessons ? "Прогноз уточняется по вашему темпу" : "Начните первый урок"}</p>
          <small>До следующего уровня — {100 - levelProgress}%</small>
        </div>
      </section>
      <section className="stats-panel">
        <div className="stats">
          {metrics.map(([key, value, label]) => (
            <button key={key} className={detail === key ? "active" : ""} onClick={() => setDetail(key)}>
              <b>{value}</b><span>{label}</span>
            </button>
          ))}
        </div>
        <div className="metric-detail" aria-live="polite"><span>Выбранный показатель</span><b>{{words:"Словарный запас",lessons:"Завершённые уроки",minutes:"Время обучения",grammar:"Точность грамматики"}[detail]}</b><p>{details[detail]}</p></div>
      </section>
      <section className="chart">
        <div className="section-head">
          <div><span className="eyebrow">АКТИВНОСТЬ</span><h3>{period === "week" ? "Эта неделя" : "Последние 4 недели"}</h3></div>
          <b>{total} мин</b>
        </div>
        <div className="bars">
          {activity.map((v, i) => (
            <button key={i} className={selectedDay === i ? "active" : ""} onClick={() => setSelectedDay(i)} aria-label={`${fullLabels[i]}: ${minutesLabel(v)}`}>
              <em>{selectedDay === i ? `${v}` : ""}</em>
              <i style={{ height: `${Math.max(5, (v / maxActivity) * 72)}px` }} />
              <span>{labels[i]}</span>
            </button>
          ))}
        </div>
        <div className="chart-selection" aria-live="polite"><span>{fullLabels[selectedDay]}</span><b>{minutesLabel(activity[selectedDay])}</b><small>{activity[selectedDay] === 0 ? "Занятий пока не было" : activity[selectedDay] >= Math.max(...activity) ? "Лучший результат периода" : "Учебная активность"}</small></div>
      </section>
      <div className="progress-cards">
        <article className={expanded === "streak" ? "expanded" : ""}>
          <button aria-expanded={expanded === "streak"} onClick={() => setExpanded(expanded === "streak" ? null : "streak")}><span className="row-icon orange"><Trophy /></span><span><b>Серия: {state.streak} дней</b><small>Нажмите, чтобы посмотреть активность</small></span><ChevronRight /></button>
          {expanded === "streak" && <div className="card-details"><b>{state.streak ? `${state.streak} дней без перерыва` : "Серия ещё не началась"}</b><p>{state.streak ? "Занимайтесь завтра хотя бы 5 минут, чтобы сохранить серию" : "Завершите первое занятие, чтобы начать серию"}</p></div>}
        </article>
        <article className={expanded === "goal" ? "expanded" : ""}>
          <button aria-expanded={expanded === "goal"} onClick={() => setExpanded(expanded === "goal" ? null : "goal")}><span className="row-icon blue"><Target /></span><span><b>Цель недели: {activeDays} из {weeklyGoal}</b><small>{activeDays >= weeklyGoal ? "Цель выполнена" : `Осталось занятий: ${weeklyGoal - activeDays}`}</small></span><ChevronRight /></button>
          {expanded === "goal" && <div className="card-details"><div className="goal-heading"><b>Выполнено {Math.min(100, Math.round((activeDays / weeklyGoal) * 100))}%</b><span>{activeDays}/{weeklyGoal}</span></div><div className="goal-progress"><i style={{width:`${Math.min(100, (activeDays / weeklyGoal) * 100)}%`}} /></div><p>{activeDays >= weeklyGoal ? "Недельная цель выполнена" : "Занятия учитываются автоматически после завершения"}</p><button className="mini-action" onClick={onLesson}>Начать урок</button></div>}
        </article>
      </div>
      <button className="note plan-action" onClick={onLesson}>
        <span className="row-icon purple"><CalendarDays /></span>
        <div><b>План на сегодня — 12 минут</b><small>Нажмите, чтобы начать занятие</small>
        <p>
          {dueWords ? `${difficultWords ? `${difficultWords} слов вызывают больше всего ошибок. ` : ""}Начните с повторения, затем переходите к новому уроку` : grammarAccuracy < 70 && answers ? "Повторите грамматические упражнения — точность пока ниже 70%" : "Продолжите текущий урок и закрепите новые слова"}
        </p></div>
        <ChevronRight />
      </button>
    </>
  );
}

function ThemePicker({
  theme,
  setTheme,
}: {
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
}) {
  const opts: [ThemeMode, string, typeof Sun][] = [
    ["system", "Системная", Monitor],
    ["light", "Светлая", Sun],
    ["dark", "Тёмная", Moon],
  ];
  return (
    <div className="theme-picker">
      {opts.map(([v, l, I]) => (
        <button
          key={v}
          className={theme === v ? "active" : ""}
          onClick={() => setTheme(v)}
        >
          <I />
          {l}
        </button>
      ))}
    </div>
  );
}

function ProfileScreen({
  state,
  setState,
}: {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}) {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [identityDraft, setIdentityDraft] = useState({ name: state.user.name, patronymic: state.user.patronymic ?? "", surname: state.user.surname ?? "" });
  const [draftDays, setDraftDays] = useState(state.user.studyDays);
  const [savedNotice, setSavedNotice] = useState(false);
  const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const selectedNames = state.user.studyDays.map((day) => dayNames[day - 1]).join(", ");
  const studyDaysLabel = state.user.studyDays.length === 1 ? "1 день в неделю" : state.user.studyDays.length < 5 ? `${state.user.studyDays.length} дня в неделю` : `${state.user.studyDays.length} дней в неделю`;
  const toggleDay = (day: number) => setDraftDays((days) => days.includes(day) ? days.filter((item) => item !== day) : [...days, day].sort());
  const saveSchedule = () => {
    if (!draftDays.length) return;
    setState((current) => ({ ...current, user: { ...current.user, studyDays: draftDays } }));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
    setScheduleOpen(false);
  };
  const uploadPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2_000_000) {
      alert("Выберите изображение размером не более 2 МБ");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setState((current) => ({ ...current, user: { ...current.user, photo: String(reader.result) } }));
    reader.readAsDataURL(file);
  };
  const openIdentity = () => {
    setIdentityDraft({ name: state.user.name, patronymic: state.user.patronymic ?? "", surname: state.user.surname ?? "" });
    setIdentityOpen(true);
  };
  const saveIdentity = () => {
    if (!identityDraft.name.trim()) return;
    setState((current) => ({ ...current, user: { ...current.user, name: identityDraft.name.trim(), patronymic: identityDraft.patronymic.trim(), surname: identityDraft.surname.trim() } }));
    setIdentityOpen(false);
  };
  const fullName = [state.user.name, state.user.patronymic, state.user.surname].filter(Boolean).join(" ");
  return (
    <>
      <div className="page-title">
        <span className="eyebrow">НАСТРОЙКИ</span>
        <h1>Профиль</h1>
      </div>
      <section className="profile-card">
        <div className="profile-glow" />
        <div className="photo-control">
          <div className="big-avatar">{state.user.photo ? <img src={state.user.photo} alt="Фотография профиля" /> : state.user.name.slice(0, 1).toUpperCase()}</div>
          <label className="photo-button" aria-label="Добавить фотографию"><Camera /><input type="file" accept="image/*" onChange={(event) => uploadPhoto(event.target.files?.[0])} /></label>
        </div>
        <button className="identity-trigger" onClick={identityOpen ? () => setIdentityOpen(false) : openIdentity} aria-expanded={identityOpen}>
          <span><h2>{fullName}</h2><small>{state.user.patronymic || state.user.surname ? "Нажмите, чтобы изменить данные" : "Нажмите, чтобы добавить отчество и фамилию"}</small></span><Pencil />
        </button>
        {identityOpen && <div className="identity-editor">
          <label><span>Имя</span><input value={identityDraft.name} onChange={(event) => setIdentityDraft((draft) => ({ ...draft, name: event.target.value }))} /></label>
          <label><span>Отчество</span><input value={identityDraft.patronymic} onChange={(event) => setIdentityDraft((draft) => ({ ...draft, patronymic: event.target.value }))} placeholder="Необязательно" /></label>
          <label><span>Фамилия</span><input value={identityDraft.surname} onChange={(event) => setIdentityDraft((draft) => ({ ...draft, surname: event.target.value }))} placeholder="Необязательно" /></label>
          <div className="identity-actions"><button onClick={() => setIdentityOpen(false)}>Отмена</button><button className="confirm" disabled={!identityDraft.name.trim()} onClick={saveIdentity}>Сохранить</button></div>
        </div>}
        <p>{state.user.email}</p>
        <button className="profile-summary" aria-expanded={summaryOpen} onClick={() => setSummaryOpen((open) => !open)}>
          <span><small>Ваш учебный профиль</small><b>{state.user.currentLevel} — {state.user.goal || "Общий английский"}</b></span>
          <ChevronRight />
        </button>
        {summaryOpen && (
          <div className="profile-insights">
            <span><b>{state.completedLessons}</b><small>уроков завершено</small></span>
            <span><b>{state.wordsLearned}</b><small>слов изучено</small></span>
            <span><b>{state.streak}</b><small>дней подряд</small></span>
          </div>
        )}
        <small className="local-note">Фото и данные профиля сохраняются только на этом устройстве</small>
      </section>
      <h3 className="label">Оформление</h3>
      <ThemePicker
        theme={state.theme}
        setTheme={(theme) => setState((s) => ({ ...s, theme }))}
      />
      <h3 className="label">Расписание</h3>
      <section className="settings-list">
        <label>
          <span>
            <b>Напоминание</b>
            <small>Учебные дни — 19:00</small>
          </span>
          <input type="checkbox" checked={state.user.reminderEnabled ?? true} onChange={(event) => setState((current) => ({ ...current, user: { ...current.user, reminderEnabled: event.target.checked } }))} />
        </label>
        <button aria-expanded={scheduleOpen} onClick={() => { setDraftDays(state.user.studyDays); setScheduleOpen((open) => !open); }}>
          <span>
            <b>{studyDaysLabel}</b>
            <small>{selectedNames}</small>
          </span>
          <ChevronRight />
        </button>
        {scheduleOpen && <div className="schedule-editor">
          <b>Выберите учебные дни</b>
          <p>Изменения применятся только после подтверждения</p>
          <div className="day-picker">{dayNames.map((day, index) => <button key={day} className={draftDays.includes(index + 1) ? "active" : ""} onClick={() => toggleDay(index + 1)}>{day}</button>)}</div>
          {!draftDays.length && <small className="schedule-error">Выберите хотя бы один день</small>}
          <div className="schedule-actions"><button onClick={() => setScheduleOpen(false)}>Отмена</button><button className="confirm" disabled={!draftDays.length} onClick={saveSchedule}>Подтвердить</button></div>
        </div>}
      </section>
      <h3 className="label">О приложении</h3>
      <section className="settings-list about-section">
        <button aria-expanded={aboutOpen} onClick={() => setAboutOpen((open) => !open)}>
          <span className="row-icon blue"><Info /></span>
          <span>
            <b>English Daily</b>
            <small>О приложении и конфиденциальность</small>
          </span>
          <ChevronRight />
        </button>
        {aboutOpen && (
          <div className="about-compact">
            <p>English Daily помогает заниматься английским каждый день с помощью коротких уроков, словаря и практики произношения</p>
            <div><ShieldCheck /><span><b>Ваши данные остаются на устройстве</b><small>Профиль, фотография и прогресс доступны только вам</small></span></div>
            <small>Версия 1.9</small>
          </div>
        )}
      </section>
      {savedNotice && <div className="save-toast" role="status"><Check />Расписание сохранено</div>}
    </>
  );
}

function withoutTrailingDot(text: string) {
  return text.trim().replace(/\.$/, "");
}

function Lesson({
  state,
  setState,
  onClose,
}: {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onClose: () => void;
}) {
  const [step, setStep] = useState(state.lessonStep);
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const program = lessonPrograms[state.completedLessons % lessonPrograms.length];
  const item = program[step] ?? program[0];
  const explanation = withoutTrailingDot(
    item.explanation ?? "Ответ соответствует правилу этого шага",
  );
  const explanationMatch = explanation.match(/^(.*?):\s*([A-Za-z].*)$/);
  const explanationRu = explanationMatch
    ? explanationMatch[1]
    : explanation;
  const explanationEn = explanationMatch
    ? withoutTrailingDot(explanationMatch[2])
    : "";
  const isCorrectAnswer = picked === item.correct;
  const selectedAnswer = picked !== null && item.answers ? item.answers[picked] : "";
  const correctAnswer = item.correct !== undefined && item.answers
    ? item.answers[item.correct]
    : "";
  const selectedReason = picked !== null
    ? item.answerNotes?.[picked] || (item.audioText
      ? `В записи нет информации, которая подтверждает ответ «${selectedAnswer}». Ориентируйтесь на прямо названное слово или фразу`
      : /перевод слова/i.test(item.body)
        ? `«${selectedAnswer}» обозначает другое понятие и не является переводом указанного английского слова`
        : `Форма «${selectedAnswer}» не соответствует подлежащему или правилу, которое используется в этом предложении`)
    : "";
  const next = () => {
    if (step === program.length - 1) {
      setState((s) => ({
        ...s,
        lessonStep: 0,
        completedLessons: s.completedLessons + 1,
        wordsLearned: s.wordsLearned + 4,
      }));
      onClose();
      return;
    }
    setStep((x) => x + 1);
    setPicked(null);
    setState((s) => ({ ...s, lessonStep: step + 1 }));
  };
  const play = async () => {
    setPlaying(true);
    setAudioError("");
    try {
      await speakNatural(item.audioText ?? item.body, "en-US");
      window.setTimeout(() => setPlaying(false), 6200);
    } catch (reason) {
      setPlaying(false);
      setAudioError(reason instanceof Error ? reason.message : String(reason));
    }
  };
  return (
    <div className="overlay">
      <div className="lesson-top">
        <button onClick={onClose}>
          <ArrowLeft />
        </button>
        <div className="lesson-progress">
          <i style={{ width: `${((step + 1) / program.length) * 100}%` }} />
        </div>
        <span>{step + 1}/{program.length}</span>
      </div>
      <main className="lesson-body">
        <span className="eyebrow">{item.kicker}</span>
        <h1>{item.title}</h1>
        {step === 4 && (
          <button className="audio" onClick={play}>
            {playing ? <Pause /> : <Play />}
            <span>
              {playing ? "Воспроизведение…" : "Прослушать диалог"}
              <small>Короткий диалог, доступен офлайн</small>
            </span>
          </button>
        )}
        {audioError && <div className="form-error">{audioError}</div>}
        <section className="exercise">
          <h2>{withoutTrailingDot(item.body)}</h2>
          {item.detail && (
            <p className="lesson-example">
              <span>
                {withoutTrailingDot(item.detail.split(/\s*·\s*/)[0])}
              </span>
              {(item.detailTranslation || item.detail.includes("·")) && (
                <em>
                  {withoutTrailingDot(
                    item.detailTranslation ||
                      item.detail.split(/\s*·\s*/).slice(1).join(" "),
                  )}
                </em>
              )}
            </p>
          )}
          {item.answers?.map((a, i) => (
            <button
              key={a}
              className={
                picked !== null && i === item.correct
                  ? "right"
                  : picked === i
                    ? "wrong"
                    : ""
              }
              onClick={() => setPicked(i)}
            >
              <span className="answer-label">{a}</span>
              {picked === i && i === item.correct && (
                <Check className="answer-check" aria-hidden="true" />
              )}
            </button>
          ))}
        </section>
        {picked !== null && item.answers && (
          <div
            className={
              picked === item.correct ? "feedback good" : "feedback bad"
            }
          >
            <b>{isCorrectAnswer ? "Верно" : "Неверно"}</b>
            <span className="answer-explanation">
              {isCorrectAnswer
                ? <>Вы выбрали <strong>{selectedAnswer}</strong> — это правильный ответ</>
                : <>Вы выбрали <strong>{selectedAnswer}</strong>, но этот вариант не подходит</>}
            </span>
            {!isCorrectAnswer && (
              <>
                <div className="wrong-reason">
                  <small>Почему этот вариант не подходит</small>
                  <span>{selectedReason}</span>
                </div>
                <span className="correct-answer">
                  Правильный ответ — <strong>{correctAnswer}</strong>
                </span>
              </>
            )}
            <div className="rule-explanation">
              <small>{isCorrectAnswer ? "Почему ответ верный" : "Какое правило используется"}</small>
              <p>{explanationRu}</p>
            </div>
            {explanationEn && (
              <div className="feedback-example">
                <small>Пример на английском</small>
                <em lang="en">{explanationEn}</em>
              </div>
            )}
          </div>
        )}
      </main>
      <footer className="lesson-footer">
        <button
          className="primary"
          disabled={!!item.answers && picked === null}
          onClick={next}
        >
          {step === program.length - 1 ? "Завершить урок" : "Продолжить"}
        </button>
      </footer>
    </div>
  );
}

function Onboarding({
  state,
  setState,
}: {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}) {
  const [stage, setStage] = useState<
    "welcome" | "account" | "setup" | "test" | "result"
  >("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(0);
  const questions = [
    ["Choose the correct word: I ___ from Moscow", ["am", "is", "are"], 0],
    ["Yesterday we ___ to the airport", ["go", "went", "gone"], 1],
    ["What does “journey” mean?", ["встреча", "путешествие", "багаж"], 1],
    ["She has lived here ___ 2022", ["for", "since", "at"], 1],
  ] as const;
  const submitAccount = async () => {
    if (!name.trim()) {
      setError("Введите имя");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Введите корректный адрес электронной почты");
      return;
    }
    if (password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов");
      return;
    }
    const encoded = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    const passwordHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    setState((current) => ({ ...current, user: { ...current.user, passwordHash } }));
    setError("");
    setStage("setup");
  };
  const answer = (i: number) => {
    const nextScore = score + (i === questions[q][2] ? 1 : 0);
    setScore(nextScore);
    if (q === questions.length - 1) {
      const level = placementLevel(nextScore);
      setState((s) => ({
        ...s,
        user: { ...s.user, name, email, currentLevel: level },
      }));
      setStage("result");
    } else setQ((x) => x + 1);
  };
  return (
    <div className="onboarding">
      {stage === "welcome" && (
        <>
          <div className="brand">English Daily</div>
          <div className="welcome-orb">
            <span>Hello</span>
            <small>Начните говорить увереннее</small>
          </div>
          <h1>
            Английский
            <br />
            Вашим темпом
          </h1>
          <p>
            Персональный план, короткие уроки и понятный путь к следующему
            уровню
          </p>
          <button className="primary" onClick={() => setStage("account")}>
            Начать обучение
          </button>
        </>
      )}
      {stage === "account" && (
        <>
          <button className="back" onClick={() => setStage("welcome")}>
            <ArrowLeft />
          </button>
          <span className="eyebrow">ШАГ 1 ИЗ 3</span>
          <h1>Создайте профиль</h1>
          <label className="field">
            Имя
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите ваше имя"
            />
          </label>
          <label className="field">
            Электронная почта
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              type="email"
            />
          </label>
          <label className="field">
            Пароль
            <span className="password-field">
              <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Минимум 8 символов" type={showPassword ? "text" : "password"} autoComplete="new-password" />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"} aria-pressed={showPassword}>
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="primary" onClick={submitAccount}>
            Продолжить
          </button>
          <small className="legal">
            Продолжая, вы принимаете условия использования — данные профиля и
            прогресс хранятся только на вашем устройстве
          </small>
        </>
      )}
      {stage === "setup" && (
        <>
          <span className="eyebrow">ШАГ 2 ИЗ 3</span>
          <h1>Ваша цель</h1>
          <p>Выберите программу — её можно изменить позже</p>
          <div className="choice-list">
            {[
              "Путешествия",
              "Работа",
              "Повседневное общение",
              "Фильмы и сериалы",
            ].map((x) => (
              <button
                key={x}
                onClick={() => {
                  setState((s) => ({
                    ...s,
                    user: { ...s.user, goal: x, dailyDuration: 25 },
                  }));
                  setStage("test");
                }}
              >
                {x}
                <ChevronRight />
              </button>
            ))}
          </div>
        </>
      )}
      {stage === "test" && (
        <>
          <span className="eyebrow">
            ВХОДНОЙ ТЕСТ — {q + 1}/{questions.length}
          </span>
          <h1>{questions[q][0]}</h1>
          <div className="choice-list">
            {questions[q][1].map((x, i) => (
              <button key={x} onClick={() => answer(i)}>
                {x}
              </button>
            ))}
            <button onClick={() => answer(-1)}>Не знаю</button>
          </div>
        </>
      )}
      {stage === "result" && (
        <>
          <div className="result-level">{state.user.currentLevel}</div>
          <span className="eyebrow">ВАШ УРОВЕНЬ</span>
          <h1>Хорошее начало</h1>
          <p>
            Вы понимаете базовую лексику — рекомендуем уделить внимание вопросам
            и формам прошедшего времени
          </p>
          <div className="result-plan">
            <b>4 занятия в неделю</b>
            <span>25 минут — следующий уровень ориентировочно 18 декабря</span>
          </div>
          <button
            className="primary"
            onClick={() =>
              setState((s) => ({ ...s, onboarded: true, testComplete: true }))
            }
          >
            Открыть мой план
          </button>
        </>
      )}
    </div>
  );
}

function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [screen, setScreen] = useState<Screen>("home");
  const [lesson, setLesson] = useState(false);
  const actualTheme = useMemo(
    () =>
      state.theme === "system"
        ? matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : state.theme,
    [state.theme],
  );
  useEffect(() => saveState(state), [state]);
  useEffect(() => {
    document.documentElement.dataset.theme = actualTheme;
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", actualTheme === "dark" ? "#050505" : "#F5F5F7");
  }, [actualTheme]);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const updateKeyboardState = () => {
      const keyboardHeight = window.innerHeight - viewport.height;
      document.documentElement.classList.toggle("keyboard-open", keyboardHeight > 140);
      document.documentElement.style.setProperty("--viewport-height", `${viewport.height}px`);
    };
    updateKeyboardState();
    viewport.addEventListener("resize", updateKeyboardState);
    viewport.addEventListener("scroll", updateKeyboardState);
    return () => {
      viewport.removeEventListener("resize", updateKeyboardState);
      viewport.removeEventListener("scroll", updateKeyboardState);
      document.documentElement.classList.remove("keyboard-open");
      document.documentElement.style.removeProperty("--viewport-height");
    };
  }, []);
  const goHome = () => setScreen("home");
  const content = {
    home: (
      <HomeScreen
        state={state}
        onLesson={() => setLesson(true)}
        onNavigate={setScreen}
      />
    ),
    learn: <LearnScreen state={state} onLesson={() => setLesson(true)} onBack={goHome} />,
    words: <WordsScreen state={state} setState={setState} onBack={goHome} />,
    progress: <ProgressScreen state={state} onLesson={() => setLesson(true)} />,
    profile: <ProfileScreen state={state} setState={setState} />,
  }[screen];
  if (!state.onboarded)
    return (
      <div className="app">
        <Onboarding state={state} setState={setState} />
      </div>
    );
  return (
    <div className="app">
      <main className="content">
        {(screen === "progress" || screen === "profile") && (
          <BackHeader onBack={goHome} />
        )}{" "}
        {content}
      </main>
      <nav className="tabbar" aria-label="Основная навигация" style={{ "--active-index": nav.findIndex(([id]) => id === screen) } as React.CSSProperties}>
        {nav.map(([id, label, Icon]) => (
          <button
            key={id}
            className={screen === id ? "active" : ""}
            onClick={() => setScreen(id)}
          >
            <span className="nav-icon"><Icon /></span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {lesson && (
        <Lesson
          state={state}
          setState={setState}
          onClose={() => setLesson(false)}
        />
      )}
    </div>
  );
}
export default App;

export { placementLevel };
