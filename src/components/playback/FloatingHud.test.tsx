import { render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FloatingHud } from './FloatingHud'

vi.mock('@/components/common/icons', () => ({
  icons: {
    grip: () => '<svg></svg>',
    pin: () => '<svg></svg>',
  },
}))

vi.mock('@/i18n', () => ({
  t: (key: string) => key,
}))

function pointerEvent(type: string, init: Record<string, unknown> = {}): Event {
  const event =
    typeof window.PointerEvent === 'function'
      ? new window.PointerEvent(type, { bubbles: true, cancelable: true })
      : new Event(type, { bubbles: true, cancelable: true })
  return Object.assign(event, {
    clientX: 20,
    clientY: 20,
    pointerId: 1,
    ...init,
  })
}

describe('FloatingHud', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    localStorage.clear()
  })

  it('starts dragging when the handle region is pressed', () => {
    const result = render(() => (
      <FloatingHud storageKey="test.hud">
        <div>content</div>
      </FloatingHud>
    ))

    const root = document.querySelector('.float-hud') as HTMLDivElement | null
    const handle = document.querySelector('.float-hud__handle') as HTMLDivElement | null

    expect(root).not.toBeNull()
    expect(handle).not.toBeNull()

    handle!.dispatchEvent(pointerEvent('pointerdown'))

    expect(root?.classList.contains('float-hud--dragging')).toBe(true)

    document.dispatchEvent(pointerEvent('pointerup'))

    expect(root?.classList.contains('float-hud--dragging')).toBe(false)

    result.unmount()
  })

  it('does not start dragging when the pin button is pressed', () => {
    const result = render(() => (
      <FloatingHud storageKey="test.hud">
        <div>content</div>
      </FloatingHud>
    ))

    const root = document.querySelector('.float-hud') as HTMLDivElement | null
    const pinButton = document.querySelector('.float-hud__pin') as HTMLButtonElement | null

    expect(root).not.toBeNull()
    expect(pinButton).not.toBeNull()

    pinButton!.dispatchEvent(pointerEvent('pointerdown'))

    expect(root?.classList.contains('float-hud--dragging')).toBe(false)

    result.unmount()
  })
})
