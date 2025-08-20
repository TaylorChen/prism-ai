function isTauri(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined'
}

export async function getDb() {
  if (!isTauri()) return null
  const mod = await import('@tauri-apps/plugin-sql')
  const Database = mod.default
  const db = await Database.load('sqlite:prism_ai.db')
  await db.execute(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `)
  return db
}

export interface DbMessage {
  id: number
  session_id: string
  role: string
  content: string
  created_at: number
}

export async function insertMessage(sessionId: string, role: string, content: string) {
  const now = Date.now()
  const db = await getDb()
  if (db) {
    await db.execute(
      'INSERT INTO messages (session_id, role, content, created_at) VALUES (?, ?, ?, ?)',
      [sessionId, role, content, now]
    )
    return
  }
  // fallback localStorage
  const key = `prism-ai:messages:${sessionId}`
  const list: DbMessage[] = JSON.parse(localStorage.getItem(key) || '[]')
  const nextId = (list[list.length - 1]?.id ?? 0) + 1
  list.push({ id: nextId, session_id: sessionId, role, content, created_at: now })
  localStorage.setItem(key, JSON.stringify(list))
}

export async function selectMessages(sessionId: string): Promise<DbMessage[]> {
  const db = await getDb()
  if (db) {
    const rows = await db.select<DbMessage[]>(
      'SELECT id, session_id, role, content, created_at FROM messages WHERE session_id = ? ORDER BY id ASC',
      [sessionId]
    )
    return rows
  }
  const key = `prism-ai:messages:${sessionId}`
  const list: DbMessage[] = JSON.parse(localStorage.getItem(key) || '[]')
  return list
}

export async function deleteMessages(sessionId: string): Promise<void> {
  const db = await getDb()
  if (db) {
    await db.execute('DELETE FROM messages WHERE session_id = ?', [sessionId])
    return
  }
  const key = `prism-ai:messages:${sessionId}`
  localStorage.removeItem(key)
}


