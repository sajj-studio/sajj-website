'use client'
import {
  FC,
  SubmitEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useSpring, animated } from '@react-spring/web'
import styled from 'styled-components'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from './button'
import { TextInput } from './text-input'
import { Typography } from './typography'

export type QuizAnswer = { questionKey: string; answer: 'yes' | 'no' }

type Props = {
  selectedService: string
  answers: QuizAnswer[]
}

export const QuizForm: FC<Props> = ({ selectedService, answers }) => {
  const t = useTranslations('quiz.form')
  const tSeo = useTranslations('seo')
  const tCommon = useTranslations('common')
  const locale = useLocale()
  const [state, setState] = useState<'progress' | 'success' | 'error'>()
  const successRef = useRef<HTMLDivElement>(null)

  // Move focus to the confirmation so keyboard and screen reader users
  // know the form went through once it disappears.
  useEffect(() => {
    if (state === 'success') successRef.current?.focus()
  }, [state])

  // The form is a step inside /quiz, not its own route, so it has no
  // metadata of its own. Retitle the document while it is shown.
  const documentTitle = `${tSeo('quizFormTitle')} | ${tCommon('title')}`
  useEffect(() => {
    const previousTitle = document.title
    document.title = documentTitle
    return () => {
      document.title = previousTitle
    }
  }, [documentTitle])

  // Slide in from below on mount
  const spring = useSpring({
    from: { opacity: 0, y: 40 },
    to: { opacity: 1, y: 0 },
    config: { tension: 200, friction: 24 },
  })

  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (state === 'progress') return
      setState('progress')
      const formData = new FormData(event.target as HTMLFormElement)
      try {
        const res = await fetch('/api/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service: selectedService,
            answers,
            locale,
            name: formData.get('name'),
            email: formData.get('email'),
            company: formData.get('company'),
            comments: formData.get('comments'),
          }),
        })
        setState(res.ok ? 'success' : 'error')
      } catch {
        setState('error')
      }
    },
    [state, selectedService, answers, locale],
  )

  if (state === 'success') {
    return (
      <FormWrapper style={spring}>
        <SuccessMessage ref={successRef} tabIndex={-1} role="status">
          <Typography variant="title" color="blue">
            {t('successTitle')}
          </Typography>
          <Typography variant="body" color="blue">
            {t('successBody')}
          </Typography>
        </SuccessMessage>
      </FormWrapper>
    )
  }

  return (
    <FormWrapper style={spring}>
      <Typography variant="title" color="blue">
        {t('title')}
      </Typography>
      <Typography variant="body" color="blue">
        {t('subtitle')}
      </Typography>
      <Form name="Quiz Form" onSubmit={handleSubmit}>
        <TextInput label={t('nameLabel')} name="name" color="blue" required />
        <TextInput
          label={t('emailLabel')}
          name="email"
          type="email"
          color="blue"
          required
        />
        <TextInput label={t('companyLabel')} name="company" color="blue" />
        <TextInput
          render="textarea"
          label={t('commentsLabel')}
          name="comments"
          color="blue"
          // @ts-ignore
          rows="5"
        />
        <SubmitRow>
          {/* @ts-ignore */}
          <Button
            as="button"
            type="submit"
            state={state}
            disabled={state === 'progress'}
            aria-busy={state === 'progress'}
          >
            {t('send')}
          </Button>
          {state === 'error' && (
            <ErrorMessage variant="body" color="red" role="alert">
              {t('error')}
            </ErrorMessage>
          )}
        </SubmitRow>
      </Form>
    </FormWrapper>
  )
}

const FormWrapper = styled(animated.div)`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 0 2rem;
`

const Form = styled.form`
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
`

const SubmitRow = styled.div`
  text-align: center;
  margin-top: 1rem;
`

const SuccessMessage = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  outline: none;
`

const ErrorMessage = styled(Typography)`
  margin-top: 1.5rem;
`
