import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { SEED_ARTICLES, SEED_IDEAS } from './data'
import type { Article, Idea } from './types'

/** useState, который синхронизируется с localStorage. */
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* переполнение или приватный режим — работаем без сохранения */
    }
  }, [key, value])
  return [value, setValue] as const
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

interface Store {
  ideas: Idea[]
  articles: Article[]
  favs: string[]
  totalLikes: number
  quizAnswers: Record<string, number>
  palettes: Record<string, string[]>
  toggleFav: (id: string) => void
  addIdea: (data: Omit<Idea, 'id' | 'likes'>) => void
  addArticle: (data: Omit<Article, 'id' | 'date'>) => void
  removeIdea: (id: string) => void
  removeArticle: (id: string) => void
  /** index = выбранный вариант, null = сбросить ответ */
  answerQuiz: (articleId: string, index: number | null) => void
  savePalette: (ideaId: string, colors: string[]) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ideas, setIdeas] = useLocalStorage<Idea[]>('dh.ideas', SEED_IDEAS)
  const [rawArticles, setArticles] = useLocalStorage<Article[]>('dh.articles', SEED_ARTICLES)
  const [favs, setFavs] = useLocalStorage<string[]>('dh.favs', [])
  const [quizAnswers, setQuizAnswers] = useLocalStorage<Record<string, number>>('dh.quiz', {})
  const [palettes, setPalettes] = useLocalStorage<Record<string, string[]>>('dh.palettes', {})

  // Миграция: у стартовых статей, сохранённых до появления квизов, подтягиваем квиз из seed-данных.
  const articles = rawArticles.map((a) => (a.quiz ? a : { ...a, quiz: SEED_ARTICLES.find((s) => s.id === a.id)?.quiz }))
  const totalLikes = ideas.reduce((sum, i) => sum + i.likes, 0) + favs.filter((id) => ideas.some((i) => i.id === id)).length

  const store: Store = {
    ideas,
    articles,
    favs,
    totalLikes,
    quizAnswers,
    palettes,
    toggleFav: (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    addIdea: (data) => setIdeas((l) => [{ ...data, id: uid(), likes: 0 }, ...l]),
    addArticle: (data) => setArticles((l) => [{ ...data, id: uid(), date: new Date().toISOString() }, ...l]),
    removeIdea: (id) => {
      setIdeas((l) => l.filter((i) => i.id !== id))
      setFavs((f) => f.filter((x) => x !== id))
      setPalettes((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== id)))
    },
    removeArticle: (id) => {
      setArticles((l) => l.filter((a) => a.id !== id))
      setQuizAnswers((q) => Object.fromEntries(Object.entries(q).filter(([k]) => k !== id)))
    },
    answerQuiz: (id, index) =>
      setQuizAnswers((q) => {
        const { [id]: _drop, ...rest } = q
        return index === null ? rest : { ...rest, [id]: index }
      }),
    savePalette: (id, colors) => setPalettes((p) => ({ ...p, [id]: colors })),
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore должен использоваться внутри <StoreProvider>')
  return ctx
}
