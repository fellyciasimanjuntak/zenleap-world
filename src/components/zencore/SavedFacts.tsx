// changed by Cursor: Profile Saved Facts browser with filter/search
import { useMemo, useState } from 'react'
import { Bookmark } from './StudyArt'
import { getFact } from '../../data/zencore/feed'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { FunFactCard } from './FunFactCard'

export function SavedFacts({
  savedFactIds,
  onToggleSave,
  focusFactId,
}: {
  savedFactIds: string[]
  onToggleSave: (factId: string) => void
  focusFactId?: string | null
}) {
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState<SubjectId | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(focusFactId ?? null)

  const items = useMemo(() => {
    return savedFactIds
      .map(id => getFact(id))
      .filter((f): f is NonNullable<typeof f> => Boolean(f))
      .filter(f => (subject === 'all' ? true : f.subject === subject))
      .filter(f => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return (
          f.headline.toLowerCase().includes(q) ||
          f.body.toLowerCase().includes(q) ||
          f.topic.toLowerCase().includes(q) ||
          f.source.toLowerCase().includes(q)
        )
      })
  }, [savedFactIds, subject, query])

  const openFact = openId ? getFact(openId) : null

  return (
    <section className="zc-saved-facts">
      <header className="zc-page-header zc-page-header--compact">
        <h2>Fakta tersimpan</h2>
        <p className="zc-muted">{savedFactIds.length} fakta</p>
      </header>

      {savedFactIds.length > 0 && <div className="zc-saved-controls">
        <input
          type="search"
          placeholder="Cari fakta"
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="Cari fakta"
        />
        <select
          value={subject}
          onChange={e => setSubject(e.target.value as SubjectId | 'all')}
          aria-label="Filter pelajaran"
        >
          <option value="all">Semua pelajaran</option>
          {subjectTabs
            .filter(t => t.id !== 'for-you')
            .map(t => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
        </select>
      </div>}

      {openFact && (
        <div className="zc-saved-open">
          <FunFactCard
            fact={openFact}
            saved={savedFactIds.includes(openFact.id)}
            onToggleSave={() => onToggleSave(openFact.id)}
            index={0}
            total={1}
          />
          <button type="button" className="zc-btn zc-btn--ghost" onClick={() => setOpenId(null)}>
            Tutup
          </button>
        </div>
      )}

      <ul className="zc-saved-list">
        {items.map(fact => (
          <li key={fact.id}>
            <button type="button" className="zc-saved-row" onClick={() => setOpenId(fact.id)}>
              <strong>{fact.headline}</strong>
              <span>
                {fact.subject.replace(/-/g, ' ')} · {fact.topic}
              </span>
            </button>
            <button
              type="button"
              className="zc-bookmark is-saved"
              aria-label="Hapus dari simpanan"
              onClick={() => onToggleSave(fact.id)}
            >
              <Bookmark saved />
            </button>
          </li>
        ))}
        {!items.length && <li className="zc-empty">{savedFactIds.length ? 'Tidak ada hasil yang cocok.' : 'Simpan fakta dari beranda untuk dibaca lagi di sini.'}</li>}
      </ul>

    </section>
  )
}
