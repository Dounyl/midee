import { afterEach, describe, expect, it } from 'vitest'
import { createPlayAlongSummary } from './PlayAlongSummary'

describe('PlayAlongSummary', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('hides evaluation metrics for guided practice runs', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    createPlayAlongSummary({
      onContinuePractice: () => {},
      onCancel: () => {},
    }).show(
      host,
      {
        exerciseId: 'play-along',
        duration_s: 12,
        accuracy: 0.85,
        xp: 10,
        weakSpots: [],
        completed: true,
      },
      {
        streakExtended: false,
        xpGained: 10,
      },
      {
        kind: 'play-along',
        completionTarget: 'song-end',
        guidedMode: 'practice',
        perfect: 8,
        good: 2,
        errors: 1,
        heldTicks: 0,
        cleanPasses: 0,
        loopRegion: null,
      },
    )

    expect(host.textContent).not.toContain('accuracy')
    expect(host.textContent).not.toContain('hits')
    expect(host.textContent).not.toContain('xp')
    expect(host.textContent).not.toContain('Piece complete')
    expect(host.textContent).not.toContain('Playback finished')
    expect(host.textContent).toContain('Back to list')
    expect(host.textContent).toContain('Replay')
  })
})
