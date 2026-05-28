import { useState, useRef } from 'react'
import {
  Sparkles, RefreshCw, Copy, Check, Save, Clock,
  ChevronDown, ChevronUp, Wand2, GitBranch
} from 'lucide-react'
import { generatePost, rewritePost, generateVariants } from '../lib/claude'
import type { PostTone, PostLength } from '../lib/claude'
import { createPost, savePost } from '../lib/store'

const TONES: { value: PostTone; label: string }[] = [
  { value: 'professional',  label: 'Professional'  },
  { value: 'casual',        label: 'Casual'         },
  { value: 'storytelling',  label: 'Storytelling'   },
  { value: 'bold',          label: 'Bold'           },
  { value: 'educational',   label: 'Educational'    },
]

const LENGTHS: { value: PostLength; label: string; desc: string }[] = [
  { value: 'short',  label: 'Short',  desc: '~100w'  },
  { value: 'medium', label: 'Medium', desc: '~200w'  },
  { value: 'long',   label: 'Long',   desc: '~400w'  },
]

export default function Writer() {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState<PostTone>('professional')
  const [length, setLength] = useState<PostLength>('medium')
  const [includeHashtags, setIncludeHashtags] = useState(true)
  const [includeEmoji, setIncludeEmoji] = useState(false)
  const [hook, setHook] = useState('')
  const [cta, setCta] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [post, setPost] = useState('')
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [rewriteInstruction, setRewriteInstruction] = useState('')
  const [rewriting, setRewriting] = useState(false)
  const [variants, setVariants] = useState('')
  const [generatingVariants, setGeneratingVariants] = useState(false)
  const [showVariants, setShowVariants] = useState(false)
  const [activeTab, setActiveTab] = useState<'post' | 'variants'>('post')

  const postRef = useRef<HTMLTextAreaElement>(null)

  const wordCount = post.trim() ? post.trim().split(/\s+/).length : 0
  const charCount = post.length

  async function handleGenerate() {
    if (!topic.trim()) return
    setPost('')
    setVariants('')
    setActiveTab('post')
    setGenerating(true)
    try {
      await generatePost(
        { topic, tone, length, includeHashtags, includeEmoji, hook, cta },
        (chunk) => setPost(prev => prev + chunk)
      )
    } finally {
      setGenerating(false)
    }
  }

  async function handleRewrite() {
    if (!post.trim() || !rewriteInstruction.trim()) return
    setRewriting(true)
    const current = post
    setPost('')
    try {
      await rewritePost(current, rewriteInstruction, (chunk) => setPost(prev => prev + chunk))
    } finally {
      setRewriting(false)
      setRewriteInstruction('')
    }
  }

  async function handleVariants() {
    if (!post.trim()) return
    setVariants('')
    setGeneratingVariants(true)
    setShowVariants(true)
    setActiveTab('variants')
    try {
      await generateVariants(post, (chunk) => setVariants(prev => prev + chunk))
    } finally {
      setGeneratingVariants(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(post)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleSave() {
    const p = createPost({ content: post, status: 'draft', topic, tone })
    savePost(p)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex h-full">
      {/* Left panel — controls */}
      <div
        className="flex flex-col border-r overflow-y-auto"
        style={{ width: 300, borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
      >
        <div className="p-5 border-b" style={{ borderColor: 'hsl(220 13% 91%)' }}>
          <div className="flex items-center gap-2 mb-1">
            <div
              className="flex items-center justify-center rounded-lg"
              style={{ width: 28, height: 28, backgroundColor: 'hsl(221 83% 53% / 0.1)' }}
            >
              <Sparkles size={14} color="hsl(221 83% 53%)" />
            </div>
            <span className="font-semibold text-sm">AI Writer</span>
          </div>
          <p className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
            Generate LinkedIn posts powered by Claude
          </p>
        </div>

        <div className="p-5 flex flex-col gap-4 flex-1">
          {/* Topic */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'hsl(220 9% 46%)' }}>
              Topic / Brief
            </label>
            <textarea
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. Why most founders ship too slowly, and the one habit that fixed it for me"
              rows={3}
              className="w-full text-sm rounded-lg border px-3 py-2 resize-none outline-none focus:ring-2"
              style={{
                borderColor: 'hsl(220 13% 91%)',
                backgroundColor: 'hsl(220 14% 95%)',
                color: 'hsl(224 71% 4%)',
              }}
            />
          </div>

          {/* Tone */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'hsl(220 9% 46%)' }}>
              Tone
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TONES.map(t => (
                <button
                  key={t.value}
                  onClick={() => setTone(t.value)}
                  className="px-2.5 py-1 rounded-md text-xs border transition-colors"
                  style={{
                    backgroundColor: tone === t.value ? 'hsl(221 83% 53%)' : 'hsl(220 14% 95%)',
                    color: tone === t.value ? 'white' : 'hsl(224 71% 4%)',
                    borderColor: tone === t.value ? 'hsl(221 83% 53%)' : 'hsl(220 13% 91%)',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Length */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'hsl(220 9% 46%)' }}>
              Length
            </label>
            <div className="flex gap-2">
              {LENGTHS.map(l => (
                <button
                  key={l.value}
                  onClick={() => setLength(l.value)}
                  className="flex-1 py-2 rounded-lg border text-xs transition-colors"
                  style={{
                    backgroundColor: length === l.value ? 'hsl(221 83% 53%)' : 'hsl(220 14% 95%)',
                    color: length === l.value ? 'white' : 'hsl(224 71% 4%)',
                    borderColor: length === l.value ? 'hsl(221 83% 53%)' : 'hsl(220 13% 91%)',
                  }}
                >
                  <div className="font-medium">{l.label}</div>
                  <div className="opacity-70">{l.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={e => setIncludeHashtags(e.target.checked)}
                className="rounded"
              />
              <span className="text-xs">Hashtags</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeEmoji}
                onChange={e => setIncludeEmoji(e.target.checked)}
                className="rounded"
              />
              <span className="text-xs">Emoji</span>
            </label>
          </div>

          {/* Advanced */}
          <div>
            <button
              onClick={() => setShowAdvanced(v => !v)}
              className="flex items-center gap-1 text-xs font-medium"
              style={{ color: 'hsl(221 83% 53%)' }}
            >
              {showAdvanced ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              Advanced options
            </button>
            {showAdvanced && (
              <div className="mt-3 flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'hsl(220 9% 46%)' }}>
                    Opening hook
                  </label>
                  <input
                    value={hook}
                    onChange={e => setHook(e.target.value)}
                    placeholder="e.g. I almost quit in year 2..."
                    className="w-full text-sm rounded-lg border px-3 py-2 outline-none"
                    style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(220 14% 95%)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'hsl(220 9% 46%)' }}>
                    Call to action
                  </label>
                  <input
                    value={cta}
                    onChange={e => setCta(e.target.value)}
                    placeholder="e.g. Drop a comment if this resonates"
                    className="w-full text-sm rounded-lg border px-3 py-2 outline-none"
                    style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(220 14% 95%)' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || generating}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-medium transition-opacity"
            style={{
              backgroundColor: 'hsl(221 83% 53%)',
              color: 'white',
              opacity: !topic.trim() || generating ? 0.5 : 1,
              cursor: !topic.trim() || generating ? 'not-allowed' : 'pointer',
            }}
          >
            {generating ? (
              <><RefreshCw size={14} className="animate-spin" /> Generating…</>
            ) : (
              <><Sparkles size={14} /> Generate Post</>
            )}
          </button>
        </div>
      </div>

      {/* Right panel — editor + output */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Tabs */}
        {showVariants && (
          <div className="flex border-b px-6 pt-4 gap-4" style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}>
            {(['post', 'variants'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="pb-3 text-sm font-medium capitalize border-b-2 transition-colors"
                style={{
                  borderColor: activeTab === tab ? 'hsl(221 83% 53%)' : 'transparent',
                  color: activeTab === tab ? 'hsl(221 83% 53%)' : 'hsl(220 9% 46%)',
                }}
              >
                {tab === 'post' ? 'Your Post' : '3 Variants'}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'post' ? (
          <div className="flex-1 flex flex-col overflow-hidden p-6 gap-4">
            {/* Post editor */}
            <div
              className="flex-1 flex flex-col rounded-xl border overflow-hidden"
              style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
            >
              {/* Editor header */}
              <div
                className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor: 'hsl(220 13% 91%)' }}
              >
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'hsl(220 9% 46%)' }}>
                  LinkedIn Post
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
                    {wordCount}w · {charCount} chars
                    {charCount > 3000 && <span style={{ color: 'hsl(0 84% 60%)' }}> · Over limit</span>}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={handleCopy}
                      disabled={!post}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors"
                      style={{
                        borderColor: 'hsl(220 13% 91%)',
                        color: copied ? 'hsl(142 71% 45%)' : 'hsl(220 9% 46%)',
                        opacity: !post ? 0.4 : 1,
                      }}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={!post}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors"
                      style={{
                        borderColor: 'hsl(220 13% 91%)',
                        color: saved ? 'hsl(142 71% 45%)' : 'hsl(220 9% 46%)',
                        opacity: !post ? 0.4 : 1,
                      }}
                    >
                      {saved ? <Check size={12} /> : <Save size={12} />}
                      {saved ? 'Saved' : 'Save Draft'}
                    </button>
                    <button
                      onClick={handleVariants}
                      disabled={!post || generatingVariants}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors"
                      style={{
                        borderColor: 'hsl(220 13% 91%)',
                        color: 'hsl(220 9% 46%)',
                        opacity: !post || generatingVariants ? 0.4 : 1,
                      }}
                    >
                      <GitBranch size={12} />
                      Variants
                    </button>
                  </div>
                </div>
              </div>

              <textarea
                ref={postRef}
                value={post}
                onChange={e => setPost(e.target.value)}
                placeholder={generating ? '' : "Your LinkedIn post will appear here…\n\nOr start typing your own post and use the AI tools below to improve it."}
                className="flex-1 w-full resize-none p-4 text-sm outline-none leading-relaxed"
                style={{
                  color: 'hsl(224 71% 4%)',
                  backgroundColor: 'transparent',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                }}
              />

              {generating && (
                <div className="px-4 pb-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="rounded-full animate-bounce"
                        style={{
                          width: 5, height: 5,
                          backgroundColor: 'hsl(221 83% 53%)',
                          animationDelay: `${i * 150}ms`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>Claude is writing…</span>
                </div>
              )}
            </div>

            {/* Rewrite bar */}
            {post && (
              <div
                className="flex gap-2 rounded-xl border p-3"
                style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
              >
                <div
                  className="flex items-center justify-center rounded-lg flex-shrink-0"
                  style={{ width: 32, height: 32, backgroundColor: 'hsl(221 83% 53% / 0.08)' }}
                >
                  <Wand2 size={14} color="hsl(221 83% 53%)" />
                </div>
                <input
                  value={rewriteInstruction}
                  onChange={e => setRewriteInstruction(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleRewrite()}
                  placeholder="Rewrite instruction… e.g. make it shorter, add a personal story, make it more bold"
                  className="flex-1 text-sm outline-none"
                  style={{ color: 'hsl(224 71% 4%)', backgroundColor: 'transparent' }}
                />
                <button
                  onClick={handleRewrite}
                  disabled={!rewriteInstruction.trim() || rewriting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{
                    backgroundColor: 'hsl(221 83% 53%)',
                    color: 'white',
                    opacity: !rewriteInstruction.trim() || rewriting ? 0.5 : 1,
                  }}
                >
                  {rewriting ? <RefreshCw size={12} className="animate-spin" /> : <Wand2 size={12} />}
                  Rewrite
                </button>
              </div>
            )}

            {/* Schedule button */}
            {post && (
              <div className="flex gap-2">
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border"
                  style={{ borderColor: 'hsl(220 13% 91%)', color: 'hsl(220 9% 46%)' }}
                  onClick={() => {
                    const p = createPost({ content: post, status: 'draft', topic, tone })
                    savePost(p)
                    window.location.href = '/scheduled'
                  }}
                >
                  <Clock size={14} />
                  Schedule Post
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Variants tab */
          <div className="flex-1 overflow-y-auto p-6">
            <div
              className="rounded-xl border p-5"
              style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold">3 Variants</span>
                {generatingVariants && (
                  <span className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>Generating…</span>
                )}
              </div>
              <pre
                className="text-sm whitespace-pre-wrap leading-relaxed"
                style={{ color: 'hsl(224 71% 4%)', fontFamily: 'inherit' }}
              >
                {variants || (generatingVariants ? '' : 'Variants will appear here…')}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
