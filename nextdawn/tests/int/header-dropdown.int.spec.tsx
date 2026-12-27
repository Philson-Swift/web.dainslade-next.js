import React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HeaderNav } from '@/Header/Nav'
import type { Header } from '@/payload-types'

vi.mock('@/components/Link', () => ({
  CMSLink: ({
    label,
    url,
    className,
  }: {
    label?: string | null
    url?: string | null
    className?: string
  }) => (
    <a href={url ?? undefined} className={className}>
      {label}
    </a>
  ),
}))

afterEach(cleanup)

const dropdownHeader: Header = {
  id: 'header',
  navItems: [
    {
      id: 'services',
      hasDropdown: true,
      link: { type: 'custom', url: '/services', label: 'Services' },
      dropdownItems: [
        {
          id: 'consulting',
          link: { type: 'custom', url: '/services/consulting', label: 'Consulting' },
        },
      ],
    },
  ],
}

describe('HeaderNav dropdowns', () => {
  it('opens a dropdown with the parent destination and configured links', () => {
    render(<HeaderNav data={dropdownHeader} />)

    const trigger = screen.getByRole('button', { name: 'Services' })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('link', { name: 'View Services' })).toBeNull()

    fireEvent.click(trigger)

    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'View Services' }).getAttribute('href')).toBe('/services')
    expect(screen.getByRole('link', { name: 'Consulting' }).getAttribute('href')).toBe(
      '/services/consulting',
    )
    const submenu = screen.getByRole('list', { name: 'Services submenu' })
    expect(submenu.className).toContain('w-max')
    expect(submenu.parentElement?.parentElement?.className).toContain('w-max')
    expect(screen.getByRole('link', { name: 'Consulting' }).className).not.toContain('w-full')
  })

  it('closes after a submenu link is clicked and on Escape', () => {
    render(<HeaderNav data={dropdownHeader} />)
    const trigger = screen.getByRole('button', { name: 'Services' })

    fireEvent.click(trigger)
    const submenu = screen.getByRole('list', { name: 'Services submenu' })
    const transitionContainer = submenu.parentElement?.parentElement
    fireEvent.click(screen.getByRole('link', { name: 'Consulting' }))
    expect(screen.queryByRole('link', { name: 'Consulting' })).toBeNull()
    expect(transitionContainer?.className).toContain('grid-rows-[0fr]')

    fireEvent.click(trigger)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('link', { name: 'Consulting' })).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('keeps regular navigation items as links without dropdown controls', () => {
    render(
      <HeaderNav
        data={{
          id: 'header',
          navItems: [
            {
              id: 'about',
              hasDropdown: false,
              link: { type: 'custom', url: '/about', label: 'About' },
            },
          ],
        }}
      />,
    )

    expect(screen.getByRole('link', { name: 'About' }).getAttribute('href')).toBe('/about')
    expect(screen.queryByRole('button')).toBeNull()
  })
})
