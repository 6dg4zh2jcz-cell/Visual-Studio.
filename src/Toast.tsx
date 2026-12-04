import { useRef, useState } from 'react'
import { copyText } from '../lib'
import { Icon } from './Icon'

/** Копирование в буфер + красивый тост. Вставьте {toast} в разметку страницы. */
export function useCopy() {
  const [s, setS] = useState({ text: '', on: false })
  const timer = useRef<number | undefined>(undefined)

  const copy = async (text: string) => {
    if (!(await copyText(text))) return
    setS({ text, on: true })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setS((v) => ({ ...v, on: false })), 1800)
  }

  const toast = (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-ink py-3 pl-3 pr-5 text-sm font-semibold text-white shadow-2xl transition duration-300 ${s.on ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      <span className="grid size-6 place-items-center rounded-full bg-lime text-ink"><Icon name="check" size={14} /></span>
      Скопировано в буфер обмена!
    </div>
  )

  return { copy, last: s.on ? s.text : null, toast }
}
