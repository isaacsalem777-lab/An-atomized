import fs from 'node:fs'
import zlib from 'node:zlib'

function decodePng(file) {
  const buffer = fs.readFileSync(file)
  let offset = 8
  let width = 0
  let height = 0
  let bitDepth = 0
  let colorType = 0
  let interlace = 0
  const idat = []

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    offset += 12 + length
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      interlace = data[12]
    } else if (type === 'IDAT') idat.push(data)
    else if (type === 'IEND') break
  }
  if (bitDepth !== 8 || interlace !== 0) throw new Error('Unsupported PNG format')
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0
  if (!channels) throw new Error('Unsupported color type')

  const raw = zlib.inflateSync(Buffer.concat(idat))
  const stride = width * channels
  const rgb = new Uint8Array(width * height * 3)
  let prev = new Uint8Array(stride)
  let pos = 0

  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos]
    pos += 1
    const row = Uint8Array.from(raw.subarray(pos, pos + stride))
    pos += stride
    for (let i = 0; i < stride; i += 1) {
      const left = i >= channels ? row[i - channels] : 0
      const up = prev[i]
      const upLeft = i >= channels ? prev[i - channels] : 0
      let value = row[i]
      if (filter === 1) value += left
      else if (filter === 2) value += up
      else if (filter === 3) value += Math.floor((left + up) / 2)
      else if (filter === 4) {
        const p = left + up - upLeft
        const pa = Math.abs(p - left)
        const pb = Math.abs(p - up)
        const pc = Math.abs(p - upLeft)
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft
      }
      row[i] = value & 0xff
    }
    for (let x = 0; x < width; x += 1) {
      const src = x * channels
      const dst = (y * width + x) * 3
      rgb[dst] = row[src]
      rgb[dst + 1] = row[src + 1]
      rgb[dst + 2] = row[src + 2]
    }
    prev = row
  }
  return { width, height, rgb }
}

const files = process.argv.slice(2)
for (const file of files) {
  const { width, height, rgb } = decodePng(file)
  let nonBackground = 0
  let blueHighlight = 0
  let bright = 0
  let blueMinX = width
  let blueMinY = height
  let blueMaxX = 0
  let blueMaxY = 0
  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0
  for (let i = 0; i < rgb.length; i += 3) {
    const r = rgb[i]
    const g = rgb[i + 1]
    const b = rgb[i + 2]
    const isBackground = r < 24 && g < 48 && b < 72
    if (!isBackground) {
      nonBackground += 1
      const index = i / 3
      const x = index % width
      const y = Math.floor(index / width)
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
    if (b > 90 && b > r + 35 && b > g + 15) {
      blueHighlight += 1
      const index = i / 3
      const x = index % width
      const y = Math.floor(index / width)
      if (x < blueMinX) blueMinX = x
      if (y < blueMinY) blueMinY = y
      if (x > blueMaxX) blueMaxX = x
      if (y > blueMaxY) blueMaxY = y
    }
    if (r + g + b > 480) bright += 1
  }
  const pixels = width * height
  console.log(JSON.stringify({
    file,
    dimensions: `${width}x${height}`,
    pixels,
    nonBackground,
    nonBackgroundPercent: Number((nonBackground / pixels * 100).toFixed(3)),
    blueHighlight,
    blueHighlightPercent: Number((blueHighlight / pixels * 100).toFixed(3)),
    bright,
    bounds: nonBackground ? { minX, minY, maxX, maxY } : null,
    blueBounds: blueHighlight ? { minX: blueMinX, minY: blueMinY, maxX: blueMaxX, maxY: blueMaxY } : null,
  }))
}
