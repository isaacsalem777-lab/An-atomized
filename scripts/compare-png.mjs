import fs from 'node:fs'
import zlib from 'node:zlib'

function decodePng(file) {
  const buffer = fs.readFileSync(file)
  if (buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Not a PNG')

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
    } else if (type === 'IDAT') {
      idat.push(data)
    } else if (type === 'IEND') break
  }

  if (bitDepth !== 8) throw new Error(`Unsupported bit depth ${bitDepth}`)
  if (interlace !== 0) throw new Error('Interlaced PNG is unsupported')
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0
  if (!channels) throw new Error(`Unsupported color type ${colorType}`)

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

function compare(leftFile, rightFile) {
  const left = decodePng(leftFile)
  const right = decodePng(rightFile)
  if (left.width !== right.width || left.height !== right.height) throw new Error('Image dimensions differ')

  let changedPixels = 0
  let channelSum = 0
  let maxChannel = 0
  let minX = left.width
  let minY = left.height
  let maxX = 0
  let maxY = 0
  const samples = []

  for (let i = 0; i < left.rgb.length; i += 3) {
    let pixelChanged = false
    for (let c = 0; c < 3; c += 1) {
      const delta = Math.abs(left.rgb[i + c] - right.rgb[i + c])
      if (delta) pixelChanged = true
      channelSum += delta
      if (delta > maxChannel) maxChannel = delta
    }
    if (pixelChanged) {
      changedPixels += 1
      const pixelIndex = i / 3
      const x = pixelIndex % left.width
      const y = Math.floor(pixelIndex / left.width)
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
      if (samples.length < 5) {
        samples.push({
          x,
          y,
          before: Array.from(left.rgb.subarray(i, i + 3)),
          after: Array.from(right.rgb.subarray(i, i + 3)),
        })
      }
    }
  }

  const pixels = left.width * left.height
  return {
    dimensions: `${left.width}x${left.height}`,
    pixels,
    changedPixels,
    changedPercent: Number((changedPixels / pixels * 100).toFixed(3)),
    meanChannelDelta: Number((channelSum / (pixels * 3)).toFixed(4)),
    maxChannelDelta: maxChannel,
    changedBounds: changedPixels ? { minX, minY, maxX, maxY } : null,
    samples,
  }
}

const [, , left, right] = process.argv
console.log(JSON.stringify(compare(left, right), null, 2))
