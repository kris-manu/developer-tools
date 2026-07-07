import { addClipboardItem } from '../storage/clipboard-db'

export type Message =
  | { type: 'CLIPBOARD_COPY'; text: string; sourceUrl?: string }
  | { type: 'GET_CLIPBOARD_COUNT' }

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  if (message.type === 'CLIPBOARD_COPY') {
    addClipboardItem(message.text, message.sourceUrl)
      .then(() => sendResponse({ ok: true }))
      .catch((err: Error) => sendResponse({ ok: false, error: err.message }))
    return true
  }
  return false
})
