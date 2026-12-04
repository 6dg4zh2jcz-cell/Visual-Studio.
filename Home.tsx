import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { btnGhostLight, btnGold, Eyebrow } from "../components/ui";
import { cities, prayerMeta, prayerTimes, type City } from "../data";

const TZ = "Europe/Moscow"; // время в таблице — московское (все города из списка в МСК)

const toSeconds = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 3600 + m * 60;
};

function moscowSeconds(): number {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone: TZ,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 3600 + get("minute") * 60 + get("second");
}

const pad = (n: number) => String(n).padStart(2, "0");
const formatCountdown = (s: number) =>
  `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

function PrayerWidget() {
  const [city, setCity] = useState<City>("Назрань");
  const [now, setNow] = useState(moscowSeconds);

  useEffect(() => {
    const id = window.setInterval(() => setNow(moscowSeconds()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const rows = useMemo(
    () =>
      prayerMeta.map((meta, i) => ({
        ...meta,
        time: prayerTimes[city][i],
        secs: toSeconds(prayerTimes[city][i]),
      })),
    [city],
  );

  // Следующий намаз: первый, время которого ещё не наступило; иначе — Фаджр завтра.
  const next = rows.find((r) => !r.info && r.secs > now) ?? rows[0];
  const remaining = next.secs > now ? next.secs - now : next.secs + 86400 - now;

  const dateLabel = new Date()
    .toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: TZ })
    .toUpperCase();

  return (
    <aside className="relative z-10 rounded-[7px] bg-[#fffdf8] p-[22px] text-ink shadow-[0_28px_70px_rgba(0,0,0,0.2)] sm:p-[30px]">
      <div className="flex items-start justify-between text-pine">
        <div>
          <Eyebrow>СЕГОДНЯ, {dateLabel}</Eyebrow>
          <h2 className="mt-2 font-display text-[31px] font-normal">Время намаза</h2>
        </div>
        <Icon name="clock" size={24} />
      </div>

      <label className="mt-5 mb-3.5 grid grid-cols-[22px_1fr_auto] items-center gap-[7px] rounded-[4px] border border-[#e4e0d6] bg-[#faf7f0] px-[13px] py-[11px] text-gold">
        <Icon name="pin" size={18} />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value as City)}
          aria-label="Выберите город"
          className="bg-transparent text-sm font-bold text-pine outline-none"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="text-[11px] text-[#89908c]">Сменить город</span>
      </label>

      <div>
        {rows.map((row) => {
          const isNext = row.name === next.name;
          return (
            <div
              key={row.name}
              className={`relative grid min-h-[52px] grid-cols-[12px_1fr_auto_auto] items-center gap-[9px] border-b ${
                isNext ? "-mx-3 rounded-[3px] border-transparent bg-[#f7eddb] px-3" : "border-[#ebe7df]"
              }`}
            >
              <span
                className={`size-1 rounded-full ${
                  isNext ? "bg-gold shadow-[0_0_0_3px_rgba(217,119,6,0.14)]" : "bg-[#b8c0bc]"
                }`}
              />
              <div className="grid">
                <strong className="text-[13px]">{row.name}</strong>
                <small className="text-[10px] text-[#99a09d]">{row.sub}</small>
              </div>
              <time className="font-display text-xl text-pine">{row.time}</time>
              {isNext && <span className="text-[9px] font-bold tracking-[1px] text-gold">СЛЕДУЮЩИЙ</span>}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-4 text-xs text-[#8a938e]">
        <span>До {next.gen}</span>
        <strong className="font-display text-lg text-gold tabular-nums">{formatCountdown(remaining)}</strong>
      </div>
    </aside>
  );
}

const cardBase =
  "relative block min-h-[240px] rounded-[5px] border p-[25px] text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_38px_rgba(30,61,50,0.08)]";

export default function Home() {
  return (
    <main>
      <section className="relative grid min-h-[650px] items-center gap-12 overflow-hidden bg-pine px-5 py-12 text-white sm:px-[clamp(24px,6vw,96px)] sm:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(400px,0.75fr)] lg:gap-[clamp(48px,7vw,110px)]">
        {/* декоративные круги и орнамент */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[60px] -left-60 size-[560px] rounded-full border border-white/5 shadow-[0_0_0_70px_rgba(255,255,255,0.025),0_0_0_140px_rgba(255,255,255,0.018)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(30deg,transparent_48%,rgba(255,255,255,0.08)_49%,rgba(255,255,255,0.08)_51%,transparent_52%)] [background-size:56px_96px] [mask-image:linear-gradient(to_left,black,transparent_55%)]"
        />

        <div className="relative z-10">
          <Eyebrow className="!text-[#e8b55d]">ПУТЬ К ЗНАНИЮ</Eyebrow>
          <h1 className="my-6 font-display text-[clamp(44px,5vw,76px)] leading-[0.98] font-normal tracking-[-0.8px]">
            Коран — свет
            <br />
            для <em className="text-[#e9bd70] not-italic">каждого сердца</em>
          </h1>
          <p className="max-w-[650px] text-[15px] leading-[1.8] text-white/70">
            Читайте, изучайте и заучивайте Священный Коран в спокойном темпе. Каждый аят — шаг
            навстречу мудрости.
          </p>
          <div className="mt-[30px] flex flex-col gap-3 sm:flex-row">
            <Link to="/quran" className={btnGold}>
              Начать чтение <Icon name="arrow" size={18} />
            </Link>
            <Link to="/practice" className={btnGhostLight}>
              Продолжить обучение
            </Link>
          </div>
          <div className="mt-[38px] flex items-center gap-[15px]">
            <div className="relative grid size-[54px] place-items-center rounded-full [background:conic-gradient(var(--color-gold)_68%,rgba(255,255,255,0.12)_0)] after:absolute after:inset-1 after:rounded-full after:bg-pine after:content-['']">
              <span className="relative z-10 text-[11px] font-bold">68%</span>
            </div>
            <div className="grid gap-0.5">
              <small className="text-[9px] tracking-[1.6px] text-[#e8b55d]">ВАШ ПРОГРЕСС</small>
              <strong className="font-display text-[19px] font-normal">12 дней подряд</strong>
              <span className="text-[11px] text-white/55">Продолжайте в том же духе</span>
            </div>
          </div>
        </div>

        <PrayerWidget />
      </section>

      <section className="mx-auto max-w-[1600px] px-5 pt-[55px] pb-[70px] sm:px-[clamp(24px,6vw,96px)] sm:pt-[72px] sm:pb-[90px]">
        <div className="mb-[30px] flex items-end justify-between">
          <div>
            <Eyebrow>ВАШЕ ОБУЧЕНИЕ</Eyebrow>
            <h2 className="mt-2 font-display text-[32px] font-normal text-pine sm:text-[40px]">
              Продолжите свой путь
            </h2>
          </div>
          <Link to="/practice" className="flex items-center gap-2 text-xs font-bold text-pine">
            Все уроки <Icon name="arrow" size={17} />
          </Link>
        </div>

        <div className="grid gap-[18px] md:grid-cols-3">
          <Link to="/quran?surah=2" className={`${cardBase} border-pine bg-pine text-white`}>
            <div className="mb-[22px] grid size-[42px] place-items-center rounded-full bg-white/10 text-gold">
              <Icon name="book" />
            </div>
            <span className="absolute top-[29px] right-6 text-[9px] font-bold tracking-[1.6px] text-gold">
              ЧТЕНИЕ
            </span>
            <h3 className="mb-[3px] font-display text-2xl font-normal">Сура «Аль-Бакара»</h3>
            <p className="text-xs text-white/55">Аят 153 из 286</p>
            <div className="mt-6 h-[3px] bg-white/15">
              <span className="block h-full w-[53%] bg-gold" />
            </div>
            <div className="mt-[18px] flex items-center justify-between text-xs font-bold">
              Продолжить <Icon name="chevron" size={17} />
            </div>
          </Link>

          <Link to="/practice" className={`${cardBase} border-[#dfddd5] bg-white/45 text-ink hover:border-pine/30`}>
            <div className="mb-[22px] grid size-[42px] place-items-center rounded-full bg-gold-soft text-gold">
              <span className="font-display text-2xl">ن</span>
            </div>
            <span className="absolute top-[29px] right-6 text-[9px] font-bold tracking-[1.6px] text-gold">
              ТАДЖВИД
            </span>
            <h3 className="mb-[3px] font-display text-2xl font-normal">Правила Нун Сакина</h3>
            <p className="text-xs text-[#89938f]">Урок 3 · Икляб</p>
            <div className="mt-[31px] flex justify-between border-t border-[#e5e2db] pt-3.5 text-[11px] text-[#87918d]">
              <span>8 мин</span>
              <span>3 из 5 уроков</span>
            </div>
          </Link>

          <Link to="/practice" className={`${cardBase} border-[#dfddd5] bg-white/45 text-ink hover:border-pine/30`}>
            <div className="mb-[22px] grid size-[42px] place-items-center rounded-full bg-[#e3eee8] text-pine">
              <Icon name="volume" />
            </div>
            <span className="absolute top-[29px] right-6 text-[9px] font-bold tracking-[1.6px] text-gold">
              ХИФЗ
            </span>
            <h3 className="mb-[3px] font-display text-2xl font-normal">Повторение Аль-Фатихи</h3>
            <p className="text-xs text-[#89938f]">Проверка запоминания</p>
            <div className="mt-[31px] flex justify-between border-t border-[#e5e2db] pt-3.5 text-[11px] text-[#87918d]">
              <span>7 аятов</span>
              <span className="flex gap-1 text-pine">
                <Icon name="check" size={14} /> Отлично
              </span>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
