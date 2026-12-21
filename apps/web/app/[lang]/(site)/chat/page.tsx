import type { Metadata } from 'next'
import { ChatWorkspaceClient } from '@/components/community/chat/chat-workspace-client'
import { getMessages } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages()
  return { title: m.communityChat.metaTitle, description: m.communityChat.metaDescription }
}

export default async function ChatPage() {
  return <ChatWorkspaceClient />
}
