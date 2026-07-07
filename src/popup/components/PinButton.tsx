interface PinButtonProps {
  pinned: boolean
  onToggle: () => void
  label?: string
}

export function PinButton({ pinned, onToggle, label = 'Pin item' }: PinButtonProps) {
  return (
    <button
      type="button"
      className={`btn-icon pin-btn ${pinned ? 'pinned' : ''}`}
      onClick={onToggle}
      aria-label={pinned ? 'Unpin' : label}
      title={pinned ? 'Unpin' : 'Pin'}
    >
      {pinned ? '⭐' : '☆'}
    </button>
  )
}
