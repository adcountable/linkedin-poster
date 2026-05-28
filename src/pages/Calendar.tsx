import { useState, useEffect } from 'react'
import { CalendarDays, Plus, ChevronLeft, ChevronRight, Clock, FileText, Send } from 'lucide-react'
import { getPosts } from '../lib/store'
import type { Post } from '../lib/store'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isSameDay, isToday, parseISO
} from 'date-fns'

const STATUS_COLORS: Record<string, string> = {
  draft:     'hsl(220 9% 46%)',
  scheduled: 'hsl(38 92% 50%)',
  published: 'hsl(142 71% 45%)',
}

const STATUS_BG: Record<string, string> = {
  draft:     'hsl(220 14% 95%)',
  scheduled: 'hsl(38 92% 50% / 0.1)',
  published: 'hsl(142 71% 45% / 0.1)',
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [posts, setPosts] = useState<Post[]>([])
  const [selected, setSelected] = useState<Post | null>(null)

  useEffect(() => {
    setPosts(getPosts())
  }, [])

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calStart = startOfWeek(monthStart)
  const calEnd = endOfWeek(monthEnd)
  const days = eachDayOfInterval({ start: calStart, end: calEnd })

  function postsForDay(day: Date) {
    return posts.filter(p => {
      const date = p.scheduledAt || p.publishedAt
      return date && isSameDay(parseISO(date), day)
    })
  }

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="flex h-full">
      {/* Calendar */}
      <div className="flex-1 flex flex-col p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-lg"
              style={{ width: 34, height: 34, backgroundColor: 'hsl(221 83% 53% / 0.1)' }}
            >
              <CalendarDays size={16} color="hsl(221 83% 53%)" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Content Calendar</h1>
              <p className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
                {posts.filter(p => p.status === 'scheduled').length} posts scheduled
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}
              className="p-2 rounded-lg border"
              style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-sm font-semibold px-3">
              {format(currentDate, 'MMMM yyyy')}
            </span>
            <button
              onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}
              className="p-2 rounded-lg border"
              style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
            >
              <ChevronRight size={14} />
            </button>
            <a
              href="/writer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium ml-2"
              style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
            >
              <Plus size={14} /> New Post
            </a>
          </div>
        </div>

        {/* Grid */}
        <div
          className="flex-1 rounded-xl border overflow-hidden flex flex-col"
          style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
        >
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b" style={{ borderColor: 'hsl(220 13% 91%)' }}>
            {DAYS.map(d => (
              <div
                key={d}
                className="py-2.5 text-center text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'hsl(220 9% 46%)' }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 flex-1" style={{ gridTemplateRows: `repeat(${days.length / 7}, 1fr)` }}>
            {days.map((day, i) => {
              const dayPosts = postsForDay(day)
              const inMonth = isSameMonth(day, currentDate)
              const today = isToday(day)

              return (
                <div
                  key={i}
                  className="border-r border-b p-1.5 flex flex-col gap-1 min-h-[90px]"
                  style={{
                    borderColor: 'hsl(220 13% 91%)',
                    backgroundColor: today ? 'hsl(221 83% 53% / 0.04)' : 'transparent',
                  }}
                >
                  <span
                    className="text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full"
                    style={{
                      color: !inMonth
                        ? 'hsl(220 9% 70%)'
                        : today
                          ? 'white'
                          : 'hsl(224 71% 4%)',
                      backgroundColor: today ? 'hsl(221 83% 53%)' : 'transparent',
                    }}
                  >
                    {format(day, 'd')}
                  </span>

                  {dayPosts.slice(0, 2).map(p => (
                    <button
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className="text-left rounded px-1.5 py-0.5 text-xs truncate w-full"
                      style={{
                        backgroundColor: STATUS_BG[p.status],
                        color: STATUS_COLORS[p.status],
                      }}
                    >
                      {p.topic || p.content.slice(0, 25) + '…'}
                    </button>
                  ))}
                  {dayPosts.length > 2 && (
                    <span className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
                      +{dayPosts.length - 2} more
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Sidebar — post detail */}
      {selected ? (
        <div
          className="w-72 border-l flex flex-col"
          style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
        >
          <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'hsl(220 13% 91%)' }}>
            <span className="text-sm font-semibold">Post Detail</span>
            <button onClick={() => setSelected(null)} className="text-lg leading-none" style={{ color: 'hsl(220 9% 46%)' }}>×</button>
          </div>
          <div className="p-4 flex flex-col gap-4">
            {/* Status */}
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                style={{ backgroundColor: STATUS_BG[selected.status], color: STATUS_COLORS[selected.status] }}
              >
                {selected.status}
              </span>
              {selected.scheduledAt && (
                <span className="text-xs flex items-center gap-1" style={{ color: 'hsl(220 9% 46%)' }}>
                  <Clock size={11} />
                  {format(parseISO(selected.scheduledAt), 'MMM d, h:mm a')}
                </span>
              )}
            </div>

            {/* Content preview */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'hsl(220 9% 46%)' }}>
                Content
              </label>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'hsl(224 71% 4%)' }}>
                {selected.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 mt-2">
              <a
                href="/writer"
                className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm border"
                style={{ borderColor: 'hsl(220 13% 91%)', color: 'hsl(220 9% 46%)' }}
              >
                <FileText size={13} /> Edit in Writer
              </a>
              <a
                href="/scheduled"
                className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm"
                style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
              >
                <Send size={13} /> Go to Scheduler
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="w-64 border-l p-4 flex flex-col gap-4"
          style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
        >
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'hsl(220 9% 46%)' }}>
            This Month
          </span>
          {(['draft', 'scheduled', 'published'] as const).map(status => {
            const count = posts.filter(p => {
              const date = p.scheduledAt || p.publishedAt || p.createdAt
              return p.status === status && isSameMonth(parseISO(date), currentDate)
            }).length
            return (
              <div key={status} className="flex items-center justify-between">
                <span className="text-sm capitalize" style={{ color: STATUS_COLORS[status] }}>{status}</span>
                <span
                  className="text-sm font-semibold px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: STATUS_BG[status], color: STATUS_COLORS[status] }}
                >
                  {count}
                </span>
              </div>
            )
          })}
          <div className="mt-4 pt-4 border-t" style={{ borderColor: 'hsl(220 13% 91%)' }}>
            <p className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
              Click any post on the calendar to view details.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
