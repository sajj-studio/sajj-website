import { NextResponse } from 'next/server'
import messages from '@/messages/en.json'

const SERVICES = ['web-design', 'hosting', 'seo'] as const
type Service = (typeof SERVICES)[number]

type QuizAnswer = { questionKey: string; answer: 'yes' | 'no' }

type QuizSubmission = {
  service: Service
  answers: QuizAnswer[]
  name: string
  email: string
  company?: string
  comments?: string
  locale?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const str = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

function parseSubmission(body: unknown): QuizSubmission | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>

  const service = b.service as Service
  if (!SERVICES.includes(service)) return null

  const name = str(b.name, 200)
  const email = str(b.email, 320)
  if (!name || !EMAIL_RE.test(email)) return null

  const questions = messages.quiz[service] as Record<string, string>
  const answers = Array.isArray(b.answers)
    ? (b.answers as unknown[])
        .slice(0, 20)
        .filter(
          (a): a is QuizAnswer =>
            !!a &&
            typeof a === 'object' &&
            typeof (a as QuizAnswer).questionKey === 'string' &&
            (a as QuizAnswer).questionKey in questions &&
            ['yes', 'no'].includes((a as QuizAnswer).answer),
        )
    : []

  return {
    service,
    answers,
    name,
    email,
    company: str(b.company, 200),
    comments: str(b.comments, 5000),
    locale: str(b.locale, 5),
  }
}

function buildEmail(s: QuizSubmission) {
  const questions = messages.quiz[s.service] as Record<string, string>
  const serviceLabel = questions.label

  const rows: [string, string][] = [
    ['Name', s.name],
    ['Email', s.email],
    ['Company', s.company || '—'],
    ['Language', s.locale || '—'],
  ]
  const answerRows: [string, string][] = s.answers.map(a => [
    questions[a.questionKey],
    a.answer === 'yes' ? 'Yes' : 'No',
  ])

  const table = (items: [string, string][]) =>
    `<table cellpadding="6" style="border-collapse:collapse">${items
      .map(
        ([k, v]) =>
          `<tr><td style="vertical-align:top;color:#555"><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`,
      )
      .join('')}</table>`

  const html = `
    <h2>New quiz submission: ${escapeHtml(serviceLabel)}</h2>
    <h3>Contact</h3>
    ${table(rows)}
    <h3>Answers</h3>
    ${answerRows.length ? table(answerRows) : '<p>—</p>'}
    <h3>Additional comments</h3>
    <p style="white-space:pre-wrap">${escapeHtml(s.comments || '—')}</p>
  `

  const text = [
    `New quiz submission: ${serviceLabel}`,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Answers:',
    ...answerRows.map(([q, a]) => `- ${q} ${a}`),
    '',
    'Additional comments:',
    s.comments || '—',
  ].join('\n')

  return {
    subject: `Quiz: ${serviceLabel} — ${s.name}`,
    html,
    text,
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.QUIZ_TO_EMAIL
  const from = process.env.RESEND_FROM_EMAIL
  if (!apiKey || !to || !from) {
    console.error('Quiz form: missing Resend environment variables')
    return NextResponse.json({ error: 'Not configured' }, { status: 500 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const submission = parseSubmission(body)
  if (!submission) {
    return NextResponse.json({ error: 'Invalid submission' }, { status: 400 })
  }

  const { subject, html, text } = buildEmail(submission)

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: to.split(',').map(e => e.trim()),
      reply_to: submission.email,
      subject,
      html,
      text,
    }),
  })

  if (!res.ok) {
    console.error('Quiz form: Resend error', res.status, await res.text())
    return NextResponse.json({ error: 'Failed to send' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
