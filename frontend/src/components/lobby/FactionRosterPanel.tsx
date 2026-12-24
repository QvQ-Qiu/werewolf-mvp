import { Collapse } from '../ui/Collapse'
import { ROLE_LABEL } from '../../lib/labels'
import {
  FACTION_ROSTERS,
  factionTotal,
  formatFactionEntries,
  rosterGrandTotal,
} from '../../lib/factionRoster'

/**
 * 大厅「阵营速查」面板：默认收起，展开后分阵营列出
 * 十人局每类角色及人数，并显示双方合计。
 */
export function FactionRosterPanel() {
  return (
    <Collapse title="阵营速查（十人局）">
      <div className="space-y-3">
        {FACTION_ROSTERS.map((faction) => (
          <div key={faction.key} data-faction={faction.key}>
            <p className="mb-1 text-xs text-dim">
              {faction.name}（合计 {factionTotal(faction)} 人）
            </p>
            <ul className="list-inside list-disc space-y-1 text-sm font-light leading-relaxed text-muted">
              {faction.entries.map((entry) => (
                <li key={entry.role}>
                  {ROLE_LABEL[entry.role]} × {entry.count}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="border-t border-subtle pt-2 text-xs text-dim">
          双方合计 {rosterGrandTotal()} 人 · {formatFactionEntries(FACTION_ROSTERS[0])} vs{' '}
          {formatFactionEntries(FACTION_ROSTERS[1])}
        </p>
      </div>
    </Collapse>
  )
}