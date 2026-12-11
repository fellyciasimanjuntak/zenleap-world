// changed by Cursor: TikTok-style portrait clip on post-answer pages
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { AnswerVideo } from '../../data/zencore/videos'

export function AnswerTikTokVideo({ video }: { video: AnswerVideo }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = stageRef.current
    const el = videoRef.current
    if (!node || !el) return

    const io = new IntersectionObserver(
      entries => {
        const visible = entries.some(e => e.isIntersecting && e.intersectionRatio > 0.55)
        if (visible) {
          void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
        } else {
          el.pause()
          setPlaying(false)
        }
      },
      { threshold: [0.55] },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [video.src])

  function togglePlay() {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  function toggleMute(e: MouseEvent) {
    e.stopPropagation()
    const el = videoRef.current
    if (!el) return
    el.muted = !el.muted
    setMuted(el.muted)
  }

  return (
    <div className="zc-tiktok" ref={stageRef}>
      <p className="zc-tiktok__eyebrow">Clip · {video.caption}</p>
      <button
        type="button"
        className="zc-tiktok__stage"
        onClick={togglePlay}
        aria-label={playing ? 'Pause video' : 'Play video'}
      >
        <video
          ref={videoRef}
          className="zc-tiktok__video"
          src={video.src}
          playsInline
          loop
          muted={muted}
          preload="metadata"
          onTimeUpdate={e => {
            const t = e.currentTarget
            if (!t.duration) return
            setProgress(t.currentTime / t.duration)
          }}
        />
        <div className="zc-tiktok__gradient" aria-hidden="true" />
        <div className="zc-tiktok__caption">
          <strong>{video.title}</strong>
          <span>{video.lessonHint}</span>
        </div>
        {!playing && (
          <span className="zc-tiktok__play" aria-hidden="true">
            ▶
          </span>
        )}
        <span
          className="zc-tiktok__progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
      </button>
      <div className="zc-tiktok__actions">
        <button type="button" className="zc-btn zc-btn--ghost" onClick={toggleMute}>
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <span className="zc-muted">Tap video to play / pause</span>
      </div>
    </div>
  )
}
