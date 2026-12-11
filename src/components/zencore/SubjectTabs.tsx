// changed by Cursor: horizontal subject tabs for Brain Feed
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'

export function SubjectTabs({
  active,
  onChange,
}: {
  active: SubjectId
  onChange: (id: SubjectId) => void
}) {
  return (
    <div className="zc-subject-tabs" role="tablist" aria-label="Feed subjects">
      {subjectTabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={active === tab.id ? 'is-active' : undefined}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
