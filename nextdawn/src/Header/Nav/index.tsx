'use client'

import React, { useEffect, useRef, useState } from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'

export const HeaderNav: React.FC<{ data: HeaderType }> = ({ data }) => {
  const navItems = data?.navItems || []
  const [openItem, setOpenItem] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (openItem === null) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenItem(null)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenItem(null)
        document.getElementById(`header-nav-trigger-${openItem}`)?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openItem])

  return (
    <nav ref={navRef} aria-label="Main navigation" className="flex items-center gap-3">
      {navItems.map((item, i) => {
        const { link, dropdownItems, hasDropdown } = item
        const itemId = item.id || `item-${i}`
        const triggerId = `header-nav-trigger-${itemId}`
        const menuId = `header-nav-menu-${itemId}`
        const hasMenu = Boolean(hasDropdown && dropdownItems?.length)

        if (!hasMenu) {
          return <CMSLink key={itemId} {...link} appearance="link" />
        }

        const isOpen = openItem === itemId

        return (
          <div key={itemId} className="relative">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={menuId}
              onClick={() => setOpenItem(isOpen ? null : itemId)}
              className="flex items-center gap-1 text-primary hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {link.label}
              {/* <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              /> */}
            </button>
            <div
              aria-hidden={!isOpen}
              inert={!isOpen}
              className={`absolute left-0 top-full z-50 mt-2 grid w-max max-w-[calc(100vw-2rem)] transition-[grid-template-rows,opacity,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                isOpen
                  ? 'grid-rows-[1fr] translate-y-0 opacity-100'
                  : 'pointer-events-none grid-rows-[0fr] -translate-y-1 opacity-0'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <ul
                  id={menuId}
                  aria-label={`${link.label} submenu`}
                  className="w-max max-w-full rounded-md border border-border bg-background p-2 text-foreground shadow-lg"
                  onClick={() => setOpenItem(null)}
                >
                  <li>
                    <CMSLink
                      {...link}
                      label={`View ${link.label}`}
                      appearance="link"
                      className="block rounded px-3 py-2 text-left hover:bg-accent"
                    />
                  </li>
                  {dropdownItems?.map(({ link: dropdownLink }, dropdownIndex) => (
                    <li key={dropdownIndex}>
                      <CMSLink
                        {...dropdownLink}
                        appearance="link"
                        className="block rounded px-3 py-2 text-left hover:bg-accent"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )
      })}
      <Link href="/search">
        <span className="sr-only">Search</span>
        <SearchIcon className="w-5 text-primary" />
      </Link>
    </nav>
  )
}
