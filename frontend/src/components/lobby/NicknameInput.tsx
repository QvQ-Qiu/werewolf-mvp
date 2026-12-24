import { useRef } from 'react'
import { X } from 'lucide-react'
import { clearNickname } from '../../lib/nickname'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

interface NicknameInputProps {
  value: string
  onChange: (value: string) => void
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>
  error?: string
  disabled?: boolean
}

/**
 * 大厅昵称输入框：有昵称时在输入框旁显示「清空昵称」按钮，
 * 点击后清空输入框并将焦点放回输入框；仅清空昵称，不影响开局配置。
 */
export function NicknameInput({ value, onChange, onKeyDown, error, disabled }: NicknameInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleClear() {
    clearNickname(inputRef.current, onChange)
  }

  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <Input
          ref={inputRef}
          label="你的昵称"
          placeholder="输入昵称"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          error={error}
          autoComplete="nickname"
        />
      </div>
      {value.length > 0 && (
        <Button
          variant="secondary"
          size="md"
          onClick={handleClear}
          disabled={disabled}
          title="清空昵称"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          清空昵称
        </Button>
      )}
    </div>
  )
}