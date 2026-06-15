import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../api/client'

export default function Sidebar({ open, onClose, darkMode, setDarkMode }) {
  const { user, setUser, logout } = useAuthStore()
  const [name, setName] = useState(user?.name || '')
  const [exportStatus, setExportStatus] = useState('idle')

  const updateName = async () => {
    const res = await api.patch('/profile', { name })
    setUser(res.data)
    setName(res.data.name)
    onClose()
  }

  const deleteAccount = async () => {
    if (!confirm('Delete your account and all entries? This cannot be undone.')) return
    await api.delete('/account')
    logout()
  }

  const exportPdf = async () => {
    setExportStatus('processing')
    try {
      const res = await api.post('/export')
      const jobId = res.data.job_id

      // Poll status every 2 seconds
      const intervalId = setInterval(async () => {
        try {
          const statusRes = await api.get(`/export/${jobId}/status`)
          const currentStatus = statusRes.data.status

          if (currentStatus === 'completed') {
            clearInterval(intervalId)
            setExportStatus('success')
            
            // Perform programmatic download using blob response type to keep credentials
            const downloadRes = await api.get(`/export/${jobId}/download`, { responseType: 'blob' })
            const blob = new Blob([downloadRes.data], { type: 'application/pdf' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `yadawari_diary_${new Date().toISOString().slice(0, 10)}.pdf`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            window.URL.revokeObjectURL(url)
            
            // Revert back to idle after a few seconds
            setTimeout(() => setExportStatus('idle'), 3000)
          } else if (currentStatus === 'failed') {
            clearInterval(intervalId)
            setExportStatus('failed')
            alert('Export failed. Please try again.')
          }
        } catch (pollErr) {
          clearInterval(intervalId)
          setExportStatus('failed')
          console.error('Error polling PDF status:', pollErr)
          alert('Error during PDF export generation.')
        }
      }, 2000)
    } catch (err) {
      setExportStatus('failed')
      console.error('Failed to start PDF export:', err)
      alert('Failed to initiate PDF export.')
    }
  }

  if (!open) return null

  const bg = darkMode ? '#111111' : '#ffffff'
  const border = darkMode ? '#262626' : '#e5e5e5'
  const textMuted = darkMode ? '#737373' : '#525252'
  const inputBg = darkMode ? '#262626' : '#f5f5f5'
  const inputText = darkMode ? '#ffffff' : '#171717'

  return (
    <div className="fixed inset-0 z-50 flex">
      <div style={{ width: '18rem', backgroundColor: bg, borderRight: `1px solid ${border}`, display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: textMuted, margin: 0 }}>Profile</h2>
          <button onClick={onClose} style={{ color: textMuted, background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
        </div>

        {/* Avatar initial instead of broken image */}
        <div style={{
          width: '3rem', height: '3rem', borderRadius: '9999px',
          backgroundColor: darkMode ? '#262626' : '#e5e5e5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.25rem', color: textMuted, marginBottom: '1rem'
        }}>
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>

        <label style={{ fontSize: '0.75rem', color: textMuted, marginBottom: '0.25rem' }}>Display name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ backgroundColor: inputBg, color: inputText, fontSize: '0.875rem', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', marginBottom: '0.5rem', border: 'none', outline: 'none' }}
        />
        <button onClick={updateName} style={{ fontSize: '0.75rem', color: textMuted, textAlign: 'left', marginBottom: '2rem', background: 'none', border: 'none', cursor: 'pointer' }}>
          Save name →
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.875rem', color: textMuted }}>Night mode</span>
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{ width: '2.5rem', height: '1.25rem', borderRadius: '9999px', backgroundColor: darkMode ? '#a3a3a3' : '#d4d4d4', position: 'relative', border: 'none', cursor: 'pointer', transition: 'background-color 0.2s' }}
          >
            <span style={{ position: 'absolute', top: '2px', width: '1rem', height: '1rem', borderRadius: '9999px', backgroundColor: 'white', left: darkMode ? '22px' : '2px', transition: 'left 0.2s' }} />
          </button>
        </div>

        <button 
          onClick={exportPdf} 
          disabled={exportStatus === 'processing' || exportStatus === 'success'}
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem', 
            color: exportStatus === 'failed' ? '#ef4444' : textMuted, 
            textAlign: 'left', 
            marginBottom: '1rem', 
            background: 'none', 
            border: 'none', 
            cursor: (exportStatus === 'processing' || exportStatus === 'success') ? 'not-allowed' : 'pointer',
            opacity: (exportStatus === 'processing' || exportStatus === 'success') ? 0.6 : 1
          }}
        >
          {exportStatus === 'processing' && (
            <>
              <svg className="animate-spin" style={{ width: '1rem', height: '1rem', stroke: 'currentColor' }} viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="2" x2="12" y2="6"></line>
                <line x1="12" y1="18" x2="12" y2="22"></line>
                <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                <line x1="2" y1="12" x2="6" y2="12"></line>
                <line x1="18" y1="12" x2="22" y2="12"></line>
                <line x1="6.81" y1="17.19" x2="4.93" y2="19.07"></line>
                <line x1="19.07" y1="4.93" x2="17.19" y2="6.81"></line>
              </svg>
              Generating PDF...
            </>
          )}
          {exportStatus === 'success' && (
            <>
              <svg style={{ width: '1rem', height: '1rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Downloading...
            </>
          )}
          {exportStatus === 'failed' && (
            <>
              <svg style={{ width: '1rem', height: '1rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              Export failed (Try again)
            </>
          )}
          {exportStatus === 'idle' && (
            <>
              <svg style={{ width: '1rem', height: '1rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export as PDF
            </>
          )}
        </button>

        <div style={{ flex: 1 }} />

        <button onClick={logout} style={{ fontSize: '0.75rem', color: textMuted, textAlign: 'left', marginBottom: '0.75rem', background: 'none', border: 'none', cursor: 'pointer' }}>
          Sign out
        </button>
        <button onClick={deleteAccount} style={{ fontSize: '0.75rem', color: '#ef4444', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}>
          Delete account
        </button>
      </div>

      <div className="flex-1 bg-black/50" onClick={onClose} />
    </div>
  )
}
