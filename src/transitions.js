const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const active = new Set()
const easing = 'cubic-bezier(.22,.8,.24,1)'

function play(element, frames, delay = 0, duration = 380) {
  const animation = element.animate(frames, { duration, easing, delay, fill: 'backwards' })
  active.add(animation)
  animation.onfinish = animation.oncancel = () => active.delete(animation)
  return animation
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
        { height: from + 'px', overflow: 'clip' },
        { height: to + 'px', overflow: 'clip' },
      ])
    }
    const offset = Math.sign(direction) * 18
    Array.from(next.children).forEach((child, i) => {
      play(
        child,
        [
          { opacity: 0, transform: 'translateX(' + offset + 'px)' },
          { opacity: 1, transform: 'translateX(0)' },
        ],
        Math.min(i, 3) * 35,
      )
    })
  }
}

const exits = new WeakMap()
export function transitionCertificate(container, previous, current, direction) {
  if (reduced.matches || !container.animate) return
  for (const animation of active) {
    const target = animation.effect.target
    if (target !== container && container.contains(target)) animation.cancel()
  }
  const outgoing = container.children[previous]
  const incoming = container.children[current]
  outgoing.classList.add('exiting')
  const exit = play(
    outgoing,
    [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(' + -direction * 24 + 'px)' },
    ],
    0,
    200,
  )
  exits.set(outgoing, exit)
  const hide = () => {
    if (exits.get(outgoing) !== exit) return
    exits.delete(outgoing)
    outgoing.classList.remove('exiting')
  }
  exit.addEventListener('finish', hide, { once: true })
  exit.addEventListener('cancel', hide, { once: true })
  Array.from(incoming.children).forEach((part, i) => {
    play(
      part,
      [
        { opacity: 0, transform: 'translateX(' + direction * 32 + 'px)' },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      85 + i * 45,
      400,
    )
  })
}

export function revealSections() {
  if (!window.IntersectionObserver || !Element.prototype.animate) return
  const reveals = new WeakMap()
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
      const previous = reveals.get(target)
      if (previous) {
        previous.cancel()
        reveals.delete(target)
      }
      if (!isIntersecting || reduced.matches || target.matches(':focus-within')) continue
      if (target.matches('.bio-panel') && [...active].some((a) => target.contains(a.effect.target)))
        continue
      // Move toward the viewport so a reveal cannot retrigger its own observer.
      const offset = boundingClientRect.top > (rootBounds?.height ?? 0) / 2 ? -16 : 16
      const delay = target.matches('.podium article')
        ? 50 * Array.from(target.parentElement.children).indexOf(target)
        : 0
      const animation = play(
        target,
        [
          { opacity: 0.35, transform: 'translateY(' + offset + 'px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        delay,
        520,
      )
      reveals.set(target, animation)
      animation.addEventListener(
        'finish',
        () => {
          if (reveals.get(target) === animation) reveals.delete(target)
        },
        { once: true },
      )
    }
  })
  document
    .querySelectorAll(
      [
        '.hero',
        'main h2',
        '.bio-nav',
        '.bio-panel',
        '.explorer',
        '#projects .filters',
        '#list',
        '.feature',
        '.case-index',
        '#research .columns',
        '.podium article',
        '#issuers',
        '#slides',
        '.service-card',
        '#contact .columns',
        'footer',
      ].join(','),
    )
    .forEach((el) => observer.observe(el))
}
