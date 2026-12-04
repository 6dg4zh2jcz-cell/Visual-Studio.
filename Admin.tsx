import { useState, type FormEvent, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { ACCENTS } from '../data'
import { Link } from '../router'
import { useStore } from '../store'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  )
}

function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ACCENTS.map((c) => (
        <button type="button" key={c} onClick={() => onChange(c)} aria-label={c} className={`size-9 rounded-full transition hover:scale-110 ${value === c ? 'ring-4 ring-ink/20 ring-offset-2' : ''}`} style={{ background: c }} />
      ))}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="size-9 cursor-pointer rounded-full border border-line bg-white p-0.5" aria-label="Свой цвет" />
    </div>
  )
}

function StatCard({ label, value, hint, bg, fg }: { label: string; value: number; hint: string; bg: string; fg: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-xl" style={{ background: bg, color: fg }}>
      <span className="absolute -right-8 -top-8 size-32 rounded-full bg-white/20" />
      <div className="relative text-sm font-semibold opacity-90">{label}</div>
      <div className="relative mt-2 font-display text-6xl font-extrabold tracking-tight">{value.toLocaleString('ru-RU')}</div>
      <div className="relative mt-1 text-sm opacity-80">{hint}</div>
    </div>
  )
}

const emptyIdea = { title: '', author: '', tag: 'Логотипы', image: '', color: ACCENTS[0] }
const emptyArticle = { title: '', category: '', excerpt: '', body: '', minutes: 5, color: ACCENTS[1], quizQ: '', opts: ['', '', ''], correct: 0 }

export default function Admin() {
  const { ideas, articles, favs, totalLikes, addIdea, addArticle, removeIdea, removeArticle } = useStore()
  const [tab, setTab] = useState<'idea' | 'article'>('idea')
  const [idea, setIdea] = useState(emptyIdea)
  const [article, setArticle] = useState(emptyArticle)
  const [notice, setNotice] = useState<{ to: string; text: string } | null>(null)

  const submitIdea = (e: FormEvent) => {
    e.preventDefault()
    if (!idea.title.trim()) return
    addIdea({ ...idea, title: idea.title.trim(), author: idea.author.trim() || 'Без автора', tag: idea.tag.trim() || 'Другое', image: idea.image.trim() })
    setIdea(emptyIdea)
    setNotice({ to: '/gallery', text: 'Карточка добавлена в галерею' })
  }

  const submitArticle = (e: FormEvent) => {
    e.preventDefault()
    if (!article.title.trim()) return
    const { quizQ, opts, correct, ...rest } = article
    const quiz = quizQ.trim() && opts.every((o) => o.trim()) ? { question: quizQ.trim(), options: opts.map((o) => o.trim()), correct } : undefined
    addArticle({
      ...rest,
      title: rest.title.trim(),
      category: rest.category.trim() || 'Без рубрики',
      excerpt: rest.excerpt.trim() || rest.body.trim().slice(0, 120),
      minutes: Math.max(1, Number(rest.minutes) || 1),
      quiz,
    })
    setArticle(emptyArticle)
    setNotice({ to: '/articles', text: quiz || !quizQ.trim() ? 'Статья опубликована' : 'Статья опубликована без квиза — заполните все 3 варианта ответа' })
  }

  const tabBtn = (t: 'idea' | 'article', label: string) => (
    <button onClick={() => { setTab(t); setNotice(null) }} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === t ? 'bg-ink text-white shadow-md' : 'text-mute hover:text-ink'}`}>{label}</button>
  )

  const confirmDelete = (title: string, action: () => void) => {
    if (window.confirm(`Удалить «${title}»? Это действие нельзя отменить.`)) action()
  }

  const list = (title: string, items: { id: string; title: string; meta: string; color: string }[], onRemove: (id: string, title: string) => void) => (
    <div>
      <h3 className="font-display text-xl font-bold">{title} ({items.length})</h3>
      {items.length === 0 ? (
        <div className="mt-3 rounded-2xl bg-soft p-6 text-center text-mute">Пока пусто</div>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-3xl border border-line bg-white">
          {items.map((x) => (
            <li key={x.id} className="flex items-center gap-3 p-4">
              <span className="size-4 shrink-0 rounded-full" style={{ background: x.color }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{x.title}</span>
                <span className="block truncate text-sm text-mute">{x.meta}</span>
              </span>
              <button onClick={() => onRemove(x.id, x.title)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:border-red-500 hover:bg-red-500 hover:text-white">
                <Icon name="trash" size={16} /> Удалить
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Админ-панель</h1>
      <p className="mt-3 text-mute">Всё, что вы добавите, сразу появится на сайте и сохранится в браузере.</p>

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Статистика">
        <StatCard label="Всего статей на сайте" value={articles.length} hint="опубликовано" bg="#ff5a4d" fg="#fff" />
        <StatCard label="Работ в галерее" value={ideas.length} hint={`в избранном: ${favs.length}`} bg="#5b3df5" fg="#fff" />
        <StatCard label="Всего лайков" value={totalLikes} hint="по всем работам" bg="#c6ff3d" fg="#14141a" />
      </section>

      <div className="mt-10 inline-flex gap-1 rounded-full bg-soft p-1">
        {tabBtn('idea', 'Карточка галереи')}
        {tabBtn('article', 'Статья')}
      </div>

      {notice && (
        <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-lime px-5 py-3 font-semibold">
          <span className="flex items-center gap-2"><Icon name="check" /> {notice.text}</span>
          <Link to={notice.to} className="shrink-0 underline underline-offset-4">Посмотреть →</Link>
        </div>
      )}

      {tab === 'idea' ? (
        <form onSubmit={submitIdea} className="mt-6 grid gap-5 rounded-3xl border border-line bg-white p-6 md:grid-cols-2">
          <Field label="Название *"><input className="field" required value={idea.title} onChange={(e) => setIdea({ ...idea, title: e.target.value })} /></Field>
          <Field label="Автор"><input className="field" value={idea.author} onChange={(e) => setIdea({ ...idea, author: e.target.value })} /></Field>
          <Field label="Тег">
            <input className="field" list="tags" value={idea.tag} onChange={(e) => setIdea({ ...idea, tag: e.target.value })} />
            <datalist id="tags">{[...new Set(['Логотипы', 'Постеры', 'Типографика', 'Брендинг', 'Иллюстрация', ...ideas.map((i) => i.tag)])].map((t) => <option key={t} value={t} />)}</datalist>
          </Field>
          <Field label="Ссылка на изображение (необязательно)"><input className="field" type="url" placeholder="https://…" value={idea.image} onChange={(e) => setIdea({ ...idea, image: e.target.value })} /></Field>
          <div className="md:col-span-2"><Field label="Акцентный цвет (фон без картинки)"><ColorPicker value={idea.color} onChange={(color) => setIdea({ ...idea, color })} /></Field></div>
          <div className="md:col-span-2"><button className="btn btn-primary"><Icon name="plus" size={18} /> Добавить карточку</button></div>
        </form>
      ) : (
        <form onSubmit={submitArticle} className="mt-6 grid gap-5 rounded-3xl border border-line bg-white p-6 md:grid-cols-2">
          <div className="md:col-span-2"><Field label="Заголовок *"><input className="field" required value={article.title} onChange={(e) => setArticle({ ...article, title: e.target.value })} /></Field></div>
          <Field label="Рубрика"><input className="field" placeholder="Цвет, Типографика…" value={article.category} onChange={(e) => setArticle({ ...article, category: e.target.value })} /></Field>
          <Field label="Время чтения, мин"><input className="field" type="number" min={1} value={article.minutes} onChange={(e) => setArticle({ ...article, minutes: Number(e.target.value) })} /></Field>
          <div className="md:col-span-2"><Field label="Краткое описание"><input className="field" value={article.excerpt} onChange={(e) => setArticle({ ...article, excerpt: e.target.value })} /></Field></div>
          <div className="md:col-span-2"><Field label="Текст (абзацы разделяйте пустой строкой)"><textarea className="field h-auto py-3" rows={6} value={article.body} onChange={(e) => setArticle({ ...article, body: e.target.value })} /></Field></div>
          <div className="md:col-span-2"><Field label="Цвет рубрики"><ColorPicker value={article.color} onChange={(color) => setArticle({ ...article, color })} /></Field></div>

          <fieldset className="space-y-3 rounded-2xl bg-soft p-5 md:col-span-2">
            <legend className="px-1 text-sm font-bold text-brand">Мини-квиз «Проверь себя» (необязательно)</legend>
            <input className="field" placeholder="Вопрос по теме статьи" value={article.quizQ} onChange={(e) => setArticle({ ...article, quizQ: e.target.value })} />
            {article.opts.map((o, i) => (
              <div key={i} className="flex items-center gap-3">
                <input type="radio" name="correct" checked={article.correct === i} onChange={() => setArticle({ ...article, correct: i })} className="size-5 accent-green-600" aria-label={`Вариант ${i + 1} правильный`} />
                <input className="field" placeholder={`Вариант ${i + 1}${article.correct === i ? ' (правильный)' : ''}`} value={o} onChange={(e) => setArticle({ ...article, opts: article.opts.map((x, j) => (j === i ? e.target.value : x)) })} />
              </div>
            ))}
            <p className="text-xs text-mute">Отметьте кружком правильный ответ. Нужны все три варианта.</p>
          </fieldset>

          <div className="md:col-span-2"><button className="btn btn-primary"><Icon name="plus" size={18} /> Опубликовать статью</button></div>
        </form>
      )}

      <section className="mt-14">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">Управление контентом</h2>
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          {list('Статьи', articles.map((a) => ({ id: a.id, title: a.title, meta: a.category, color: a.color })), (id, t) => confirmDelete(t, () => removeArticle(id)))}
          {list('Карточки галереи', ideas.map((i) => ({ id: i.id, title: i.title, meta: `${i.tag} · ${i.author}`, color: i.color })), (id, t) => confirmDelete(t, () => removeIdea(id)))}
        </div>
      </section>
    </>
  )
}
