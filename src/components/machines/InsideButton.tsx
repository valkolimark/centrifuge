'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Blueprint } from '@/components/ui/Blueprint'
import { ExplodedView, PartDialog } from './TourControls'
import { machines, slideNames } from './names'
import './viewer.css'

type Props = {
  model: string
  children: ReactNode
  className?: string
  'aria-label'?: string
}

export function InsideButton({ model, children, ...props }: Props) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const index = slideNames.indexOf(model)
  if (index < 0) return null
  return (
    <>
      <button
        {...props}
        ref={trigger}
        type="button"
        data-assembly={model}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open &&
        createPortal(
          <InsideViewer
            model={model}
            name={String(machines[index][1])}
            dismiss={() => {
              setOpen(false)
              trigger.current?.focus({ preventScroll: true })
            }}
          />,
          document.body,
        )}
    </>
  )
}

function InsideViewer({
  model,
  name,
  dismiss,
}: {
  model: string
  name: string
  dismiss: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'failed' | 'ready'>('loading')
  useEffect(() => {
    const shell = dialog.current!
    const viewer = root.current!
    shell.showModal()
    let disposed = false
    let cleanup: (() => void) | undefined
    import('./tour')
      .then(({ mountTour }) => {
        if (disposed) return
        cleanup = mountTour(viewer, model)
        setStatus(viewer.classList.contains('cw-rendered') ? 'ready' : 'failed')
      })
      .catch(() => {
        if (!disposed) setStatus('failed')
      })
    return () => {
      disposed = true
      cleanup?.()
      shell.close()
    }
  }, [model])

  return (
    <dialog
      className="cw-inside-dialog"
      ref={dialog}
      aria-label={name + ' in 3D'}
      onClose={(e) => {
        // The part inspector is itself a dialog. Only dismiss the outer viewer here.
        if (e.target === e.currentTarget && !e.currentTarget.open) dismiss()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div ref={root} className="cw-viewer cw-full cw-home-tour cw-inside-view">
        <div className="cw-inside-toolbar">
          <strong>{name}</strong>
          <button type="button" data-toggle-assembly="" hidden={status !== 'ready'}>
            Reassemble
          </button>
          <button
            type="button"
            className="cw-inside-close"
            onClick={() => dialog.current?.close()}
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="cw-inside-scroll">
          <div className="cw-run">
            <div className="cw-frame">
              <section className="cw-hero" aria-label={name}>
                <Blueprint surface="tour" />
                {status !== 'ready' && (
                  <p role="status" className="cw-inside-message">
                    {status === 'loading'
                      ? 'Loading 3D view…'
                      : 'The 3D view could not load. Close it and try again.'}
                  </p>
                )}
                <canvas className="cw-model" role="img" aria-label={name + ' assembly'} />
                <ExplodedView local />
              </section>
            </div>
          </div>
        </div>
        <PartDialog />
      </div>
    </dialog>
  )
}
