import { EngineeringIcon, type Mark } from './EngineeringIcon'
import s from './cards.module.css'

export interface Step {
  title: string
  description?: string
}

const marks: Record<string, Mark> = {
  inspect: 'inspect',
  quote: 'quote',
  rebuild: 'tool',
  balance: 'balance',
  test: 'test',
  return: 'return',
  call: 'call',
  diagnose: 'inspect',
  'stabilize or pull': 'tool',
  'return to service': 'return',
}

export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className={s.process} data-count={steps.length}>
      {steps.map((step, i) => (
        <li key={step.title} className={s.step}>
          <div className={s.drawing}>
            <EngineeringIcon name={marks[step.title.toLowerCase()] ?? 'gear'} size={48} />
          </div>
          <span aria-hidden="true" className={s.number}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className={s.stepText}>
            <h3>{step.title}</h3>
            {step.description && <p>{step.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
