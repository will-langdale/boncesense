const faces = {
  smile: 'M44 101Q110 127 175 92Q134 158 44 101Z',
  smug: 'M45 101Q129 126 173 92Q123 145 45 101Z',
  cheer: 'M43 96Q97 114 176 92C149 159 78 154 43 96Z',
  streak: 'M43 97Q110 84 179 94C163 158 66 164 43 97Z',
  pass: 'M64 116Q110 100 153 116L131 119Z',
  sweat: 'M68 113l13 -6 12 9 14 -8 15 7 13 -10 14 6',
  panic: 'M65 135C57 77 157 77 153 136Q110 125 65 135Z',
  flat: 'M58 112h95',
  best: 'M37 93Q109 119 181 86C161 162 61 174 37 93Z',
}
export type Mood = keyof typeof faces
export const moods = Object.keys(faces) as Mood[]

// Inline SVG references resolve across the entire document, including hidden dialogs.
let nextMouth = 0

export function bonce(mood: Mood) {
  const mouth = `bonce-mouth-${++nextMouth}`
  const head = 'M31 75C8 17 80 -10 98 43Q110 41 122 43C148 -13 214 24 189 76C237 128 182 153 110 153C35 153 -16 125 31 75Z'
  const cap = 'M52 31Q69 -13 131 -5Q165 -1 178 37L163 38Q122 20 75 44L50 48Q-2 53 -7 37Q20 32 52 31Z'
  const worried = mood === 'sweat' || mood === 'panic'
  const cool = mood === 'smile' || mood === 'smug'
  const eye = (x: number, direction: number) => {
    const pupil = mood === 'streak' ? '<path fill="#ffea30" d="M0 -24 7 -8 24 -7 11 5 15 22 0 13 -15 22 -11 5 -24 -7 -7 -8Z"/>'
      : mood === 'flat' ? '<path d="M-11 -11 11 11M10 -13 -11 13"/>'
      : mood === 'cheer' || mood === 'best' ? '<path d="M-17 -10 13 2 -17 11" fill="none" stroke-width="8"/>'
      : `<g class="pupil" style="--direction:${direction}" transform="translate(${cool ? -7 * direction : 4} ${mood === 'pass' ? -12 : 4}) scale(${worried ? .47 : 1})"><circle r="12"/><circle cx="3" cy="4" r="3" stroke="none" fill="white"/></g>`
    return `<g transform="translate(${x} 58) scale(${direction} 1)">
      <circle r="31" fill="#fffee5"/>${pupil}
      ${cool ? `<g transform="rotate(${direction === 1 ? 16 : -8})"><path fill="#88e91a" d="M-33 1a33 32 0 0 1 66 0Z"/><path d="M-17 -9Q-7 -13 9 -10" stroke-width="3" fill="none"/></g>` : ''}
      ${mood === 'pass' ? '<path fill="#8fed23" d="M-31 1a31 31 0 0 0 62 0Z"/>' : ''}
      ${worried ? '<path fill="#67edff" d="M-38 -7q-26 35 -6 35t6 -35Z"/>' : ''}
    </g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mood === 'best' ? '-55 -48 322 224' : '-19 -20 250 196'}" width="500" height="392">
    <g stroke="#100c17" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="${mood === 'flat' ? 'translate(0 94) scale(1 .42)' : ''}">
      ${mood === 'best' ? `<path fill="#acff25" d="M33 127Q-2 116 -18 86L-33 78Q-48 74 -39 62L-31 65 -41 49Q-44 38 -33 39L-20 58 -22 39Q-18 26 -10 39L-4 60Q3 48 10 56L6 80Q17 99 48 104ZM187 125Q219 115 233 84L251 72Q263 65 255 57L247 61 257 44Q261 33 250 35L236 54 238 35Q234 22 226 35L219 58Q211 47 205 54L209 79Q200 99 171 104Z"/>
        <path fill="#ffea30" d="M4 6 11 -10 18 6 35 11 18 17 12 34 5 17 -12 11ZM205 -12 211 -30 218 -12 235 -6 219 0 212 17 205 0 190 -6Z"/>` : ''}
      <g stroke="#fffbee" stroke-width="18"><path d="${head}"/><path d="${cap}"/></g>
      <path d="${head}" fill="#acff25"/>
      <path fill="#39c44b" stroke="none" d="M19 95C16 146 196 151 201 95Q215 150 110 150Q4 145 19 95"/>
      <path fill="#e3ff85" stroke="none" d="M45 118 Q111 91 178 118Q172 149 110 150Q47 149 45 118"/>
      <path d="${cap}" fill="#ff3859"/>
      <path d="M-5 38Q32 34 70 33L62 44Q7 55 -5 38ZM88 26Q108 -5 135 22Z" fill="#100c17"/>
      <path d="M60 33Q110 10 168 27L169 39Q106 26 66 44Z" fill="#ff405f" stroke-width="4"/>
      <path d="M78 32L125 25" stroke-dasharray="1 8" stroke-width="4"/>
      <path d="M71 19Q79 1 111 -4M140 3L145 10" fill="none" stroke-width="3"/>
      ${eye(64,1)}${eye(156,-1)}
      <path d="M104 81l-2 -3m14 3 3 -3M26 88l9 9m-9 0 10 -11M186 87l6 2" stroke-width="4"/>
      <path d="M164 25Q178 25 174 40M175 29Q188 33 182 45" stroke-width="7" fill="none"/>
      <path d="M164 25Q178 25 174 40M175 29Q188 33 182 45" stroke-width="3" stroke="#fff" fill="none"/>
      <clipPath id="${mouth}"><path d="${faces[mood]}"/></clipPath>
      <g clip-path="url(#${mouth})"><rect width="220" height="155" fill="#210e20"/>
        <path fill="#ff467e" d="M61 144Q75 117 106 123Q141 110 156 146V160H61Z" stroke-width="3"/>
        ${mood === 'panic' ? '' : '<path fill="white" stroke-width="3" d="M58 87V108Q105 135 163 106V82Z"/><path d="M124 101L125 119L143 114L141 100" fill="#ffda23" stroke-width="3"/>'}
      </g>
      <path fill="none" d="${faces[mood]}"/>
      <path fill="none" stroke-width="4" d="M167 90q8 -2 11 6M47 97l-6 8"/>
      <path d="M68 128c-13 19 10 23 13 6" fill="none" stroke-width="8"/>
      <path d="M68 128c-13 19 10 23 13 6" fill="none" stroke-width="3" stroke="#ddd"/>
      ${mood === 'best' ? '<ellipse cx="110" cy="-5" rx="56" ry="10" fill="none" stroke="#ffdb22" stroke-width="8"/>' : ''}
    </g></svg>`
}
