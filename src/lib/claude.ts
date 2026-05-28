import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

export type PostTone = 'professional' | 'casual' | 'storytelling' | 'bold' | 'educational'
export type PostLength = 'short' | 'medium' | 'long'

export interface GenerateOptions {
  topic: string
  tone: PostTone
  length: PostLength
  includeHashtags: boolean
  includeEmoji: boolean
  hook?: string
  cta?: string
}

const LENGTH_MAP: Record<PostLength, string> = {
  short:  '80–150 words',
  medium: '150–300 words',
  long:   '300–600 words',
}

const TONE_MAP: Record<PostTone, string> = {
  professional:  'polished, authoritative, and executive-level',
  casual:        'conversational, warm, and relatable',
  storytelling:  'narrative-driven with a personal anecdote or story arc',
  bold:          'punchy, opinionated, and attention-grabbing',
  educational:   'informative, structured with clear takeaways',
}

export async function generatePost(
  options: GenerateOptions,
  onChunk: (text: string) => void
): Promise<void> {
  const { topic, tone, length, includeHashtags, includeEmoji, hook, cta } = options

  const prompt = `Write a LinkedIn post about: "${topic}"

Tone: ${TONE_MAP[tone]}
Length: ${LENGTH_MAP[length]}
${hook ? `Opening hook to use or riff on: "${hook}"` : 'Start with a compelling hook that stops the scroll.'}
${cta ? `Call to action: "${cta}"` : ''}
${includeEmoji ? 'Use relevant emojis sparingly to add personality.' : 'Do not use emojis.'}
${includeHashtags ? 'End with 3–5 relevant hashtags.' : 'Do not include hashtags.'}

Format for LinkedIn: use short paragraphs (1–3 sentences), add line breaks for readability. Do not use markdown headers or bullet lists — use plain line breaks and dashes if needed.

Output only the post text, nothing else.`

  const stream = client.messages.stream({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      onChunk(event.delta.text)
    }
  }
}

export async function rewritePost(
  original: string,
  instruction: string,
  onChunk: (text: string) => void
): Promise<void> {
  const prompt = `Here is a LinkedIn post:

---
${original}
---

Rewrite it with this instruction: "${instruction}"

Keep the same core message but apply the instruction. Output only the rewritten post, nothing else.`

  const stream = client.messages.stream({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      onChunk(event.delta.text)
    }
  }
}

export async function generateVariants(
  original: string,
  onChunk: (text: string) => void
): Promise<void> {
  const prompt = `Here is a LinkedIn post:

---
${original}
---

Generate 3 alternative versions of this post. Each should have a different angle or hook but convey the same core message.

Format:
VARIANT 1:
[post text]

VARIANT 2:
[post text]

VARIANT 3:
[post text]

Output only the variants, nothing else.`

  const stream = client.messages.stream({
    model: 'claude-opus-4-5',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  })

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      onChunk(event.delta.text)
    }
  }
}
