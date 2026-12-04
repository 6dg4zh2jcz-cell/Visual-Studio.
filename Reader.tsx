import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon } from "../components/Icon";
import { Container, PageIntro } from "../components/ui";
import { useAyahPlayer } from "../hooks/useAyahPlayer";
import { surahs, type Place, type Surah } from "../data";

type Filter = "all" | Place;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Суры" },
  { id: "Мекканская", label: "Мекканские" },
  { id: "Мединская", label: "Мединские" },
];

function Diamond({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`grid size-[30px] rotate-45 place-items-center border border-[#ddd8ce] ${className}`}>
      <span className="-rotate-45">{children}</span>
    </span>
  );
}

/** Правая панель с аятами. Монтируется с key={surah.id}, поэтому плеер сбрасывается при смене суры. */
function SurahPanel({ surah }: { surah: Surah }) {
  const player = useAyahPlayer(surah);
  const surahPlaying = player.playing && player.queue;

  return (
    <article className="px-6 pb-[50px] sm:px-[clamp(30px,5vw,70px)]">
      <header className="grid min-h-[150px] grid-cols-[1fr_auto] items-center border-b border-line md:grid-cols-[1fr_1fr_auto]">
        <div>
          <span className="text-[10px] tracking-[1.5px] text-gold">СУРА {surah.id}</span>
          <h2 className="mt-[5px] font-display text-[27px] font-normal text-pine">{surah.name}</h2>
          <p className="text-[11px] text-[#9aa19e]">
            {surah.place} · {surah.total} аятов
          </p>
        </div>
        <div lang="ar" dir="rtl" className="hidden text-center font-display text-[39px] text-pine md:block">
          {surah.arabic}
        </div>
        <button
          type="button"
          onClick={player.toggleSurah}
          aria-label={surahPlaying ? "Пауза" : "Слушать суру"}
          aria-pressed={surahPlaying}
          className="grid size-11 place-items-center rounded-full bg-pine text-white transition hover:bg-pine-2"
        >
          <Icon name={surahPlaying ? "pause" : "play"} />
        </button>
      </header>

      {player.error && (
        <p role="alert" className="mt-4 border-l-[3px] border-[#b75945] bg-[#fbf1ef] px-4 py-2.5 text-xs text-[#9a3e2b]">
          Не удалось загрузить аудио. Проверьте подключение к интернету и попробуйте ещё раз.
        </p>
      )}

      {surah.bismillah && (
        <div lang="ar" dir="rtl" className="border-b border-line py-[30px] text-center font-display text-[30px] text-pine">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </div>
      )}

      <div>
        {surah.verses.map((verse) => {
          const active = player.current === verse.n;
          const verseOn = active && player.playing;
          return (
            <div
              key={verse.n}
              className={`grid grid-cols-[44px_1fr] gap-[23px] border-b border-line py-[26px] transition-colors ${
                active ? "-mx-3 bg-[#f7f1e4] px-3 sm:-mx-4 sm:px-4" : ""
              }`}
            >
              <div className="flex flex-col items-center gap-3">
                <Diamond className="size-[29px] text-[11px] text-gold">{verse.n}</Diamond>
                <button
                  type="button"
                  onClick={() => player.toggleVerse(verse.n)}
                  aria-label={`${verseOn ? "Пауза" : "Воспроизвести"} аят ${verse.n}`}
                  aria-pressed={verseOn}
                  className={`grid size-[29px] place-items-center rounded-full border transition ${
                    verseOn
                      ? "border-pine bg-pine text-white"
                      : "border-[#d7d9d5] bg-transparent text-pine hover:bg-sand"
                  }`}
                >
                  <Icon name={verseOn ? "pause" : "play"} size={15} />
                </button>
              </div>
              <div>
                <p
                  lang="ar"
                  dir="rtl"
                  className="-mt-2 mb-[13px] text-right font-display text-[clamp(26px,2.4vw,34px)] leading-[1.8] text-[#123c31]"
                >
                  {verse.ar} <span className="text-2xl text-gold">۝</span>
                </p>
                <p className="font-serif text-[15px] leading-[1.6] text-[#66746e]">{verse.ru}</p>
              </div>
            </div>
          );
        })}
      </div>

      {surah.verses.length < surah.total && (
        <p className="mt-6 text-xs text-muted">
          Показаны первые {surah.verses.length} аятов из {surah.total}. Остальные аяты добавьте в{" "}
          <code className="rounded bg-sand px-1">src/data.ts</code>.
        </p>
      )}
    </article>
  );
}

export default function Reader() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const selectedId = Number(params.get("surah")) || 1;
  const surah = surahs.find((s) => s.id === selectedId) ?? surahs[0];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return surahs.filter(
      (s) =>
        (filter === "all" || s.place === filter) &&
        (!q || s.name.toLowerCase().includes(q) || s.arabic.includes(q) || String(s.id) === q),
    );
  }, [query, filter]);

  return (
    <main>
      <PageIntro
        eyebrow="СВЯЩЕННОЕ ПИСАНИЕ"
        title="Читать Коран"
        subtitle="Читайте в своем темпе, слушайте и размышляйте над смыслом."
      >
        <div className="grid min-w-[250px] gap-[3px] border-l-2 border-gold pl-7">
          <span className="text-[11px] tracking-[1.4px] text-muted uppercase">Последнее чтение</span>
          <strong className="font-display text-lg font-normal text-pine">Аль-Бакара · 2:153</strong>
          <Link to="/quran?surah=2" className="flex items-center gap-[7px] text-[11px] font-bold text-gold">
            Продолжить <Icon name="arrow" size={16} />
          </Link>
        </div>
      </PageIntro>

      <Container>
        <section className="mb-[70px] grid min-h-[740px] border border-line bg-paper shadow-[0_14px_50px_rgba(42,62,54,0.05)] lg:grid-cols-[330px_1fr]">
          <aside className="max-h-[420px] overflow-y-auto border-b border-line py-[18px] lg:max-h-none lg:border-r lg:border-b-0">
            <div className="mx-[18px] flex h-[42px] items-center gap-[9px] border border-line px-[13px] text-[#93a09a] focus-within:border-gold">
              <Icon name="search" size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти суру..."
                aria-label="Поиск суры"
                className="w-full bg-transparent text-[13px] text-ink outline-none"
              />
            </div>

            <div role="tablist" className="flex gap-[19px] border-b border-line px-[18px] pt-5 pb-[9px]">
              {filters.map((f) => (
                <button
                  key={f.id}
                  role="tab"
                  type="button"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`relative pb-2.5 text-[11px] font-bold ${
                    filter === f.id
                      ? "text-pine after:absolute after:right-0 after:-bottom-[10px] after:left-0 after:h-0.5 after:bg-gold after:content-['']"
                      : "text-[#9aa29e] hover:text-pine"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div>
              {visible.length === 0 && <p className="px-[18px] py-6 text-sm text-muted">Ничего не найдено.</p>}
              {visible.map((s) => {
                const active = s.id === surah.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setParams({ surah: String(s.id) }, { replace: true })}
                    aria-current={active ? "true" : undefined}
                    className={`grid min-h-[76px] w-full grid-cols-[34px_1fr_auto] items-center gap-[11px] border-b border-[#ece9e2] px-[17px] py-3 text-left text-ink transition-colors hover:bg-[#f8f3e8] ${
                      active ? "border-l-[3px] border-l-gold bg-[#f3ead9] pl-[14px]" : ""
                    }`}
                  >
                    <Diamond className="text-[11px] text-pine">{s.id}</Diamond>
                    <span className="grid gap-[3px]">
                      <strong className="font-display text-base font-normal">{s.name}</strong>
                      <small className="text-[10px] text-[#98a09c] uppercase">
                        {s.place} · {s.total} аятов
                      </small>
                    </span>
                    <span lang="ar" className="font-display text-xl text-pine">
                      {s.arabic}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <SurahPanel key={surah.id} surah={surah} />
        </section>
      </Container>
    </main>
  );
}
