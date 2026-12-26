import { isValidCalculatorContact } from '@/lib/calculator/lead-options'
import { createTimeoutSignal } from '@/scripts/lib/timeout-signal'

const dialog = document.querySelector<HTMLDialogElement>('#calculator-lead-dialog')
const form = document.querySelector<HTMLFormElement>('#calculator-lead-form')
const close = dialog?.querySelector<HTMLButtonElement>('[data-lead-close]')
const button = form?.querySelector<HTMLButtonElement>('[type="submit"]')
const result = form?.querySelector<HTMLElement>('[data-lead-result]')
let snapshot: { toolType: unknown; calculatorInputs: unknown; estimatedOutputs: unknown } | null =
  null
const english = dialog?.dataset.locale === 'en'

if (english && form) {
  form.querySelectorAll<HTMLInputElement>('[required]').forEach((input) => {
    input.addEventListener('invalid', () => {
      input.setCustomValidity(
        input.type === 'checkbox'
          ? 'Please agree to the Privacy Notice.'
          : 'Please fill out this field.'
      )
    })
    input.addEventListener('input', () => input.setCustomValidity(''))
    input.addEventListener('change', () => input.setCustomValidity(''))
  })
}

let submitting = false
let completed = false

document.addEventListener('calculator:lead', (event) => {
  if (!(event instanceof CustomEvent) || !event.detail || !dialog || submitting) return
  snapshot =
    typeof structuredClone === 'function'
      ? structuredClone(event.detail)
      : JSON.parse(JSON.stringify(event.detail))
  completed = false
  form?.reset()
  form
    ?.querySelectorAll<HTMLInputElement>('[required]')
    .forEach((input) => input.setCustomValidity(''))
  if (result) result.textContent = ''
  if (button) button.disabled = false
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal()
  } else {
    dialog.setAttribute('open', '')
  }
})
close?.addEventListener('click', () => {
  if (!submitting) dialog?.close()
})
dialog?.addEventListener('cancel', (event) => {
  if (submitting) event.preventDefault()
})
form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (!snapshot || !button || !result || submitting || completed) return
  const data = new FormData(form)
  const handle = String(data.get('phoneOrWechat') || '').trim()
  if (!isValidCalculatorContact(handle)) {
    result.textContent = english
      ? 'Enter a valid phone number or WeChat ID (starting with a letter, 6–20 letters, digits, underscores or hyphens).'
      : '请填写有效的手机号或微信号（字母开头，6–20位字母、数字、下划线或横线）。'
    form.querySelector<HTMLInputElement>('[name=phoneOrWechat]')?.focus()
    return
  }
  let failure = english
    ? 'We could not confirm your submission. Your details are still in the form. Please try again later.'
    : '提交未确认，已保留填写的信息，请稍后重试。'
  submitting = true
  button.disabled = true
  form.setAttribute('aria-busy', 'true')
  result.textContent = english ? 'Submitting…' : '正在提交…'
  const timeout = createTimeoutSignal(15000)
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadSource: 'website_calculator',
        submittedAt: new Date().toISOString(),
        toolType: snapshot.toolType,
        calculatorInputs: snapshot.calculatorInputs,
        estimatedOutputs: snapshot.estimatedOutputs,
        contact: {
          name: data.get('name'),
          phoneOrWechat: data.get('phoneOrWechat'),
          company: data.get('company'),
          extraTags: data.getAll('extraTags'),
        },
        privacyConsent: data.get('privacyConsent'),
        website: data.get('website'),
        formToken: data.get('formToken'),
      }),
      signal: timeout.signal,
    })
    const payload: unknown = await response.json()
    if (
      (response.status === 400 || response.status === 403 || response.status === 429) &&
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof payload.error === 'string'
    ) {
      const code = 'code' in payload ? payload.code : undefined
      failure = english
        ? response.status === 429
          ? 'Too many submissions. Please try again later.'
          : code === 'submitted_too_fast'
            ? 'Submitted too quickly. Please wait a moment and try again.'
            : code === 'origin_not_allowed'
              ? 'Please submit your enquiry directly from the official website page.'
              : code === 'form_token_expired' || code === 'form_token_invalid'
                ? 'This form session has expired. Please refresh the page and try again.'
                : 'Please check your information and estimate, then try again.'
        : payload.error
    }
    if (
      !response.ok ||
      !payload ||
      typeof payload !== 'object' ||
      !('success' in payload) ||
      payload.success !== true
    )
      throw new Error('submission failed')
    completed = true
    result.textContent = english
      ? 'Submitted successfully. Our business team will contact you about your requirements.'
      : '提交成功！商务团队将根据您的需求与您联系。'
    form.reset()
  } catch {
    result.textContent = failure
  } finally {
    timeout.clear()
    submitting = false
    button.disabled = completed
    form.removeAttribute('aria-busy')
  }
})
