import { useState } from 'react'
import { StatusBadge, TypeBadge, Modal, ConfirmModal, Topbar, useToast, ToastContainer } from '../components/Shared'
import { Icon } from '../components/Icons'

/* ─── Add / Edit Asset Modal ───────────────────────────────────── */
function AssetModal({ initial, onSave, onClose }) {
  const [form, setForm]     = useState(initial ?? { name: '', type: 'Network', description: '', sensitive: false })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Il nome è obbligatorio'
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave(form)
  }

  const f = (key) => (ev) => {
    setForm(p => ({ ...p, [key]: ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value }))
    setErrors(p => ({ ...p, [key]: '' }))
  }

  return (
    <Modal
      title={initial ? 'Modifica asset' : 'Aggiungi asset'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {initial ? <><Icon.Save /> Salva modifiche</> : <><Icon.Plus /> Aggiungi asset</>}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Nome asset <span className="required">*</span></label>
        <input
          className={`form-input ${errors.name ? 'error' : ''}`}
          placeholder="es. Network Interface"
          value={form.name}
          onChange={f('name')}
          autoFocus
        />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Tipo</label>
        <select className="form-select" value={form.type} onChange={f('type')}>
          {['Network', 'Security', 'Privacy', 'Financial'].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Descrizione</label>
        <textarea
          className="form-textarea"
          rows={3}
          placeholder="Descrizione dell'asset e del suo ruolo nel sistema…"
          value={form.description}
          onChange={f('description')}
        />
      </div>
      <div className="toggle-row">
        <div>
          <p className="toggle-label">Asset sensibile</p>
          <p className="toggle-desc">Indica se l'asset gestisce dati sensibili o di sicurezza.</p>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={form.sensitive} onChange={f('sensitive')} />
          <span className="toggle-track" />
        </label>
      </div>
    </Modal>
  )
}

/* ─── Edit Device Modal ────────────────────────────────────────── */
function EditDeviceModal({ device, onSave, onClose }) {
  const [form, setForm]     = useState({ name: device.name, os: device.os, description: device.description })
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
    onSave(form)
  }

  const f = (key) => (ev) => {
    setForm(p => ({ ...p, [key]: ev.target.value }))
    setErrors(p => ({ ...p, [key]: '' }))
  }

  return (
    <Modal
      title="Modifica dispositivo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleSave}><Icon.Save /> Salva</button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Nome <span className="required">*</span></label>
        <input className={`form-input ${errors.name ? 'error' : ''}`} value={form.name} onChange={f('name')} />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Sistema operativo <span className="required">*</span></label>
        <input className={`form-input ${errors.os ? 'error' : ''}`} value={form.os} onChange={f('os')} />
        {errors.os && <p className="form-error">{errors.os}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Descrizione</label>
        <textarea className="form-textarea" rows={3} value={form.description} onChange={f('description')} />
      </div>
    </Modal>
  )
}

/* ─── Export Modal ─────────────────────────────────────────────── */
function ExportModal({ onClose, onExport }) {
  const [format, setFormat] = useState('json')
  return (
    <Modal
      title="Esporta dati dispositivo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={() => { onClose(); onExport?.(format) }}>
            <Icon.Download /> Esporta {format.toUpperCase()}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Formato</label>
        <div style={{ display: 'flex', gap: 16 }}>
          {['json', 'csv'].map(f => (
            <label key={f} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              <input type="radio" name="exp-fmt" value={f} checked={format === f} onChange={() => setFormat(f)} />
              <span style={{ textTransform: 'uppercase' }}>{f}</span>
            </label>
          ))}
        </div>
      </div>
      <p style={{ fontSize: 12, color: 'var(--gray-500)', lineHeight: 1.6 }}>
        Il file esportato conterrà i dati del dispositivo, degli asset associati e degli eventuali risultati di valutazione.
      </p>
    </Modal>
  )
}

/* ─── Delete confirm ───────────────────────────────────────────── */
function ResetModal({ device, onConfirm, onCancel }) {
  const [withBackup, setWithBackup] = useState(false)
  return (
    <Modal
      title="Elimina dispositivo"
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Annulla</button>
          <button className="btn btn-danger" onClick={() => onConfirm(withBackup)}>
            <Icon.Trash /> Elimina definitivamente
          </button>
        </>
      }
    >
      <div className="alert alert-warning" style={{ marginBottom: 16 }}>
        <Icon.Warning />
        <span>
          Stai per eliminare definitivamente <strong>{device.name}</strong> e tutti i suoi asset.
          Questa operazione non è reversibile.
        </span>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
        <input type="checkbox" checked={withBackup} onChange={e => setWithBackup(e.target.checked)} />
        <span>Esporta un backup prima di procedere (JSON)</span>
      </label>
    </Modal>
  )
}

/* ─── Main Page ────────────────────────────────────────────────── */
export default function DeviceDetailPage({ device, updateDevice, navigate, onReset }) {
  const [showEdit,     setShowEdit]     = useState(false)
  const [showAddAsset, setShowAddAsset] = useState(false)
  const [editAsset,    setEditAsset]    = useState(null)
  const [deleteAsset,  setDeleteAsset]  = useState(null)
  const [showExport,   setShowExport]   = useState(false)
  const [showReset,    setShowReset]    = useState(false)
  const { showToast, toasts, dismiss } = useToast()

  const handleEditDevice = (form) => {
    updateDevice(d => ({ ...d, ...form }))
    setShowEdit(false)
  }

  const handleAddAsset = (form) => {
    updateDevice(d => ({
      ...d,
      assets: [...d.assets, {
        id: `ast-${Date.now()}`,
        ...form,
        status: 'not_evaluated',
        requirements: [],
      }],
    }))
    setShowAddAsset(false)
  }

  const handleEditAsset = (form) => {
    updateDevice(d => ({
      ...d,
      assets: d.assets.map(a => a.id === editAsset.id ? { ...a, ...form } : a),
    }))
    setEditAsset(null)
  }

  const handleDeleteAsset = () => {
    updateDevice(d => ({ ...d, assets: d.assets.filter(a => a.id !== deleteAsset.id) }))
    setDeleteAsset(null)
  }

  const handleReset = (withBackup) => {
    if (withBackup) showToast(`Backup di "${device.name}" esportato.`, 'info')
    onReset()
  }

  /* aggregate status */
  const allReqs = device.assets.flatMap(a => a.requirements)
  const aggregateStatus = !allReqs.length ? 'not_evaluated'
    : allReqs.some(r => r.status === 'fail') ? 'fail'
    : allReqs.every(r => r.status === 'pass' || r.status === 'not_applicable') ? 'pass'
    : allReqs.some(r => r.status !== 'not_evaluated') ? 'in_progress'
    : 'not_evaluated'

  const canStartEval = device.assets.length > 0

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Dispositivo' }, { label: device.name }]}
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowReset(true)}>
              <Icon.Trash /> Elimina dispositivo
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowExport(true)}>
              <Icon.Download /> Esporta
            </button>
            <button
              className="btn btn-primary btn-sm"
              disabled={!canStartEval}
              onClick={() => navigate({ type: 'evaluation' })}
              title={!canStartEval ? 'Aggiungi almeno un asset prima di avviare la valutazione' : ''}
            >
              <Icon.Play /> Avvia valutazione
            </button>
          </>
        }
      />

      <div className="page">
        {/* ── Status banner ── */}
        {(() => {
          const passCount = allReqs.filter(r => r.status === 'pass').length
          const failCount = allReqs.filter(r => r.status === 'fail').length
          const doneCount = allReqs.filter(r => r.status !== 'not_evaluated').length
          const bgColor   = aggregateStatus === 'pass' ? 'var(--green-600)'
            : aggregateStatus === 'fail'        ? 'var(--red-600)'
            : aggregateStatus === 'in_progress' ? 'var(--blue)'
            : 'var(--navy-800)'
          const icon = aggregateStatus === 'pass'
            ? <Icon.CheckCircle width={36} height={36} />
            : aggregateStatus === 'fail'
            ? <Icon.XCircle width={36} height={36} />
            : aggregateStatus === 'in_progress'
            ? <Icon.Play width={36} height={36} />
            : <Icon.Shield width={36} height={36} />
          const label = aggregateStatus === 'pass' ? 'CONFORME'
            : aggregateStatus === 'fail'        ? 'NON CONFORME'
            : aggregateStatus === 'in_progress' ? 'VALUTAZIONE IN CORSO'
            : 'NON ANCORA VALUTATO'
          const sub = allReqs.length > 0
            ? `${doneCount} di ${allReqs.length} requisiti verificati · ${failCount > 0 ? failCount + ' FAIL' : passCount + ' PASS'}`
            : 'Nessuna valutazione avviata — aggiungi asset e avvia la sessione'
          return (
            <div style={{
              background: bgColor, color: 'white',
              borderRadius: 'var(--radius-lg)', padding: '18px 24px',
              display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20,
            }}>
              <span style={{ opacity: .9 }}>{icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 19, fontWeight: 800, letterSpacing: '.02em', marginBottom: 2 }}>{label}</p>
                <p style={{ fontSize: 12, opacity: .8 }}>{sub}</p>
              </div>
              {allReqs.length > 0 && (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
                  flexShrink: 0, gap: 6,
                }}>
                  <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>
                    {Math.round(doneCount / allReqs.length * 100)}%
                  </span>
                  <div style={{ width: 80, height: 5, background: 'rgba(255,255,255,.25)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round(doneCount / allReqs.length * 100)}%`, background: 'rgba(255,255,255,.8)', borderRadius: 3 }} />
                  </div>
                </div>
              )}
            </div>
          )
        })()}

        {/* Device info card */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40,
                background: 'var(--blue-50)', borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)',
              }}>
                <Icon.Device width={20} height={20} />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy)' }}>{device.name}</h2>
                <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{device.os}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <StatusBadge status={aggregateStatus} />
              <button className="btn-icon" onClick={() => setShowEdit(true)} title="Modifica dispositivo">
                <Icon.Edit />
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="detail-grid">
              <div className="detail-field">
                <label>Sistema operativo</label>
                <p>{device.os}</p>
              </div>
              <div className="detail-field">
                <label>Stato aggregato</label>
                <p><StatusBadge status={aggregateStatus} /></p>
              </div>
              {device.description && (
                <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Descrizione</label>
                  <p>{device.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Assets section */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)' }}>Asset</h2>
            <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>
              {device.assets.length} asset associati al dispositivo
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowAddAsset(true)}>
            <Icon.Plus /> Aggiungi asset
          </button>
        </div>

        {device.assets.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.Layers width={36} height={36} /></div>
              <p className="empty-title">Nessun asset</p>
              <p className="empty-sub">Aggiungi almeno un asset per abilitare la valutazione di conformità.</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowAddAsset(true)}>
                <Icon.Plus /> Aggiungi asset
              </button>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Tipo</th>
                    <th>Sensibile</th>
                    <th>Requisiti</th>
                    <th>Stato valutazione</th>
                    <th style={{ textAlign: 'right' }}>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {device.assets.map(asset => {
                    const reqs      = asset.requirements
                    const passCount = reqs.filter(r => r.status === 'pass').length
                    const failCount = reqs.filter(r => r.status === 'fail').length
                    const totReqs   = reqs.length

                    const assetStatus = !totReqs ? 'not_evaluated'
                      : reqs.some(r => r.status === 'in_progress') ? 'in_progress'
                      : reqs.some(r => r.status === 'fail') ? 'fail'
                      : reqs.every(r => r.status === 'pass' || r.status === 'not_applicable') ? 'pass'
                      : reqs.some(r => r.status !== 'not_evaluated') ? 'in_progress'
                      : 'not_evaluated'

                    return (
                      <tr
                        key={asset.id}
                        className="clickable"
                        onClick={() => navigate({ type: 'asset-detail', assetId: asset.id })}
                      >
                        <td>
                          <span style={{ fontWeight: 600, color: 'var(--navy)' }}>{asset.name}</span>
                        </td>
                        <td><TypeBadge type={asset.type} /></td>
                        <td>
                          <span style={{ fontSize: 12, color: asset.sensitive ? 'var(--red-600)' : 'var(--gray-400)', fontWeight: 600 }}>
                            {asset.sensitive ? <><Icon.Lock width={12} height={12} style={{ marginRight: 3 }} />Sì</> : '—'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                            {totReqs > 0
                              ? <>{passCount > 0 && <span style={{ color: 'var(--green-600)' }}>{passCount} pass </span>}{failCount > 0 && <span style={{ color: 'var(--red-500)' }}>{failCount} fail </span>}/ {totReqs}</>
                              : <span style={{ color: 'var(--gray-400)' }}>Nessuno</span>
                            }
                          </span>
                        </td>
                        <td><StatusBadge status={assetStatus} /></td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }} onClick={e => e.stopPropagation()}>
                            <button className="btn-icon" title="Modifica" onClick={() => setEditAsset(asset)}>
                              <Icon.Edit />
                            </button>
                            <button
                              className="btn-icon"
                              title="Elimina"
                              style={{ color: 'var(--red-500)' }}
                              onClick={() => setDeleteAsset(asset)}
                            >
                              <Icon.Trash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!canStartEval && (
          <div className="alert alert-info" style={{ marginTop: 16 }}>
            <Icon.Info />
            <span>Aggiungi almeno un asset per abilitare la valutazione di conformità EN18031.</span>
          </div>
        )}
      </div>

      {showEdit     && <EditDeviceModal device={device} onSave={handleEditDevice} onClose={() => setShowEdit(false)} />}
      {showAddAsset && <AssetModal onSave={handleAddAsset} onClose={() => setShowAddAsset(false)} />}
      {editAsset    && <AssetModal initial={editAsset} onSave={handleEditAsset} onClose={() => setEditAsset(null)} />}
      {deleteAsset  && (
        <ConfirmModal
          title="Elimina asset"
          message={`Stai per eliminare "${deleteAsset.name}" e tutti i relativi risultati di valutazione. Procedere?`}
          onConfirm={handleDeleteAsset}
          onCancel={() => setDeleteAsset(null)}
          danger
        />
      )}
      {showExport   && <ExportModal onClose={() => setShowExport(false)} onExport={(fmt) => showToast(`Esportazione ${fmt.toUpperCase()} avviata.`, 'info')} />}
      {showReset    && <ResetModal device={device} onConfirm={handleReset} onCancel={() => setShowReset(false)} />}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  )
}
