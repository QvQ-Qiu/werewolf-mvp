import { describe, expect, it } from 'vitest'
import {
  FACTION_ROSTERS,
  factionTotal,
  formatFactionEntries,
  rosterGrandTotal,
} from './factionRoster'

function factionByKey(key: 'wolf' | 'village') {
  const faction = FACTION_ROSTERS.find((f) => f.key === key)
  expect(faction).toBeDefined()
  return faction!
}

describe('factionRoster — 十人局阵营速查数据', () => {
  it('lists exactly two factions', () => {
    expect(FACTION_ROSTERS.map((f) => f.key)).toEqual(['wolf', 'village'])
  })

  it('wolf faction has 3 wolves', () => {
    const wolf = factionByKey('wolf')
    expect(wolf.name).toBe('狼人阵营')
    expect(wolf.entries).toEqual([{ role: 'wolf', count: 3 }])
    expect(factionTotal(wolf)).toBe(3)
  })

  it('village faction lists seer/witch/hunter/guard ×1 and villager ×3', () => {
    const village = factionByKey('village')
    expect(village.name).toBe('好人阵营')
    expect(village.entries).toEqual([
      { role: 'seer', count: 1 },
      { role: 'witch', count: 1 },
      { role: 'hunter', count: 1 },
      { role: 'guard', count: 1 },
      { role: 'villager', count: 3 },
    ])
    expect(factionTotal(village)).toBe(7)
  })

  it('every faction total equals the sum of its entry counts', () => {
    for (const faction of FACTION_ROSTERS) {
      const sum = faction.entries.reduce((acc, e) => acc + e.count, 0)
      expect(factionTotal(faction)).toBe(sum)
    }
  })

  it('shows both-side grand total of 10 players', () => {
    expect(rosterGrandTotal()).toBe(10)
    expect(rosterGrandTotal()).toBe(
      factionTotal(factionByKey('wolf')) + factionTotal(factionByKey('village')),
    )
  })

  it('formats per-faction role summaries with counts', () => {
    expect(formatFactionEntries(factionByKey('wolf'))).toBe('狼人 × 3')
    expect(formatFactionEntries(factionByKey('village'))).toBe(
      '预言家 × 1 · 女巫 × 1 · 猎人 × 1 · 守卫 × 1 · 村民 × 3',
    )
  })
})