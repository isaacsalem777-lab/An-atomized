import { useLayoutEffect, useRef, useState } from 'react'
import './terminal-opening.css'

const title = 'AN-ATOMIZED'
const glyphs: Record<string, string[]> = {
  A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'],
  N: ['11001', '11001', '11101', '10101', '10111', '10011', '10011'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  T: ['11111', '01110', '00100', '00100', '00100', '00100', '00100'],
  O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  M: ['10001', '11011', '11111', '10101', '10001', '10001', '10001'],
  I: ['11111', '01110', '01110', '01110', '01110', '01110', '11111'],
  Z: ['11111', '00011', '00110', '01100', '11000', '11000', '11111'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  D: ['11110', '11011', '11011', '11011', '11011', '11011', '11110'],
}

const noise = '018ABEFH#%+=:/-'
const dense = '#%8HMW@'
const light = '+:=x*'
const rows = Array.from({ length: 14 }, (_, y) =>
  Array.from(title, letter => glyphs[letter][Math.floor(y / 2)].replace(/./g, cell => cell.repeat(2))).join('  '),
)
const columns = rows[0].length
const readEnd = 720
const decodeTime = 2050
const lockEnd = readEnd + decodeTime
const duration = lockEnd + 570
const frameInterval = 100
const cells = rows.map((row, y) => Array.from(row, (cell, x) => ({
  ink: cell === '1',
  seed: ((x + 19) * 73856093 ^ (y + 7) * 19349663) >>> 0,
  order: (x / columns) * .68 + (y / rows.length) * .32,
})))

function titleFrame(elapsed: number) {
  const step = Math.floor(elapsed / frameInterval)
  const sealed = elapsed >= lockEnd
  const progress = (elapsed - readEnd) / decodeTime * 1.32
  let inkLayer = ''
  let shadowLayer = ''
  let signalLayer = ''

  cells.forEach((row, y) => {
    row.forEach(({ ink, seed, order }, x) => {
      const distance = progress - order - seed % 9 * .015
      const locked = sealed || distance > .16
      const substitute = noise[(seed + step * (1 + seed % 3)) % noise.length]
      const face = dense[seed % dense.length]
      const ghost = !sealed && elapsed >= readEnd && distance > -.17 && distance < .03 && seed % 8 === 0
      const packet = elapsed < readEnd && y === 6 && x >= 54 && x < 74 && seed % 4 !== 0
      const active = packet || (!locked && elapsed >= readEnd && ink && distance > -.12)
      const shaded = y >= 12 || (y > 4 && seed % 17 < 2)
      const signal = (x >= 24 && x < 34) || seed % 83 === 0

      inkLayer += ink && locked && !shaded && !signal ? face : ' '
      shadowLayer += ink && locked && shaded && !signal ? light[seed % light.length] : ghost ? substitute : ' '
      signalLayer += ink && locked && signal ? face : active ? substitute : ' '
    })
    inkLayer += '\n'
    shadowLayer += '\n'
    signalLayer += '\n'
  })
  return [inkLayer, shadowLayer, signalLayer] as const
}

const settledTitle = titleFrame(duration)

export default function TerminalOpening({ onEnter }: { onEnter: () => void }) {
  const titleLayer = useRef<HTMLDivElement>(null)
  const boot = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const matrix = titleLayer.current
    const log = boot.current
    if (!matrix || !log) return

    const layers = Array.from(matrix.querySelectorAll('pre'))
    let frame = 0
    let start: number | undefined
    let previousStep = -1

    const draw = (elapsed: number) => {
      const rendered = elapsed >= lockEnd ? settledTitle : titleFrame(elapsed)
      layers.forEach((layer, index) => {
        if (layer.textContent !== rendered[index]) layer.textContent = rendered[index]
      })
      matrix.style.setProperty('--sweep', Math.min(100, Math.max(0, (elapsed - readEnd) / decodeTime * 132)) + '%')
      log.dataset.phase = elapsed < readEnd ? 'read' : elapsed < lockEnd ? 'decode' : 'lock'
      matrix.dataset.phase = log.dataset.phase
    }

    function tick(now: number) {
      start ??= now
      const elapsed = now - start
      const step = Math.floor(elapsed / frameInterval)
      if (step !== previousStep || elapsed >= duration) {
        draw(elapsed)
        previousStep = step
      }
      if (elapsed >= duration) setReady(true)
      else frame = requestAnimationFrame(tick)
    }

    function applyMotion() {
      cancelAnimationFrame(frame)
      if (motion.matches) {
        draw(duration)
        setReady(true)
        return
      }
      start = undefined
      previousStep = -1
      draw(0)
      setReady(false)
      frame = requestAnimationFrame(tick)
    }

    applyMotion()
    motion.addEventListener('change', applyMotion)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', applyMotion)
    }
  }, [])

  return (
    <main className="terminal-opening" data-ready={ready} aria-labelledby="terminal-name">
      <div className="terminal-lock">
        <h1 id="terminal-name" className="terminal-name">AN-ATOMIZED</h1>
        <div className="terminal-plate" aria-hidden="true">
          <div className="terminal-register">
            <span className="terminal-margin" lang="ja">骨格 / 0x1F</span>
            <div className="terminal-boot" ref={boot} aria-hidden="true">
              <span className="terminal-read"><b>01</b> /archive <span lang="ja">索引</span></span>
              <span className="terminal-decode"><b>02</b> reconstruct <span lang="ru">СИГНАЛ</span></span>
              <span className="terminal-sync"><b>03</b> matrix <span lang="ru">СВЕРЕНО</span></span>
            </div>
          </div>
          <div className="terminal-matrix" ref={titleLayer}>
            <pre className="terminal-ink">{settledTitle[0]}</pre>
            <pre className="terminal-shadow">{settledTitle[1]}</pre>
            <pre className="terminal-signal">{settledTitle[2]}</pre>
          </div>
          <span className="terminal-margin" lang="ru">АРХИВ / 0x2C</span>
        </div>
        <button className="terminal-command" type="button" onClick={onEnter}>
          <span className="terminal-command-key" aria-hidden="true">&gt;_</span>
          <span className="terminal-command-label">Unseal archive</span>
          <span className="terminal-command-enter" aria-hidden="true">↵</span>
        </button>
      </div>
    </main>
  )
}
