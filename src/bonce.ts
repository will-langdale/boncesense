const faces = {
  smile: 'M60 101 Q109 117 160 98 C153 157 71 158 60 101Z',
  smug: 'M67 107 Q104 131 154 99',
  cheer: 'M55 99 Q110 79 165 99 C159 163 60 163 55 99Z',
  streak: 'M52 95 Q111 81 168 95 C170 169 52 169 52 95Z',
  pass: 'M77 124 Q110 95 144 124',
  sweat: 'M68 113 l13 -6 12 9 14 -8 15 7 13 -10 14 6',
  panic: 'M75 136 C62 74 158 74 145 136 Q110 125 75 136Z',
  flat: 'M70 115 h80',
  best: 'M55 99 Q110 79 165 99 C159 163 60 163 55 99Z',
}
export type Mood = keyof typeof faces
export const moods = Object.keys(faces) as Mood[]

// Each face uses the same die-cut outline so swapping expressions keeps Bonce in place.
export function bonce(mood: Mood) {
  const head = 'M31 75 C8 17 80 -10 98 43 Q110 41 122 43 C148 -13 214 24 189 76 C237 128 182 161 110 161 C35 161 -16 125 31 75Z'
  const worried = mood === 'sweat' || mood === 'panic'
  const eye = (x: number, direction: number) => {
    const pupil = mood === 'streak' ? '<path fill="#ffea30" d="M0 -24 7 -8 24 -7 11 5 15 22 0 13 -15 22 -11 5 -24 -7 -7 -8Z"/>'
      : mood === 'flat' ? '<path d="M-11 -11 11 11 M-11 11 11 -11"/>'
      : mood === 'cheer' || mood === 'best' ? '<path fill="none" d="M-15 5 Q0 -21 15 5"/>'
      : `<g transform="translate(6 ${mood === 'pass' ? 13 : 3}) scale(${worried ? 0.44 : 1})"><ellipse rx="12" ry="16" fill="#160e25"/><circle cx="-4" cy="-6" r="5" stroke="none" fill="white"/></g>`
    return `<g transform="translate(${x} 56) scale(${direction} 1)">
      <circle r="32" fill="white"/>${pupil}
      ${mood === 'smug' ? '<path fill="#95f537" d="M-32 0a32 32 0 0 1 64 0Z"/>' : ''}
      ${mood === 'pass' ? '<path fill="#95f537" d="M-32 0a32 32 0 0 1 54 -24Z"/>' : ''}
      ${worried ? '<path fill="#67edff" d="M-37 1q-26 31 -6 31t6 -31Z"/>' : ''}
    </g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 172" width="440" height="344">
    <g stroke="#160e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="${mood === 'flat' ? 'translate(0 94) scale(1 .42)' : ''}">
      <path d="${head}" stroke="white" stroke-width="17"/>
      <path d="${head}" fill="#92f833"/>
      <path fill="#41d747" stroke="none" d="M19 95C16 162 196 165 201 95Q222 155 110 158Q-1 154 19 95"/>
      <path fill="#deff77" stroke="none" d="M52 123 Q111 87 168 123Q172 156 110 157Q47 156 52 123"/>
      ${eye(64,1)}${eye(156,-1)}
      <path d="M104 81l-1 -3m13 3 1 -3" stroke-width="4"/>
      <g fill="#ff7eab" stroke="none"><ellipse cx="42" cy="96" rx="14" ry="8"/><ellipse cx="178" cy="96" rx="14" ry="8"/></g>
      <clipPath id="mouth"><path d="${faces[mood]}"/></clipPath>
      <g clip-path="url(#mouth)"><rect width="220" height="160" fill="#36112d"/>
        <path fill="#ff508d" d="M66 146Q75 116 106 122Q141 110 153 146V160H66Z" stroke-width="3"/>
      </g>
      <path fill="none" d="${faces[mood]}"/>
      ${mood === 'best' ? '<ellipse cx="110" cy="15" rx="50" ry="10" fill="none" stroke="#ffdb22" stroke-width="9"/>' : ''}
    </g></svg>`
}
