// changed by Cursor: End-session uses same NAILED IT celebration, then back to questions
import { CheckpointResult } from './CheckpointResult'
import { useZenCore } from '../../store/zencoreStore'

export function SessionResult({
  onContinue,
}: {
  onContinue: () => void
  onReviewMistakes?: () => void
  onExploreWorld?: () => void
  onFinish?: () => void
}) {
  const session = useZenCore(s => s.session)
  const streak = useZenCore(s => s.stats.streak)
  const combo = Math.max(streak, session.highestCombo, 0)
  const xp = session.xpEarned

  return <CheckpointResult combo={combo} xp={xp} onNext={onContinue} />
}
