const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const active = new Set()
const easing = 'cubic-bezier(.22,.8,.24,1)'

function play(element, frames, delay = 0) {
  const animation = element.animate(frames, { duration: 380, easing, delay, fill: 'backwards' })
  active.add(animation)
  animation.onfinish = animation.oncancel = () => active.delete(animation)
}

reduced.addEventListener('change', () => {
  if (reduced.matches) for (const animation of active) animation.cancel()
})

// Capture the visible height before replacing content, including mid-transition.
export function beginSwitch(previous, direction) {
  if (!previous || !direction || reduced.matches || !previous.animate) return () => {}
  const from = previous.getBoundingClientRect().height
  for (const animation of active) {
    if (previous.contains(animation.effect.target)) animation.cancel()
  }
  return (next) => {
    const to = next.getBoundingClientRect().height
    if (from && to && Math.abs(from - to) > 1) {
      play(next, [
        {height: from + 'px', overflow: 'clip'},
        {height: to + 'px', overflow: 'clip'},
      ])
    }
    const offset = Math.sign(direction) * 18
    Array.from(next.children).forEach((child, i) => {
      play(child, [
        {opacity: 0, transform: 'translateX(' + offset + 'px)'},
        {opacity: 1, transform: 'translateX(0)'},
      ], Math.min(i, 3) * 35)
    })
  }
}
