/**
 * 大厅「随机昵称」昵称池与选取逻辑。
 * 池内至少八个中文主题昵称；选取结果保证与当前输入框内容不同。
 */
export const NICKNAME_POOL = [
  '月光狼人',
  '预言家的直觉',
  '女巫的解药',
  '守卫的守护',
  '猎人扳机',
  '深夜村口',
  '迷雾议会',
  '银月村民',
  '狼嚎回响',
  '沉默票型',
] as const

export type RandomNicknameOptions = {
  /** 当前输入框内容，选出的昵称与其不同（忽略首尾空白） */
  current?: string
  /** 随机源，默认 Math.random，便于测试注入 */
  random?: () => number
}

/**
 * 从昵称池中随机选取一个昵称。
 * 若存在候选昵称与 current 不同，则只在候选中选取；
 * 否则（池内全部与 current 相同）回退到整池，保证必有返回值。
 */
export function pickRandomNickname(options: RandomNicknameOptions = {}): string {
  const { current = '', random = Math.random } = options
  const normalized = current.trim()
  const candidates = NICKNAME_POOL.filter((name) => name !== normalized)
  const pool = candidates.length > 0 ? candidates : [...NICKNAME_POOL]
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)))
  return pool[index]
}