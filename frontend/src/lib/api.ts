export type PostSummary = {
  id: number
  slug: string
  title: string
  summary: string
  publishedAt: string
  updatedAt: string
}

export type Post = PostSummary & { body: string }

export type Memory = {
  id: number
  image: string
  caption: string
  takenOn: string
  createdAt: string
}

export type Page<T> = { items: T[]; nextCursor: number | null }

export type PostInput = { slug?: string; title: string; summary: string; body: string }

const TOKEN_KEY = 'vee-admin-token'

export const adminToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}, admin = false): Promise<T> {
  const headers = new Headers(init.headers)
  if (admin) headers.set('Authorization', `Bearer ${adminToken.get() ?? ''}`)
  const res = await fetch(path, { ...init, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new ApiError(res.status, body.error ?? res.statusText)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

const pageQuery = (cursor: number | null, limit: number) =>
  `?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  listPosts: (cursor: number | null = null, limit = 12) =>
    request<Page<PostSummary>>(`/api/posts${pageQuery(cursor, limit)}`),
  getPost: (slug: string) => request<Post>(`/api/posts/${encodeURIComponent(slug)}`),
  createPost: (input: PostInput) => request<Post>('/api/posts', json('POST', input), true),
  updatePost: (slug: string, input: PostInput) =>
    request<Post>(`/api/posts/${encodeURIComponent(slug)}`, json('PUT', input), true),
  deletePost: (slug: string) =>
    request<void>(`/api/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' }, true),

  listMemories: (cursor: number | null = null, limit = 24) =>
    request<Page<Memory>>(`/api/memories${pageQuery(cursor, limit)}`),
  uploadMemory: (form: FormData) => request<Memory>('/api/memories', { method: 'POST', body: form }, true),
  deleteMemory: (id: number) => request<void>(`/api/memories/${id}`, { method: 'DELETE' }, true),

  checkSession: () => request<void>('/api/session', {}, true),
}

export const imageUrl = (name: string) => `/uploads/${name}`
