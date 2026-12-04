import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  createSeedLessons,
  createSeedQuizzes,
  seedProgress,
  type Lesson,
  type LessonCategory,
  type LessonStatus,
  type QuizProgress,
  type QuizQuestion,
} from "./data";

/* ───────────── Состояние ───────────── */

interface State {
  lessons: Lesson[];
  quizzes: QuizQuestion[];
  progress: QuizProgress;
}

type Action =
  | { type: "add_lesson"; lesson: Lesson }
  | { type: "delete_lesson"; id: number }
  | { type: "toggle_status"; id: number }
  | { type: "delete_quiz"; id: number }
  | { type: "record_answer"; correct: boolean }
  | { type: "reset" };

const STORAGE_KEY = "quran-hub:state:v1";

function createSeedState(): State {
  return {
    lessons: createSeedLessons(),
    quizzes: createSeedQuizzes(),
    progress: { ...seedProgress },
  };
}

/** Читает состояние из localStorage; при ошибке или пустом хранилище возвращает стартовые данные. */
function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<State>;
    if (
      Array.isArray(parsed.lessons) &&
      Array.isArray(parsed.quizzes) &&
      parsed.progress &&
      typeof parsed.progress.answered === "number" &&
      typeof parsed.progress.correct === "number"
    ) {
      return {
        lessons: parsed.lessons.filter(
          (l): l is Lesson => typeof l?.id === "number" && typeof l?.title === "string",
        ),
        quizzes: parsed.quizzes.filter(
          (q): q is QuizQuestion =>
            typeof q?.id === "number" && Array.isArray(q?.options) && typeof q?.shown === "string",
        ),
        progress: parsed.progress,
      };
    }
  } catch {
    /* повреждённые данные — начинаем с нуля */
  }
  return createSeedState();
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add_lesson":
      return { ...state, lessons: [...state.lessons, action.lesson] };
    case "delete_lesson":
      return { ...state, lessons: state.lessons.filter((l) => l.id !== action.id) };
    case "toggle_status":
      return {
        ...state,
        lessons: state.lessons.map((l) =>
          l.id === action.id
            ? { ...l, status: l.status === "Опубликован" ? "Черновик" : "Опубликован" }
            : l,
        ),
      };
    case "delete_quiz":
      return { ...state, quizzes: state.quizzes.filter((q) => q.id !== action.id) };
    case "record_answer":
      return {
        ...state,
        progress: {
          answered: state.progress.answered + 1,
          correct: state.progress.correct + (action.correct ? 1 : 0),
        },
      };
    case "reset":
      return createSeedState();
  }
}

/* ───────────── Публичный API стора ───────────── */

export interface NewLessonInput {
  title: string;
  category: LessonCategory;
  status: LessonStatus;
  description: string;
  symbol: string;
}

export interface Stats {
  totalLessons: number;
  publishedLessons: number;
  draftLessons: number;
  addedThisMonth: number;
  quizCount: number;
  students: number;
  /** Процент верных ответов в тренажёре или null, если ответов ещё не было. */
  accuracy: number | null;
}

interface Store extends State {
  stats: Stats;
  addLesson: (input: NewLessonInput) => void;
  deleteLesson: (id: number) => void;
  toggleLessonStatus: (id: number) => void;
  deleteQuiz: (id: number) => void;
  recordAnswer: (correct: boolean) => void;
  resetData: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  // Любое изменение сразу сохраняется в localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* хранилище недоступно (приватный режим / переполнено) */
    }
  }, [state]);

  const value = useMemo<Store>(() => {
    const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const published = state.lessons.filter((l) => l.status === "Опубликован").length;
    const { answered, correct } = state.progress;

    const stats: Stats = {
      totalLessons: state.lessons.length,
      publishedLessons: published,
      draftLessons: state.lessons.length - published,
      addedThisMonth: state.lessons.filter((l) => l.createdAt >= monthAgo).length,
      quizCount: state.quizzes.length,
      students: state.lessons.reduce((sum, l) => sum + l.students, 0),
      accuracy: answered > 0 ? Math.round((correct / answered) * 100) : null,
    };

    return {
      ...state,
      stats,
      addLesson: (input) =>
        dispatch({
          type: "add_lesson",
          lesson: {
            id: Date.now(),
            title: input.title,
            category: input.category,
            status: input.status,
            description: input.description,
            symbol: input.symbol || "ء",
            students: 0,
            minutes: 10,
            createdAt: Date.now(),
          },
        }),
      deleteLesson: (id) => dispatch({ type: "delete_lesson", id }),
      toggleLessonStatus: (id) => dispatch({ type: "toggle_status", id }),
      deleteQuiz: (id) => dispatch({ type: "delete_quiz", id }),
      recordAnswer: (correct) => dispatch({ type: "record_answer", correct }),
      resetData: () => dispatch({ type: "reset" }),
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore должен вызываться внутри <StoreProvider>");
  return ctx;
}
