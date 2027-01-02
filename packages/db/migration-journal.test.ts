import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

interface JournalEntry {
  idx: number
  version: string
  when: number
  tag: string
  breakpoints: boolean
}

interface JournalFile {
  version: string
  dialect: string
  entries: JournalEntry[]
}

const EXPECTED_MIGRATION_WHENS: ReadonlyArray<{ tag: string; when: number }> = [
  { tag: '0000_fine_the_watchers', when: 1792578271271 },
  { tag: '0001_deep_leech', when: 1792638551732 },
  { tag: '0002_next_tenebrous', when: 1793332563070 },
  { tag: '0003_parched_amphibian', when: 1793849860724 },
  { tag: '0004_sweet_killer_shrike', when: 1793864599338 },
  { tag: '0005_loving_lenny_balinger', when: 1793972231715 },
  { tag: '0006_yellow_sage', when: 1794406187860 },
  { tag: '0007_blushing_pride', when: 1795354558923 },
  { tag: '0008_far_doctor_strange', when: 1796005608412 },
  { tag: '0009_production_catalog_seed', when: 1796005765929 },
  { tag: '0010_white_tyger_tiger', when: 1796094792008 },
  { tag: '0011_clever_lockheed', when: 1796550728699 },
  { tag: '0012_craft_catalog_seed', when: 1797147563668 },
  { tag: '0013_free_demos_1_1_seed', when: 1797158644955 },
  { tag: '0014_robust_karma', when: 1797236926072 },
  { tag: '0015_steady_spencer_smythe', when: 1797844483231 },
  { tag: '0016_dazzling_klaw', when: 1797907414046 },
  { tag: '0017_community_chat_seed', when: 1797907421436 },
  { tag: '0018_messy_killmonger', when: 1797911300821 },
  { tag: '0019_silky_thaddeus_ross', when: 1798079247310 },
  { tag: '0020_conscious_gorilla_man', when: 1798165488694 },
  { tag: '0021_modern_tomorrow_man', when: 1798171653017 },
  { tag: '0022_chemical_deathstrike', when: 1798173891830 },
  { tag: '0023_nasty_puppet_master', when: 1798275871900 },
  { tag: '0024_faithful_shadowcat', when: 1798381631956 },
  { tag: '0025_loose_arachne', when: 1798701916928 },
  { tag: '0026_third_purifiers', when: 1798824298439 },
  { tag: '0027_slimy_next_avengers', when: 1798863847931 },
]

describe('drizzle migration journal', () => {
  const drizzleDir = join(import.meta.dir, 'drizzle')
  const journal = JSON.parse(
    readFileSync(join(drizzleDir, 'meta', '_journal.json'), 'utf8'),
  ) as JournalFile

  test('matches EXPECTED_MIGRATION_WHENS in order without timestamp drift', () => {
    expect(journal.entries.map((entry) => ({ tag: entry.tag, when: entry.when }))).toEqual(
      EXPECTED_MIGRATION_WHENS,
    )
  })

  test('has sequential idx, strictly increasing timestamps, and matching SQL files', () => {
    for (let i = 0; i < journal.entries.length; i += 1) {
      const entry = journal.entries[i]
      expect(entry.idx).toBe(i)
      if (i > 0) {
        expect(entry.when).toBeGreaterThan(journal.entries[i - 1].when)
      }
      expect(existsSync(join(drizzleDir, `${entry.tag}.sql`))).toBe(true)
    }
  })
})
