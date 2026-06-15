import { useState, useEffect } from 'react'
import api from '../api/client'
import { format } from 'date-fns'

export default function DiaryCanvas({ date, onClose, onSaved, darkMode }) {
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    api.get(`/entries/${date}`).then(res => {
      setContent(res.data?.content || '')
      setLoaded(true)
    })
  }, [date])

  const save = async () => {
    setSaving(true)
    await api.post(`/entries/${date}`, { content })
    setSaving(false)
    if (onSaved) onSaved(date, content)
    onClose()
  }

  const bg = darkMode ? 'rgba(10,10,10,0.97)' : 'rgba(245,245,245,0.97)'
  const borderColor = darkMode ? '#262626' : '#e5e5e5'
  const textColor = darkMode ? '#d4d4d4' : '#171717'
  const mutedColor = darkMode ? '#525252' : '#a3a3a3'
  const placeholderStyle = darkMode ? '#404040' : '#d4d4d4'

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: bg, backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: `1px solid ${borderColor}` }}>
        <span style={{ fontSize: '0.875rem', color: mutedColor }}>
          {format(new Date(date + 'T00:00:00'), 'EEEE, MMMM d yyyy')}
        </span>
        <button
          onClick={save}
          disabled={saving || !loaded}
          style={{
            backgroundColor: darkMode ? '#ffffff' : '#171717',
            color: darkMode ? '#171717' : '#ffffff',
            fontSize: '0.875rem', fontWeight: 500,
            padding: '0.375rem 1.25rem', borderRadius: '9999px',
            border: 'none', cursor: 'pointer', opacity: (saving || !loaded) ? 0.4 : 1
          }}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '3rem' }}>
        {loaded ? (
          <textarea
            autoFocus
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write anything..."
            style={{
              width: '100%', height: '100%', minHeight: '24rem',
              backgroundColor: 'transparent', color: textColor,
              fontSize: '1.125rem', fontWeight: 300, lineHeight: 1.8,
              resize: 'none', outline: 'none', border: 'none',
              fontFamily: 'inherit',
            }}
          />
        ) : (
          <div style={{ color: mutedColor, fontSize: '0.875rem' }}>loading...</div>
        )}
      </div>
    </div>
  )
}
