import { useEffect, useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { useCopy } from '../components/Toast'
import { extractPalette, fallbackPalette } from '../lib'
import { useStore } from '../store'
import type { Idea } from '../types'

function Cover({ idea, className = '' }: { idea: Idea; className?: string }) {
  const [broken, setBroken] = useState(false)
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${idea.color}, ${idea.color}99)` }}>
      {idea.image && !broken ? (
        <img src={idea.image} alt={idea.title} loading="lazy" onError={() => setBroken(true)} className="size-full object-cover transition duration-500 group-hover:scale-105" />
      ) : (
        <span className="absolute inset-0 grid place-items-center font-display text-8xl font-extrabold text-white/80">{idea.title[0]}</span>
      )}
    </div>
  )
}

function IdeaCard({ idea, liked, onLike, onOpen }: { idea: Idea; liked: boolean; onLike: () => void; onOpen: () => void }) {
  return (
    <article tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()} className="group mb-5 block cursor-pointer break-inside-avoid overflow-hidden rounded-3xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative">
        <Cover idea={idea} className="aspect-[4/5]" />
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold">{idea.tag}</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">Палитра →</span>
        <button
          onClick={(e) => { e.stopPropagation(); onLike() }}
          aria-label={liked ? 'Убрать из избранного' : 'В избранное'}
          aria-pressed={liked}
          className={`absolute right-3 top-3 grid size-10 place-items-center rounded-full shadow-md transition hover:scale-110 active:scale-95 ${liked ? 'bg-coral text-white' : 'bg-white/95 text-ink'}`}
        >
          <Icon name="heart" size={18} fill={liked} />
        </button>
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate font-display font-bold">{idea.title}</h3>
          <p className="truncate text-sm text-mute">{idea.author}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-mute">♥ {idea.likes + (liked ? 1 : 0)}</span>
      </div>
    </article>
  )
}

/** Модальное окно с 4 главными цветами работы. */
function IdeaModal({ idea, liked, onLike, onClose }: { idea: Idea; liked: boolean; onLike: () => void; onClose: () => void }) {
  const { palettes, savePalette } = useStore()
  const { copy, last, toast } = useCopy()
  const saved = palettes[idea.id]
  const [colors, setColors] = useState<string[] | null>(saved ?? null)
  const [approx, setApprox] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  useEffect(() => {
    if (saved) return
    let alive = true
    extractPalette(idea.image)
      .then((c) => { if (alive) { setColors(c); savePalette(idea.id, c) } })
      .catch(() => { if (alive) { setColors(fallbackPalette(idea.color)); setApprox(true) } })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idea.id])

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={idea.title} onClick={(e) => e.stopPropagation()} className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <button onClick={onClose} aria-label="Закрыть" className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-white/95 shadow-md transition hover:scale-110"><Icon name="close" /></button>
        <Cover idea={idea} className="aspect-[4/5] md:aspect-auto md:min-h-[480px]" />
        <div className="flex flex-col p-7">
          <span className="self-start rounded-full bg-soft px-3 py-1 text-xs font-bold">{idea.tag}</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight">{idea.title}</h2>
          <p className="mt-1 text-mute">Автор: {idea.author}</p>

          <h3 className="mt-7 font-display text-lg font-bold">Основные цвета работы</h3>
          <p className="text-sm text-mute">Нажмите на кружок, чтобы скопировать HEX.</p>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {colors
              ? colors.map((c) => (
                  <button key={c} onClick={() => copy(c)} className="group/c flex flex-col items-center gap-2" title={`Копировать ${c}`}>
                    <span className="grid size-14 place-items-center rounded-full border border-black/10 shadow-sm transition group-hover/c:scale-110" style={{ background: c }}>
                      {last === c && <span className="rounded-full bg-white/90 p-1 text-ink"><Icon name="check" size={14} /></span>}
                    </span>
                    <span className="font-mono text-xs font-semibold">{c}</span>
                  </button>
                ))
              : [0, 1, 2, 3].map((i) => <span key={i} className="mx-auto size-14 animate-pulse rounded-full bg-soft" />)}
          </div>
          {approx && <p className="mt-3 text-xs text-mute">Картинку не удалось прочитать — показаны оттенки акцентного цвета карточки.</p>}

          <button onClick={onLike} className={`btn mt-8 self-start md:mt-auto ${liked ? 'bg-coral text-white' : 'btn-primary'}`}>
            <Icon name="heart" size={18} fill={liked} /> {liked ? 'В избранном' : 'В избранное'}
          </button>
        </div>
      </div>
      {toast}
    </div>
  )
}

export default function Gallery() {
  const { ideas, favs, toggleFav } = useStore()
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('Все')
  const [onlyFav, setOnlyFav] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const tags = useMemo(() => {
    const first = ['Логотипы', 'Постеры']
    const rest = [...new Set(ideas.map((i) => i.tag))].filter((t) => !first.includes(t))
    return ['Все', ...first, ...rest]
  }, [ideas])
  const activeTag = tags.includes(tag) ? tag : 'Все'

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ideas.filter((i) => (activeTag === 'Все' || i.tag === activeTag) && (!onlyFav || favs.includes(i.id)) && (!q || `${i.title} ${i.author} ${i.tag}`.toLowerCase().includes(q)))
  }, [ideas, favs, query, activeTag, onlyFav])

  const opened = ideas.find((i) => i.id === openId)
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? 'border-brand bg-brand text-white shadow-md' : 'border-line bg-white hover:border-ink'}`

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Галерея идей</h1>
      <p className="mt-3 text-mute">Откройте карточку, чтобы увидеть палитру работы. Ставьте ❤ — идеи сохранятся в избранное.</p>

      <div className="mt-8 flex flex-col gap-4">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute"><Icon name="search" /></span>
          <input className="field pl-12" placeholder="Поиск по названию, автору или тегу…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => <button key={t} className={chip(activeTag === t && !onlyFav)} onClick={() => { setTag(t); setOnlyFav(false) }}>{t}</button>)}
          <button className={chip(onlyFav) + ' flex items-center gap-1.5'} onClick={() => setOnlyFav(!onlyFav)}>
            <Icon name="heart" size={15} fill={onlyFav} /> Избранное · {favs.length}
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="mt-12 rounded-3xl bg-soft p-12 text-center text-mute">{onlyFav ? 'В избранном пока пусто — лайкните что-нибудь.' : 'Ничего не найдено. Попробуйте другой запрос или тег.'}</div>
      ) : (
        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {list.map((i) => <IdeaCard key={i.id} idea={i} liked={favs.includes(i.id)} onLike={() => toggleFav(i.id)} onOpen={() => setOpenId(i.id)} />)}
        </div>
      )}

      {opened && <IdeaModal idea={opened} liked={favs.includes(opened.id)} onLike={() => toggleFav(opened.id)} onClose={() => setOpenId(null)} />}
    </>
  )
}
