import type { Role } from '../types/game'
import { ROLE_LABEL } from './labels'

/**
 * 十人局「阵营速查」数据：分阵营列出每类角色及人数，
 * 供大厅可展开面板与测试共用（纯数据 + 纯函数，无 DOM 依赖）。
 */
export interface FactionRosterEntry {
  role: Role
  count: number
}

export interface FactionRoster {
  key: 'wolf' | 'village'
  name: string
  entries: FactionRosterEntry[]
}

export const FACTION_ROSTERS: FactionRoster[] = [
  {
    key: 'wolf',
    name: '狼人阵营',
    entries: [{ role: 'wolf', count: 3 }],
  },
  {
    key: 'village',
    name: '好人阵营',
    entries: [
      { role: 'seer', count: 1 },
      { role: 'witch', count: 1 },
      { role: 'hunter', count: 1 },
      { role: 'guard', count: 1 },
      { role: 'villager', count: 3 },
    ],
  },
]

/** 单一阵营合计人数 */
export function factionTotal(faction: FactionRoster): number {
  return faction.entries.reduce((sum, entry) => sum + entry.count, 0)
}

/** 双方合计人数（十人局应为 10） */
export function rosterGrandTotal(rosters: FactionRoster[] = FACTION_ROSTERS): number {
  return rosters.reduce((sum, faction) => sum + factionTotal(faction), 0)
}

/** 阵营内角色摘要，如「预言家 × 1 · 女巫 × 1」 */
export function formatFactionEntries(faction: FactionRoster): string {
  return faction.entries.map((entry) => `${ROLE_LABEL[entry.role]} × ${entry.count}`).join(' · ')
}