/**
 * 清空昵称：将昵称置空并把焦点放回昵称输入框。
 * 只通过 onChange 回传空昵称，不触碰开局配置（人格库/策略库等）。
 */
export function clearNickname(
  input: { focus(): void } | null | undefined,
  onChange: (value: string) => void,
): void {
  onChange('')
  input?.focus()
}