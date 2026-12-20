import { useLayoutEffect, useRef } from 'react'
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
  const selected = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    selected.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [active])
  return (
    <div className="zc-subject-tabs" role="tablist" aria-label="Mata pelajaran">
      {subjectTabs.map(tab => (
        <button
          key={tab.id}
          ref={active === tab.id ? selected : null}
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
