import { useState, useEffect } from 'react'
import { Clock, Send, Trash2, Edit2, Calendar, CheckCircle2, AlertCircle } from 'lucide-react'
import { getPosts, deletePost, updatePost } from '../lib/store'
import type { Post } from '../lib/store'
import { format, parseISO, isPast } from 'date-fns'

export default function Scheduled() {
  const [posts, setPosts] = useState<Post[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editTime, setEditTime] = useState('')

  function reload() { setPosts(getPosts()) }

  useEffect(() => {
    reload()
    // Check for due posts every minute
    const interval = setInterval(() => {
      const all = getPosts()
      let changed = false
      all.forEach(p => {
        if (p.status === 'scheduled' && p.scheduledAt && isPast(parseISO(p.scheduledAt))) {
          updatePost(p.id, { status: 'published', publishedAt: new Date().toISOString() })
          changed = true
        }
      })
      if (changed) reload()
    }, 60_000)
    return () => clearInterval(interval)
  }, [])

  const drafts     = posts.filter(p => p.status === 'draft')
  const scheduled  = posts.filter(p => p.status === 'scheduled').sort((a, b) =>
    new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime()
  )
  const published  = posts.filter(p => p.status === 'published').sort((a, b) =>
    new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime()
  )

  function handleSchedule(id: string) {
    if (!editDate || !editTime) return
    const iso = new Date(`${editDate}T${editTime}`).toISOString()
    updatePost(id, { status: 'scheduled', scheduledAt: iso })
    setEditId(null)
    reload()
  }

  function handleDelete(id: string) {
    deletePost(id)
    reload()
  }

  function handlePublishNow(p: Post) {
    updatePost(p.id, { status: 'published', publishedAt: new Date().toISOString() })
    // Simulate mock analytics
    setTimeout(() => {
      updatePost(p.id, {
        impressions: Math.floor(Math.random() * 3000) + 500,
        likes: Math.floor(Math.random() * 80) + 5,
        comments: Math.floor(Math.random() * 20),
        reposts: Math.floor(Math.random() * 15),
        clicks: Math.floor(Math.random() * 120) + 10,
      })
      reload()
    }, 1500)
    reload()
  }

  const Section = ({ title, count, children }: { title: string; count: number; children: React.ReactNode }) => (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'hsl(220 9% 46%)' }}>
          {title}
        </span>
        <span
          className="text-xs px-1.5 py-0.5 rounded-md font-medium"
          style={{ backgroundColor: 'hsl(220 14% 95%)', color: 'hsl(220 9% 46%)' }}
        >
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  )

  const PostCard = ({ p }: { p: Post }) => (
    <div
      className="rounded-xl border p-4 flex flex-col gap-3"
      style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
    >
      {/* Status + time */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {p.status === 'published' && <CheckCircle2 size={14} color="hsl(142 71% 45%)" />}
          {p.status === 'scheduled' && <Clock size={14} color="hsl(38 92% 50%)" />}
          {p.status === 'draft'     && <AlertCircle size={14} color="hsl(220 9% 46%)" />}
          <span
            className="text-xs font-medium capitalize"
            style={{
              color: p.status === 'published' ? 'hsl(142 71% 45%)'
                   : p.status === 'scheduled' ? 'hsl(38 92% 50%)'
                   : 'hsl(220 9% 46%)',
            }}
          >
            {p.status === 'scheduled' && p.scheduledAt
              ? format(parseISO(p.scheduledAt), 'MMM d, h:mm a')
              : p.status === 'published' && p.publishedAt
                ? `Published ${format(parseISO(p.publishedAt), 'MMM d, h:mm a')}`
                : 'Draft'}
          </span>
        </div>
        <button onClick={() => handleDelete(p.id)} className="opacity-40 hover:opacity-100 transition-opacity">
          <Trash2 size={13} color="hsl(0 84% 60%)" />
        </button>
      </div>

      {/* Content */}
      <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'hsl(224 71% 4%)' }}>
        {p.content}
      </p>

      {/* Published analytics */}
      {p.status === 'published' && p.impressions !== undefined && (
        <div className="grid grid-cols-4 gap-2 pt-2 border-t" style={{ borderColor: 'hsl(220 13% 91%)' }}>
          {[
            { label: 'Impressions', value: p.impressions?.toLocaleString() },
            { label: 'Likes',       value: p.likes },
            { label: 'Comments',    value: p.comments },
            { label: 'Reposts',     value: p.reposts },
          ].map(m => (
            <div key={m.label} className="text-center">
              <div className="text-sm font-semibold">{m.value}</div>
              <div className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>{m.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {p.status === 'draft' && (
        <div className="flex flex-col gap-2">
          {editId === p.id ? (
            <div className="flex gap-2 items-end">
              <div className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>Date</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={e => setEditDate(e.target.value)}
                  className="text-xs border rounded px-2 py-1"
                  style={{ borderColor: 'hsl(220 13% 91%)' }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>Time</label>
                <input
                  type="time"
                  value={editTime}
                  onChange={e => setEditTime(e.target.value)}
                  className="text-xs border rounded px-2 py-1"
                  style={{ borderColor: 'hsl(220 13% 91%)' }}
                />
              </div>
              <button
                onClick={() => handleSchedule(p.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
              >
                Confirm
              </button>
              <button
                onClick={() => setEditId(null)}
                className="px-3 py-1.5 rounded-lg text-xs border"
                style={{ borderColor: 'hsl(220 13% 91%)', color: 'hsl(220 9% 46%)' }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => { setEditId(p.id); setEditDate(''); setEditTime('') }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border flex-1 justify-center"
                style={{ borderColor: 'hsl(220 13% 91%)', color: 'hsl(220 9% 46%)' }}
              >
                <Calendar size={12} /> Schedule
              </button>
              <button
                onClick={() => handlePublishNow(p)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs flex-1 justify-center font-medium"
                style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
              >
                <Send size={12} /> Post Now
              </button>
            </div>
          )}
        </div>
      )}

      {p.status === 'scheduled' && (
        <div className="flex gap-2">
          <button
            onClick={() => { setEditId(p.id); setEditDate(''); setEditTime('') }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border"
            style={{ borderColor: 'hsl(220 13% 91%)', color: 'hsl(220 9% 46%)' }}
          >
            <Edit2 size={12} /> Reschedule
          </button>
          <button
            onClick={() => handlePublishNow(p)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
          >
            <Send size={12} /> Post Now
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div className="p-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 34, height: 34, backgroundColor: 'hsl(221 83% 53% / 0.1)' }}
        >
          <Clock size={16} color="hsl(221 83% 53%)" />
        </div>
        <div>
          <h1 className="text-lg font-semibold">Scheduled Posts</h1>
          <p className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
            {scheduled.length} queued · {published.length} published
          </p>
        </div>
        <a
          href="/writer"
          className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium"
          style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
        >
          + New Post
        </a>
      </div>

      <div className="flex flex-col gap-8">
        {scheduled.length > 0 && (
          <Section title="Scheduled" count={scheduled.length}>
            {scheduled.map(p => <PostCard key={p.id} p={p} />)}
          </Section>
        )}

        {drafts.length > 0 && (
          <Section title="Drafts" count={drafts.length}>
            {drafts.map(p => <PostCard key={p.id} p={p} />)}
          </Section>
        )}

        {published.length > 0 && (
          <Section title="Published" count={published.length}>
            {published.slice(0, 5).map(p => <PostCard key={p.id} p={p} />)}
          </Section>
        )}

        {posts.length === 0 && (
          <div
            className="rounded-xl border p-12 text-center"
            style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
          >
            <Clock size={32} color="hsl(220 9% 70%)" className="mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">No posts yet</p>
            <p className="text-xs mb-4" style={{ color: 'hsl(220 9% 46%)' }}>
              Head to the AI Writer to generate and save your first post.
            </p>
            <a
              href="/writer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
            >
              Open Writer
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
