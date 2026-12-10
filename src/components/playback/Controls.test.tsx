import { afterEach, describe, expect, it, vi } from 'vitest'
import { createControls } from '@/components/playback/Controls'
import type { AppActions } from '@/stores/app/AppCtx'
import { createAppStore } from '@/stores/app/state'
import { syncCurrentRoute } from '@/stores/routing/routerBridge'
import { fakeClock } from '@/test/fakeClock'
import type { AppServices } from '@/types/app/AppServices'
import type { MidiFile } from '@/types/midi/types'

const wireScoreDragSeekMock = vi.fn()

vi.mock('@/components/playback/wireScoreDragSeek', () => ({
  wireScoreDragSeek: (...args: unknown[]) => wireScoreDragSeekMock(...args),
}))

function fakeMidi(name = 'demo.mid', duration = 12.5): MidiFile {
  return { name, duration, bpm: 120, timeSignature: [4, 4], keySignature: null, tracks: [] }
}

function makeActions(): AppActions {
  return {
    navigation: { toTarget: vi.fn() },
    play: { enter: vi.fn() },
    live: { enter: vi.fn() },
    library: { open: vi.fn() },
    learn: {
      enterHub: vi.fn(async () => {}),
      exitHub: vi.fn(),
      enterExercise: vi.fn(async () => {}),
      exitExercise: vi.fn(),
      enter: vi.fn(),
    },
    session: {
      resetInteractionState: vi.fn(),
      primeInteractiveAudio: vi.fn(),
    },
  }
}

function makeServices(): AppServices {
  const store = createAppStore()
  store.completePlayLoad(fakeMidi())
  const clock = fakeClock()
  return {
    store,
    clock: clock as unknown as AppServices['clock'],
    synth: {} as AppServices['synth'],
    metronome: {} as AppServices['metronome'],
    renderer: {
      canvas: {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }) as DOMRect,
      },
      currentViewport: {
        config: { pixelsPerSecond: 200 },
        rollHeight: 500,
        nowLineY: 500,
      },
    } as AppServices['renderer'],
    input: {} as AppServices['input'],
  }
}

describe('Controls', () => {
  afterEach(() => {
    wireScoreDragSeekMock.mockReset()
    document.body.innerHTML = ''
    window.history.pushState({}, '', '/')
    syncCurrentRoute('/play')
  })

  it('uses the store status as the play/pause source of truth across rapid toggles', () => {
    syncCurrentRoute('/play')
    const services = makeServices()
    const container = document.createElement('div')
    document.body.appendChild(container)

    const controls = createControls(container, {
      services,
      actions: makeActions(),
    })

    const playButton = document.querySelector<HTMLButtonElement>('#hud-play')
    expect(playButton).not.toBeNull()

    playButton!.click()
    expect(services.store.state.status).toBe('playing')
    expect((services.clock as unknown as ReturnType<typeof fakeClock>).play).toHaveBeenCalledOnce()

    playButton!.click()
    expect(services.store.state.status).toBe('paused')
    expect((services.clock as unknown as ReturnType<typeof fakeClock>).pause).toHaveBeenCalledOnce()

    controls.dispose()
  })

  it('wires paused play-page score dragging through the shared seek hook', () => {
    syncCurrentRoute('/play')
    const services = makeServices()
    services.store.setState('status', 'paused')
    const onSeek = vi.fn()
    let dragOptions: Parameters<typeof wireScoreDragSeekMock>[0] | undefined
    wireScoreDragSeekMock.mockImplementation((options) => {
      dragOptions = options
      return () => {}
    })
    const container = document.createElement('div')
    document.body.appendChild(container)

    const controls = createControls(container, {
      services,
      actions: makeActions(),
      onSeek,
    })

    expect(dragOptions?.canSeekFromScoreDrag()).toBe(true)
    dragOptions?.seek(3.25)

    expect((services.clock as unknown as ReturnType<typeof fakeClock>).seek).toHaveBeenCalledWith(
      3.25,
    )
    expect(onSeek).toHaveBeenCalledWith(3.25)

    controls.dispose()
  })
})
