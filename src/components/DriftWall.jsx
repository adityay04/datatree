import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './DriftWall.css'

const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1
  return 1 + variance * pseudo
}

function DriftWall({
  items,
  columns = 5,
  tileWidth = 190,
  tileHeight = 126,
  gap = 16,
  radius = 14,
  tilt = 15,
  turn = -13,
  roll = 0,
  perspective = 1200,
  depth = 110,
  speed = 34,
  direction = 'up',
  variance = 0.42,
  parallax = 0.55,
  pauseOnHover = false,
  lift = 52,
  fade = 0.66,
  dim = 0.5,
  grayscale = false,
  overlayColor = '#f5f6f1',
  onActivate,
  className = '',
}) {
  const containerRef = useRef(null)
  const planeRef = useRef(null)
  const trackRefs = useRef([])
  const rafRef = useRef(null)
  const offsetsRef = useRef([])
  const velocitiesRef = useRef([])
  const hoveredColRef = useRef(-1)
  const wallHoveredRef = useRef(false)
  const pointerRef = useRef({ x: 0, y: 0 })
  const pointerDampedRef = useRef({ x: 0, y: 0 })
  const lastTsRef = useRef(null)
  const [containerHeight, setContainerHeight] = useState(600)
  const [activeId, setActiveId] = useState(null)
  const activeIdRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const safeColumns = Math.max(1, Math.floor(columns))
  const columnItems = useMemo(() => {
    const result = Array.from({ length: safeColumns }, () => [])
    items.forEach((item, index) => result[index % safeColumns].push(item))
    return result
  }, [items, safeColumns])

  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap
    return columnItems.map((column) => {
      const copyHeight = Math.max(unit, column.length * unit)
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1)
      return { copyHeight, copies }
    })
  }, [columnItems, tileHeight, gap, containerHeight])

  const baseVelocities = useMemo(() => {
    const directionSign = direction === 'up' ? 1 : -1
    return columnItems.map((_, index) => {
      const alternatingSign = index % 2 === 0 ? 1 : -1
      return speed * columnFactor(index, variance) * directionSign * alternatingSign
    })
  }, [columnItems, speed, direction, variance])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReducedMotion(event.matches)
    mediaQuery.addEventListener('change', onChange)
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return undefined

    const observer = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || 600)
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, index) => meta.copyHeight * ((index * 0.37) % 1))
    velocitiesRef.current = columnItems.map(() => 0)
  }, [columnMeta, columnItems])

  const applyPlaneTransform = useCallback((pointerX, pointerY) => {
    const plane = planeRef.current
    if (!plane) return
    const maxTilt = reducedMotion ? 0 : parallax * 8
    plane.style.transform =
      `translate(-50%, -50%) scale(1.16) ` +
      `rotateX(${tilt + pointerY * maxTilt}deg) ` +
      `rotateY(${turn + pointerX * maxTilt}deg) ` +
      `rotateZ(${roll}deg) translateZ(${-depth}px)`
  }, [depth, parallax, reducedMotion, roll, tilt, turn])

  useEffect(() => {
    const animate = (timestamp) => {
      if (lastTsRef.current === null) lastTsRef.current = timestamp
      const delta = Math.min(0.05, Math.max(0, timestamp - lastTsRef.current) / 1000)
      lastTsRef.current = timestamp

      const damp = 1 - Math.exp(-delta / 0.12)
      pointerDampedRef.current.x += (pointerRef.current.x - pointerDampedRef.current.x) * damp
      pointerDampedRef.current.y += (pointerRef.current.y - pointerDampedRef.current.y) * damp
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y)

      if (!reducedMotion) {
        columnMeta.forEach((meta, index) => {
          const track = trackRefs.current[index]
          if (!track) return
          const paused = (wallHoveredRef.current && pauseOnHover) || hoveredColRef.current === index
          const target = paused ? 0 : baseVelocities[index]
          const ease = 1 - Math.exp(-delta / (target === 0 ? 0.16 : 0.28))
          velocitiesRef.current[index] += (target - velocitiesRef.current[index]) * ease
          let next = (offsetsRef.current[index] ?? 0) + velocitiesRef.current[index] * delta
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight
          offsetsRef.current[index] = next
          track.style.transform = `translate3d(0, ${-next}px, 0)`
        })
      }

      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
    }
  }, [applyPlaneTransform, baseVelocities, columnMeta, pauseOnHover, reducedMotion])

  const activate = useCallback((id, index) => {
    activeIdRef.current = id
    hoveredColRef.current = index
    setActiveId(id)
  }, [])

  const release = useCallback(() => {
    activeIdRef.current = null
    hoveredColRef.current = -1
    setActiveId(null)
  }, [])

  const handlePointerMove = useCallback((event) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || reducedMotion) return
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    }
  }, [reducedMotion])

  const handleTilePointerOver = (event) => {
    const tile = event.target.closest('[data-tile-id]')
    if (!tile || tile.dataset.tileId === activeIdRef.current) return
    activate(tile.dataset.tileId, Number(tile.dataset.col))
  }

  const cssVars = {
    '--dw-tile-w': `${tileWidth}px`,
    '--dw-tile-h': `${tileHeight}px`,
    '--dw-gap': `${gap}px`,
    '--dw-radius': `${radius}px`,
    '--dw-perspective': `${perspective}px`,
    '--dw-lift': `${lift}px`,
    '--dw-dim': dim,
    '--dw-gray': grayscale ? 1 : 0,
    '--dw-overlay': overlayColor,
    '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
  }

  const rootClass = ['drift-wall', reducedMotion ? 'drift-wall--reduced' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => { wallHoveredRef.current = true }}
      onPointerLeave={() => {
        wallHoveredRef.current = false
        pointerRef.current = { x: 0, y: 0 }
        release()
      }}
      onPointerOver={handleTilePointerOver}
      role="group"
      aria-label="Career paths image wall"
    >
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((column, columnIndex) => {
          const meta = columnMeta[columnIndex]
          return (
            <div className="drift-wall__col" key={`col-${columnIndex}`}>
              <div
                className="drift-wall__track"
                ref={(element) => { trackRefs.current[columnIndex] = element }}
              >
                {Array.from({ length: meta.copies }, (_, copyIndex) =>
                  column.map((item, itemIndex) => {
                    const id = `${columnIndex}-${copyIndex}-${itemIndex}`
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`drift-wall__tile${activeId === id ? ' is-active' : ''}`}
                        data-tile-id={id}
                        data-col={columnIndex}
                        aria-label={`Explore ${item.title}`}
                        onFocus={() => activate(id, columnIndex)}
                        onBlur={release}
                        onClick={() => onActivate?.(item)}
                      >
                        <span className="drift-wall__inner">
                          <img src={item.image} alt="" loading="lazy" decoding="async" draggable="false" />
                          <span className="drift-wall__overlay" aria-hidden="true" />
                        </span>
                      </button>
                    )
                  }),
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DriftWall
