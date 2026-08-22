import { addClipboardItem } from '../storage/clipboard-db'

export type Message =
  | { type: 'CLIPBOARD_COPY'; text: string; sourceUrl?: string }
  | { type: 'GET_CLIPBOARD_COUNT' }

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  if (message.type === 'CLIPBOARD_COPY') {
    ;(async () => {
      try {
        await addClipboardItem(message.text, message.sourceUrl)
        sendResponse({ ok: true })
      } catch (err) {
        sendResponse({ ok: false, error: err instanceof Error ? err.message : 'Unknown error' })
      }
    })()
    return true // keeps message channel open for async sendResponse
  }
  return false
})
