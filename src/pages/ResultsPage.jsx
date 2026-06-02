import { useState } from 'react'
import { StatusBadge, TypeBadge, Modal, Topbar, useToast, ToastContainer } from '../components/Shared'
import { Icon } from '../components/Icons'

function ExportModal({ onClose, onExport }) {
  const [format, setFormat] = useState('pdf')
  return (
    <Modal
      title="Esporta report di conformità"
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
      <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 16, lineHeight: 1.6 }}>
        Il report include l'esito di conformità per ogni coppia asset-requisito e il percorso logico
        seguito nel decision tree.
      </p>
      <div className="form-group">
        <label className="form-label">Formato</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { val: 'pdf',  label: 'PDF',  desc: 'Report leggibile — ideale per la documentazione ufficiale' },
            { val: 'json', label: 'JSON', desc: 'Dati strutturati — per integrazione con sistemi esterni' },
            { val: 'csv',  label: 'CSV',  desc: 'Foglio di calcolo — per analisi e archiviazione tabulare' },
          ].map(({ val, label, desc }) => (
            <label key={val} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px', borderRadius: 'var(--radius)',
              border: `1.5px solid ${format === val ? 'var(--blue)' : 'var(--gray-200)'}`,
              background: format === val ? 'var(--blue-50)' : 'var(--white)',
              cursor: 'pointer', transition: 'all .12s',
            }}>
              <input type="radio" name="fmt" value={val} checked={format === val} onChange={() => setFormat(val)} style={{ display: 'none' }} />
              <span style={{ fontSize: 12, fontWeight: 800, color: format === val ? 'var(--blue)' : 'var(--gray-500)', fontFamily: 'monospace', minWidth: 36 }}>{label}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)', textTransform: 'uppercase' }}>{val}</p>
                <p style={{ fontSize: 12, color: 'var(--gray-500)' }}>{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </Modal>
  )
}

function PathSection({ path }) {
  if (!path?.length) return null
  const steps = path.slice(0, -1)
  const leaf  = path[path.length - 1]
  return (
    <div style={{ padding: '10px 12px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', marginTop: 8 }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
        Percorso logico
      </p>
      {steps.map((s, i) => (
        <div key={i} className="path-step">
          <span className="path-step-q">{s.node}</span>
          <span style={{ flex: 1 }}>{s.question}</span>
          <span className={`path-answer ${s.answer}`}>{s.answer === 'yes' ? 'Sì' : 'No'}</span>
        </div>
      ))}
      {leaf && (
        <div className="path-step">
          <span className="path-step-q">→</span>
          <span>Esito: </span>
          <StatusBadge status={leaf.result} />
        </div>
      )}
    </div>
  )
}

export default function ResultsPage({ device, sessionAssets, navigate }) {
  const assets = sessionAssets ?? device?.assets ?? []
  const [showExport, setShowExport] = useState(false)
  const [expanded,   setExpanded]   = useState({})
  const { showToast, toasts, dismiss } = useToast()

  if (!device) return <div className="page"><p>Dispositivo non trovato.</p></div>

  const toggleReq = (key) => setExpanded(p => ({ ...p, [key]: !p[key] }))

  const allReqs = assets.flatMap(a => a.requirements)
  const pass    = allReqs.filter(r => r.status === 'pass').length
  const fail    = allReqs.filter(r => r.status === 'fail').length
  const na      = allReqs.filter(r => r.status === 'not_applicable').length
  const pending = allReqs.filter(r => r.status === 'not_evaluated').length
  const total   = allReqs.length

  const deviceResult = fail > 0 ? 'fail' : pending > 0 ? 'not_evaluated' : 'pass'

  const assetResult = (a) => {
    const r = a.requirements
    if (!r.length) return 'not_evaluated'
    if (r.some(x => x.status === 'fail')) return 'fail'
    if (r.every(x => x.status === 'pass' || x.status === 'not_applicable')) return 'pass'
    return 'not_evaluated'
  }

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Dispositivo', onClick: () => navigate({ type: 'device-detail' }) },
          { label: device.name,   onClick: () => navigate({ type: 'device-detail' }) },
          { label: 'Risultati' },
        ]}
        actions={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate({ type: 'evaluation' })}>
              <Icon.RotateCcw /> Nuova valutazione
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowExport(true)}>
              <Icon.Download /> Esporta report
            </button>
          </>
        }
      />

      <div className="page">
        {/* Overall result banner */}
        <div style={{
          background: deviceResult === 'pass' ? 'var(--green-600)' : deviceResult === 'fail' ? 'var(--red-600)' : 'var(--navy-700)',
          color: 'white', borderRadius: 'var(--radius-lg)', padding: '20px 24px 16px',
          marginBottom: 20,
        }}>
          {/* Top row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <span style={{ opacity: .9 }}>
              {deviceResult === 'pass'
                ? <Icon.CheckCircle width={40} height={40} />
                : deviceResult === 'fail'
                ? <Icon.XCircle width={40} height={40} />
                : <Icon.Warning width={40} height={40} />
              }
            </span>
            <div>
              <p style={{ fontSize: 22, fontWeight: 800, letterSpacing: '.02em', marginBottom: 2 }}>
                {deviceResult === 'pass' ? 'CONFORME' : deviceResult === 'fail' ? 'NON CONFORME' : 'VALUTAZIONE INCOMPLETA'}
              </p>
              <p style={{ fontSize: 13, opacity: .8 }}>
                {device.name} — Standard EN18031 · {new Date().toLocaleDateString('it-IT')}
              </p>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right', flexShrink: 0 }}>
              <p style={{ fontSize: 12, opacity: .7, marginBottom: 2 }}>Requisiti verificati</p>
              <p style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{pass + fail + na}/{total}</p>
            </div>
          </div>

          {/* Breakdown bar */}
          {total > 0 && (
            <div>
              <div style={{
                display: 'flex', height: 10, borderRadius: 6,
                overflow: 'hidden', gap: 2, background: 'rgba(255,255,255,.15)',
              }}>
                {pass    > 0 && <div style={{ flex: pass,    background: '#4ade80', borderRadius: 3 }} />}
                {fail    > 0 && <div style={{ flex: fail,    background: '#f87171', borderRadius: 3 }} />}
                {na      > 0 && <div style={{ flex: na,      background: '#fbbf24', borderRadius: 3 }} />}
                {pending > 0 && <div style={{ flex: pending, background: 'rgba(255,255,255,.25)', borderRadius: 3 }} />}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
                {[
                  { label: 'PASS',        value: pass,    dot: '#4ade80' },
                  { label: 'FAIL',        value: fail,    dot: '#f87171' },
                  { label: 'N/A',         value: na,      dot: '#fbbf24' },
                  { label: 'Da valutare', value: pending, dot: 'rgba(255,255,255,.4)' },
                ].filter(i => i.value > 0).map(({ label, value, dot }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, opacity: .9 }}>
                    <div style={{ width: 9, height: 9, borderRadius: 2, background: dot, flexShrink: 0 }} />
                    <span style={{ fontWeight: 700 }}>{value}</span>
                    <span style={{ opacity: .75 }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="stats-row" style={{ marginBottom: 20 }}>
          {[
            { label: 'PASS',           value: pass,    cls: 'green' },
            { label: 'FAIL',           value: fail,    cls: 'red' },
            { label: 'NOT APPLICABLE', value: na,      cls: 'amber' },
            { label: 'Da valutare',    value: pending, cls: '' },
          ].map(({ label, value, cls }) => (
            <div key={label} className="stat-card">
              <span className="stat-label">{label}</span>
              <span className={`stat-value ${cls}`}>{value}</span>
              {total > 0 && (
                <div className="progress-bar-wrap">
                  <div className={`progress-bar-fill ${cls}`} style={{ width: `${Math.round(value / total * 100)}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Per-asset results */}
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)', marginBottom: 12 }}>
          Dettaglio per asset
        </h2>

        {assets.map(asset => {
          const result    = assetResult(asset)
          const assetPass = asset.requirements.filter(r => r.status === 'pass').length
          const assetFail = asset.requirements.filter(r => r.status === 'fail').length
          const assetNa   = asset.requirements.filter(r => r.status === 'not_applicable').length

          return (
            <div key={asset.id} className="results-asset-card">
              <div className="results-asset-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                  <TypeBadge type={asset.type} />
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--navy)' }}>{asset.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>
                      <span style={{ color: 'var(--green-600)' }}>{assetPass} pass</span>
                      {assetFail > 0 && <span style={{ color: 'var(--red-500)', marginLeft: 6 }}>{assetFail} fail</span>}
                      {assetNa > 0   && <span style={{ color: 'var(--amber-600)', marginLeft: 6 }}>{assetNa} N/A</span>}
                      <span style={{ color: 'var(--gray-400)', marginLeft: 6 }}>/ {asset.requirements.length} requisiti</span>
                    </p>
                  </div>
                </div>
                <StatusBadge status={result} />
              </div>

              <div className="results-req-list">
                {asset.requirements.map(req => {
                  const key        = `${asset.id}-${req.id}`
                  const isExpanded = !!expanded[key]
                  return (
                    <div
                      key={req.id}
                      className={`results-req-item ${isExpanded ? 'expanded' : ''}`}
                      onClick={() => toggleReq(key)}
                    >
                      <Icon.ChevronDown
                        width={14} height={14}
                        style={{
                          color: 'var(--gray-400)', flexShrink: 0, marginTop: 2,
                          transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                          transition: 'transform .15s',
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="req-code">{req.id}</span>
                          <span style={{ fontSize: 13, color: 'var(--navy-700)' }}>{req.name}</span>
                        </div>
                        {isExpanded && (
                          <>
                            <PathSection path={req.path} />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--gray-100)' }}>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={(e) => { e.stopPropagation(); navigate({ type: 'evaluation' }) }}
                              >
                                <Icon.RotateCcw /> Riesegui
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

        {fail > 0 && (
          <div className="alert alert-error" style={{ marginTop: 16 }}>
            <Icon.Warning />
            <span>
              <strong>{fail}</strong> requisit{fail === 1 ? 'o' : 'i'} non soddisfatt{fail === 1 ? 'o' : 'i'}.
              Rivedere la configurazione del dispositivo e rieseguire la valutazione.
            </span>
          </div>
        )}
      </div>

      {showExport && <ExportModal onClose={() => setShowExport(false)} onExport={(fmt) => showToast(`Report ${fmt.toUpperCase()} esportato.`, 'info')} />}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  )
}
