import stickers from './stickers.svg?raw'

// Square view boxes keep the printed stickers proportional as the wall crops.
const prints = {
  tape: 310, record: 190, pin: 142, bolt: 180, scum: 260, deck: 350,
  heart: 210, fly: 200, tag: 300, can: 310, croak: 300,
}

export function pasteStickers(wall: Element) {
  wall.insertAdjacentHTML('afterbegin', stickers)
  for (const [id, size] of Object.entries(prints)) {
    const start = -size / 2
    wall.insertAdjacentHTML('beforeend', `
      <svg class="print ${id}" viewBox="${start} ${start} ${size} ${size}">
        <use href="#${id}"/>
      </svg>`)
  }
}
