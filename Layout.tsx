import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Icon } from "./Icon";

const nav = [
  { to: "/", label: "Главная", end: true },
  { to: "/quran", label: "Коран", end: false },
  { to: "/practice", label: "Таджвид и Практика", end: false },
  { to: "/admin", label: "Админка", end: false },
];

function Header() {
  return (
    <header className="sticky top-0 z-50 flex min-h-[72px] flex-wrap items-center justify-between gap-2 border-b border-pine/10 bg-cream/95 px-5 pt-3.5 backdrop-blur-xl md:h-[82px] md:flex-nowrap md:px-[clamp(24px,5vw,80px)] md:py-0">
      <Link to="/" aria-label="На главную" className="flex items-center gap-3 text-pine">
        <span className="grid size-10 place-items-center rounded-[50%_50%_46%_46%] border border-pine/25">
          <Icon name="book" size={21} />
        </span>
        <span className="grid leading-[1.15]">
          <strong className="font-display text-xl tracking-[0.2px]">Quran Hub</strong>
          <small className="mt-[3px] hidden text-[9px] tracking-[1.4px] text-muted uppercase sm:block">
            Учись. Читай. Храни.
          </small>
        </span>
      </Link>

      <nav
        aria-label="Основная навигация"
        className="order-3 flex h-[42px] w-full items-center gap-6 overflow-x-auto md:order-none md:h-full md:w-auto md:gap-8"
      >
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex h-full items-center pt-[3px] text-[13px] font-semibold whitespace-nowrap transition-colors after:absolute after:bottom-[-1px] after:h-0.5 after:bg-gold after:transition-all after:duration-300 after:content-[''] ${
                isActive
                  ? "text-pine after:right-0 after:left-0"
                  : "text-[#66746e] after:right-1/2 after:left-1/2 hover:text-pine"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <Link
          to="/quran"
          aria-label="Поиск суры"
          className="hidden size-[38px] place-items-center rounded-full border border-line text-pine transition hover:bg-sand sm:grid"
        >
          <Icon name="search" size={18} />
        </Link>
        <Link to="/admin" className="flex items-center gap-2 text-xs font-bold text-ink">
          <span className="grid size-[34px] place-items-center rounded-full bg-pine text-[10px] text-white">
            ИМ
          </span>
          <span className="hidden sm:inline">Ибрагим</span>
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="flex flex-col gap-2 border-t border-line px-5 py-[22px] text-[11px] tracking-[0.6px] text-[#919b96] sm:flex-row sm:justify-between sm:px-[clamp(24px,6vw,96px)]">
      <span>Quran Hub · Платформа осознанного изучения</span>
      <span>© {new Date().getFullYear()} · Сделано с уважением к знанию</span>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();

  // При переходе между страницами возвращаемся к началу.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-cream">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
