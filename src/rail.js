const motion = matchMedia('(prefers-reduced-motion: reduce)')

// Keep the scrolling strip independent of the selected preview.
export function showcase(rail, card, advance) {
  let visible = false,
    timer
  function schedule() {
    clearTimeout(timer)
    const active = visible && !motion.matches && !document.hidden
    rail.classList.toggle('moving', !motion.matches && !rail.matches(':has(:focus-visible)'))
    rail.classList.toggle('offscreen', !stripVisible || document.hidden)
    if (
      !advance ||
      !active ||
      document.querySelector('dialog[open]') ||
      card.querySelector('input:focus, select:focus, :focus-visible') ||
      card.querySelector('details[open]')
    )
      return
    timer = setTimeout(advance, 8000)
  }
  function titles(names, choose) {
    const track = document.createElement('div')
    track.className = 'titles'
    for (let copy = 0; copy < (names.length < 6 ? 4 : 2); copy++) {
      const group = document.createElement('div')
      if (copy) group.setAttribute('aria-hidden', 'true')
      names.forEach((name, i) => {
        const b = document.createElement('button')
        b.textContent = name
        if (copy) b.tabIndex = -1
        b.onclick = () => choose(i, true)
        group.append(b)
      })
      track.append(group)
    }
    track.style.setProperty('--copies', names.length < 6 ? 4 : 2)
    rail.replaceChildren(track)
  }
  // A long project card may remain visible after its title strip has left the screen.
  let stripVisible = false
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === rail) stripVisible = entry.isIntersecting
      if (entry.target === card) visible = entry.isIntersecting
    }
    schedule()
  })
  observer.observe(rail)
  if (advance) observer.observe(card)
  for (const el of [rail, card]) {
    el.addEventListener('focusin', schedule)
    el.addEventListener('focusout', () => requestAnimationFrame(schedule))
    el.addEventListener('pointerdown', schedule)
    el.addEventListener('pointerup', schedule)
  }
  card.addEventListener('toggle', schedule, true)
  motion.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  document.querySelector('#viewer').addEventListener('close', schedule)
  document.addEventListener('preview-open', schedule)
  return {
    titles,
    schedule,
    get visible() {
      return visible
    },
  }
}
