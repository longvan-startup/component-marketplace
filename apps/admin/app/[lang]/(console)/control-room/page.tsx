import type { Metadata } from 'next'
import { ControlRoomView } from '@/components/control-room/control-room-view'
import { resolveAdminApiMode } from '@/features/config/runtime-config'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getMessages()).controlRoom.metaTitle }
}

export default function ControlRoomPage() {
  return <ControlRoomView apiMode={resolveAdminApiMode()} />
}
