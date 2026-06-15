import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../api/client'
import DiaryCanvas from '../components/DiaryCanvas'
import Sidebar from '../components/Sidebar'
import { format } from 'date-fns'

export default function Home({ darkMode, setDarkMode }) {
  const [entries, setEntries] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const cursorRef = useRef(format(new Date(), 'yyyy-MM-dd'))
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(true)
  const { user } = useAuthStore()

  const loadEntries = useCallback(async (older = false) => {
    if (loadingRef.current || !hasMoreRef.current) return
    loadingRef.current = true
    setLoading(true)
    try {
      const res = await api.get(`/entries?cursor=${cursorRef.current}&older=${older ? 1 : 0}`)
      const data = res.data
      if (!Array.isArray(data) || data.length === 0) {
        hasMoreRef.current = false
        setHasMore(false)
        return
      }

      // Normalize date to string (YYYY-MM-DD) to prevent serialization mismatches
      const normalizedData = data.map(entry => {
        let dateStr = ''
        if (typeof entry.date === 'string') {
          dateStr = entry.date.split('T')[0]
        } else if (entry.date && typeof entry.date === 'object') {
          if (entry.date.date) {
            dateStr = entry.date.date.split(' ')[0]
          } else if (entry.date.toString) {
            dateStr = entry.date.toString().split('T')[0]
          }
        }
        return {
          ...entry,
          date: dateStr || format(new Date(), 'yyyy-MM-dd')
        }
      })

      setEntries(prev => {
        const existing = new Map(prev.map(e => [e.date, e]))
        normalizedData.forEach(e => existing.set(e.date, e))
        return Array.from(existing.values()).sort((a, b) => {
          const dateA = a.date || ''
          const dateB = b.date || ''
          return dateB.localeCompare(dateA)
        })
      })

      const oldest = normalizedData[normalizedData.length - 1].date
      let d = new Date(oldest + 'T00:00:00')
      if (isNaN(d.getTime())) {
        d = new Date()
      }
      d.setDate(d.getDate() - 1)
      cursorRef.current = format(d, 'yyyy-MM-dd')
      if (normalizedData.length < 5) { hasMoreRef.current = false; setHasMore(false) }
    } catch (e) {
      if (e.response?.status === 429) console.log('rate limited')
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadEntries(false) }, [])

  const handleSaved = (date, content) => {
    setEntries(prev => {
      const existing = prev.find(e => e.date === date)
      if (existing) return prev.map(e => e.date === date ? { ...e, content } : e)
      return [{ date, content }, ...prev].sort((a, b) => {
        const dateA = a.date || ''
        const dateB = b.date || ''
        return dateB.localeCompare(dateA)
      })
    })
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const bg = darkMode ? '#0a0a0a' : '#f5f5f5'
  const cardBorder = darkMode ? '#262626' : '#e5e5e5'
  const cardBorderHover = darkMode ? '#404040' : '#d4d4d4'
  const cardBg = darkMode ? 'rgba(23,23,23,0.8)' : '#ffffff'
  const textPrimary = darkMode ? '#d4d4d4' : '#171717'
  const textMuted = darkMode ? '#737373' : '#737373'
  const textFaint = darkMode ? '#404040' : '#c4c4c4'

  const renderCard = (date, entry) => {
    const isToday = date === today
    let d
    try {
      d = new Date(date + 'T00:00:00')
      if (isNaN(d.getTime())) {
        d = new Date()
      }
    } catch (err) {
      d = new Date()
    }
    const preview = entry?.content?.trim().split('\n')[0]?.slice(0, 60)
    return (
      <button
        key={date}
        onClick={() => setSelectedDate(date)}
        style={{
          width: '100%', textAlign: 'left', padding: '1rem',
          borderRadius: '0.75rem',
          border: `1px solid ${selectedDate === date ? cardBorderHover : cardBorder}`,
          backgroundColor: selectedDate === date ? cardBg : 'transparent',
          cursor: 'pointer', transition: 'border-color 0.15s',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: textMuted }}>
            {isToday ? 'Today' : format(d, 'EEE')}
          </span>
          <span style={{ fontSize: '0.7rem', color: textFaint }}>{format(d, 'MMM d, yyyy')}</span>
        </div>
        {preview
          ? <p style={{ fontSize: '0.875rem', color: textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{preview}</p>
          : <p style={{ fontSize: '0.875rem', color: textFaint, fontStyle: 'italic', margin: 0 }}>empty</p>
        }
      </button>
    )
  }

  const sorted = [...entries].sort((a, b) => {
    const dateA = a.date || ''
    const dateB = b.date || ''
    return dateA.localeCompare(dateB)
  })
  const todayEntry = entries.find(e => e.date === today)
  const pastEntries = sorted.filter(e => e.date !== today)

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bg }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} darkMode={darkMode} setDarkMode={setDarkMode} />

      <div style={{ maxWidth: '36rem', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 300, letterSpacing: '0.2em', color: textMuted, margin: 0 }}>yadawari</h1>
          <button onClick={() => setSidebarOpen(true)} style={{ color: textMuted, background: 'none', border: 'none', cursor: 'pointer' }}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Load more button — right under header */}
        {hasMore && (
          <button
            onClick={() => loadEntries(true)}
            disabled={loading}
            style={{
              width: '100%', padding: '0.6rem', marginBottom: '0.75rem',
              borderRadius: '0.75rem',
              border: `1px dashed ${cardBorder}`,
              backgroundColor: 'transparent',
              color: textFaint, fontSize: '0.75rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'border-color 0.15s',
            }}
          >
            {loading ? 'loading...' : '↑ load older'}
          </button>
        )}

        {!hasMore && entries.length > 0 && (
          <p style={{ fontSize: '0.75rem', color: textFaint, textAlign: 'center', marginBottom: '0.75rem' }}>
            — beginning of your diary —
          </p>
        )}

        {/* Entries — old to new, today at bottom */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {pastEntries.map(entry => renderCard(entry.date, entry))}
          {renderCard(today, todayEntry)}
        </div>
      </div>

      {selectedDate && (
        <DiaryCanvas
          date={selectedDate}
          onClose={() => setSelectedDate(null)}
          onSaved={handleSaved}
          darkMode={darkMode}
        />
      )}
    </div>
  )
}
