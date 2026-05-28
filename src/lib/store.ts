// Simple localStorage-backed store for posts and schedule

export type PostStatus = 'draft' | 'scheduled' | 'published'

export interface Post {
  id: string
  content: string
  status: PostStatus
  scheduledAt?: string   // ISO string
  publishedAt?: string   // ISO string
  topic?: string
  tone?: string
  createdAt: string
  updatedAt: string
  // analytics (populated after publish)
  impressions?: number
  likes?: number
  comments?: number
  reposts?: number
  clicks?: number
}

const KEY = 'postwise_posts'

export function getPosts(): Post[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function savePost(post: Post): void {
  const posts = getPosts()
  const idx = posts.findIndex(p => p.id === post.id)
  if (idx >= 0) {
    posts[idx] = post
  } else {
    posts.unshift(post)
  }
  localStorage.setItem(KEY, JSON.stringify(posts))
}

export function deletePost(id: string): void {
  const posts = getPosts().filter(p => p.id !== id)
  localStorage.setItem(KEY, JSON.stringify(posts))
}

export function createPost(partial: Partial<Post>): Post {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    content: '',
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
}

export function updatePost(id: string, updates: Partial<Post>): Post | null {
  const posts = getPosts()
  const idx = posts.findIndex(p => p.id === id)
  if (idx < 0) return null
  const updated = { ...posts[idx], ...updates, updatedAt: new Date().toISOString() }
  posts[idx] = updated
  localStorage.setItem(KEY, JSON.stringify(posts))
  return updated
}
