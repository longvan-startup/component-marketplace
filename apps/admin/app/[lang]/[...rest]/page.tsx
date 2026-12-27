import { notFound } from 'next/navigation'

/* Any unknown address lands here, so the 404 page is shown in the chosen language. */
export default function UnknownRoute() {
  notFound()
}
