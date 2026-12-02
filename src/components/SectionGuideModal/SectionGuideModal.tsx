import { useEffect, useId, useRef, useState } from 'react'
import Icon from '@/components/Icon/Icon'
import { SECTION_GUIDES, SectionGuideConfig, SectionGuideId } from '@/data/sectionGuides'

interface SectionGuideModalProps {
  guide: SectionGuideConfig
  onClose: () => void
}

const SectionGuideModal = ({ guide, onClose }: SectionGuideModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const titleId = useId()
  const [gifFailed, setGifFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (!dialog.open) {
      dialog.showModal()
    }

    const handleClose = () => {
      dialog.returnValue = ''
      onCloseRef.current()
    }

    dialog.addEventListener('close', handleClose)

    // Fallback for browsers without native <dialog closedby="any"> support (e.g. Safari)
    const supportsClosedBy =
      typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype

    let pressedOutside = false
    const isOutsideDialog = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutsideDialog(event)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(event)) {
        dialog.close()
      }
      pressedOutside = false
    }

    if (!supportsClosedBy) {
      dialog.addEventListener('pointerdown', handlePointerDown)
      dialog.addEventListener('pointerup', handlePointerUp)
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      if (!supportsClosedBy) {
        dialog.removeEventListener('pointerdown', handlePointerDown)
        dialog.removeEventListener('pointerup', handlePointerUp)
      }
    }
  }, [])

  const handleTryNow = () => {
    dialogRef.current?.close()
    if (guide.focusSelector) {
      window.setTimeout(() => {
        const target = document.querySelector(guide.focusSelector!) as HTMLElement | null
        target?.focus({ preventScroll: false })
      }, 60)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className='w-[calc(100%-2rem)] max-w-2xl max-h-[90dvh] m-auto p-0 rounded-2xl bg-white border border-slate-200 shadow-elevated text-left text-slate-900 overflow-hidden'
    >
      <div className='flex flex-col max-h-[90dvh]'>
        {/* Modal Header */}
        <div className='flex items-start justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-200/80 bg-slate-50/70'>
          <div className='min-w-0'>
            <div className='inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 mb-1'>
              <Icon name='play-circle' className='w-3.5 h-3.5' />
              <span>Panduan Singkat • {guide.stepLabel}</span>
            </div>
            <h2
              id={titleId}
              className='text-lg sm:text-xl font-bold font-display text-slate-900 leading-snug'
            >
              {guide.title}
            </h2>
            <p className='text-xs sm:text-sm text-slate-600 mt-1'>{guide.subtitle}</p>
          </div>

          <form method='dialog' className='flex-shrink-0'>
            <button
              type='submit'
              aria-label={`Tutup ${guide.title}`}
              className='p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
            >
              <Icon name='close' className='w-5 h-5' />
            </button>
          </form>
        </div>

        {/* Modal Body: Lazy-loaded GIF + 3 Quick Steps */}
        <div className='p-5 sm:p-6 space-y-4 overflow-y-auto'>
          <div className='rounded-xl border border-slate-200 bg-slate-100 overflow-hidden aspect-video max-h-64 sm:max-h-72 mx-auto w-full flex items-center justify-center'>
            {!gifFailed ? (
              <img
                src={guide.gifPath}
                alt={guide.gifAlt}
                width={guide.gifWidth}
                height={guide.gifHeight}
                loading='eager'
                decoding='async'
                onError={() => setGifFailed(true)}
                className='w-full h-full object-contain bg-white'
              />
            ) : (
              <div className='p-6 text-center text-xs text-slate-500'>
                Pratinjau animasi belum tersedia. Ikuti 3 langkah di bawah untuk mulai memakai fitur
                ini.
              </div>
            )}
          </div>

          <ol className='space-y-2.5'>
            {guide.steps.map((stepText, idx) => (
              <li
                key={idx}
                className='flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed'
              >
                <span className='w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5'>
                  {idx + 1}
                </span>
                <span>{stepText}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Modal Footer */}
        <div className='px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200/80 bg-slate-50/70 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5'>
          <form method='dialog'>
            <button
              type='submit'
              className='w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
            >
              Tutup
            </button>
          </form>
          <button
            type='button'
            autoFocus
            onClick={handleTryNow}
            className='w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
          >
            <span>{guide.ctaLabel}</span>
            <Icon name='arrow-right' className='w-4 h-4' />
          </button>
        </div>
      </div>
    </dialog>
  )
}

interface SectionGuideControlsProps {
  sectionId: SectionGuideId
}

/**
 * Renders the numbered onboarding step badge + "Cara Pakai" GIF modal trigger
 * above a homepage feature section header.
 */
export const SectionGuideHeaderMeta = ({ sectionId }: SectionGuideControlsProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const guide = SECTION_GUIDES[sectionId]

  return (
    <>
      <div className='inline-flex flex-wrap items-center justify-center gap-2 mb-3'>
        <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-bold'>
          <span>{guide.stepLabel}</span>
          {guide.isStartHere && (
            <span className='px-1.5 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold'>
              Mulai dari sini
            </span>
          )}
        </span>

        <button
          type='button'
          onClick={() => setIsOpen(true)}
          aria-label={`${guide.title} (lihat video GIF)`}
          className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-brand-50 border border-slate-200 hover:border-brand-300 text-slate-700 hover:text-brand-700 text-xs font-semibold shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
        >
          <Icon name='play-circle' className='w-3.5 h-3.5 text-brand-600 flex-shrink-0' />
          <span>Cara Pakai</span>
        </button>
      </div>

      {isOpen && <SectionGuideModal guide={guide} onClose={() => setIsOpen(false)} />}
    </>
  )
}

export default SectionGuideModal
