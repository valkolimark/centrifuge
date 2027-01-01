import { emergencyPhone, hours } from '@/lib/site'
import { PhoneLink } from '@/components/ui/PhoneLink'
import { Icon, Shortcuts } from './NavContent'
import s from './header.module.css'

export function EmergencyLink() {
  return (
    <PhoneLink role="emergency" className={s.emergency}>
      <Icon name="phone" size={16} />
      <span>
        24/7 Emergency<span className={s.service}> Service</span>
      </span>
      <strong>{emergencyPhone.display}</strong>
    </PhoneLink>
  )
}

export function EmergencyBar({ path }: { path: string }) {
  return (
    <div className={s.utility}>
      <div className={s.shell}>
        <EmergencyLink />
        <span className={s.hours}>
          <Icon name="clock" size={15} />
          {hours.office.display}
        </span>
        <Shortcuts path={path} />
      </div>
    </div>
  )
}
