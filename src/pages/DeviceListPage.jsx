import { useState } from 'react'
import { StatusBadge, Modal, ConfirmModal, Topbar } from '../components/Shared'
import { Icon } from '../components/Icons'

function deviceAggregateStatus(device) {
  const assets = device.assets
  if (!assets.length) return 'not_evaluated'
  if (assets.every(a => a.requirements.every(r => r.status === 'not_evaluated'))) return 'not_evaluated'
  if (assets.some(a => a.requirements.some(r => r.status === 'in_progress'))) return 'in_progress'
  if (assets.some(a => a.requirements.some(r => r.status === 'fail'))) return 'fail'
  if (assets.every(a => a.requirements.every(r =>
    r.status === 'pass' || r.status === 'not_applicable'
  ))) return 'pass'
  return 'in_progress'
}

function totalAssets(device) { return device.assets.length }
function evaluatedAssets(device) {
  return device.assets.filter(a => a.requirements.some(r => r.status !== 'not_evaluated')).length
}

/* ─── New Device Modal ─────────────────────────────────────────── */
function NewDeviceModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', os: '', description: '' })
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
      name: form.name.trim(),
      os:   form.os.trim(),
      description: form.description.trim(),
      status: 'not_evaluated',
      assets: [],
    })
  }

  const f = (key) => (e) => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })) }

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
        <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="es. SmartRouter X200" value={form.name} onChange={f('name')} />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Sistema operativo <span className="required">*</span></label>
        <input className={`form-input ${errors.os ? 'error' : ''}`} placeholder="es. Linux 5.15, Zephyr RTOS 3.5" value={form.os} onChange={f('os')} />
        {errors.os && <p className="form-error">{errors.os}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Descrizione</label>
        <textarea className="form-textarea" placeholder="Descrizione del dispositivo e del suo contesto d'uso…" value={form.description} onChange={f('description')} rows={3} />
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
  const [format, setFormat] = useState('json')
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')

  const handleFakeImport = () => {
    if (!file) { setError('Seleziona un file prima di procedere.'); return }
    onImport(format)
  }

  return (
    <Modal
      title="Importa dispositivo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleFakeImport}>
            <Icon.Upload /> Importa
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Formato file</label>
        <div style={{ display: 'flex', gap: 10 }}>
          {['json', 'csv'].map(f => (
            <label key={f} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" name="fmt" value={f} checked={format === f} onChange={() => setFormat(f)} />
              <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>{f}</span>
            </label>
          ))}
        </div>
      </div>

      <div
        className={`upload-zone ${dragging ? 'dragover' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragging(false)
          const f = e.dataTransfer.files[0]; if (f) { setFile(f); setError('') }
        }}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input id="file-input" type="file" accept=".json,.csv" style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files[0]; if (f) { setFile(f); setError('') } }} />
        <div style={{ color: 'var(--blue)', marginBottom: 8 }}><Icon.Upload width={28} height={28} /></div>
        {file
          ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
          : <>
              <p className="upload-zone-text">Trascina il file qui oppure <span style={{ color: 'var(--blue)', fontWeight: 600 }}>sfoglia</span></p>
              <p className="upload-zone-sub">Formati supportati: .json, .csv</p>
            </>
        }
      </div>
      {error && <p className="form-error" style={{ marginTop: 8 }}>{error}</p>}
    </Modal>
  )
}

/* ─── Delete confirm ───────────────────────────────────────────── */
function DeleteModal({ device, onConfirm, onCancel }) {
  const [withBackup, setWithBackup] = useState(false)
  return (
    <Modal
      title="Elimina dispositivo"
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Annulla</button>
          <button className="btn btn-danger" onClick={() => onConfirm(withBackup)}>
            <Icon.Trash /> Elimina
          </button>
        </>
      }
    >
      <div className="alert alert-error" style={{ marginBottom: 16 }}>
        <Icon.Warning />
        <span>Stai per eliminare <strong>{device.name}</strong> e tutti i suoi asset e risultati di valutazione. Questa operazione non è reversibile.</span>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
        <input type="checkbox" checked={withBackup} onChange={e => setWithBackup(e.target.checked)} />
        <span>Esporta un backup prima di eliminare (JSON)</span>
      </label>
    </Modal>
  )
}

/* ─── Main Page ────────────────────────────────────────────────── */
export default function DeviceListPage({ devices, setDevices, navigate }) {
  const [showNew,    setShowNew]    = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [toDelete,   setToDelete]   = useState(null)
  const [search,     setSearch]     = useState('')

  const filtered = devices.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.os.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = (device) => {
    setDevices(prev => [...prev, device])
    setShowNew(false)
  }

  const handleImport = (fmt) => {
    const demo = {
      id: `dev-imp-${Date.now()}`,
      name: `Dispositivo importato (${fmt.toUpperCase()})`,
      os: 'Linux 5.10',
      description: `Dispositivo importato tramite file ${fmt.toUpperCase()}.`,
      status: 'not_evaluated',
      assets: [],
    }
    setDevices(prev => [...prev, demo])
    setShowImport(false)
  }

  const handleDelete = (withBackup) => {
    if (withBackup) alert(`Backup di "${toDelete.name}" esportato (simulazione).`)
    setDevices(prev => prev.filter(d => d.id !== toDelete.id))
    setToDelete(null)
  }

  const counts = {
    total: devices.length,
    pass:  devices.filter(d => deviceAggregateStatus(d) === 'pass').length,
    fail:  devices.filter(d => deviceAggregateStatus(d) === 'fail').length,
    pending: devices.filter(d => ['not_evaluated','in_progress'].includes(deviceAggregateStatus(d))).length,
  }

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Dispositivi' }]}
        actions={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowImport(true)}>
              <Icon.Upload /> Importa
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowNew(true)}>
              <Icon.Plus /> Nuovo dispositivo
            </button>
          </>
        }
      />

      <div className="page">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">Totale dispositivi</span>
            <span className="stat-value blue">{counts.total}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Conformi</span>
            <span className="stat-value green">{counts.pass}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Non conformi</span>
            <span className="stat-value red">{counts.fail}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Da valutare</span>
            <span className="stat-value">{counts.pending}</span>
          </div>
        </div>

        {/* Header + search */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Dispositivi</h1>
            <p className="page-subtitle">Gestisci i dispositivi soggetti a verifica EN18031</p>
          </div>
          <input
            className="form-input"
            style={{ width: 240 }}
            placeholder="Cerca per nome o OS…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Device grid */}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.Device width={36} height={36} /></div>
            <p className="empty-title">Nessun dispositivo trovato</p>
            <p className="empty-sub">
              {search ? 'Modifica i criteri di ricerca.' : 'Crea o importa il primo dispositivo.'}
            </p>
          </div>
        ) : (
          <div className="device-grid">
            {filtered.map(device => {
              const status = deviceAggregateStatus(device)
              const evaled = evaluatedAssets(device)
              const total  = totalAssets(device)
              return (
                <div
                  key={device.id}
                  className="device-card"
                  onClick={() => navigate({ type: 'device-detail', deviceId: device.id })}
                >
                  <div className="device-card-header">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div className="device-card-icon">
                        <Icon.Device width={20} height={20} />
                      </div>
                      <div>
                        <p className="device-name">{device.name}</p>
                        <p className="device-os">{device.os}</p>
                      </div>
                    </div>
                    <StatusBadge status={status} />
                  </div>

                  {device.description && (
                    <p style={{ fontSize: 12, color: 'var(--gray-500)', lineHeight: 1.5 }}>
                      {device.description.length > 100 ? device.description.slice(0, 100) + '…' : device.description}
                    </p>
                  )}

                  <div className="device-meta">
                    <span className="device-meta-item">
                      <Icon.Layers width={13} height={13} />
                      {total} asset{total !== 1 ? '' : ''}
                    </span>
                    {total > 0 && (
                      <>
                        <span>·</span>
                        <span>{evaled}/{total} valutati</span>
                      </>
                    )}
                  </div>

                  {total > 0 && (
                    <div>
                      <div className="progress-bar-wrap">
                        <div
                          className={`progress-bar-fill ${status === 'fail' ? 'red' : status === 'pass' ? 'green' : ''}`}
                          style={{ width: `${total ? (evaled / total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 4 }}>
                    <button
                      className="btn-icon"
                      title="Modifica"
                      onClick={e => { e.stopPropagation(); navigate({ type: 'device-detail', deviceId: device.id }) }}
                    >
                      <Icon.Edit />
                    </button>
                    <button
                      className="btn-icon"
                      title="Esporta"
                      onClick={e => { e.stopPropagation(); alert(`Esportazione di "${device.name}" (simulazione).`) }}
                    >
                      <Icon.Download />
                    </button>
                    <button
                      className="btn-icon"
                      title="Elimina"
                      style={{ color: 'var(--red-500)' }}
                      onClick={e => { e.stopPropagation(); setToDelete(device) }}
                    >
                      <Icon.Trash />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showNew    && <NewDeviceModal onSave={handleCreate} onClose={() => setShowNew(false)} />}
      {showImport && <ImportDeviceModal onClose={() => setShowImport(false)} onImport={handleImport} />}
      {toDelete   && <DeleteModal device={toDelete} onConfirm={handleDelete} onCancel={() => setToDelete(null)} />}
    </>
  )
}
