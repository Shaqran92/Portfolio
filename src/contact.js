import { profile } from './content.js'
const select = (query) => document.querySelector(query)
// Mount the real form once, before it can receive focus or a service inquiry.
const template = select('#contact-form')
const contact = template.content.querySelector('form')
const section = select('#contact')
const observer = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) mountForm()
  },
  { rootMargin: '900px 0px' },
)
function mountForm() {
  if (contact.isConnected) return
  observer.disconnect()
  template.replaceWith(contact)
  section.removeEventListener('focusin', mountForm)
}
if (location.hash === '#contact') mountForm()
else {
  observer.observe(section)
  section.addEventListener('focusin', mountForm)
}

const submit = contact.querySelector('button.primary')
const fields = [...contact.querySelectorAll('[required]')]
const hints = [
  'Enter your name.',
  'Enter an email address such as name@example.com.',
  'Enter a subject.',
  'Write a message.',
]
function validate(field) {
  const error = document.getElementById(field.name + '-error')
  const valid = field.value.trim() && field.validity.valid
  error.hidden = !!valid
  field.setAttribute('aria-invalid', String(!valid))
  return !!valid
}
fields.forEach((field, i) => {
  const error = document.createElement('span')
  error.id = field.name + '-error'
  error.className = 'field-error'
  error.hidden = true
  error.textContent = hints[i]
  field.setAttribute('aria-describedby', error.id)
  field.parentElement.after(error)
  field.oninput = () => {
    if (field.hasAttribute('aria-invalid')) validate(field)
    if (!submit.disabled) contact.querySelector('output').textContent = ''
  }
})
const gmail = contact.querySelector('#gmail')
const mailApp = contact.querySelector('#mail-app')
const copy = contact.querySelector('.draft-actions button')
function updateDraft() {
  const [name, email, subject, message] = fields.map((field) => field.value)
  const signature = [name, email].filter(Boolean).join('\n')
  const body = [message, signature].filter(Boolean).join('\n\n')
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: profile.email, su: subject, body })
  gmail.href = 'https://mail.google.com/mail/?' + params
  mailApp.href =
    'mailto:' +
    profile.email +
    '?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(body.replace(/\n/g, '\r\n'))
  return ['To: ' + profile.email, 'Subject: ' + subject, '', body].join('\n')
}
updateDraft()
contact.addEventListener('input', updateDraft)
for (const link of [gmail, mailApp]) link.addEventListener('click', updateDraft)
copy.onclick = async () => {
  const status = contact.querySelector('output')
  if (copy.disabled) return
  copy.disabled = true
  const text = updateDraft()
  try {
    await navigator.clipboard.writeText(text)
    status.textContent = 'Draft copied. Paste it into your email app.'
  } catch {
    const fallback = document.createElement('textarea')
    fallback.readOnly = true
    fallback.setAttribute('aria-label', 'Email draft to copy')
    fallback.value = text
    status.replaceChildren('Select and copy your draft below.', fallback)
    fallback.select()
  } finally {
    copy.disabled = submit.disabled
  }
}
contact.noValidate = true
contact.onsubmit = async (event) => {
  event.preventDefault()
  const form = event.currentTarget
  const status = form.querySelector('output')
  if (submit.disabled) return
  const invalid = fields.filter((field) => !validate(field))
  if (invalid.length) {
    status.textContent = 'Check the highlighted fields.'
    invalid[0].focus({ preventScroll: true })
    invalid[0].scrollIntoView({ block: 'center', behavior: 'instant' })
    return
  }
  submit.disabled = copy.disabled = true
  status.textContent = 'Sending…'
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'service_ujnwj2u',
        template_id: 'template_nrr4i9r',
        user_id: 'w61EMX9wY2n39YzOV',
        template_params: Object.fromEntries(new FormData(form)),
      }),
    })
    if (!response.ok) throw Error()
    status.textContent = 'Message submitted. Thank you!'
    form.reset()
    updateDraft()
    fields.forEach((f) => f.removeAttribute('aria-invalid'))
  } catch {
    status.textContent =
      'Message not sent. Your draft is still here. Open it in Gmail, copy it or write to ' +
      profile.email +
      '.'
    status.scrollIntoView({ block: 'nearest' })
  } finally {
    submit.disabled = copy.disabled = false
  }
}

// Preserve a visitor's own subject when switching between service inquiries.
const subject = contact.querySelector('input[name=subject]')
let suggestedSubject = ''
export function wireServices() {
  document.querySelectorAll('.service-card').forEach((card) => {
    card.querySelector('a').onclick = () => {
      mountForm()
      if (!subject.value.trim() || subject.value === suggestedSubject) {
        suggestedSubject = card.querySelector('h3').textContent + ' project'
        subject.value = suggestedSubject
        subject.dispatchEvent(new Event('input', { bubbles: true }))
      }
      select('input[name=from_name]').focus({ preventScroll: true })
    }
  })
}
