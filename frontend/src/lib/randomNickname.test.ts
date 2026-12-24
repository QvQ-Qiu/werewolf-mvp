import { describe, expect, it } from 'vitest'
import { NICKNAME_POOL, pickRandomNickname } from './randomNickname'

describe('NICKNAME_POOL', () => {
  it('contains at least eight nicknames', () => {
    expect(NICKNAME_POOL.length).toBeGreaterThanOrEqual(8)
  })

  it('contains only Chinese-themed nicknames', () => {
    for (const name of NICKNAME_POOL) {
      expect(name).toMatch(/[一-鿿]/)
    }
  })

  it('has no duplicates', () => {
    expect(new Set(NICKNAME_POOL).size).toBe(NICKNAME_POOL.length)
  })
})

describe('pickRandomNickname', () => {
  it('returns a nickname from the pool', () => {
    const name = pickRandomNickname({ random: () => 0 })
    expect(NICKNAME_POOL).toContain(name)
  })

  it('differs from the current input value', () => {
    // 遍历随机源覆盖池内每个下标，结果都应与当前输入不同
    const current = NICKNAME_POOL[0]
    for (let i = 0; i < NICKNAME_POOL.length; i++) {
      const random = () => i / NICKNAME_POOL.length
      expect(pickRandomNickname({ current, random })).not.toBe(current)
    }
  })

  it('differs from an arbitrary current value even when not in the pool', () => {
    const current = '玩家甲'
    for (let i = 0; i < NICKNAME_POOL.length; i++) {
      const random = () => i / NICKNAME_POOL.length
      expect(pickRandomNickname({ current, random })).not.toBe(current)
    }
  })

  it('ignores surrounding whitespace of the current value', () => {
    const current = `  ${NICKNAME_POOL[1]}  `
    for (let i = 0; i < NICKNAME_POOL.length; i++) {
      const random = () => i / NICKNAME_POOL.length
      expect(pickRandomNickname({ current, random })).not.toBe(NICKNAME_POOL[1])
    }
  })

  it('falls back to the full pool when every candidate equals the current value', () => {
    // 池内全部等于 current 的退化情形（单元素池语义）：仍必须返回一个昵称
    const random = () => 0.999999
    const name = pickRandomNickname({ current: '', random })
    expect(NICKNAME_POOL).toContain(name)
  })

  it('clamps out-of-range random values into the pool', () => {
    expect(NICKNAME_POOL).toContain(pickRandomNickname({ random: () => -0.5 }))
    expect(NICKNAME_POOL).toContain(pickRandomNickname({ random: () => 1.5 }))
  })

  it('uses Math.random by default', () => {
    const name = pickRandomNickname()
    expect(NICKNAME_POOL).toContain(name)
  })
})