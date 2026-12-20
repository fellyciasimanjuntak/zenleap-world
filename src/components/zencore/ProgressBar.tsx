type ProgressProps = {
  label: string
  done: number
  total: number
}

// Each segment represents a tenth of the whole, independent of question count.
const colors = [
  '#e53935', '#f26522', '#ff8026', '#f9a825', '#ffb828',
  '#edb522', '#8acd26', '#2cc65c', '#30a653', '#218345',
]

export function ProgressBar({ label, done, total }: ProgressProps) {
  if (!total) return null
  const filled = done / total * colors.length
  return (
    <span className="zc-progress" role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuenow={done} aria-valuemax={total} aria-valuetext={`${done} dari ${total} soal dijawab`}>
      {colors.map((color, index) => {
        const fraction = Math.min(1, Math.max(0, filled - index))
        return (
          <span key={color}>
            <i style={{ width: `${fraction * 100}%`, backgroundColor: color }} />
          </span>
        )
      })}
    </span>
  )
}
