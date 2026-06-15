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
          {exportStatus === 'processing' && '⏳ Generating PDF...'}
          {exportStatus === 'success' && '✅ Downloading...'}
          {exportStatus === 'failed' && '❌ Export failed (Try again)'}
          {exportStatus === 'idle' && 'Export as PDF →'}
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
