import { useState } from 'react'
import { Icon } from '../components/Icon'
import { useCopy } from '../components/Toast'
import { FONT_PAIRS, PALETTES } from '../data'
import { contrast, isLight, parseHex, toCmyk } from '../lib'

const H2 = ({ title, text }: { title: string; text: string }) => (
  <>
    <h2 className="font-display text-2xl font-bold">{title}</h2>
    <p className="mt-1 text-mute">{text}</p>
  </>
)

function ContrastChecker() {
  const [bg, setBg] = useState('#5b3df5')
  const [fg, setFg] = useState('#ffffff')
  const ratio = contrast(parseHex(bg)!, parseHex(fg)!)
  const ok = ratio >= 4.5
  const levels = [
    { label: 'AA · обычный текст', min: 4.5 },
    { label: 'AA · крупный текст', min: 3 },
    { label: 'AAA', min: 7 },
  ]

  const picker = (label: string, value: string, set: (v: string) => void) => (
    <label className="flex flex-1 items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <input type="color" value={value} onChange={(e) => set(e.target.value)} className="size-12 cursor-pointer rounded-xl border-0 bg-transparent p-0" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="font-mono text-sm uppercase text-mute">{value}</span>
      </span>
    </label>
  )

  return (
    <section className="mt-10">
      <H2 title="Проверка контрастности" text="Выберите цвета фона и текста — мы проверим читаемость по стандарту WCAG." />
      <div className="mt-5 grid gap-5 rounded-3xl border border-line bg-white p-5 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            {picker('Цвет фона', bg, setBg)}
            {picker('Цвет текста', fg, setFg)}
          </div>
          <button className="btn btn-ghost h-10 self-start px-4 text-sm" onClick={() => { setBg(fg); setFg(bg) }}>⇄ Поменять местами</button>
          <div className={`flex items-center gap-3 rounded-2xl border-2 p-4 font-semibold ${ok ? 'border-green-500 bg-green-50 text-green-800' : 'border-red-500 bg-red-50 text-red-800'}`}>
            <span className={`size-3.5 shrink-0 rounded-full ${ok ? 'bg-green-500 shadow-[0_0_0_6px_rgba(34,197,94,.25)]' : 'bg-red-500 shadow-[0_0_0_6px_rgba(239,68,68,.25)]'}`} />
            {ok ? 'Соответствует стандартам доступности WCAG' : 'Плохая контрастность, текст трудно читать'}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-display text-2xl font-extrabold">{ratio.toFixed(2)}:1</span>
            {levels.map((l) => (
              <span key={l.label} className={`rounded-full px-3 py-1 font-semibold ${ratio >= l.min ? 'bg-green-100 text-green-800' : 'bg-soft text-mute line-through'}`}>{l.label}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center rounded-2xl p-8" style={{ background: bg, color: fg }}>
          <div className="font-display text-3xl font-extrabold leading-tight">Дизайн начинается с контраста</div>
          <p className="mt-3 leading-relaxed">Так будет выглядеть обычный текст на выбранном фоне. Хорошо ли его видно?</p>
          <span className="mt-5 inline-block self-start rounded-full border-2 px-5 py-2 text-sm font-bold" style={{ borderColor: fg }}>Кнопка</span>
        </div>
      </div>
    </section>
  )
}

function ColorConverter({ copy }: { copy: (t: string) => void }) {
  const [input, setInput] = useState('#FF5733')
  const rgb = parseHex(input)
  const rows = rgb
    ? [
        { label: 'RGB', value: `rgb(${rgb.join(', ')})` },
        { label: 'CMYK', value: `cmyk(${toCmyk(rgb).map((v) => v + '%').join(', ')})` },
      ]
    : []

  return (
    <section className="mt-14">
      <H2 title="Конвертер цветов" text="Введите HEX — значения RGB и CMYK появятся сразу." />
      <div className="mt-5 grid gap-5 rounded-3xl border border-line bg-white p-5 md:grid-cols-[1fr_1.4fr]">
        <div>
          <input className={`field font-mono uppercase ${rgb ? '' : 'border-red-500 focus:border-red-500 focus:ring-red-500/15'}`} value={input} onChange={(e) => setInput(e.target.value)} placeholder="#FF5733" maxLength={7} aria-label="HEX-код" />
          <p className={`mt-2 text-sm ${rgb ? 'text-mute' : 'text-red-600'}`}>{rgb ? 'Можно вводить с # или без, в том числе короткий вид (#F53).' : 'Введите корректный HEX, например #FF5733'}</p>
          <div className="mt-4 h-24 rounded-2xl border border-line" style={{ background: rgb ? `rgb(${rgb.join(',')})` : 'repeating-conic-gradient(#eee 0% 25%, #fff 0% 50%) 50% / 16px 16px' }} />
        </div>
        <div className="flex flex-col justify-center gap-3">
          {rgb ? rows.map((r) => (
            <button key={r.label} onClick={() => copy(r.value)} className="group flex items-center justify-between rounded-2xl bg-soft px-5 py-4 text-left transition hover:bg-brand hover:text-white">
              <span><span className="block text-xs font-bold uppercase tracking-wider opacity-60">{r.label}</span><span className="font-mono text-lg font-semibold">{r.value}</span></span>
              <Icon name="copy" />
            </button>
          )) : <div className="rounded-2xl bg-soft p-6 text-mute">Здесь появятся значения RGB и CMYK.</div>}
        </div>
      </div>
    </section>
  )
}

export default function Tools() {
  const { copy, last, toast } = useCopy()
  const [sample, setSample] = useState('Дизайн начинается с идеи')

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Инструменты</h1>

      <section className="mt-10">
        <H2 title="Палитры" text="Нажмите на цвет, чтобы скопировать HEX." />
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {PALETTES.map((p) => (
            <div key={p.name} className="rounded-3xl border border-line bg-white p-4">
              <div className="mb-3 px-1 font-semibold">{p.name}</div>
              <div className="flex h-32 overflow-hidden rounded-2xl">
                {p.colors.map((c) => (
                  <button key={c} onClick={() => copy(c)} title={`Копировать ${c}`} className="group flex flex-1 items-end justify-center pb-3 text-xs font-bold transition-all duration-300 hover:flex-[1.8]" style={{ background: c, color: isLight(c) ? '#14141a' : '#fff' }}>
                    {last === c ? <Icon name="check" size={18} /> : <span className="opacity-0 transition group-hover:opacity-100">{c}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ContrastChecker />
      <ColorConverter copy={copy} />

      <section className="mt-14">
        <H2 title="Шрифтовые пары" text="Все шрифты поддерживают кириллицу. Введите свой текст для превью." />
        <input className="field mt-5" value={sample} onChange={(e) => setSample(e.target.value)} placeholder="Ваш заголовок" />
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {FONT_PAIRS.map((f) => {
            const css = `font-family: '${f.head}', ${f.fallback}; /* заголовки */\nfont-family: '${f.body}', sans-serif; /* текст */`
            return (
              <div key={f.name} className="flex flex-col rounded-3xl border border-line bg-white p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-brand">{f.name}</div>
                <h3 className="mt-3 text-3xl leading-tight" style={{ fontFamily: `'${f.head}', ${f.fallback}`, fontWeight: 700 }}>{sample || 'Заголовок'}</h3>
                <p className="mt-3 leading-relaxed text-mute" style={{ fontFamily: `'${f.body}', sans-serif` }}>Хороший текст читается легко: контраст между заголовком и основным шрифтом создаёт иерархию.</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-sm font-semibold">{f.head} + {f.body}</span>
                  <button className="btn btn-ghost h-9 px-4 text-sm" onClick={() => copy(css)}>
                    <Icon name={last === css ? 'check' : 'copy'} size={16} /> CSS
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      {toast}
    </>
  )
}
