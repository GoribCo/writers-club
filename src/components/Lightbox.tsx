'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from './I18n'

/**
 * Opens gallery photos (links marked `data-lightbox`) in a zooming overlay instead of a new tab.
 * Without JS the links still open the full image. Esc, a click or the close button closes it.
 */
export default function Lightbox() {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [img, setImg] = useState<{ src: string; alt: string } | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return // let "open in new tab" work
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-lightbox]')
      if (!a) return
      e.preventDefault()
      setImg({ src: a.href, alt: a.querySelector('img')?.alt ?? '' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  useEffect(() => { if (img) ref.current?.showModal() }, [img])

  return (
    <dialog ref={ref} onClose={() => setImg(null)} onClick={() => ref.current?.close()}
      className="lightbox m-auto max-h-[90dvh] max-w-[95vw] bg-transparent p-0 backdrop:bg-black/85">
      {img && (
        // eslint-disable-next-line @next/next/no-img-element -- static export, images unoptimized
        <img src={img.src} alt={img.alt} className="max-h-[90dvh] max-w-[95vw] rounded-xl object-contain" />
      )}
      <button autoFocus aria-label={t('nav.close')} className="fixed top-4 end-4 h-10 w-10 rounded-full bg-white/15 text-2xl text-white hover:bg-white/25">×</button>
    </dialog>
  )
}
