import { useEffect, useState } from 'react'
import { useStore } from '../store'
import type { Article } from '../types'

/** Тонкая полоса сверху: заполняется по мере прокрутки страницы. */
function ReadingProgress({ watch }: { watch: unknown }) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setP(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [watch])

  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1.5" role="progressbar" aria-label="Прогресс чтения" aria-valuenow={Math.round(p)}>
      <div className="h-full rounded-r-full bg-linear-to-r from-brand via-coral to-lime transition-[width] duration-100" style={{ width: `${p}%` }} />
    </div>
  )
}

function QuizBlock({ article }: { article: Article }) {
  const { quizAnswers, answerQuiz } = useStore()
  const quiz = article.quiz
  if (!quiz) return null
  const picked = quizAnswers[article.id]
  const answered = picked !== undefined

  const style = (i: number) => {
    if (!answered) return 'border-line bg-white hover:border-brand hover:bg-brand/5'
    if (i === quiz.correct) return 'border-green-500 bg-green-50 text-green-800'
    if (i === picked) return 'border-red-500 bg-red-50 text-red-800'
    return 'border-line bg-white opacity-50'
  }

  return (
    <div className="mt-6 rounded-2xl bg-soft p-5">
      <div className="text-xs font-bold uppercase tracking-wider text-brand">Проверь себя</div>
      <h3 className="mt-2 font-display text-lg font-bold">{quiz.question}</h3>
      <div className="mt-4 flex flex-col gap-2">
        {quiz.options.map((o, i) => (
          <button key={i} disabled={answered} onClick={() => answerQuiz(article.id, i)} className={`rounded-xl border-2 px-4 py-3 text-left font-medium transition disabled:cursor-default ${style(i)}`}>
            {o}
          </button>
        ))}
      </div>
      {answered && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
          <span className={picked === quiz.correct ? 'text-green-700' : 'text-red-700'}>
            {picked === quiz.correct ? 'Верно! Отличная работа 🎉' : 'Не совсем — правильный ответ подсвечен зелёным.'}
          </span>
          <button className="underline underline-offset-4" onClick={() => answerQuiz(article.id, null)}>Пройти ещё раз</button>
        </div>
      )}
    </div>
  )
}

export default function Articles() {
  const { articles } = useStore()
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <>
      <ReadingProgress watch={openId} />
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Статьи и тренды</h1>
      <p className="mt-3 text-mute">Короткие материалы для тех, кто учится дизайну. Прочитайте статью и проверьте себя.</p>

      {articles.length === 0 && <div className="mt-10 rounded-3xl bg-soft p-12 text-center text-mute">Статей пока нет — добавьте первую в админке.</div>}

      <div className="mt-8 grid items-start gap-5 md:grid-cols-2">
        {articles.map((a) => {
          const open = openId === a.id
          return (
            <article key={a.id} className={`flex flex-col rounded-3xl border bg-white p-6 transition hover:shadow-xl ${open ? 'border-brand md:col-span-2' : 'border-line'}`}>
              <div className="flex items-center justify-between text-sm">
                <span className="rounded-full px-3 py-1 font-bold text-white" style={{ background: a.color }}>{a.category}</span>
                <span className="text-mute">{a.minutes} мин · {new Date(a.date).toLocaleDateString('ru-RU')}</span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold leading-snug">{a.title}</h2>
              <p className="mt-2 text-mute">{a.excerpt}</p>
              {open && (
                <div className="mt-4 border-t border-line pt-4">
                  <div className="space-y-3 leading-relaxed">{a.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
                  <QuizBlock article={a} />
                </div>
              )}
              <button className="btn btn-ghost mt-5 self-start" onClick={() => setOpenId(open ? null : a.id)}>{open ? 'Свернуть' : 'Читать'}</button>
            </article>
          )
        })}
      </div>
    </>
  )
}
