function getCopiedText(event: ClipboardEvent): string {
  const fromClipboard = event.clipboardData?.getData('text/plain')
  if (fromClipboard?.trim()) return fromClipboard.trim()

  const selection = window.getSelection()?.toString()
  return selection?.trim() ?? ''
}

document.addEventListener(
  'copy',
  (event) => {
    const text = getCopiedText(event)
    if (!text) return

    chrome.runtime.sendMessage({
      type: 'CLIPBOARD_COPY',
      text,
      sourceUrl: location.href,
    })
  },
  true,
)
