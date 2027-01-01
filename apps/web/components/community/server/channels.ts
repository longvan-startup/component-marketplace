/** The channels every component group has. */
export const GROUP_CHANNELS = ['guide', 'help', 'showcase', 'ideas', 'chat'] as const

export type ComponentChannelKey = (typeof GROUP_CHANNELS)[number]
