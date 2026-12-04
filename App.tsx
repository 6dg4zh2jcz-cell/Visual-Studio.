import type { ComponentType } from 'react'
import { Footer, Header } from './components/Layout'
import Admin from './pages/Admin'
import Articles from './pages/Articles'
import Gallery from './pages/Gallery'
import Home from './pages/Home'
import Tools from './pages/Tools'
import { usePath } from './router'
import { StoreProvider } from './store'

const ROUTES: Record<string, ComponentType> = {
  '/': Home,
  '/gallery': Gallery,
  '/articles': Articles,
  '/tools': Tools,
  '/admin': Admin,
}

export default function App() {
  const path = usePath()
  const Page = ROUTES[path] ?? Home // неизвестный адрес → главная

  return (
    <StoreProvider>
      <div className="flex min-h-screen flex-col bg-white text-ink">
        <Header path={path} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
          <Page />
        </main>
        <Footer />
      </div>
    </StoreProvider>
  )
}
