import { BASE } from './http'

/**
 * 流式对话：POST SSE，逐段回调 onChunk(text)。
 * 用 fetch + ReadableStream 解析（EventSource 不支持 POST）。
 */
export async function streamChat(messages, { onChunk, signal } = {}) {
  const res = await fetch(BASE + '/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // 同时接受 JSON，便于后端返回 4xx 错误信息
      Accept: 'text/event-stream, application/json'
    },
    body: JSON.stringify({ messages }),
    signal
  })

  if (!res.ok) {
    let message = 'AI 服务暂不可用'
    try {
      const json = await res.json()
      if (json && json.message) message = json.message
    } catch {
      // 忽略
    }
    throw new Error(message)
  }
  if (!res.body) throw new Error('当前浏览器不支持流式响应')

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  const handleFrame = (frame) => {
    for (const line of frame.split('\n')) {
      if (!line.startsWith('data:')) continue
      const payload = line.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      try {
        const obj = JSON.parse(payload)
        if (obj && obj.content) onChunk?.(obj.content)
      } catch {
        // 忽略无法解析的帧
      }
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let idx
    while ((idx = buffer.indexOf('\n\n')) >= 0) {
      handleFrame(buffer.slice(0, idx))
      buffer = buffer.slice(idx + 2)
    }
  }
  if (buffer.trim()) handleFrame(buffer)
}
