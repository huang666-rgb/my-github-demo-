<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { streamChat } from '../api/ai'

// AI 助手：调用后端 /api/ai/chat（后端转发 DeepSeek，SSE 流式返回）
const messages = ref([
  {
    role: 'assistant',
    content: '你好，我是这个作品集的 AI 助手。可以问我关于站主的技术栈、项目经历或文章内容。'
  }
])
const input = ref('')
const sending = ref(false)
const error = ref('')
const listRef = ref(null)
let controller = null

const scrollToBottom = async () => {
  await nextTick()
  if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight
}

const stop = () => {
  if (controller) {
    controller.abort()
    controller = null
  }
}

const send = async () => {
  const text = input.value.trim()
  if (!text || sending.value) return
  error.value = ''
  messages.value.push({ role: 'user', content: text })
  input.value = ''
  const reply = { role: 'assistant', content: '' }
  messages.value.push(reply)
  sending.value = true
  controller = new AbortController()
  try {
    await streamChat(
      messages.value
        .filter((m) => m.content)
        .map((m) => ({ role: m.role, content: m.content })),
      {
        onChunk: (chunk) => {
          reply.content += chunk
          scrollToBottom()
        },
        signal: controller.signal
      }
    )
  } catch (e) {
    if (e.name !== 'AbortError') {
      error.value = e.message || 'AI 服务异常，请稍后重试'
      if (!reply.content) messages.value.pop()
    }
  } finally {
    sending.value = false
    controller = null
    scrollToBottom()
  }
}

const onKeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    send()
  }
}

onBeforeUnmount(stop)
</script>

<template>
  <section class="page-section ai-page">
    <div class="page-head">
      <div class="page-tag">● AI / 流式对话</div>
      <h2 class="page-title">AI 助手</h2>
      <p class="page-desc">基于 DeepSeek 的流式对话，回答内容来自本站资料。</p>
    </div>

    <div class="chat">
      <div ref="listRef" class="chat-list">
        <div v-for="(m, i) in messages" :key="i" class="bubble" :class="m.role">
          <div class="role">{{ m.role === 'user' ? '我' : 'AI' }}</div>
          <div class="content">
            {{ m.content || (sending && i === messages.length - 1 ? '正在思考…' : '') }}
          </div>
        </div>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="composer">
        <textarea
          v-model="input"
          rows="2"
          placeholder="输入问题，Enter 发送，Shift + Enter 换行"
          @keydown="onKeydown"
        />
        <button v-if="sending" class="send-btn stop" @click="stop">停止</button>
        <button v-else class="send-btn" :disabled="!input.trim()" @click="send">发送</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ai-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--bg-soft);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
}

.chat-list {
  height: min(52vh, 480px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-right: 4px;
}

.bubble {
  max-width: 78%;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  align-self: flex-start;
}

.bubble.user {
  align-self: flex-end;
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

.role {
  font-size: 12px;
  opacity: 0.6;
  margin-bottom: 4px;
}

.content {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.7;
}

.error {
  color: #d14343;
  font-size: 13px;
}

.composer {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.composer textarea {
  flex: 1;
  min-height: 56px;
  max-height: 140px;
  resize: vertical;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.send-btn {
  height: 40px;
  padding: 0 20px;
  border: none;
  border-radius: 10px;
  background: var(--primary);
  color: var(--bg-card);
  font-size: 14px;
  cursor: pointer;
}

.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.send-btn.stop {
  background: #d14343;
  color: #fff;
}

@media (max-width: 600px) {
  .bubble {
    max-width: 92%;
  }
}
</style>
