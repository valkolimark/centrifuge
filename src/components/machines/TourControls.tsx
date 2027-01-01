import { symbol } from './names'

// The homepage and page-local viewers use the same callouts, part rotation and motion studies.
export function ExplodedView({ local = false }: { local?: boolean }) {
  return (
    <>
      <div className="cw-exploded" inert={true}>
        <div className="cw-tour-title cw-bound">
          <div>
            <div className="cw-eyebrow">Rotating assembly</div>
            <h2>
              Inside a decanter<span>.</span>
            </h2>
          </div>
          <div className="cw-view-actions">
            <button className="cw-reset" data-panel="train" hidden>
              <i
                aria-hidden="true"
                data-symbol="gear"
                dangerouslySetInnerHTML={{ __html: symbol('gear') }}
              />
              Gear train
            </button>
            <button className="cw-reset" data-assemble="" hidden={local}>
              <i
                aria-hidden="true"
                data-symbol="up"
                dangerouslySetInnerHTML={{ __html: symbol('up') }}
              />{' '}
              Reassemble
            </button>
          </div>
        </div>
        <svg className="cw-leaders" aria-hidden="true"></svg>
        <div className="cw-callouts" role="group" aria-label="Select a component"></div>
        <div className="cw-readout cw-bound">
          <div className="cw-readout-copy" aria-live="polite">
            <h3></h3>
            <p></p>
          </div>
          <button className="cw-inspect cw-action cw-ghost" data-panel="parts">
            Inspect parts{' '}
            <i
              aria-hidden="true"
              data-symbol="upRight"
              dangerouslySetInnerHTML={{ __html: symbol('upRight') }}
            />
          </button>
        </div>
      </div>
      <div className="cw-travel"></div>
    </>
  )
}

export function PartDialog() {
  return (
    <dialog className="cw-modal" aria-labelledby="cw-modal-title">
      <section className="cw-panel">
        <button className="cw-close cw-circle" aria-label="Close dialog">
          <i
            aria-hidden="true"
            data-symbol="close"
            dangerouslySetInnerHTML={{ __html: symbol('close') }}
          />
        </button>
        <div className="cw-content"></div>
      </section>
    </dialog>
  )
}
