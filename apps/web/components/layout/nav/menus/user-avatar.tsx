import type { AuthUser } from '@marketplace/shared'
import { profileInitials, safeAvatarUrl } from '@marketplace/web-kit/session/profile-initials'

/* The user's photo (https only) or their initials, on the violet avatar disc.
   `className` sets the size and the text size. */
export function UserAvatar({ user, className }: { user: AuthUser; className: string }) {
  const photo = safeAvatarUrl(user.image)
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-45 from-violet-600 to-violet-400 font-semibold text-primary-foreground ${className}`}
    >
      {photo ? (
        // biome-ignore lint/performance/noImgElement: a user photo from any https host; next/image would need every host allow-listed
        <img src={photo} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        profileInitials(user.name, user.email)
      )}
    </span>
  )
}
