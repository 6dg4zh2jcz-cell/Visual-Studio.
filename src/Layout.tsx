import { useEffect, useState } from 'react'
import { NAV } from './data'
import { Link } from './router'
import { useStore } from './store'
import { Icon } from './Icon'

export function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const { favs } = useStore()
  useEffect(() => setOpen(false), [path])

  const item = (to: string) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      path === to ? 'bg-ink text-white shadow-md' : 'text-mute hover:bg-white hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <span className="grid size-8 -rotate-6 place-items-center rounded-xl bg-brand text-white">
            <span className="size-2.5 rounded-full bg-lime" />
          </span>
          Visual<span className="text-brand">Studio</span>
        </Link>

        <nav className="hidden gap-1 rounded-full bg-soft p-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={item(n.to)}>
              {n.label}
              {n.to === '/gallery' && favs.length > 0 && (
                <span className="ml-1.5 rounded-full bg-coral px-1.5 py-0.5 text-xs text-white">{favs.length}</span>
              )}
            </Link>
          ))}
        </nav>

        <button className="grid size-11 place-items-center rounded-full bg-soft md:hidden" onClick={() => setOpen(!open)} aria-label="Меню">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-line bg-white p-3 md:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={item(n.to) + ' py-3 text-base'}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line py-8 text-center text-sm text-mute">
      Visual Studio · данные сохраняются в вашем браузере (localStorage)
    </footer>
  )
}
