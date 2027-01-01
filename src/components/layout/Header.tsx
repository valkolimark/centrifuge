'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { navigation, type NavItem } from '@/lib/site'
import { SearchBox } from '@/components/search/SearchBox'
import { EmergencyBar } from './EmergencyBar'
import { MobileMenu } from './MobileMenu'
import { Icon, inSection, NavContent, Quote } from './NavContent'
import s from './header.module.css'

type Section = NavItem['id']

export function Header() {
  const path = usePathname()
  const [open, setOpen] = useState<Section | null>(null)
  const selected = useRef<Section | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const nav = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)

  const close = useCallback(() => {
    window.clearTimeout(timer.current)
    selected.current = null
    setOpen(null)
  }, [])

  useEffect(() => {
    close()
    function outside(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) close()
    }
    const desktop = window.matchMedia('(min-width:1024px)')
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.clearTimeout(timer.current)
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [close, path])

  useEffect(() => {
    if (!open) return
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (nav.current?.contains(document.activeElement)) {
        nav.current
          .querySelector<HTMLButtonElement>('button[aria-expanded="true"]')
          ?.focus()
      }
      close()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open, close])

  // Hover previews the menu. The first click keeps that preview open.
  function activate(id: Section) {
    window.clearTimeout(timer.current)
    if (selected.current === id) return close()
    selected.current = id
    setOpen(id)
  }

  return (
    <header className={s.header}>
      <EmergencyBar path={path} />
      <div className={s.shell + ' ' + s.main}>
        <Link href="/" prefetch={false} className={s.logo} aria-label="Centrifuge World — home">
          <Image
            src="/logo/cw-logo-black.webp"
            alt="Centrifuge World"
            width={300}
            height={100}
            sizes="(max-width: 720px) 135px, 176px"
            priority
          />
        </Link>
        <nav
          ref={nav}
          aria-label="Primary"
          className={s.primary}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) close()
          }}
        >
          {navigation.header.map((item) => {
            const active = open === item.id
            const panel = 'nav-' + item.id
            return (
              <div
                key={item.id}
                className={item.type === 'dropdown' ? s.short : s.wide}
                onPointerEnter={(e) => {
                  if (
                    e.pointerType !== 'mouse' ||
                    search.current?.getAttribute('aria-expanded') === 'true'
                  )
                    return
                  window.clearTimeout(timer.current)
                  if (active || nav.current?.querySelector('[role="group"]:focus-within'))
                    return
                  timer.current = window.setTimeout(() => {
                    selected.current = null
                    setOpen(item.id)
                  }, 125)
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'mouse') return
                  window.clearTimeout(timer.current)
                  if (!e.currentTarget.querySelector('[role="group"]:focus-within'))
                    timer.current = window.setTimeout(close, 170)
                }}
              >
                <button
                  type="button"
                  className={s.trigger}
                  aria-expanded={active}
                  aria-controls={panel}
                  data-current={!open && inSection(item, path)}
                  onFocus={() => {
                    if (!active) close()
                  }}
                  onClick={() => activate(item.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowDown') return
                    e.preventDefault()
                    window.clearTimeout(timer.current)
                    selected.current = item.id
                    setOpen(item.id)
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLAnchorElement>('#' + panel + ' a')
                        ?.focus(),
                    )
                  }}
                >
                  {item.label} <Icon name="down" size={14} />
                </button>
                <div
                  id={panel}
                  className={s.panel}
                  role="group"
                  aria-label={item.label}
                  hidden={!active}
                >
                  <NavContent item={item} path={path} onNavigate={close} />
                </div>
              </div>
            )
          })}
        </nav>
        <div className={s.actions}>
          <SearchBox inputRef={search} onOpen={close} />
          <Quote />
          <MobileMenu path={path} onSearch={() => search.current?.focus()} />
        </div>
      </div>
    </header>
  )
}
