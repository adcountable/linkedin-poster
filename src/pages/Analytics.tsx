import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Eye, Heart, MessageSquare, Repeat2, MousePointer } from 'lucide-react'
import { getPosts } from '../lib/store'
import type { Post } from '../lib/store'
import { format, parseISO, subDays, isAfter } from 'date-fns'

export default function Analytics() {
  const [posts, setPosts] = useState<Post[]>([])

  useEffect(() => { setPosts(getPosts()) }, [])

  const published = posts.filter(p => p.status === 'published' && p.impressions !== undefined)

  const totals = published.reduce(
    (acc, p) => ({
      impressions: acc.impressions + (p.impressions ?? 0),
      likes:       acc.likes       + (p.likes       ?? 0),
      comments:    acc.comments    + (p.comments    ?? 0),
      reposts:     acc.reposts     + (p.reposts     ?? 0),
      clicks:      acc.clicks      + (p.clicks      ?? 0),
    }),
    { impressions: 0, likes: 0, comments: 0, reposts: 0, clicks: 0 }
  )

  const engagementRate = totals.impressions > 0
    ? (((totals.likes + totals.comments + totals.reposts) / totals.impressions) * 100).toFixed(2)
    : '0.00'

  const last30 = published.filter(p =>
    p.publishedAt && isAfter(parseISO(p.publishedAt), subDays(new Date(), 30))
  )

  const metrics = [
    { label: 'Total Impressions', value: totals.impressions.toLocaleString(), icon: Eye,          color: 'hsl(221 83% 53%)' },
    { label: 'Likes',             value: totals.likes.toLocaleString(),       icon: Heart,        color: 'hsl(0 84% 60%)'   },
    { label: 'Comments',          value: totals.comments.toLocaleString(),     icon: MessageSquare, color: 'hsl(142 71% 45%)' },
    { label: 'Reposts',           value: totals.reposts.toLocaleString(),      icon: Repeat2,      color: 'hsl(38 92% 50%)'  },
    { label: 'Link Clicks',       value: totals.clicks.toLocaleString(),       icon: MousePointer, color: 'hsl(271 91% 65%)' },
    { label: 'Engagement Rate',   value: `${engagementRate}%`,                 icon: TrendingUp,   color: 'hsl(201 100% 35%)' },
  ]

  const topPosts = [...published]
    .sort((a, b) => (b.impressions ?? 0) - (a.impressions ?? 0))
    .slice(0, 5)

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 34, height: 34, backgroundColor: 'hsl(221 83% 53% / 0.1)' }}
        >
          <BarChart3 size={16} color="hsl(221 83% 53%)" />
        </div>
        <div>
          <h1 className="text-lg font-semibold">Analytics</h1>
          <p className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>
            {published.length} published posts · {last30.length} in last 30 days
          </p>
        </div>
      </div>

      {published.length === 0 ? (
        <div
          className="rounded-xl border p-12 text-center max-w-md"
          style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)' }}
        >
          <BarChart3 size={32} color="hsl(220 9% 70%)" className="mx-auto mb-3" />
          <p className="text-sm font-medium mb-1">No analytics yet</p>
          <p className="text-xs mb-4" style={{ color: 'hsl(220 9% 46%)' }}>
            Publish your first post to see performance data here.
          </p>
          <a
            href="/writer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium"
            style={{ backgroundColor: 'hsl(221 83% 53%)', color: 'white' }}
          >
            Create a Post
          </a>
        </div>
      ) : (
        <div className="flex flex-col gap-6 max-w-4xl">
          {/* Metric cards */}
          <div className="grid grid-cols-3 gap-4">
            {metrics.map(m => {
              const Icon = m.icon
              return (
                <div
                  key={m.label}
                  className="rounded-xl border p-4 flex items-center gap-3"
                  style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
                >
                  <div
                    className="flex items-center justify-center rounded-lg flex-shrink-0"
                    style={{ width: 36, height: 36, backgroundColor: `${m.color}15` }}
                  >
                    <Icon size={16} color={m.color} />
                  </div>
                  <div>
                    <div className="text-xl font-bold">{m.value}</div>
                    <div className="text-xs" style={{ color: 'hsl(220 9% 46%)' }}>{m.label}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Top posts */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'hsl(220 9% 46%)' }}>
              Top Posts by Impressions
            </h2>
            <div
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
            >
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid hsl(220 13% 91%)' }}>
                    {['Post', 'Published', 'Impressions', 'Likes', 'Comments', 'Reposts', 'CTR'].map(h => (
                      <th
                        key={h}
                        className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide"
                        style={{ color: 'hsl(220 9% 46%)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topPosts.map((p, i) => {
                    const ctr = p.impressions && p.clicks
                      ? ((p.clicks / p.impressions) * 100).toFixed(1) + '%'
                      : '—'
                    return (
                      <tr
                        key={p.id}
                        style={{
                          borderBottom: i < topPosts.length - 1 ? '1px solid hsl(220 13% 91%)' : undefined,
                          backgroundColor: i % 2 === 0 ? 'transparent' : 'hsl(220 14% 97%)',
                        }}
                      >
                        <td className="px-4 py-3 text-sm max-w-xs">
                          <p className="truncate">{p.content.slice(0, 60)}…</p>
                        </td>
                        <td className="px-4 py-3 text-xs" style={{ color: 'hsl(220 9% 46%)', whiteSpace: 'nowrap' }}>
                          {p.publishedAt ? format(parseISO(p.publishedAt), 'MMM d') : '—'}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium">{p.impressions?.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm">{p.likes}</td>
                        <td className="px-4 py-3 text-sm">{p.comments}</td>
                        <td className="px-4 py-3 text-sm">{p.reposts}</td>
                        <td className="px-4 py-3 text-sm">{ctr}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bar chart — impressions per post */}
          {published.length > 1 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'hsl(220 9% 46%)' }}>
                Impressions per Post
              </h2>
              <div
                className="rounded-xl border p-5"
                style={{ borderColor: 'hsl(220 13% 91%)', backgroundColor: 'hsl(0 0% 100%)', boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-end gap-2 h-32">
                  {published.slice(-10).map(p => {
                    const max = Math.max(...published.map(x => x.impressions ?? 0))
                    const pct = max > 0 ? ((p.impressions ?? 0) / max) * 100 : 0
                    return (
                      <div key={p.id} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full rounded-t-sm"
                          style={{
                            height: `${pct}%`,
                            minHeight: 4,
                            backgroundColor: 'hsl(221 83% 53%)',
                            opacity: 0.85,
                          }}
                          title={`${p.impressions?.toLocaleString()} impressions`}
                        />
                        <span className="text-xs" style={{ color: 'hsl(220 9% 60%)', fontSize: 9 }}>
                          {p.publishedAt ? format(parseISO(p.publishedAt), 'M/d') : ''}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
