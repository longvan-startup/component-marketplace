/** Maps a React Native fontWeight to the matching Inter font file. */
export function resolveInterFamily(
  weight: string | number | undefined,
  nested: boolean,
): string | null {
  if (weight === undefined) return nested ? null : 'Inter_400Regular'
  const value = weight === 'bold' ? 700 : weight === 'normal' ? 400 : Number(weight)
  if (value >= 700) return 'Inter_700Bold'
  if (value >= 600) return 'Inter_600SemiBold'
  if (value >= 500) return 'Inter_500Medium'
  return 'Inter_400Regular'
}
