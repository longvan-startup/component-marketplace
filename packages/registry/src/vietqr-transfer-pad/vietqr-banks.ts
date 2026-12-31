/** Vietnamese bank names and their 6-digit NAPAS BINs, and the lookup between them. */

export const BANK_BINS: Record<string, string> = {
  'MB Bank': '970422',
  MB: '970422',
  Techcombank: '970407',
  TCB: '970407',
  Vietcombank: '970436',
  VCB: '970436',
  ACB: '970416',
  BIDV: '970418',
  VietinBank: '970415',
  CTG: '970415',
  TPBank: '970423',
  VPBank: '970432',
  Sacombank: '970403',
  Agribank: '970405',
  HDBank: '970437',
  VIB: '970441',
  SHB: '970443',
  OCB: '970448',
  MSB: '970426',
  Eximbank: '970431',
  LPBank: '970449',
  SeABank: '970440',
  SCB: '970429',
  NCB: '970419',
  ABBank: '970425',
  VietABank: '970427',
  'Nam A Bank': '970428',
  'Bac A Bank': '970409',
  PVcomBank: '970412',
  PGBank: '970430',
  VietBank: '970433',
  BaoVietBank: '970438',
  KienLongBank: '970452',
  SaigonBank: '970400',
  'Ban Viet': '970454',
  BVBank: '970454',
  VietCapitalBank: '970454',
  'Co-opBank': '970446',
  MBV: '970414',
  CBBank: '970444',
  VCBNeo: '970444',
  ShinhanBank: '970424',
  Shinhan: '970424',
  IndovinaBank: '970434',
  Woori: '970457',
  CIMB: '422589',
  Cake: '546034',
  'Cake by VPBank': '546034',
  Ubank: '546035',
  'Ubank by VPBank': '546035',
  Timo: '963388',
}

function words(name: string): string[] {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

const BIN_BY_KEY = new Map(
  Object.entries(BANK_BINS).map(([name, bin]) => [words(name).join(''), bin]),
)

/**
 * Finds the 6-digit NAPAS BIN of a bank. An explicit BIN wins over the name. A name
 * matches on whole words only, so "mb" inside "Vietcombank" does not count, and a
 * longer bank name hides the shorter ones inside it.
 * @returns `null` when the BIN is malformed, or the name fits no bank or several.
 * Money would go to the wrong place on a guess, so there is no default bank.
 */
export function resolveBankBin(bankName: string, explicitBin?: string): string | null {
  const explicit = explicitBin?.trim()
  if (explicit) return /^\d{6}$/.test(explicit) ? explicit : null

  const parts = words(bankName)
  const found: { from: number; to: number; bin: string }[] = []
  for (let from = 0; from < parts.length; from++) {
    for (let to = from + 1; to <= parts.length; to++) {
      const bin = BIN_BY_KEY.get(parts.slice(from, to).join(''))
      if (bin) found.push({ from, to, bin })
    }
  }
  const longest = found.filter(
    (a) => !found.some((b) => b !== a && b.from <= a.from && b.to >= a.to),
  )
  const bins = new Set(longest.map((match) => match.bin))
  return bins.size === 1 ? ([...bins][0] ?? null) : null
}

/**
 * Removes the spaces, dots and dashes people group an account number with.
 * @returns `null` unless 6 to 19 digits are left. A letter is never dropped, because
 * the digits around it can be somebody else's account.
 */
export function normalizeAccountNumber(accountNumber: string): string | null {
  const digits = accountNumber.replace(/[\s.-]/g, '')
  return /^\d{6,19}$/.test(digits) ? digits : null
}
