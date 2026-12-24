import { useEffect, useRef } from 'react'

// Keep the wheels clear of both ends of the track at full scroll.
const inset = 0.32
const travel = 1 - 2 * inset

export default function RaceTrack({ tour, controls }) {
  const track = useRef(null)
  const car = useRef(null)

  useEffect(() => {
    const root = tour.current
    const road = track.current
    const driver = car.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let lastY = window.scrollY
    let drag = null
    let frame

    function render() {
      const y = window.scrollY
      const range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      const progress = Math.min(1, Math.max(0, y / range))
      // Ignore subpixel movement and small trackpad rebounds.
      if (Math.abs(y - lastY) >= 3) {
        driver.style.setProperty('--heading', y < lastY ? '180deg' : '0deg')
        lastY = y
      }
      driver.setAttribute('aria-valuenow', Math.round(progress * 100))
      driver.style.top = (inset + travel * progress) * 100 + '%'
      road.style.setProperty('--travel', motion.matches ? '0px' : -y * 0.68 + 'px')
      driver.style.setProperty('--bend', motion.matches ? '0%' : Math.sin(progress * Math.PI * 4) * 16 + '%')
    }

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(render)
    }

    function start(event) {
      if (!event.isPrimary || event.button !== 0 || drag) return
      driver.setPointerCapture(event.pointerId)
      if (event.pointerType === 'mouse') driver.focus({ preventScroll: true })
      drag = {
        id: event.pointerId,
        y: event.clientY,
        scroll: window.scrollY,
        scale: (document.documentElement.scrollHeight - innerHeight) / (road.clientHeight * travel),
      }
      driver.classList.add('driving')
    }

    function move(event) {
      if (drag) {
        if (event.pointerId !== drag.id) return
        // Convert the car's travel into the same fraction of the tour.
        window.scrollTo({ top: drag.scroll + (event.clientY - drag.y) * drag.scale, behavior: 'instant' })
        return
      }
      if (motion.matches || event.pointerType !== 'mouse') return
      const x = event.clientX / innerWidth - 0.5
      driver.style.setProperty('--steer', x * 44 + '%')
      driver.style.setProperty('--tilt', -x * 9 + 'deg')
    }

    function stop() {
      if (!drag) return
      const { id } = drag
      drag = null
      if (driver.hasPointerCapture(id)) driver.releasePointerCapture(id)
      driver.classList.remove('driving')
    }

    function keydown(event) {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const destinations = {
        ArrowDown: window.scrollY + 80,
        ArrowUp: window.scrollY - 80,
        PageDown: window.scrollY + innerHeight,
        PageUp: window.scrollY - innerHeight,
        Home: 0,
        End: document.documentElement.scrollHeight,
      }
      if (!Object.hasOwn(destinations, event.key)) return
      event.preventDefault()
      window.scrollTo({ top: destinations[event.key], behavior: 'instant' })
    }

    const controller = new AbortController()
    const { signal } = controller
    render()
    window.addEventListener('scroll', schedule, { passive: true, signal })
    window.addEventListener('resize', schedule, { signal })
    window.addEventListener('blur', stop, { signal })
    motion.addEventListener('change', schedule, { signal })
    root.addEventListener('pointermove', move, { signal })
    driver.addEventListener('pointerdown', start, { signal })
    driver.addEventListener('keydown', keydown, { signal })
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      driver.addEventListener(name, stop, { signal })
    }
    return () => {
      stop()
      cancelAnimationFrame(frame)
      controller.abort()
    }
  }, [tour])

  return (
    <aside className="circuit">
      <div className="asphalt" ref={track}>
        <div className="markings"/>
        <div className="finish"/>
        <div className="race-driver" ref={car} role="scrollbar" tabIndex={0}
          aria-label="Drive through the tour" aria-controls={controls}
          aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
          title="Drag the car up or down to scroll">
          <img src="/grid-racer.svg" draggable={false} alt=""/>
        </div>
      </div>
    </aside>
  )
}
