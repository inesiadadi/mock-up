import { useState } from 'react'
import { Modal } from '../components/Shared'
import { Icon } from '../components/Icons'

/* ─── New Device Modal ─────────────────────────────────────────── */
function NewDeviceModal({ onSave, onClose }) {
  const [form, setForm]     = useState({ name: '', os: '', description: '' })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Il nome è obbligatorio'
    if (!form.os.trim())   e.os   = 'Il sistema operativo è obbligatorio'
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave({
      id: `dev-${Date.now()}`,
      name:        form.name.trim(),
      os:          form.os.trim(),
      description: form.description.trim(),
      assets:      [],
    })
  }

  const f = (key) => (ev) => {
    setForm(p => ({ ...p, [key]: ev.target.value }))
    setErrors(p => ({ ...p, [key]: '' }))
  }

  return (
    <Modal
      title="Crea nuovo dispositivo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleSave}>
            <Icon.Plus /> Crea dispositivo
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Nome dispositivo <span className="required">*</span></label>
        <input
          className={`form-input ${errors.name ? 'error' : ''}`}
          placeholder="es. SmartRouter X200"
          value={form.name}
          onChange={f('name')}
          autoFocus
        />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Sistema operativo <span className="required">*</span></label>
        <input
          className={`form-input ${errors.os ? 'error' : ''}`}
          placeholder="es. Linux 5.15, Zephyr RTOS 3.5, OpenWRT 23.05"
          value={form.os}
          onChange={f('os')}
        />
        {errors.os && <p className="form-error">{errors.os}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Descrizione</label>
        <textarea
          className="form-textarea"
          placeholder="Descrizione del dispositivo e del suo contesto d'uso…"
          value={form.description}
          onChange={f('description')}
          rows={3}
        />
      </div>
      <div className="alert alert-info">
        <Icon.Info />
        <span>Dopo la creazione potrai aggiungere gli asset associati al dispositivo.</span>
      </div>
    </Modal>
  )
}

/* ─── Import Device Modal ──────────────────────────────────────── */
function ImportDeviceModal({ onClose, onImport }) {
  const [format,   setFormat]   = useState('json')
  const [file,     setFile]     = useState(null)
  const [dragging, setDragging] = useState(false)
  const [error,    setError]    = useState('')

  const handleImport = () => {
    if (!file) { setError('Seleziona un file prima di procedere.'); return }
    onImport(format, file.name)
  }

  return (
    <Modal
      title="Importa dispositivo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleImport}>
            <Icon.Upload /> Importa dispositivo
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Formato file</label>
        <div style={{ display: 'flex', gap: 16 }}>
          {['json', 'csv'].map(f => (
            <label key={f} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              <input type="radio" name="fmt" value={f} checked={format === f} onChange={() => setFormat(f)} />
              <span style={{ textTransform: 'uppercase' }}>{f}</span>
            </label>
          ))}
        </div>
      </div>

      <div
        className="upload-zone"
        style={dragging ? { borderColor: 'var(--blue)', background: 'var(--blue-50)' } : {}}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragging(false)
          const f = e.dataTransfer.files[0]; if (f) { setFile(f); setError('') }
        }}
        onClick={() => document.getElementById('file-input-land').click()}
      >
        <input
          id="file-input-land"
          type="file"
          accept=".json,.csv"
          style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files[0]; if (f) { setFile(f); setError('') } }}
        />
        <div className="upload-zone-icon">📂</div>
        {file
          ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
          : <>
              <p className="upload-zone-text">
                Trascina il file qui oppure <span style={{ color: 'var(--blue)', fontWeight: 600 }}>sfoglia</span>
              </p>
              <p className="upload-zone-sub">Formati supportati: .json, .csv</p>
            </>
        }
      </div>
      {error && <p className="form-error" style={{ marginTop: 8 }}>{error}</p>}
    </Modal>
  )
}

/* ─── Resume Session Modal ─────────────────────────────────────── */
function ResumeSessionModal({ onClose, onResume }) {
  const [file, setFile] = useState(null)
  return (
    <Modal
      title="Riprendi sessione salvata"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={() => { if (file) onResume(); else alert('Seleziona un file.') }}>
            <Icon.Play /> Riprendi
          </button>
        </>
      }
    >
      <div className="alert alert-info">
        <Icon.Info />
        <span>Carica il file JSON o CSV di una sessione precedente per riprendere dal punto di interruzione.</span>
      </div>
      <div className="upload-zone" onClick={() => document.getElementById('ses-inp-land').click()}>
        <input
          id="ses-inp-land"
          type="file"
          accept=".json,.csv"
          style={{ display: 'none' }}
          onChange={(e) => setFile(e.target.files[0])}
        />
        <div className="upload-zone-icon">💾</div>
        {file
          ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
          : <><p className="upload-zone-text">Seleziona file di sessione</p><p className="upload-zone-sub">.json o .csv</p></>
        }
      </div>
    </Modal>
  )
}

/* ─── Landing Page ─────────────────────────────────────────────── */
export default function LandingPage({ onDeviceReady }) {
  const [showNew,    setShowNew]    = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showResume, setShowResume] = useState(false)

  const handleCreate = (device) => {
    setShowNew(false)
    onDeviceReady(device)
  }

  const handleImport = (format, filename) => {
    // Simulated import: build a placeholder device from file
    const device = {
      id: `dev-imp-${Date.now()}`,
      name: filename.replace(/\.(json|csv)$/i, ''),
      os: 'Da definire',
      description: `Dispositivo importato da file ${format.toUpperCase()}.`,
      assets: [],
    }
    setShowImport(false)
    onDeviceReady(device)
  }

  const handleResume = () => {
    // Simulated resume: build a demo device with pre-filled data
    const device = {
      id: `dev-resume-${Date.now()}`,
      name: 'SmartRouter X200 (sessione ripresa)',
      os: 'OpenWRT 23.05',
      description: 'Sessione di valutazione ripresa da file salvato.',
      assets: [
        {
          id: 'ast-r1',
          name: 'Network Interface',
          type: 'Network',
          description: 'Primary network interface.',
          sensitive: false,
          status: 'in_progress',
          requirements: [
            { id: 'ACM-01', name: 'Access Control Mechanism – Basic',             status: 'pass',          path: [] },
            { id: 'AUM-01', name: 'Authentication Mechanism – User Identity',      status: 'not_evaluated', path: [] },
          ],
        },
      ],
    }
    setShowResume(false)
    onDeviceReady(device)
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      minHeight: '100vh',
      background: 'var(--gray-100)',
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 48, maxWidth: 560 }}>
        <div style={{
          width: 64, height: 64,
          background: 'var(--blue)',
          borderRadius: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 8px 20px rgba(37,99,235,.3)',
        }}>
          <Icon.Shield width={32} height={32} style={{ color: 'white' }} />
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)', marginBottom: 10, letterSpacing: '-.02em' }}>
          EN18031 Compliance Verification
        </h1>
        <p style={{ fontSize: 15, color: 'var(--gray-500)', lineHeight: 1.6 }}>
          Strumento per la verifica di conformità di dispositivi radio e IoT allo standard europeo EN 18031.
          Inserisci il dispositivo da analizzare per iniziare.
        </p>
      </div>

      {/* Action cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 260px)', gap: 16, marginBottom: 24 }}>
        <button
          onClick={() => setShowNew(true)}
          style={{
            background: 'var(--white)',
            border: '2px solid var(--blue)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 20px',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all .15s',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue-50)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(37,99,235,.15)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--white)';    e.currentTarget.style.transform = '';                e.currentTarget.style.boxShadow = '' }}
        >
          <div style={{ width: 42, height: 42, background: 'var(--blue)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Icon.Plus width={22} height={22} style={{ color: 'white' }} />
          </div>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)', marginBottom: 6 }}>Crea dispositivo</p>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.5 }}>
            Inserisci manualmente nome, sistema operativo e descrizione del dispositivo.
          </p>
        </button>

        <button
          onClick={() => setShowImport(true)}
          style={{
            background: 'var(--white)',
            border: '2px solid var(--gray-200)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 20px',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all .15s',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(37,99,235,.1)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.transform = '';           e.currentTarget.style.boxShadow = '' }}
        >
          <div style={{ width: 42, height: 42, background: 'var(--navy-800)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Icon.Upload width={22} height={22} style={{ color: 'white' }} />
          </div>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)', marginBottom: 6 }}>Importa da file</p>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.5 }}>
            Carica un file <strong>JSON</strong> o <strong>CSV</strong> con la configurazione del dispositivo.
          </p>
        </button>
      </div>

      {/* Resume link */}
      <button
        onClick={() => setShowResume(true)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 13, color: 'var(--gray-500)', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 12px', borderRadius: 'var(--radius)',
          transition: 'color .12s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--blue)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--gray-500)'}
      >
        <Icon.RotateCcw width={14} height={14} />
        Riprendi una sessione salvata
      </button>

      {/* Footer note */}
      <p style={{ marginTop: 40, fontSize: 11, color: 'var(--gray-400)', textAlign: 'center' }}>
        Coderius Group · Verifica di conformità EN 18031 · Standard RED / Direttiva 2014/53/UE
      </p>

      {showNew    && <NewDeviceModal    onSave={handleCreate}                                 onClose={() => setShowNew(false)} />}
      {showImport && <ImportDeviceModal onImport={handleImport}                               onClose={() => setShowImport(false)} />}
      {showResume && <ResumeSessionModal onResume={handleResume}                              onClose={() => setShowResume(false)} />}
    </div>
  )
}
