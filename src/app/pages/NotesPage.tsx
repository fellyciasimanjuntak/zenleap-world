// changed by Cursor: Notes/reading page matching ZenLEAP retail note chrome
import practiceMock from '../../data/zencore/practiceMock.json'
import { COURSE_COPY, type AppView } from '../nav'

export function NotesPage({
  courseId,
  onNavigate,
  onClose,
}: {
  courseId: string
  onNavigate: (view: AppView) => void
  onClose: () => void
}) {
  const copy = COURSE_COPY[courseId]
  const note = practiceMock.notes.find(n => n.subjectId === courseId) ?? practiceMock.notes[0]
  const raw = note?.html || note?.content || ''
  const fallbackHtml = `
    <h2>Inti singkat</h2>
    <p>Garis bilangan membantu melihat bilangan sebagai posisi, dan penjumlahan sebagai perpindahan di sepanjang garis itu.</p>
    <h2>1) Apa arti titik, selang, dan strip jumlah</h2>
    <p>Titik menandai sebuah bilangan. Selang antar titik menunjukkan jarak. Strip jumlah menggambarkan panjang perpindahan dari bilangan awal ke hasil.</p>
  `
  const title = courseId === 'penalaran-matematis'
    ? 'Garis bilangan: lihat bilangan sebagai posisi, penjumlahan sebagai perpindahan (contoh 8 + 3)'
    : (note?.title ?? copy?.title)
  const html = courseId === 'penalaran-matematis' && (!raw || String(raw).includes('FAKE for zencore'))
    ? fallbackHtml
    : (raw || '<p>Notes belum tersedia.</p>')

  return (
    <div className="zl-focus zl-notes-page">
      <header className="zl-focus-head">
        <div className="zl-focus-brand">
          <div className="zl-logo">Zen<span>LEAP</span></div>
          <span className="zl-focus-meta">BACAAN 3 MENIT</span>
          <button type="button" className="zl-report">⚑ Laporkan Bacaan</button>
        </div>
        <button type="button" className="zl-focus-x" onClick={onClose} aria-label="Tutup">×</button>
      </header>

      <article className="zl-notes-article">
        <h1>{title}</h1>
        <div className="zl-notes-html" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="zl-notes-cta">
          <button type="button" className="zl-btn zl-btn-primary" onClick={() => onNavigate({ name: 'practice', courseId })}>
            Lanjut ke practice
          </button>
        </div>
      </article>
    </div>
  )
}
