import { JSX } from 'react'
import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { NotFoundContent } from '@/components/not-found-content'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('seo')
  return { title: t('notFoundTitle') }
}

export default function NotFound(): JSX.Element {
  return <NotFoundContent />
}
