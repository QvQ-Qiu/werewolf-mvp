// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LobbyPage from './LobbyPage'
import * as client from '../api/client'
import type { LibraryListItem } from '../types/libraries'

vi.mock('../api/client', () => ({
  checkHealth: vi.fn(),
  createGame: vi.fn(),
  listPersonalityLibraries: vi.fn(),
  listStrategyLibraries: vi.fn(),
}))

const PERSONALITY_LIBS: LibraryListItem[] = [
  { id: 'default', name: '基础库', is_builtin: true },
  { id: 'lib-wolf', name: '狼性人格库', is_builtin: false },
]
const STRATEGY_LIBS: LibraryListItem[] = [
  { id: 'default', name: '基础库', is_builtin: true },
  { id: 'lib-strat', name: '悍跳策略库', is_builtin: false },
]

function renderLobby() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LobbyPage />} />
        <Route path="/game/:id" element={<div>对局路由已到达</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

function getNicknameInput(): HTMLInputElement {
  return screen.getByLabelText('你的昵称') as HTMLInputElement
}

function getClearButton(): HTMLButtonElement | null {
  return screen.queryByRole('button', { name: /清空昵称/ })
}

afterEach(() => {
  cleanup()
})

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  vi.mocked(client.checkHealth).mockResolvedValue({ ok: true, llm: undefined })
  vi.mocked(client.listPersonalityLibraries).mockResolvedValue(PERSONALITY_LIBS)
  vi.mocked(client.listStrategyLibraries).mockResolvedValue(STRATEGY_LIBS)
  vi.mocked(client.createGame).mockResolvedValue({ game_id: 'g-42' } as Awaited<ReturnType<typeof client.createGame>>)
})

describe('LobbyPage 清空昵称按钮', () => {
  it('昵称输入框旁有「清空昵称」按钮，空值时隐藏', async () => {
    renderLobby()
    await waitFor(() => expect(getNicknameInput()).toBeTruthy())

    // 初始为空：按钮隐藏
    expect(getClearButton()).toBeNull()

    // 输入昵称后：按钮出现
    fireEvent.change(getNicknameInput(), { target: { value: '狼人小侦探' } })
    expect(getClearButton()).not.toBeNull()
  })

  it('点击按钮后输入框被清空、按钮隐藏且焦点回到输入框', async () => {
    renderLobby()
    await waitFor(() => expect(getNicknameInput()).toBeTruthy())

    const input = getNicknameInput()
    fireEvent.change(input, { target: { value: '狼人小侦探' } })

    const clearButton = getClearButton()!
    fireEvent.click(clearButton)

    expect(getNicknameInput().value).toBe('')
    expect(getClearButton()).toBeNull()
    expect(document.activeElement).toBe(getNicknameInput())
  })

  it('清空操作仅影响昵称，不影响开局配置', async () => {
    renderLobby()
    await waitFor(() => expect(getNicknameInput()).toBeTruthy())

    // 选择非默认开局配置
    const personalitySelect = screen.getByLabelText('本局人格库') as HTMLSelectElement
    const strategySelect = screen.getByLabelText('本局策略库') as HTMLSelectElement
    fireEvent.change(personalitySelect, { target: { value: 'lib-wolf' } })
    fireEvent.change(strategySelect, { target: { value: 'lib-strat' } })

    fireEvent.change(getNicknameInput(), { target: { value: '狼人小侦探' } })
    fireEvent.click(getClearButton()!)

    expect(getNicknameInput().value).toBe('')
    expect((screen.getByLabelText('本局人格库') as HTMLSelectElement).value).toBe('lib-wolf')
    expect((screen.getByLabelText('本局策略库') as HTMLSelectElement).value).toBe('lib-strat')
  })

  it('原有开局行为不受影响：清空后仍可正常创建对局', async () => {
    renderLobby()
    await waitFor(() => expect(getNicknameInput()).toBeTruthy())

    fireEvent.change(screen.getByLabelText('本局人格库'), { target: { value: 'lib-wolf' } })
    fireEvent.change(screen.getByLabelText('本局策略库'), { target: { value: 'lib-strat' } })

    // 输入昵称 → 清空 → 重新输入，再开局
    fireEvent.change(getNicknameInput(), { target: { value: '狼人小侦探' } })
    fireEvent.click(getClearButton()!)
    expect(getNicknameInput().value).toBe('')

    fireEvent.change(getNicknameInput(), { target: { value: '  狼人小侦探  ' } })
    fireEvent.click(screen.getByRole('button', { name: /开始新局/ }))

    await waitFor(() => expect(client.createGame).toHaveBeenCalledWith('狼人小侦探', {
      personalityLibraryId: 'lib-wolf',
      strategyLibraryId: 'lib-strat',
    }))
    expect(await screen.findByText('对局路由已到达')).toBeTruthy()
  })
})