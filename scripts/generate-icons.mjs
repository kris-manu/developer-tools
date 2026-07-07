import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '..', 'public', 'icons')

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function createIcon(size) {
  const pixels = Buffer.alloc(size * size * 4)
  const r = 99
  const g = 102
  const b = 241
  const radius = size * 0.22

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const inCorner =
        (x < radius && y < radius && (x - radius) ** 2 + (y - radius) ** 2 > radius ** 2) ||
        (x > size - radius && y < radius && (x - (size - radius)) ** 2 + (y - radius) ** 2 > radius ** 2) ||
        (x < radius && y > size - radius && (x - radius) ** 2 + (y - (size - radius)) ** 2 > radius ** 2) ||
        (x > size - radius &&
          y > size - radius &&
          (x - (size - radius)) ** 2 + (y - (size - radius)) ** 2 > radius ** 2)

      if (inCorner) {
        pixels[i] = 0
        pixels[i + 1] = 0
        pixels[i + 2] = 0
        pixels[i + 3] = 0
        continue
      }

      const cardW = size * 0.42
      const cardH = size * 0.5
      const cardX = size * 0.22
      const cardY = size * 0.18
      const plusR = size * 0.17
      const plusCx = size * 0.72
      const plusCy = size * 0.72

      const onCard = x >= cardX && x <= cardX + cardW && y >= cardY && y <= cardY + cardH
      const onPlus =
        (x - plusCx) ** 2 + (y - plusCy) ** 2 <= plusR ** 2 &&
        !((x - plusCx) ** 2 + (y - plusCy) ** 2 <= (plusR * 0.55) ** 2)

      if (onCard) {
        pixels[i] = 255
        pixels[i + 1] = 255
        pixels[i + 2] = 255
        pixels[i + 3] = 240
      } else if (onPlus) {
        pixels[i] = 245
        pixels[i + 1] = 158
        pixels[i + 2] = 11
        pixels[i + 3] = 255
      } else {
        pixels[i] = r
        pixels[i + 1] = g
        pixels[i + 2] = b
        pixels[i + 3] = 255
      }
    }
  }

  const rowSize = 1 + size * 4
  const raw = Buffer.alloc(rowSize * size)
  for (let y = 0; y < size; y++) {
    const rowStart = y * rowSize
    raw[rowStart] = 0
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4)
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

fs.mkdirSync(outDir, { recursive: true })

for (const size of [16, 48, 128]) {
  const file = path.join(outDir, `icon${size}.png`)
  fs.writeFileSync(file, createIcon(size))
  console.log(`Wrote ${file}`)
}
