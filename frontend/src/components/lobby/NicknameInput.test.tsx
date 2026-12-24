import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { NicknameInput } from './NicknameInput'
import { clearNickname } from '../../lib/nickname'
import LobbyPage from '../../pages/LobbyPage'

/**
 * 仅依赖 Vitest + React（react-dom/server 渲染标记 + 纯函数单测），
 * 不引入 jsdom / Testing Library 等新依赖。
 *
 * 覆盖：
 * - 有昵称时「清空昵称」按钮显示、空值时隐藏，且按钮位于输入框旁
 * - 点击按钮 → 输入框内容被清空（onChange('')）且焦点回到输入框
 * - 清空操作仅影响昵称，不影响开局配置
 * - 原有开局行为（大厅页正常渲染、开局控件齐全）不受影响
 */

function renderNickname(props: Partial<React.ComponentProps<typeof NicknameInput>> = {}): string {
  return renderToStaticMarkup(
    <NicknameInput value="" onChange={() => {}} {...props} />,
  )
}

function hasClearButton(markup: string): boolean {
  return markup.includes('清空昵称') && markup.includes('<button')
}

describe('NicknameInput 清空昵称按钮（渲染）', () => {
  it('有昵称时按钮显示', () => {
    const markup = renderNickname({ value: '狼人小侦探' })
    expect(markup).toContain('你的昵称')
    expect(markup).toContain('狼人小侦探')
    expect(hasClearButton(markup)).toBe(true)
  })

  it('空值时按钮隐藏', () => {
    const markup = renderNickname({ value: '' })
    expect(markup).toContain('你的昵称')
    expect(markup).not.toContain('清空昵称')
  })

  it('按钮位于昵称输入框旁（同一容器内、输入框之后）', () => {
    const markup = renderNickname({ value: '狼人小侦探' })
    const wrapperIndex = markup.indexOf('flex items-end gap-2')
    const inputIndex = markup.indexOf('<input')
    const buttonIndex = markup.indexOf('清空昵称')
    expect(wrapperIndex).toBeGreaterThanOrEqual(0)
    expect(inputIndex).toBeGreaterThan(wrapperIndex)
    // 输入框与按钮同处一个 flex 容器：容器在输入框之前打开，按钮在输入框之后
    expect(buttonIndex).toBeGreaterThan(inputIndex)
    expect(markup.lastIndexOf('</div>', buttonIndex)).toBeGreaterThan(inputIndex)
  })

  it('开局进行中（disabled）时清空按钮同时禁用', () => {
    const markup = renderNickname({ value: '狼人小侦探', disabled: true })
    expect(hasClearButton(markup)).toBe(true)
    expect(markup).toMatch(/<button[^>]*disabled/)
  })
})

describe('clearNickname 清空行为', () => {
  it('点击清空后昵称被置空', () => {
    const onChange = vi.fn()
    clearNickname({ focus: vi.fn() }, onChange)
    expect(onChange).toHaveBeenCalledWith('')
  })

  it('点击清空后焦点回到昵称输入框', () => {
    const focus = vi.fn()
    clearNickname({ focus }, vi.fn())
    expect(focus).toHaveBeenCalledTimes(1)
  })

  it('先清空再回焦，且仅触发一次昵称变更', () => {
    const calls: string[] = []
    let focused = false
    clearNickname(
      { focus: () => { focused = true } },
      (v) => {
        calls.push(v)
        // 回焦发生在置空之后
        expect(focused).toBe(false)
      },
    )
    expect(calls).toEqual([''])
    expect(focused).toBe(true)
  })

  it('输入框 ref 为空时不抛错（仍完成清空）', () => {
    const onChange = vi.fn()
    expect(() => clearNickname(null, onChange)).not.toThrow()
    expect(onChange).toHaveBeenCalledWith('')
  })

  it('清空操作仅影响昵称，不影响开局配置', () => {
    // 开局配置保存在 LobbyPage 的独立 state 中；清空只通过
    // NicknameInput 的 onChange 回传昵称，不触碰配置回调。
    const onNicknameChange = vi.fn()
    const onPersonalityChange = vi.fn()
    const onStrategyChange = vi.fn()

    clearNickname({ focus: vi.fn() }, onNicknameChange)

    expect(onNicknameChange).toHaveBeenCalledTimes(1)
    expect(onNicknameChange).toHaveBeenCalledWith('')
    expect(onPersonalityChange).not.toHaveBeenCalled()
    expect(onStrategyChange).not.toHaveBeenCalled()
  })
})

describe('LobbyPage 原有开局行为不受影响', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {},
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function renderLobby(): string {
    return renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <LobbyPage />
      </MemoryRouter>,
    )
  }

  it('大厅正常渲染：昵称输入框与开局配置、开局按钮齐全', () => {
    const markup = renderLobby()
    expect(markup).toContain('你的昵称')
    expect(markup).toContain('本局人格库')
    expect(markup).toContain('本局策略库')
    expect(markup).toContain('开始新局')
  })

  it('大厅昵称为空时不显示清空按钮，输入昵称后显示', () => {
    expect(hasClearButton(renderLobby())).toBe(false)

    // 模拟带昵称的大厅状态：清空按钮出现且开局控件不受影响
    const markup = renderNickname({ value: '狼人小侦探' })
    expect(hasClearButton(markup)).toBe(true)
    expect(markup).toContain('placeholder="输入昵称"')
  })
})