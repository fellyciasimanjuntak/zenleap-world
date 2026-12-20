import { useId } from 'react'
import type { CourseSubject } from '../../data/zencore/subcourses'

// The folds and flight path echo the paper plane on the home screen.
export function CourseArt({ subject }: { subject: CourseSubject }) {
  const id = useId()
  const paper = `url(#${id}-paper)`
  const foil = `url(#${id}-foil)`
  const seam = '#a51a38'
  const art = {
    matematis: (
      <g transform="rotate(-13 78 55)">
        <path fill={seam} fillRule="evenodd" d="M39 16v76h83L39 16Zm17 37v24h27Z" />
        <path fill={paper} fillRule="evenodd" d="M39 11v76h83L39 11Zm17 37v24h27Z" />
        <path fill={foil} d="M39 11v76l17-15V48Z" />
        <path d="M60 87v-7m9 7v-4m9 4v-7m9 7v-4m9 4v-7" stroke={seam} strokeWidth="2"/>
        <path d="M72 21h22M83 10v22" stroke="#ff7469" strokeWidth="5" />
      </g>
    ),
    'verbal-logika': (
      <g transform="rotate(-8 83 50)">
        <path d="M66 37h58v40h-10v14L94 77H66Z" fill={foil}/>
        <path d="M66 37h45L66 73Z" fill={seam}/>
        <path d="M34 17h71v44H66L45 76V61H34Z" fill={paper}/>
        <path d="M45 61h21L45 76Z" fill="#ff9c8e"/>
        <path d="M49 33h40M49 44h26" stroke={seam} strokeWidth="4" strokeLinecap="round"/>
      </g>
    ),
    'penalaran-realita': (
      <g transform="translate(80 52)">
        <circle r="39" stroke={paper} strokeWidth="5" />
        <circle r="32" stroke="#ffb4a4" strokeWidth="3" strokeDasharray="1.5 6.88"/>
        <path d="M-46 0H46M0-46V46" stroke="#f7e4dc" opacity=".45" />
        <g transform="rotate(34)">
          <path d="M0-47 13 0 0 47-13 0Z" fill={paper} />
          <path d="M0-47 13 0h-26Z" fill={foil} />
          <path d="M0-47 13 0H0Z" fill={seam}/>
          <path d="M0 47-13 0H0Z" fill="#ffb6a4"/>
        </g>
        <circle r="5" fill="#0e223e" stroke="white" strokeWidth="2"/>
      </g>
    ),
    'pengetahuan-umum': (
      <g transform="translate(78 52) rotate(-21)">
        <circle r="37" fill={paper}/>
        <path d="M-34-13Q-5-2 34-13M-34 13Q-5 24 34 13M0-37V37" stroke="#d9827f" fill="none" strokeWidth="1.6"/>
        <ellipse rx="19" ry="37" stroke="#d9827f" strokeWidth="1.6" fill="none"/>
        <path d="M-38-6C-82 5-30 9 0 9S82 5 38-6C72-4 70 16 0 16S-72-4-38-6Z" fill={foil}/>
        <circle cx="49" cy="8" r="5" fill="#ff9072"/>
      </g>
    ),
    english: (
      <g transform="rotate(-11 78 54)">
        <path d="M32 27 78 38 125 27V81L78 92 32 80Z" fill={foil}/>
        <path d="M78 38v54L32 80V27Z" fill={seam}/>
        <path d="M38 18Q65 18 78 33Q95 18 119 18V72Q96 72 78 85Q61 72 38 72Z" fill={paper}/>
        <path d="M78 33Q94 18 119 18L78 85Z" fill="#ffbaaa"/>
        <path d="M49 60 57 36 66 64M52 53l11 2" stroke={seam} strokeWidth="4" fill="none" strokeLinejoin="round"/>
        <path d="M94 24 104 20V53L99 49 94 57Z" fill={foil}/>
      </g>
    ),
  }
  return (
    <svg className="zc-course-art" viewBox="0 0 144 104" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-paper'} x2=".7" y2="1">
          <stop stopColor="#fff"/><stop offset=".6" stopColor="#fff4ec"/><stop offset="1" stopColor="#ffa799"/>
        </linearGradient>
        <linearGradient id={id + '-foil'} x2="1" y2="1">
          <stop stopColor="#ff9a76"/><stop offset=".6" stopColor="#ff4652"/><stop offset="1" stopColor="#be1233"/>
        </linearGradient>
      </defs>
      <path d="M-5 89C39 90 53 1 154 11" stroke="#ffdbcf" strokeDasharray="3 4" opacity=".6"/>
      <path d="M20 106Q101 95 147 48M55 106Q106 97 147 57" stroke="#ff7c76" opacity=".5"/>
      <path d="M73 108Q118 97 147 64V108Z" fill={foil}/>
      {art[subject]}
    </svg>
  )
}
