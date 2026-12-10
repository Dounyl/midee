import { createSignal, onCleanup, onMount } from 'solid-js'
import { createMountHandle } from '@/features/learn/ui/mountComponent'
import { t } from '@/i18n'
import styles from './PlayAlongStartCountdown.module.css'

export interface PlayAlongStartCountdownOptions {
  seconds?: number
  onComplete: () => void
}

interface ViewProps extends PlayAlongStartCountdownOptions {
  onDismiss: () => void
}

function PlayAlongStartCountdownView(props: ViewProps) {
  const totalSeconds = props.seconds ?? 5
  const [secondsLeft, setSecondsLeft] = createSignal(totalSeconds)
  let completed = false

  const finish = () => {
    if (completed) return
    completed = true
    props.onDismiss()
    props.onComplete()
  }

  onMount(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          queueMicrotask(finish)
          return 0
        }
        return current - 1
      })
    }, 1000)
    onCleanup(() => window.clearInterval(timer))
  })

  return (
    <div class={styles.overlay}>
      <section class={styles.card} role="status" aria-live="assertive">
        <p class={styles.kicker}>{t('learn.pa.modePracticeLabel')}</p>
        <div class={styles.seconds}>{secondsLeft()}</div>
        <p class={styles.body}>{t('learn.pa.startCountdownBody', { seconds: secondsLeft() })}</p>
      </section>
    </div>
  )
}

export function createPlayAlongStartCountdown(opts: PlayAlongStartCountdownOptions) {
  const handle = createMountHandle(PlayAlongStartCountdownView)

  return {
    show(host: HTMLElement): void {
      handle.mount(host, {
        ...opts,
        onDismiss: () => handle.unmount(),
      })
    },
    dismiss(): void {
      handle.unmount()
    },
  }
}
