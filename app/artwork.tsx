import type { Design } from './model'

const series = (n:number) => Array.from({length:n},(_,i)=>i)
const drawings = {
  orbit: <>
    {series(9).map(i=><ellipse key={i} cx="50" cy="50" rx="43" ry="21" transform={`rotate(${20*i} 50 50)`} />)}
    <circle cx="50" cy="50" r="12" className="secondary"/>
  </>,
  leaf: <>
    <path d="M14 94 Q55 64 79 9 M31 80 Q4 47 79 9 Q87 75 31 80Z"/>
    {series(6).map(i=><path key={i} className="secondary" d={`M${26+i*7} ${69-i*8} q0 -14 ${4+i*1.6} -20 M${34+i*7} ${76-i*9} q14 -1 22 -9`}/>)}
  </>,
  filigree: <>
    <path d="M0 50 H28 C36 50 39 33 31 38 S38 60 50 50 S69 35 71 44 S65 55 62 50 H100 M0 55 H23 M77 45 H100"/>
    <path className="secondary" d="M50 37 Q53 46 61 50 Q53 54 50 63 Q47 54 39 50 Q47 46 50 37Z"/>
  </>,
  wave: <>{series(9).map(i=><path key={i} d={`M1 ${48+i*1.6} C30 ${12+i*6} 65 ${89-i*6} 99 ${46+i*.75}`} />)}</>,
  grid: <>{series(5).map(i=><path key={i} d={`M${11+i*13} 75 l24 -50 M11 ${75-i*12.5} h76`} />)}</>,
  peak: <>
    <circle className="secondary" cx="61" cy="36" r="19"/>
    <path d="M3 73 L36 23 66 71 M18 72 L36 42 58 73 M54 52 L70 30 97 73 H3 M27 37 L36 41 41 33 M5 79 H82 M19 85 H95"/>
    {series(5).map(i=><path key={i} d={`M${40+i*4} ${34+i*6} l-1 8`}/>)}
  </>,
  sun: <>
    <path d="M4 69 H96 M18 75 H82 M34 81 H66 M27 69 A23 23 0 0 1 73 69"/>
    {series(17).map(i=><path key={i} d={`M50 40 V${i%2?27:22}`} transform={`rotate(${i*10-80} 50 69)`} />)}
  </>,
  shell: <>
    <path d="M95 65 C95 -9 8 -9 8 52 C8 98 70 98 70 57 C70 26 26 26 26 54 C26 75 56 75 56 55 C56 43 39 43 39 55 Q39 61 45 60"/>
    {series(14).map(i=><path key={i} transform={`rotate(${i*15} 48 53) scale(1)`} d={`M48 ${13+i*.6} Q${68-i} 23 48 ${32+i*.75}`} />)}
  </>,
  lotus: <>
    {[0,-27,27,-54,54].map(i=><path key={i} transform={`rotate(${i} 50 78)`} d="M50 78 Q22 46 50 13 Q78 46 50 78Z"/>)}
    <path className="secondary" d="M3 78 Q17 62 50 78 Q83 62 97 78 Q76 91 50 78 Q24 91 3 78Z"/>
  </>,
  stars: <>
    <circle cx="50" cy="50" r="40" strokeDasharray="1.8 4"/>
    <path d="M10 55 L29 33 54 47 75 19 M54 47 L68 71 34 85" className="secondary"/>
    {[[10,55],[29,33],[54,47],[75,19],[68,71],[34,85]].map(([x,y])=><path key={x} d={`M${x} ${y-6} q1 5 5 6 q-4 1 -5 6 q-1 -5 -5 -6 q4 -1 5 -6Z`}/>)}
  </>
} satisfies Record<Design['motif'],React.ReactNode>

export function Artwork({motif}:{motif:Design['motif']}) {
  const wide=motif==='wave'||motif==='filigree'
  return <svg viewBox={wide?'0 34 100 32':'0 0 100 100'} className={'art '+motif} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round" strokeLinecap="round">
    {drawings[motif]}
  </svg>
}
