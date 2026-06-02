import { useState, useMemo } from 'react'
import { StatusBadge, TypeBadge, Modal, Topbar, useToast, ToastContainer } from '../components/Shared'
import { Icon } from '../components/Icons'
import TreeGraph from '../components/TreeGraph'
import { buildDecisionTree, REQUIREMENT_NAMES, mockDecisionTrees } from '../data'

/* ─── Derive default requirements for assets that have none ──── */
const DEFAULT_REQS = ['ACM-01', 'AUM-01']
function ensureReqs(asset) {
  if (asset.requirements.length > 0) return asset
  return {
    ...asset,
    requirements: DEFAULT_REQS.map(id => ({
      id,
      name: REQUIREMENT_NAMES[id] ?? id,
      status: 'not_evaluated',
      path: [],
    })),
  }
}

/* ─── Exit modal ─────────────────────────────────────────────── */
function ExitModal({ onSaveExit, onDiscardExit, onCancel }) {
  return (
    <Modal
      title="Uscire dalla valutazione?"
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onDiscardExit}>Esci senza salvare</button>
          <button className="btn btn-primary" onClick={onSaveExit}><Icon.Save /> Salva ed esci</button>
        </>
      }
    >
      <p style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.6 }}>
        Vuoi salvare la sessione prima di uscire? Potrai riprenderla da dove l'hai lasciata.
      </p>
      <div className="alert alert-info" style={{ marginTop: 12, marginBottom: 0 }}>
        <Icon.Info />
        <span>Per continuare la valutazione chiudi questa finestra con la <strong>×</strong>.</span>
      </div>
    </Modal>
  )
}

/* ─── Requirement detail / DT launch ────────────────────────── */
function RequirementDetail({ req, deps = [], onStart, onBack }) {
  const tree = useMemo(() => buildDecisionTree(req.id), [req.id])
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>
          <Icon.ChevronLeft /> Indietro
        </button>
        <span className="req-code">{req.id}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>{req.name}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          {req.status !== 'not_evaluated' && (
            <span style={{ fontSize: 12, color: 'var(--amber-600)', fontWeight: 500 }}>
              Sovrascriverà {req.status.toUpperCase()}
            </span>
          )}
          <button className="btn btn-primary btn-sm" onClick={onStart}>
            <Icon.Play /> Avvia decision tree
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><span className="card-title">Dettaglio requisito</span></div>
        <div className="card-body">
          <div className="detail-grid">
            <div className="detail-field">
              <label>Codice</label>
              <p><span className="req-code">{req.id}</span></p>
            </div>
            <div className="detail-field">
              <label>Stato attuale</label>
              <p><StatusBadge status={req.status} /></p>
            </div>
            <div className="detail-field" style={{ gridColumn: '1/-1' }}>
              <label>Nome</label>
              <p>{req.name}</p>
            </div>
          </div>
        </div>
      </div>

      {deps.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <span className="card-title">Dipendenze</span>
            <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>
              {deps.filter(d => d.status === 'pass').length}/{deps.length} soddisfatte
            </span>
          </div>
          <div style={{ padding: '8px 12px' }}>
            {deps.map((dep, i) => (
              <div
                key={dep.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 4px',
                  borderBottom: i < deps.length - 1 ? '1px solid var(--gray-100)' : 'none',
                }}
              >
                <span className="req-code">{dep.id}</span>
                <span style={{ fontSize: 13, color: 'var(--navy-700)', flex: 1 }}>{dep.name}</span>
                <StatusBadge status={dep.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tree && (
        <div style={{ marginBottom: 4 }}>
          <div className="tree-graph-wrap">
            <div className="tree-graph-header">
              <span className="tree-graph-title">Anteprima decision tree — {req.id}</span>
            </div>
            <div style={{ padding: '12px 16px 16px' }}>
              <TreeGraph tree={tree} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Decision Tree execution ───────────────────────────────── */
function DTExecution({ req, onComplete, onBack }) {
  const tree = useMemo(() => buildDecisionTree(req.id), [req.id])
  const [history, setHistory] = useState([])
  const [current, setCurrent] = useState(tree)

  if (!tree) return <div><p>Decision tree non disponibile per {req.id}.</p></div>

  const visitedIds = useMemo(() => {
    const s = new Set()
    let n = tree
    for (const h of history) {
      s.add(n.id)
      n = h.answer === 'yes' ? n.yes : n.no
    }
    if (n) s.add(n.id)
    return s
  }, [history, tree])

  const isLeaf = current && !!current.result

  const handleAnswer = (answer) => {
    setHistory(prev => [...prev, { nodeId: current.id, answer }])
    setCurrent(answer === 'yes' ? current.yes : current.no)
  }

  const handleBack = () => {
    if (history.length === 0) { onBack(); return }
    const newHistory = history.slice(0, -1)
    let n = tree
    for (const h of newHistory) n = h.answer === 'yes' ? n.yes : n.no
    setHistory(newHistory)
    setCurrent(n)
  }

  const handleComplete = () => {
    const logicalPath = []
    let n = tree
    for (const h of history) {
      logicalPath.push({ node: n.id, question: n.text, answer: h.answer })
      n = h.answer === 'yes' ? n.yes : n.no
    }
    if (n) logicalPath.push({ node: n.id, result: n.result })
    onComplete(n?.result ?? 'not_applicable', logicalPath)
  }

  return (
    <div>
      {!isLeaf ? (
        <div className="dt-question-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <button className="btn btn-ghost btn-sm" onClick={handleBack} disabled={history.length === 0}>
              <Icon.ChevronLeft /> Indietro
            </button>
            <div className="dt-node-id">{current?.id}</div>
            <span style={{ fontSize: 12, color: 'var(--gray-400)', marginLeft: 'auto' }}>
              Passo {history.length + 1}
            </span>
          </div>
          <p className="dt-question-text">{current?.text}</p>
          <div className="dt-answer-row">
            <button className="dt-btn-yes" onClick={() => handleAnswer('yes')}>Sì</button>
            <button className="dt-btn-no"  onClick={() => handleAnswer('no')}>No</button>
          </div>
        </div>
      ) : (
        <div className={`dt-result-card ${current.result === 'pass' ? 'pass' : current.result === 'fail' ? 'fail' : 'na'}`}>
          <div style={{ marginBottom: 12, color: current.result === 'pass' ? 'var(--green-600)' : current.result === 'fail' ? 'var(--red-600)' : 'var(--amber-600)' }}>
            {current.result === 'pass'
              ? <Icon.CheckCircle width={48} height={48} />
              : current.result === 'fail'
              ? <Icon.XCircle width={48} height={48} />
              : <Icon.Warning width={48} height={48} />
            }
          </div>
          <p className="dt-result-label">
            {current.result === 'pass' ? 'PASS' : current.result === 'fail' ? 'FAIL' : 'NOT APPLICABLE'}
          </p>
          <p className="dt-result-reason">
            {current.result === 'pass'
              ? `Il requisito ${req.id} è soddisfatto per questo asset.`
              : current.result === 'fail'
              ? `Il requisito ${req.id} non è soddisfatto. Rivedere la configurazione del dispositivo.`
              : `Il requisito ${req.id} non è applicabile a questo asset secondo la sua classe di rischio.`
            }
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
            <button className="btn btn-secondary" onClick={handleBack}>
              <Icon.RotateCcw /> Riesegui
            </button>
            <button className="btn btn-primary" onClick={handleComplete}>
              Conferma e prosegui
            </button>
          </div>
        </div>
      )}

      {/* Graph */}
      <div>
        <div className="tree-graph-wrap">
          <div className="tree-graph-header">
            <span className="tree-graph-title">Decision tree — {req.id}</span>
            <span style={{ fontSize: 11, color: 'var(--gray-400)' }}>
              {Math.max(0, visitedIds.size - 1)} nodi visitati
            </span>
          </div>
          <div style={{ padding: '12px 16px 16px' }}>
            <TreeGraph tree={tree} currentNodeId={current?.id} visitedIds={visitedIds} />
          </div>
          <div style={{ display: 'flex', gap: 16, padding: '8px 16px 12px', borderTop: '1px solid var(--gray-100)', flexWrap: 'wrap' }}>
            {[
              { color: '#dbeafe', border: '#2563eb', label: 'Visitato' },
              { color: '#2563eb', border: '#1d4ed8', label: 'Corrente' },
              { color: '#f8fafc', border: '#cbd5e1', label: 'Non visitato' },
              { color: '#dcfce7', border: '#16a34a', label: 'PASS' },
              { color: '#fee2e2', border: '#dc2626', label: 'FAIL' },
            ].map(({ color, border, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--gray-500)' }}>
                <div style={{ width: 12, height: 12, background: color, border: `1.5px solid ${border}`, borderRadius: 3 }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Main Evaluation Page ──────────────────────────────────── */
export default function EvaluationPage({ device, navigate }) {
  const [sessionAssets, setSessionAssets] = useState(
    () => (device?.assets ?? []).map(ensureReqs)
  )
  const [selectedAssetId, setSelectedAssetId] = useState(sessionAssets[0]?.id ?? null)
  const [selectedReqId,   setSelectedReqId]   = useState(null)
  const [dtActive,        setDtActive]         = useState(false)
  const [showExit,        setShowExit]         = useState(false)
  const { showToast, toasts, dismiss } = useToast()

  if (!device) return <div className="page"><p>Dispositivo non trovato.</p></div>

  const selectedAsset = sessionAssets.find(a => a.id === selectedAssetId)
  const selectedReq   = selectedAsset?.requirements.find(r => r.id === selectedReqId)

  const totalReqs   = sessionAssets.reduce((s, a) => s + a.requirements.length, 0)
  const doneReqs    = sessionAssets.reduce((s, a) =>
    s + a.requirements.filter(r => r.status !== 'not_evaluated' && r.status !== 'in_progress').length, 0)
  const progressPct = totalReqs ? Math.round((doneReqs / totalReqs) * 100) : 0
  const assetsDone  = sessionAssets.filter(a =>
    a.requirements.every(r => r.status !== 'not_evaluated')).length
  const allDone     = doneReqs === totalReqs && totalReqs > 0

  const assetStatus = (a) => {
    const r = a.requirements
    if (!r.length) return 'not_evaluated'
    if (r.every(x => x.status !== 'not_evaluated')) return r.some(x => x.status === 'fail') ? 'fail' : 'pass'
    if (r.some(x => x.status !== 'not_evaluated'))  return 'in_progress'
    return 'not_evaluated'
  }

  const handleDTComplete = (result, path) => {
    setSessionAssets(prev => prev.map(a => {
      if (a.id !== selectedAssetId) return a
      return {
        ...a,
        requirements: a.requirements.map(r =>
          r.id === selectedReqId ? { ...r, status: result, path } : r
        ),
      }
    }))
    setDtActive(false)
    setSelectedReqId(null)
  }

  const handleSaveExit = () => {
    showToast('Sessione salvata. File JSON disponibile per il download.', 'info')
    setShowExit(false)
    navigate({ type: 'device-detail' })
  }

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Dispositivo', onClick: () => setShowExit(true) },
          { label: device.name,   onClick: () => setShowExit(true) },
          { label: 'Valutazione' },
        ]}
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => showToast('Sessione salvata.', 'info')}>
              <Icon.Save /> Salva sessione
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowExit(true)}>
              <Icon.X /> Esci
            </button>
            {allDone && (
              <button
                className="btn btn-success btn-sm"
                onClick={() => navigate({ type: 'results', sessionAssets })}
              >
                <Icon.CheckCircle /> Visualizza risultati
              </button>
            )}
          </>
        }
      />

      <div className="page">
        {/* Progress bar */}
        <div className="card" style={{ marginBottom: 16, padding: '12px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--navy)' }}>Progresso sessione</span>
                <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                  {doneReqs}/{totalReqs} requisiti · {assetsDone}/{sessionAssets.length} asset
                </span>
              </div>
              <div className="progress-bar-wrap">
                <div
                  className={`progress-bar-fill ${progressPct === 100 ? 'green' : ''}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: progressPct === 100 ? 'var(--green-600)' : 'var(--blue)', flexShrink: 0 }}>
              {progressPct}%
            </span>
          </div>
        </div>

        <div className="eval-layout">
          {/* Left sidebar — asset list */}
          <div className="eval-sidebar">
            <div className="card">
              <div className="card-header"><span className="card-title">Asset</span></div>
              <div style={{ padding: '8px' }}>
                {sessionAssets.map(asset => {
                  const done  = asset.requirements.filter(r => r.status !== 'not_evaluated').length
                  const total = asset.requirements.length
                  return (
                    <div
                      key={asset.id}
                      className={`asset-eval-item ${asset.id === selectedAssetId ? 'active' : ''}`}
                      onClick={() => { setSelectedAssetId(asset.id); setSelectedReqId(null); setDtActive(false) }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="asset-eval-name">{asset.name}</p>
                        <div style={{ marginTop: 3 }}><TypeBadge type={asset.type} /></div>
                        <p className="asset-eval-sub" style={{ marginTop: 4 }}>{done}/{total} req.</p>
                      </div>
                      <StatusBadge status={assetStatus(asset)} />
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div>
            {!selectedAsset ? (
              <div className="card">
                <div className="empty-state">
                  <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.ChevronRight width={36} height={36} /></div>
                  <p className="empty-title">Seleziona un asset</p>
                  <p className="empty-sub">Scegli un asset dalla lista per iniziare la valutazione.</p>
                </div>
              </div>
            ) : dtActive && selectedReq ? (
              <DTExecution
                req={selectedReq}
                onComplete={handleDTComplete}
                onBack={() => setDtActive(false)}
              />
            ) : selectedReq ? (
              <RequirementDetail
                req={selectedReq}
                deps={(() => {
                  const dtInfo = mockDecisionTrees.find(dt => dt.reqId === selectedReq.id)
                  const allReqs = sessionAssets.flatMap(a => a.requirements)
                  return (dtInfo?.dependencies ?? []).map(depId => {
                    const found = allReqs.find(r => r.id === depId)
                    return { id: depId, name: REQUIREMENT_NAMES[depId] ?? depId, status: found?.status ?? 'not_evaluated' }
                  })
                })()}
                onStart={() => setDtActive(true)}
                onBack={() => setSelectedReqId(null)}
              />
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div>
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy)' }}>{selectedAsset.name}</h2>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <TypeBadge type={selectedAsset.type} />
                      {selectedAsset.sensitive && (
                        <span style={{ fontSize: 11, background: 'var(--red-50)', color: 'var(--red-600)', fontWeight: 600, padding: '2px 8px', borderRadius: 4 }}>
                          Sensibile
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <StatusBadge status={assetStatus(selectedAsset)} />
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <span className="card-title">Requisiti da valutare</span>
                    <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                      {selectedAsset.requirements.filter(r => r.status !== 'not_evaluated').length}/{selectedAsset.requirements.length} completati
                    </span>
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    {selectedAsset.requirements.map(req => (
                      <div
                        key={req.id}
                        className="req-row"
                        onClick={() => { setSelectedReqId(req.id); setDtActive(false) }}
                      >
                        <span className="req-code">{req.id}</span>
                        <span className="req-name">{req.name}</span>
                        <StatusBadge status={req.status} />
                        <Icon.ChevronRight width={14} height={14} style={{ color: 'var(--gray-400)', flexShrink: 0, marginLeft: 4 }} />
                      </div>
                    ))}
                  </div>
                </div>

                {allDone && (
                  <div className="alert alert-success" style={{ marginTop: 16 }}>
                    <Icon.CheckCircle />
                    <span>
                      Tutti i requisiti sono stati valutati.
                      <button
                        className="btn btn-success btn-sm"
                        style={{ marginLeft: 12 }}
                        onClick={() => navigate({ type: 'results', sessionAssets })}
                      >
                        Visualizza risultati
                      </button>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showExit && (
        <ExitModal
          onSaveExit={handleSaveExit}
          onDiscardExit={() => { setShowExit(false); navigate({ type: 'device-detail' }) }}
          onCancel={() => setShowExit(false)}
        />
      )}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  )
}
