// changed by Cursor: End-session uses same NAILED IT celebration, then back to questions
import { CheckpointResult } from './CheckpointResult'
import { isVisibleReward, useZenCore } from '../../store/zencoreStore'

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
  const checkpoint = useZenCore(s => s.checkpoint)
  const hasRewards = useZenCore(s => s.pendingRewards.some(isVisibleReward))
  const combo = checkpoint?.combo ?? Math.max(streak, session.highestCombo, 0)
  const xp = checkpoint?.xp ?? session.xpEarned

  return <CheckpointResult combo={combo} xp={xp} hasRewards={hasRewards} onNext={onContinue} />
}
