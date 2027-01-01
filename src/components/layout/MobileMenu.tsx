'use client'

import { useEffect, useRef, useState } from 'react'
import { navigation, phone, type NavItem } from '@/lib/site'
import { SearchIcon } from '@/components/search/SearchBox'
import { PhoneLink } from '@/components/ui/PhoneLink'
import { EmergencyLink } from './EmergencyBar'
import { Icon, inSection, NavContent, Quote, Shortcuts } from './NavContent'
import s from './header.module.css'

export function MobileMenu({ path, onSearch }: { path: string; onSearch: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState<NavItem | null>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const lastSection = useRef<string | null>(null)
  const close = () => dialog.current?.close()

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width:1024px)')
    desktop.addEventListener('change', close)
    return () => {
      desktop.removeEventListener('change', close)
    }
  }, [open])

  useEffect(() => {
    close()
  }, [path])

  useEffect(() => {
    if (!open || !scroll.current) return
    scroll.current.scrollTop = 0
    if (section) {
      lastSection.current = section.id
      scroll.current.querySelector('button')?.focus()
    } else if (lastSection.current) {
      scroll.current
        .querySelector<HTMLButtonElement>('#mobile-' + lastSection.current)
        ?.focus()
    }
  }, [open, section])

  return (
    <>
      <button
        type="button"
        className={s.toggle}
        aria-label="Open menu"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        onClick={() => {
          dialog.current?.showModal()
          dismiss.current?.focus()
          setOpen(true)
        }}
      >
        <Icon name="menu" size={24} />
      </button>
      <dialog
        ref={dialog}
        id="mobile-menu"
        className={s.drawer}
        aria-label="Site navigation"
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        onClose={() => {
          setOpen(false)
          setSection(null)
          lastSection.current = null
        }}
      >
        <div className={s.drawerInner}>
          <div className={s.drawerTop}>
            <EmergencyLink />
            <button
              className={s.toggle}
              ref={dismiss}
              aria-label="Close menu"
              type="button"
              onClick={close}
            >
              <Icon name="close" size={23} />
            </button>
          </div>
          <div className={s.scroll} ref={scroll}>
            {section ? (
              <>
                <button type="button" className={s.back} onClick={() => setSection(null)}>
                  <Icon name="back" />
                  Main menu
                </button>
                <nav aria-label={section.label}>
                  <h2>{section.label}</h2>
                  <NavContent item={section} path={path} mobile onNavigate={close} />
                </nav>
              </>
            ) : (
              <>
                <button
                  className={s.find}
                  type="button"
                  onClick={() => {
                    close()
                    onSearch()
                  }}
                >
                  <SearchIcon />
                  Search brands, models, services…
                </button>
                <nav aria-label="Primary">
                  {navigation.header.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={s.row}
                      data-current={inSection(item, path)}
                      id={'mobile-' + item.id}
                      onClick={() => setSection(item)}
                    >
                      {item.label}
                      <Icon name="next" />
                    </button>
                  ))}
                </nav>
                <Shortcuts path={path} onNavigate={close} />
              </>
            )}
          </div>
          <div className={s.drawerBottom}>
            <PhoneLink role="main">
              <Icon name="phone" />
              Call
            </PhoneLink>
            <a href={'sms:' + phone('chicago').number}>
              <Icon name="text" />
              Text
            </a>
            <Quote mobile onNavigate={close} />
          </div>
        </div>
      </dialog>
    </>
  )
}
