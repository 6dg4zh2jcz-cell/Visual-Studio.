export type RGB = [number, number, number]

export function parseHex(input: string): RGB | null {
  let h = input.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  const n = parseInt(h, 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

export const toHex = ([r, g, b]: RGB) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

export function toCmyk([r, g, b]: RGB): [number, number, number, number] {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const k = 1 - Math.max(R, G, B)
  if (k >= 1) return [0, 0, 0, 100]
  const f = (v: number) => Math.round(((1 - v - k) / (1 - k)) * 100)
  return [f(R), f(G), f(B), Math.round(k * 100)]
}

const lum = ([r, g, b]: RGB) => {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

/** Коэффициент контраста WCAG (от 1 до 21). */
export function contrast(a: RGB, b: RGB) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export const isLight = (hex: string) => {
  const c = parseHex(hex)
  return c ? (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 150 : true
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

const dist = (a: RGB, b: RGB) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** «Color Thief для бедных»: уменьшаем картинку, считаем частоту цветов по корзинам и берём 4 самых заметных. */
export function extractPalette(src: string, count = 4): Promise<string[]> {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error('no image'))
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onerror = () => reject(new Error('load failed'))
    img.onload = () => {
      try {
        const S = 48
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = S
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!
        ctx.drawImage(img, 0, 0, S, S)
        const d = ctx.getImageData(0, 0, S, S).data // бросит ошибку, если сервер не разрешил CORS
        const buckets = new Map<number, { n: number; r: number; g: number; b: number }>()
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue
          const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)
          const b = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
          b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2]
          buckets.set(key, b)
        }
        const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map((b) => [b.r / b.n, b.g / b.n, b.b / b.n] as RGB)
        const picked: RGB[] = []
        for (const threshold of [60, 40, 25, 0]) {
          for (const c of sorted) {
            if (picked.length >= count) break
            if (!picked.includes(c) && picked.every((p) => dist(p, c) >= threshold)) picked.push(c)
          }
        }
        if (picked.length < count) throw new Error('few colors')
        resolve(picked.map(toHex))
      } catch (e) {
        reject(e)
      }
    }
    img.src = src
  })
}

/** Запасной вариант, если картинку нельзя прочитать: оттенки акцентного цвета карточки. */
export function fallbackPalette(color: string): string[] {
  const base = parseHex(color) ?? [91, 61, 245]
  const mix = (t: RGB, k: number) => toHex(base.map((v, i) => v + (t[i] - v) * k) as RGB)
  return [toHex(base), mix([255, 255, 255], 0.5), mix([0, 0, 0], 0.45), mix([255, 255, 255], 0.88)]
}
