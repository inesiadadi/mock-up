import { useState } from 'react'
import { Sidebar } from './components/Shared'
import LandingPage       from './pages/LandingPage'
import DeviceDetailPage  from './pages/DeviceDetailPage'
import AssetDetailPage   from './pages/AssetDetailPage'
import EvaluationPage    from './pages/EvaluationPage'
import ResultsPage       from './pages/ResultsPage'
import DecisionTreePage  from './pages/DecisionTreePage'

export default function App() {
  // Single device per session — null means no device inserted yet
  const [device, setDevice] = useState(null)
  const [page,   setPage]   = useState({ type: 'landing' })

  const navigate = (newPage) => setPage(newPage)

  // Called from LandingPage when device is created or imported
  const handleDeviceReady = (newDevice) => {
    setDevice(newDevice)
    setPage({ type: 'device-detail' })
  }

  // Update device state (from detail/asset pages)
  const updateDevice = (updater) => setDevice(prev => updater(prev))

  // Reset: discard current device and go back to landing
  const handleReset = () => {
    setDevice(null)
    setPage({ type: 'landing' })
  }

  // Sidebar section logic
  const sectionMap = {
    'landing':        'device',
    'device-detail':  'device',
    'asset-detail':   'device',
    'evaluation':     'device',
    'results':        'device',
    'decision-trees': 'decision-trees',
  }
  const currentSection = sectionMap[page.type] ?? 'device'

  const handleSidebarNavigate = (dest) => {
    if (dest.type === 'device') {
      // Navigate to device detail if we have one, else landing
      setPage(device ? { type: 'device-detail' } : { type: 'landing' })
    } else {
      setPage(dest)
    }
  }

  // When evaluation session completes, persist updated assets back to device
  const handleEvalDone = (sessionAssets) => {
    setDevice(prev => ({
      ...prev,
      assets: prev.assets.map(a => {
        const updated = sessionAssets.find(sa => sa.id === a.id)
        return updated ? { ...a, ...updated } : a
      }),
    }))
  }

  const showSidebar = page.type !== 'landing'

  return (
    <div className="app-shell">
      {showSidebar && (
        <Sidebar currentSection={currentSection} navigate={handleSidebarNavigate} device={device} />
      )}

      <div className={showSidebar ? 'main-content' : ''} style={{ flex: 1 }}>
        {/* ── Landing ── */}
        {page.type === 'landing' && (
          <LandingPage onDeviceReady={handleDeviceReady} />
        )}

        {/* ── Device detail ── */}
        {page.type === 'device-detail' && device && (
          <DeviceDetailPage
            device={device}
            updateDevice={updateDevice}
            navigate={navigate}
            onReset={handleReset}
          />
        )}

        {/* ── Asset detail ── */}
        {page.type === 'asset-detail' && device && (
          <AssetDetailPage
            device={device}
            assetId={page.assetId}
            navigate={navigate}
          />
        )}

        {/* ── Evaluation session ── */}
        {page.type === 'evaluation' && device && (
          <EvaluationPage
            device={device}
            navigate={(p) => {
              if (p.type === 'results' && p.sessionAssets) {
                handleEvalDone(p.sessionAssets)
              }
              navigate(p)
            }}
          />
        )}

        {/* ── Results ── */}
        {page.type === 'results' && device && (
          <ResultsPage
            device={device}
            sessionAssets={page.sessionAssets}
            navigate={navigate}
          />
        )}

        {/* ── Decision Tree management ── */}
        {page.type === 'decision-trees' && (
          <DecisionTreePage navigate={navigate} />
        )}
      </div>
    </div>
  )
}
