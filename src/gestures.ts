import { bonce } from './bonce'

export const gestures = {
  nod: 'Nod forward to accept.',
  pass: 'Throw back to pass.',
  clues: 'Look to your friends for clues.',
  annoyed: 'If you get annoyed, tilt back to pass.',
}

type Gesture = keyof typeof gestures

// Keep the phone and grip attached to the head as it pivots above the collar.
function profile(move: Gesture) {
  const annoyed = move === 'annoyed'
  return `<g fill="#acff25">
    <path fill="#ffef29" stroke-width="3" d="M22 122L36 109L28 107L49 82L44 101L52 103Z"/>
    <path fill="#ff62b5" d="M44 147Q52 110 82 107Q117 107 126 147Z"/>
    <path fill="none" stroke-width="7" d="M61 119Q85 144 111 121"/>
    <path d="M68 99V118Q89 136 102 117V95"/>
    <g class="gesture-head">
      <path d="M45 90Q36 34 94 35Q124 22 130 73C175 92 147 119 99 116Q48 116 45 90Z"/>
      <circle cx="109" cy="62" r="22" fill="#fffbee"/>
      <g class="look">
      <circle cx="118" cy="62" r="8" fill="#100c17"/>
      <circle cx="120" cy="59" r="3" stroke="none" fill="white"/>
      </g>
      ${move === 'nod' ? '<path class="squeeze" d="M91 62Q109 26 128 62Q112 99 91 62" stroke="none" fill="#fffbee"/><path class="squeeze" d="M101 53L119 62L101 70" stroke-width="7" fill="none"/>' : ''}
      ${annoyed ? '<path d="M88 48Q112 22 131 65Z"/><path fill="none" d="M99 104Q111 90 141 103"/>' :
        '<path fill="white" d="M97 89Q115 101 149 94Q119 120 97 89Z"/>'}
      <g class="bill">
      <path fill="#ff3859" d="M46 61L13 56Q22 44 47 44Q68 3 115 34L110 41Q68 36 46 61Z"/>
      <path fill="#ffef29" d="M69 36L82 27L79 35L91 33L74 44L77 37Z" stroke-width="2"/>
      </g>
      <rect x="131" y="31" width="17" height="56" rx="5" fill="#100c17"/>
      <path d="M144 39V77" stroke="#67edff"/>
      <path d="M74 100L124 73Q123 61 130 59L135 68L148 62Q158 62 151 71Q162 74 152 81Q155 91 137 93L94 119Q75 125 74 100Z"/>
      <path fill="#100c17" d="M95 88L104 83L121 102L111 109Z"/>
      <path stroke="white" stroke-width="3" d="M103 90L105 92M110 98L112 100"/>
      <path d="M151 71L144 74M152 81L146 83"/>
    </g>
  </g>`
}

export function gestureArt(move: Gesture) {
  const clues = move === 'clues'
  const arrow = move === 'pass' || move === 'nod'
  return `<svg aria-hidden="true" class="gesture ${move}" viewBox="0 -10 210 170">
    <g stroke="#100c17" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      ${clues ? `<g class="gesture-head"><g transform="translate(27 25) scale(.31)">${bonce('sweat')}</g></g>
        <text class="accent" x="171" y="52" font-size="48" fill="#ffef29">?</text>` : profile(move)}
      ${arrow ? `<g class="accent" fill="#ffef29" stroke-width="3">
        <path transform="translate(29 ${move === 'nod' ? 41 : 48})" d="M0 -20L6 -6L22 -9L11 3L17 15L2 10L-11 22L-9 6L-24 1L-7 -4Z"/>
        <path fill="none" d="M60 16L67 25M78 10L80 19"/>
      </g>` : ''}
      ${arrow ? `<path transform="${move === 'pass' ? 'translate(0 160) scale(1 -1)' : ''}"
        fill="${move === 'pass' ? '#ff62b5' : '#adff22'}"
        d="M165 48Q193 67 191 97L204 94L187 125L164 99L177 98Q182 69 165 48Z"/>` : ''}
      ${move === 'annoyed' ? '<path class="accent" fill="none" stroke="#ff3859" stroke-width="6" d="M169 30q0 10 -10 10m20 -10q0 10 10 10m-30 10q10 0 10 10m10 0q0 -10 10 -10"/>' : ''}
    </g>
  </svg>`
}
