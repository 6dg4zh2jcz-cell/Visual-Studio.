import { Icon } from '../components/Icon'
import { Link } from '../router'
import { useStore } from '../store'

export default function Home() {
  const { ideas, articles, favs } = useStore()

  const tiles = [
    { to: '/gallery', title: 'Галерея', text: 'Ищите идеи, фильтруйте по тегам и сохраняйте любимое.', meta: `Идей: ${ideas.length} · в избранном: ${favs.length}`, bg: '#5b3df5', fg: '#fff' },
    { to: '/articles', title: 'Статьи', text: 'Короткие разборы про цвет, шрифты и композицию.', meta: `Статей: ${articles.length}`, bg: '#ff5a4d', fg: '#fff' },
    { to: '/tools', title: 'Инструменты', text: 'Палитры в один клик и готовые шрифтовые пары.', meta: 'Палитры · шрифты', bg: '#00c2a0', fg: '#052b25' },
    { to: '/admin', title: 'Админка', text: 'Добавляйте карточки и статьи — они появятся сразу.', meta: 'Управление контентом', bg: '#c6ff3d', fg: '#14141a' },
  ]

  return (
    <>
      <section className="py-8 md:py-14">
        <span className="inline-flex items-center gap-2 rounded-full bg-soft px-4 py-1.5 text-sm font-semibold">
          <span className="size-2 rounded-full bg-brand" />
          Хаб для начинающих дизайнеров
        </span>
        <h1 className="mt-6 max-w-3xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
          Находите идеи.{' '}
          <span className="rounded-xl bg-lime px-2">Создавайте</span> смелее.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-mute">
          Галерея вдохновения, полезные статьи и инструменты для работы с цветом и шрифтами — всё в одном месте.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/gallery" className="btn btn-primary">Открыть галерею <Icon name="arrow" size={18} /></Link>
          <Link to="/tools" className="btn btn-ghost">Инструменты</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className="group relative flex min-h-48 flex-col justify-between overflow-hidden rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
          >
            <span className="absolute inset-0 -z-10" style={{ background: t.bg }} />
            <span className="absolute -right-10 -top-10 -z-10 size-40 rounded-full bg-white/15 transition duration-500 group-hover:scale-150" />
            <div style={{ color: t.fg }}>
              <div className="flex items-start justify-between">
                <h2 className="font-display text-3xl font-extrabold tracking-tight">{t.title}</h2>
                <span className="grid size-10 place-items-center rounded-full bg-white/25 transition group-hover:-rotate-45 group-hover:bg-white/40">
                  <Icon name="arrow" />
                </span>
              </div>
              <p className="mt-3 max-w-xs opacity-90">{t.text}</p>
            </div>
            <span className="mt-6 text-sm font-semibold" style={{ color: t.fg }}>{t.meta}</span>
          </Link>
        ))}
      </section>
    </>
  )
}
