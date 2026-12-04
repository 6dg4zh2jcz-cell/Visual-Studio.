import { useEffect, useState, type ReactNode } from 'react'

// Минимальный роутер на History API (без внешних зависимостей).
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const strip = (p: string) => (p.startsWith(base) ? p.slice(base.length) : p).replace(/\/+$/, '') || '/'

export function usePath() {
  const [path, setPath] = useState(() => strip(location.pathname))
  useEffect(() => {
    const sync = () => setPath(strip(location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  return path
}

export function navigate(to: string) {
  history.pushState({}, '', base + to)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

export function Link({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={base + to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}
