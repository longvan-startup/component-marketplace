/** The language for Server Components. Client Components use ./client instead. */
import { notFound } from 'next/navigation'
import { lang } from 'next/root-params'
import { hasLocale, type Locale } from './config'
import { type Messages, messagesFor } from './messages'

export async function getLocale(): Promise<Locale> {
  const value = await lang()
  if (!value || !hasLocale(value)) notFound()
  return value
}

export async function getMessages(): Promise<Messages> {
  return messagesFor(await getLocale())
}
