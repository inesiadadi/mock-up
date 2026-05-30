import { useState } from 'react'
import { Modal, Topbar } from '../components/Shared'
import { Icon } from '../components/Icons'
import TreeGraph from '../components/TreeGraph'
import { buildDecisionTree } from '../data'

/* ─── Import DT Modal ──────────────────────────────────────────── */
function ImportDTModal({ onClose, onImport }) {
  const [file, setFile] = useState(null)
  return (
    <Modal
      title="Importa decision tree"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={() => { if (file) onImport(file.name); else alert('Seleziona un file.') }}>
            <Icon.Upload /> Importa
          </button>
        </>
      }
    >
      <div className="alert alert-info"><Icon.Info /><span>Il file deve contenere un decision tree valido in formato JSON o CSV con struttura binaria e almeno un nodo PASS e un nodo FAIL.</span></div>
      <div className="upload-zone" onClick={() => document.getElementById('dt-file-inp').click()}>
        <input id="dt-file-inp" type="file" accept=".json,.csv" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
        <div style={{ color: 'var(--blue)', marginBottom: 8 }}><Icon.Tree width={28} height={28} /></div>
        {file
          ? <p className="upload-zone-text" style={{ color: 'var(--blue)', fontWeight: 600 }}>{file.name}</p>
          : <><p className="upload-zone-text">Seleziona file decision tree</p><p className="upload-zone-sub">.json o .csv</p></>
        }
      </div>
    </Modal>
  )
}

/* ─── Add Node Modal ───────────────────────────────────────────── */
function AddNodeModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ code: '', text: '' })
  const [errors, setErrors] = useState({})
  const validate = () => {
    const e = {}
    if (!form.code.trim()) e.code = 'Il codice è obbligatorio'
    if (!form.text.trim()) e.text = 'Il testo della domanda è obbligatorio'
    return e
  }
  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onAdd(form)
  }
  return (
    <Modal
      title="Aggiungi nodo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleSave}><Icon.Plus /> Aggiungi</button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Codice univoco <span className="required">*</span></label>
        <input className={`form-input ${errors.code ? 'error' : ''}`} placeholder="es. Q5" value={form.code}
          onChange={e => { setForm(p => ({ ...p, code: e.target.value })); setErrors(p => ({ ...p, code: '' })) }} />
        {errors.code && <p className="form-error">{errors.code}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Testo domanda <span className="required">*</span></label>
        <textarea className={`form-textarea ${errors.text ? 'error' : ''}`} rows={3}
          placeholder="Inserisci il testo della domanda del nodo…"
          value={form.text}
          onChange={e => { setForm(p => ({ ...p, text: e.target.value })); setErrors(p => ({ ...p, text: '' })) }} />
        {errors.text && <p className="form-error">{errors.text}</p>}
      </div>
    </Modal>
  )
}

/* ─── Add Dependency Modal ─────────────────────────────────────── */
function AddDepModal({ dt, allDTs, onClose, onAdd }) {
  const [selected, setSelected] = useState('')
  const available = allDTs.filter(d => d.reqId !== dt.reqId && !dt.dependencies.includes(d.reqId))
  return (
    <Modal
      title="Aggiungi dipendenza"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" disabled={!selected} onClick={() => onAdd(selected)}>Aggiungi</button>
        </>
      }
    >
      {available.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--gray-500)' }}>Nessun requisito disponibile come dipendenza.</p>
      ) : (
        <div className="form-group">
          <label className="form-label">Requisito</label>
          <select className="form-select" value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">— Seleziona —</option>
            {available.map(d => (
              <option key={d.reqId} value={d.reqId}>{d.reqId} — {d.reqName}</option>
            ))}
          </select>
        </div>
      )}
    </Modal>
  )
}

/* ─── Delete confirm ───────────────────────────────────────────── */
function DeleteDTModal({ dt, onConfirm, onCancel }) {
  return (
    <Modal
      title="Elimina decision tree"
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Annulla</button>
          <button className="btn btn-danger" onClick={onConfirm}><Icon.Trash /> Elimina</button>
        </>
      }
    >
      <div className="alert alert-error">
        <Icon.Warning />
        <span>Stai per eliminare il decision tree <strong>{dt.reqId}</strong>. Questa operazione non è reversibile.</span>
      </div>
    </Modal>
  )
}

/* ─── DT Editor ────────────────────────────────────────────────── */
function DTEditor({ dt, allDTs, onClose, onUpdateDeps }) {
  const tree = buildDecisionTree(dt.reqId)
  const [showAddNode, setShowAddNode]   = useState(false)
  const [showAddDep,  setShowAddDep]    = useState(false)
  const [deps, setDeps] = useState([...dt.dependencies])
  const [notification, setNotification] = useState('')

  const notify = (msg) => { setNotification(msg); setTimeout(() => setNotification(''), 3000) }

  const handleAddDep = (reqId) => {
    if (deps.includes(reqId)) { notify('Dipendenza già presente.'); return }
    const newDeps = [...deps, reqId]
    setDeps(newDeps)
    onUpdateDeps(dt.reqId, newDeps)
    setShowAddDep(false)
    notify('Dipendenza aggiunta.')
  }

  const handleRemoveDep = (reqId) => {
    const newDeps = deps.filter(d => d !== reqId)
    setDeps(newDeps)
    onUpdateDeps(dt.reqId, newDeps)
    notify('Dipendenza rimossa.')
  }

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Decision Tree', onClick: onClose },
          { label: dt.reqId },
        ]}
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => alert('Annullamento modifiche (simulazione).')}>
              <Icon.RotateCcw /> Annulla
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => alert('Esportazione JSON (simulazione).')}>
              <Icon.Download /> Esporta
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => { notify('Modifiche salvate.') }}>
              <Icon.Save /> Salva
            </button>
          </>
        }
      />

      <div className="page">
        {notification && (
          <div className="alert alert-success" style={{ marginBottom: 16 }}>
            <Icon.CheckCircle /><span>{notification}</span>
          </div>
        )}

        <div className="dt-editor-layout">
          {/* Graph canvas */}
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="editor-toolbar">
                <button className="btn btn-secondary btn-sm" onClick={() => setShowAddNode(true)}>
                  <Icon.Plus /> Aggiungi nodo
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => alert('Elimina nodo: seleziona prima un nodo nel grafo.')}>
                  <Icon.Trash /> Elimina nodo
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => alert('Modifica collegamento: seleziona un arco nel grafo.')}>
                  <Icon.Edit /> Modifica arco
                </button>
              </div>

              {tree ? (
                <div style={{ padding: '16px' }}>
                  <TreeGraph tree={tree} />
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '40px' }}>
                  <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.Tree width={36} height={36} /></div>
                  <p className="empty-title">Nessun albero disponibile</p>
                </div>
              )}
            </div>

            <div className="alert alert-info">
              <Icon.Info />
              <span>
                La struttura deve essere un albero binario con almeno un nodo foglia PASS e uno FAIL.
                Ogni nodo interno ha esattamente due rami (Sì / No).
              </span>
            </div>
          </div>

          {/* Right panel — metadata */}
          <div>
            <div className="card" style={{ marginBottom: 12 }}>
              <div className="card-header"><span className="card-title">Informazioni</span></div>
              <div className="card-body">
                <div className="detail-field" style={{ marginBottom: 12 }}>
                  <label>ID Requisito</label>
                  <p><span style={{ fontFamily: 'monospace', background: 'var(--navy)', color: 'white', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{dt.reqId}</span></p>
                </div>
                <div className="detail-field">
                  <label>Nome requisito</label>
                  <p style={{ fontSize: 13 }}>{dt.reqName}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <span className="card-title">Dipendenze</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowAddDep(true)}>
                  <Icon.Plus /> Aggiungi
                </button>
              </div>
              <div style={{ padding: '8px 12px' }}>
                {deps.length === 0 ? (
                  <p style={{ fontSize: 12, color: 'var(--gray-400)', padding: '8px 4px' }}>Nessuna dipendenza.</p>
                ) : (
                  deps.map(dep => (
                    <div key={dep} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 4px' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, background: 'var(--navy)', color: 'white', padding: '2px 8px', borderRadius: 4 }}>{dep}</span>
                      <button className="btn-icon" style={{ color: 'var(--red-500)' }} title="Rimuovi dipendenza" onClick={() => handleRemoveDep(dep)}>
                        <Icon.X />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddNode && <AddNodeModal onClose={() => setShowAddNode(false)} onAdd={() => { setShowAddNode(false); notify('Nodo aggiunto (simulazione).') }} />}
      {showAddDep  && <AddDepModal dt={{ ...dt, dependencies: deps }} allDTs={allDTs} onClose={() => setShowAddDep(false)} onAdd={handleAddDep} />}
    </>
  )
}

/* ─── Main DT List Page ────────────────────────────────────────── */
export default function DecisionTreePage({ navigate }) {
  const [trees, setTrees]       = useState([
    { id: 'dt-acm01', reqId: 'ACM-01', reqName: 'Access Control Mechanism – Basic',                   dependencies: [] },
    { id: 'dt-acm02', reqId: 'ACM-02', reqName: 'Access Control Mechanism – Policy Enforcement',       dependencies: ['ACM-01'] },
    { id: 'dt-acm03', reqId: 'ACM-03', reqName: 'Access Control Mechanism – Privilege Separation',     dependencies: ['ACM-01', 'ACM-02'] },
    { id: 'dt-aum01', reqId: 'AUM-01', reqName: 'Authentication Mechanism – User Identity',            dependencies: [] },
    { id: 'dt-aum02', reqId: 'AUM-02', reqName: 'Authentication Mechanism – Password Policy',          dependencies: ['AUM-01'] },
    { id: 'dt-aum03', reqId: 'AUM-03', reqName: 'Authentication Mechanism – Multi-factor',             dependencies: ['AUM-01', 'AUM-02'] },
  ])
  const [editing,     setEditing]     = useState(null)
  const [showImport,  setShowImport]  = useState(false)
  const [toDelete,    setToDelete]    = useState(null)
  const [search,      setSearch]      = useState('')

  if (editing) {
    return (
      <DTEditor
        dt={editing}
        allDTs={trees}
        onClose={() => setEditing(null)}
        onUpdateDeps={(reqId, deps) => {
          setTrees(prev => prev.map(t => t.reqId === reqId ? { ...t, dependencies: deps } : t))
          setEditing(prev => ({ ...prev, dependencies: deps }))
        }}
      />
    )
  }

  const filtered = trees.filter(t =>
    t.reqId.toLowerCase().includes(search.toLowerCase()) ||
    t.reqName.toLowerCase().includes(search.toLowerCase())
  )

  const handleImport = (filename) => {
    const newDt = {
      id:           `dt-${Date.now()}`,
      reqId:        'NEW-01',
      reqName:      `Decision tree importato (${filename})`,
      dependencies: [],
    }
    setTrees(prev => [...prev, newDt])
    setShowImport(false)
  }

  const handleDelete = () => {
    setTrees(prev => prev.filter(t => t.id !== toDelete.id))
    setToDelete(null)
  }

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Decision Tree' }]}
        actions={
          <button className="btn btn-primary btn-sm" onClick={() => setShowImport(true)}>
            <Icon.Upload /> Importa DT
          </button>
        }
      />

      <div className="page">
        <div className="stats-row" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <span className="stat-label">Decision tree totali</span>
            <span className="stat-value blue">{trees.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Requisiti ACM</span>
            <span className="stat-value">{trees.filter(t => t.reqId.startsWith('ACM')).length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Requisiti AUM</span>
            <span className="stat-value">{trees.filter(t => t.reqId.startsWith('AUM')).length}</span>
          </div>
        </div>

        <div className="page-header">
          <div>
            <h1 className="page-title">Decision Tree</h1>
            <p className="page-subtitle">Gestisci i decision tree associati ai requisiti EN18031</p>
          </div>
          <input
            className="form-input"
            style={{ width: 260 }}
            placeholder="Cerca per codice o nome…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.map(dt => {
          const tree = buildDecisionTree(dt.reqId)
          return (
            <div key={dt.id} className="dt-list-card" onClick={() => setEditing(dt)}>
              <span className="dt-req-id">{dt.reqId}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="dt-req-name">{dt.reqName}</p>
                <p className="dt-req-deps">
                  {dt.dependencies.length > 0
                    ? <>Dipende da: {dt.dependencies.map(d => <span key={d} className="dep-tag">{d}</span>)}</>
                    : <span style={{ color: 'var(--gray-400)' }}>Nessuna dipendenza</span>
                  }
                </p>
              </div>

              {/* Mini graph preview */}
              {tree && (
                <div style={{ width: 120, height: 60, overflow: 'hidden', background: 'var(--gray-50)', borderRadius: 8, flexShrink: 0 }}>
                  <TreeGraph tree={tree} width={240} />
                </div>
              )}

              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                <button className="btn-icon" title="Modifica" onClick={() => setEditing(dt)}><Icon.Edit /></button>
                <button className="btn-icon" title="Esporta" onClick={() => alert(`Esportazione ${dt.reqId} (simulazione).`)}><Icon.Download /></button>
                <button className="btn-icon" title="Elimina" style={{ color: 'var(--red-500)' }} onClick={() => setToDelete(dt)}><Icon.Trash /></button>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="empty-state">
            <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.Tree width={36} height={36} /></div>
            <p className="empty-title">Nessun decision tree trovato</p>
            <p className="empty-sub">{search ? 'Modifica i criteri di ricerca.' : 'Importa un file per aggiungere nuovi decision tree.'}</p>
          </div>
        )}
      </div>

      {showImport && <ImportDTModal onClose={() => setShowImport(false)} onImport={handleImport} />}
      {toDelete   && (
        <Modal
          title="Elimina decision tree"
          onClose={() => setToDelete(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setToDelete(null)}>Annulla</button>
              <button className="btn btn-danger" onClick={handleDelete}><Icon.Trash /> Elimina</button>
            </>
          }
        >
          <div className="alert alert-error">
            <Icon.Warning />
            <span>Stai per eliminare il decision tree <strong>{toDelete.reqId}</strong>. Questa operazione non è reversibile.</span>
          </div>
        </Modal>
      )}
    </>
  )
}
