import { isValidEmailOrWhatsApp, parseCrossborderQuery } from '@/lib/crossborder-inquiry'

function linkError(control: HTMLElement, shown: boolean) {
  const errorId = control.dataset.error
  if (!errorId) return
  const ids = (control.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId)
  if (shown) ids.push(errorId)
  if (ids.length) control.setAttribute('aria-describedby', ids.join(' '))
  else control.removeAttribute('aria-describedby')
}

function setFieldInvalid(
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  invalid: boolean
) {
  control.classList.toggle('user-invalid-fallback', invalid)
  control.setAttribute('aria-invalid', invalid ? 'true' : 'false')
  linkError(control, invalid)
}

function setControlValue(form: HTMLFormElement, name: string, value: string | undefined) {
  if (!value) return
  const control = form.elements.namedItem(name)
  if (
    control instanceof HTMLInputElement ||
    control instanceof HTMLSelectElement ||
    control instanceof HTMLTextAreaElement
  ) {
    control.value = value
  }
}

export function initCrossborderInquiry(doc: Document = document, win: Window = window) {
  const container = doc.getElementById('crossborder-inquiry')
  const form = doc.getElementById('crossborder-inquiry-form')
  if (!(container instanceof HTMLElement) || !(form instanceof HTMLFormElement)) return

  const prefillEl = doc.getElementById('cb-inquiry-prefill')
  const statusEl = doc.getElementById('cb-inquiry-status')
  const submitBtn = doc.getElementById('cb-inquiry-submit')
  const consentGroup = doc.getElementById('cb-consent-group')
  const nameInput = form.elements.namedItem('name') as HTMLInputElement | null
  const contactInput = form.elements.namedItem('contact') as HTMLInputElement | null
  const consentInput = form.elements.namedItem('privacyConsent') as HTMLInputElement | null

  const applyPrefill = () => {
    const prefill = parseCrossborderQuery(win.location.search)
    if (!prefill.hasPrefill) return
    setControlValue(form, 'platform', prefill.platform)
    setControlValue(form, 'category', prefill.category)
    setControlValue(form, 'monthlyOrders', prefill.monthlyOrders)
    setControlValue(form, 'destination', prefill.destination)
    setControlValue(form, 'notes', prefill.notes)
    container.classList.add('is-prefilled')
    if (prefillEl) {
      const summary = prefill.summaryItems.join(' · ')
      prefillEl.textContent = summary
        ? `Pre-filled from your estimate: ${summary}. Add your contact details below to request a custom quote.`
        : 'Your project details have been pre-filled below. Add your contact details to request a custom quote.'
      prefillEl.hidden = false
    }
    const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (!win.location.hash || win.location.hash === '#crossborder-inquiry') {
      requestAnimationFrame(() => {
        container.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
      })
    }
  }

  const validateName = () => {
    if (!nameInput) return true
    const invalid = !nameInput.value.trim()
    nameInput.setCustomValidity(invalid ? 'Please enter your name.' : '')
    setFieldInvalid(nameInput, invalid)
    return !invalid
  }

  const validateContact = () => {
    if (!contactInput) return true
    const invalid = !isValidEmailOrWhatsApp(contactInput.value)
    contactInput.setCustomValidity(
      invalid ? 'Enter a valid email address or international WhatsApp number.' : ''
    )
    setFieldInvalid(contactInput, invalid)
    return !invalid
  }

  const validateConsent = () => {
    if (!consentInput) return true
    const invalid = !consentInput.checked
    consentGroup?.classList.toggle('is-invalid', invalid)
    consentInput.setAttribute('aria-invalid', invalid ? 'true' : 'false')
    return !invalid
  }

  nameInput?.addEventListener('blur', () => {
    if (nameInput.value.trim() || nameInput.getAttribute('aria-invalid') === 'true') validateName()
  })
  nameInput?.addEventListener('input', () => {
    if (nameInput.getAttribute('aria-invalid') === 'true') validateName()
  })
  contactInput?.addEventListener('blur', () => {
    if (contactInput.value.trim() || contactInput.getAttribute('aria-invalid') === 'true')
      validateContact()
  })
  contactInput?.addEventListener('input', () => {
    if (contactInput.getAttribute('aria-invalid') === 'true') validateContact()
  })
  consentInput?.addEventListener('change', () => {
    if (consentGroup?.classList.contains('is-invalid')) validateConsent()
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (statusEl) {
      statusEl.textContent = ''
      delete statusEl.dataset.tone
    }
    const okName = validateName()
    const okContact = validateContact()
    const okConsent = validateConsent()
    if (!okName || !okContact || !okConsent) {
      const firstInvalid = !okName ? nameInput : !okContact ? contactInput : consentInput
      firstInvalid?.focus()
      return
    }

    const data = new FormData(form)
    const payload = {
      leadSource: 'website_crossborder_en',
      website: String(data.get('website') ?? ''),
      formToken: String(data.get('formToken') ?? ''),
      name: String(data.get('name') ?? '').trim(),
      contact: String(data.get('contact') ?? '').trim(),
      platform: String(data.get('platform') ?? '').trim(),
      category: String(data.get('category') ?? '').trim(),
      monthlyOrders: String(data.get('monthlyOrders') ?? '').trim(),
      destination: String(data.get('destination') ?? '').trim(),
      notes: String(data.get('notes') ?? '').trim(),
      privacyConsent: consentInput?.checked ? 'true' : '',
    }

    if (submitBtn instanceof HTMLButtonElement) {
      submitBtn.disabled = true
      submitBtn.setAttribute('aria-busy', 'true')
      submitBtn.textContent = 'Submitting…'
    }

    try {
      const response = await win.fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = (await response.json().catch(() => ({}))) as {
        success?: boolean
        code?: string
        retryAfterSeconds?: number
      }
      if (response.ok && body.success) {
        form.reset()
        if (nameInput) setFieldInvalid(nameInput, false)
        if (contactInput) setFieldInvalid(contactInput, false)
        consentGroup?.classList.remove('is-invalid')
        if (statusEl) {
          statusEl.dataset.tone = 'success'
          statusEl.textContent =
            'Thank you. Your China-based fulfillment inquiry has been received—our team will reply within 1 business day.'
        }
      } else if (response.status === 429) {
        const wait = body.retryAfterSeconds ? ` in ${body.retryAfterSeconds}s` : ' shortly'
        if (statusEl) {
          statusEl.dataset.tone = 'error'
          statusEl.textContent = `Too many submissions. Please try again${wait}.`
        }
      } else if (body.code === 'submitted_too_fast') {
        if (statusEl) {
          statusEl.dataset.tone = 'error'
          statusEl.textContent = 'Submitted too quickly. Please wait a moment and try again.'
        }
      } else if (body.code === 'origin_not_allowed') {
        if (statusEl) {
          statusEl.dataset.tone = 'error'
          statusEl.textContent =
            'Please submit your inquiry directly from the official website page.'
        }
      } else if (body.code === 'form_token_expired' || body.code === 'form_token_invalid') {
        if (statusEl) {
          statusEl.dataset.tone = 'error'
          statusEl.textContent =
            'This form session has expired. Please refresh the page and try again.'
        }
      } else {
        if (statusEl) {
          statusEl.dataset.tone = 'error'
          statusEl.textContent =
            'Unable to submit right now. Please check your details or email yangjiang@56xyy.com.'
        }
      }
    } catch {
      if (statusEl) {
        statusEl.dataset.tone = 'error'
        statusEl.textContent =
          'Network error while submitting. Please try again or email yangjiang@56xyy.com.'
      }
    } finally {
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = false
        submitBtn.removeAttribute('aria-busy')
        submitBtn.textContent = 'Request a tailored quote'
      }
    }
  })

  applyPrefill()
}
