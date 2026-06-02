import { useState } from 'react'
import { Modal } from '../components/Shared'
import { Icon } from '../components/Icons'

/* ─── Modals ─────────────────────────────────────────────────── */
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
    onSave({ id: `dev-${Date.now()}`, name: form.name.trim(), os: form.os.trim(), description: form.description.trim(), assets: [] })
  }
  const f = (key) => (ev) => { setForm(p => ({ ...p, [key]: ev.target.value })); setErrors(p => ({ ...p, [key]: '' })) }
  return (
    <Modal title="Crea nuovo dispositivo" onClose={onClose}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Annulla</button><button className="btn btn-primary" onClick={handleSave}><Icon.Plus /> Crea dispositivo</button></>}
    >
      <div className="form-group">
        <label className="form-label">Nome dispositivo <span className="required">*</span></label>
        <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="es. SmartRouter X200" value={form.name} onChange={f('name')} autoFocus />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Sistema operativo <span className="required">*</span></label>
        <input className={`form-input ${errors.os ? 'error' : ''}`} placeholder="es. Linux 5.15, Zephyr RTOS 3.5" value={form.os} onChange={f('os')} />
        {errors.os && <p className="form-error">{errors.os}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Descrizione</label>
        <textarea className="form-textarea" placeholder="Contesto d'uso del dispositivo…" value={form.description} onChange={f('description')} rows={3} />
      </div>
      <div className="alert alert-info"><Icon.Info /><span>Dopo la creazione potrai aggiungere gli asset e avviare la valutazione.</span></div>
    </Modal>
  )
}

function ImportDeviceModal({ onClose, onImport }) {
  const [format, setFormat] = useState('json')
  const [file,   setFile]   = useState(null)
  const [error,  setError]  = useState('')
  const handleImport = () => { if (!file) { setError('Seleziona un file.'); return }; onImport(format, file.name) }
  return (
    <Modal title="Importa dispositivo" onClose={onClose}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Annulla</button><button className="btn btn-primary" onClick={handleImport}><Icon.Upload /> Importa</button></>}
    >
      <div className="form-group">
        <label className="form-label">Formato</label>
        <div style={{ display: 'flex', gap: 16 }}>
          {['json', 'csv'].map(f => (
            <label key={f} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              <input type="radio" name="fmt" value={f} checked={format === f} onChange={() => setFormat(f)} />
              <span style={{ textTransform: 'uppercase' }}>{f}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="upload-zone" onClick={() => document.getElementById('file-input-land').click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setFile(f); setError('') } }}
      >
        <input id="file-input-land" type="file" accept=".json,.csv" style={{ display: 'none' }}
          onChange={e => { const f = e.target.files[0]; if (f) { setFile(f); setError('') } }} />
        <div style={{ color: 'var(--blue)', marginBottom: 8 }}><Icon.Upload width={28} height={28} /></div>
        {file
          ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
          : <><p className="upload-zone-text">Trascina il file oppure <span style={{ color: 'var(--blue)', fontWeight: 600 }}>sfoglia</span></p><p className="upload-zone-sub">.json o .csv</p></>}
      </div>
      {error && <p className="form-error" style={{ marginTop: 8 }}>{error}</p>}
    </Modal>
  )
}

function ResumeSessionModal({ onClose, onResume }) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  return (
    <Modal title="Riprendi sessione salvata" onClose={onClose}
      footer={<><button className="btn btn-secondary" onClick={onClose}>Annulla</button><button className="btn btn-primary" onClick={() => { if (file) { setError(''); onResume() } else setError('Seleziona un file di sessione.') }}><Icon.Play /> Riprendi</button></>}
    >
      <div className="alert alert-info"><Icon.Info /><span>Carica il file JSON o CSV di una sessione precedente.</span></div>
      <div className="upload-zone" onClick={() => document.getElementById('ses-inp-land').click()}>
        <input id="ses-inp-land" type="file" accept=".json,.csv" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
        <div style={{ color: 'var(--blue)', marginBottom: 8 }}><Icon.Save width={28} height={28} /></div>
        {file ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
               : <><p className="upload-zone-text">Seleziona file di sessione</p><p className="upload-zone-sub">.json o .csv</p></>}
      </div>
      {error && <p className="form-error" style={{ marginTop: 8 }}>{error}</p>}
    </Modal>
  )
}

/* ─── Landing Page ─────────────────────────────────────────────── */
export default function LandingPage({ onDeviceReady }) {
  const [showNew,    setShowNew]    = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showResume, setShowResume] = useState(false)

  const handleCreate = (device) => { setShowNew(false); onDeviceReady(device) }
  const handleImport = (format, filename) => {
    setShowImport(false)
    onDeviceReady({ id: `dev-imp-${Date.now()}`, name: filename.replace(/\.(json|csv)$/i, ''), os: 'Da definire', description: `Importato da file ${format.toUpperCase()}.`, assets: [] })
  }
  const handleResume = () => {
    setShowResume(false)
    onDeviceReady({
      id: `dev-resume-${Date.now()}`, name: 'SmartRouter X200 (sessione ripresa)', os: 'OpenWRT 23.05',
      description: 'Sessione di valutazione ripresa da file salvato.',
      assets: [{ id: 'ast-r1', name: 'Network Interface', type: 'Network', description: '', sensitive: false, status: 'in_progress',
        requirements: [
          { id: 'ACM-01', name: 'Access Control Mechanism – Basic',        status: 'pass',          path: [] },
          { id: 'AUM-01', name: 'Authentication Mechanism – User Identity', status: 'not_evaluated', path: [] },
        ],
      }],
    })
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--navy)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Decorative background glows */}
      <div style={{
        position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)',
        width: 800, height: 500,
        background: 'radial-gradient(ellipse at center, rgba(37,99,235,.22) 0%, transparent 65%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', left: '20%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(37,99,235,.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div style={{
        width: 64, height: 64,
        background: 'var(--blue)',
        borderRadius: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 32,
        boxShadow: '0 0 0 12px rgba(37,99,235,.12), 0 12px 40px rgba(37,99,235,.4)',
        position: 'relative',
      }}>
        <Icon.Shield width={30} height={30} style={{ color: 'white' }} />
      </div>

      {/* Eyebrow */}
      <p style={{
        fontSize: 12, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase',
        color: 'var(--blue)',
        marginBottom: 20,
        position: 'relative',
      }}>
        Standard EN 18031 · Direttiva RED 2014/53/UE
      </p>

      {/* H1 */}
      <h1 style={{
        fontSize: 54,
        fontWeight: 800,
        color: 'white',
        textAlign: 'center',
        letterSpacing: '-.03em',
        lineHeight: 1.06,
        marginBottom: 20,
        maxWidth: 640,
        position: 'relative',
      }}>
        Automated EN18031<br />Compliance Verification
      </h1>

      {/* Subtitle */}
      <p style={{
        fontSize: 17,
        color: 'rgba(255,255,255,.45)',
        textAlign: 'center',
        lineHeight: 1.6,
        maxWidth: 460,
        marginBottom: 52,
        position: 'relative',
      }}>
        Verifica guidata della conformità di dispositivi radio e IoT
        ai requisiti di sicurezza tramite decision tree interattivi.
      </p>

      {/* Actions — directly on navy */}
      <div style={{ width: '100%', maxWidth: 600, position: 'relative' }}>

        {/* Two side-by-side blocks */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>

          {/* Crea */}
          <button
            onClick={() => setShowNew(true)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
              background: 'rgba(255,255,255,.07)', border: '1.5px solid rgba(255,255,255,.12)',
              borderRadius: 14, padding: '28px 24px 24px',
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
              transition: 'all .15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.background = 'rgba(37,99,235,.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,.25)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,.12)'; e.currentTarget.style.background = 'rgba(255,255,255,.07)'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
          >
            <div style={{ width: 48, height: 48, background: 'var(--blue)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <Icon.Plus width={22} height={22} style={{ color: 'white' }} />
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'white', marginBottom: 4 }}>Crea dispositivo</p>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.5)', lineHeight: 1.4 }}>Inserimento manuale di nome, OS e descrizione</p>
          </button>

          {/* Importa */}
          <button
            onClick={() => setShowImport(true)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
              background: 'rgba(255,255,255,.07)', border: '1.5px solid rgba(255,255,255,.12)',
              borderRadius: 14, padding: '28px 24px 24px',
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
              transition: 'all .15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.background = 'rgba(37,99,235,.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,.25)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,.12)'; e.currentTarget.style.background = 'rgba(255,255,255,.07)'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
          >
            <div style={{ width: 48, height: 48, background: 'rgba(255,255,255,.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <Icon.Upload width={22} height={22} style={{ color: 'white' }} />
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'white', marginBottom: 4 }}>Importa da file</p>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.5)', lineHeight: 1.4 }}>Carica un file JSON o CSV di configurazione</p>
          </button>
        </div>

        {/* Resume */}
        <button
          onClick={() => setShowResume(true)}
          style={{
            width: '100%', background: 'rgba(255,255,255,.05)', border: '1.5px solid rgba(255,255,255,.1)',
            borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
            fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '16px 0', transition: 'all .15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'rgba(37,99,235,.18)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)'; e.currentTarget.style.color = 'rgba(255,255,255,.55)'; e.currentTarget.style.background = 'rgba(255,255,255,.05)' }}
        >
          <Icon.RotateCcw width={15} height={15} />
          Riprendi sessione salvata
        </button>
      </div>


      {showNew    && <NewDeviceModal    onSave={handleCreate}   onClose={() => setShowNew(false)} />}
      {showImport && <ImportDeviceModal onImport={handleImport} onClose={() => setShowImport(false)} />}
      {showResume && <ResumeSessionModal onResume={handleResume} onClose={() => setShowResume(false)} />}
    </div>
  )
}
