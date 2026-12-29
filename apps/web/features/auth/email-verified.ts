/**
 * Lets the tab opened by the verification link talk to the tab that is still
 * waiting on the sign-up or sign-in page. Same browser only: on another device
 * nobody answers, and the new tab goes on by itself.
 */
const CHANNEL = 'luva-email-verified'

type Message = 'verified' | 'heard'

function openChannel(onMessage: (message: Message, reply: (message: Message) => void) => void) {
  if (typeof BroadcastChannel === 'undefined') return null
  const channel = new BroadcastChannel(CHANNEL)
  channel.onmessage = (event: MessageEvent<Message>) =>
    onMessage(event.data, (message) => channel.postMessage(message))
  return channel
}

/**
 * Tells waiting tabs that the email is verified.
 * @param onHeard Runs when one of them answers, so this tab is free to close.
 * @returns Stops listening for the answer.
 */
export function announceEmailVerified(onHeard: () => void): () => void {
  const channel = openChannel((message) => {
    if (message === 'heard') onHeard()
  })
  channel?.postMessage('verified')
  return () => channel?.close()
}

/**
 * Waits for the verification link to be used in another tab.
 * @returns Stops waiting.
 */
export function waitForEmailVerified(onVerified: () => void): () => void {
  const channel = openChannel((message, reply) => {
    if (message !== 'verified') return
    reply('heard')
    onVerified()
  })
  return () => channel?.close()
}
