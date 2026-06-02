import { useState, useMemo } from 'react'
import { Modal, Topbar, useToast, ToastContainer } from '../components/Shared'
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

/* ─── Utility ──────────────────────────────────────────────────── */
function flattenTree(node, out = []) {
  if (!node) return out
  out.push(node)
  if (node.yes) flattenTree(node.yes, out)
  if (node.no)  flattenTree(node.no,  out)
  return out
}

/* ─── Edit Arc Modal (UC-33, UC-34) ────────────────────────────── */
function EditArcModal({ tree, onClose, showToast }) {
  const allNodes      = useMemo(() => flattenTree(tree), [tree])
  const internalNodes = allNodes.filter(n => n.yes && n.no)

  const [sourceId, setSourceId] = useState(internalNodes[0]?.id ?? '')
  const [branch,   setBranch]   = useState('yes')
  const [destId,   setDestId]   = useState('')
  const [error,    setError]    = useState('')

  const sourceNode  = allNodes.find(n => n.id === sourceId)
  const currentDest = sourceNode?.[branch]
  const availDests  = allNodes.filter(n => n.id !== sourceId)

  const handleSave = () => {
    if (!destId) { setError('Seleziona la nuova destinazione.'); return }
    // UC-34: duplicate link detection
    if (destId === currentDest?.id) {
      setError(`Collegamento duplicato: "${sourceId}" → ${branch === 'yes' ? 'Sì' : 'No'} → "${destId}" esiste già.`)
      return
    }
    setError('')
    onClose()
    showToast('Collegamento modificato (simulazione).', 'success')
  }

  return (
    <Modal
      title="Modifica destinazione collegamento"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={handleSave}><Icon.Save /> Salva</button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Nodo sorgente</label>
        <select className="form-select" value={sourceId}
          onChange={e => { setSourceId(e.target.value); setDestId(''); setError('') }}>
          {internalNodes.map(n => (
            <option key={n.id} value={n.id}>{n.id}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Ramo</label>
        <div style={{ display: 'flex', gap: 20 }}>
          {[{ v: 'yes', l: 'Sì' }, { v: 'no', l: 'No' }].map(({ v, l }) => (
            <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              <input type="radio" name="arc-branch" value={v} checked={branch === v}
                onChange={() => { setBranch(v); setDestId(''); setError('') }} />
              <span style={{ color: v === 'yes' ? 'var(--green-600)' : 'var(--red-600)' }}>{l}</span>
            </label>
          ))}
        </div>
      </div>
      {currentDest && (
        <div className="alert alert-info" style={{ marginBottom: 12 }}>
          <Icon.Info />
          <span>Destinazione attuale: <strong>{currentDest.id}</strong>{currentDest.result ? ` (${currentDest.result.toUpperCase()})` : ''}</span>
        </div>
      )}
      <div className="form-group" style={{ marginBottom: error ? 12 : 0 }}>
        <label className="form-label">Nuova destinazione <span className="required">*</span></label>
        <select className="form-select" value={destId}
          onChange={e => { setDestId(e.target.value); setError('') }}>
          <option value="">— Seleziona nodo —</option>
          {availDests.map(n => (
            <option key={n.id} value={n.id}>
              {n.id}{n.result ? ` (${n.result.toUpperCase()})` : ''}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 0 }}>
          <Icon.Warning /><span>{error}</span>
        </div>
      )}
    </Modal>
  )
}

/* ─── DT Editor ────────────────────────────────────────────────── */
function DTEditor({ dt, allDTs, onClose, onUpdateDeps }) {
  const tree = buildDecisionTree(dt.reqId)

  const [showAddNode,       setShowAddNode]       = useState(false)
  const [showAddDep,        setShowAddDep]         = useState(false)
  const [showEditArc,       setShowEditArc]         = useState(false)
  const [deleteMode,        setDeleteMode]          = useState(false)
  const [selectedDeleteNode, setSelectedDeleteNode] = useState(null)
  const [deps, setDeps] = useState([...dt.dependencies])
  const { showToast, toasts, dismiss } = useToast()

  const handleAddDep = (reqId) => {
    if (deps.includes(reqId)) { showToast('Dipendenza già presente.', 'warning'); return }
    const newDeps = [...deps, reqId]
    setDeps(newDeps)
    onUpdateDeps(dt.reqId, newDeps)
    setShowAddDep(false)
    showToast('Dipendenza aggiunta.', 'success')
  }

  const handleRemoveDep = (reqId) => {
    const newDeps = deps.filter(d => d !== reqId)
    setDeps(newDeps)
    onUpdateDeps(dt.reqId, newDeps)
    showToast('Dipendenza rimossa.', 'info')
  }

  const enterDeleteMode = () => {
    setDeleteMode(true)
    setShowEditArc(false)
    setSelectedDeleteNode(null)
  }
  const exitDeleteMode = () => { setDeleteMode(false); setSelectedDeleteNode(null) }

  // UC-32 / UC-38: click node in delete mode
  const handleNodeClick = (node) => {
    if (!deleteMode) return
    if (node.id === tree?.id) {
      // UC-38: root node cannot be deleted
      showToast('Il nodo radice non può essere eliminato.', 'error')
      return
    }
    setSelectedDeleteNode(node)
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
            <button className="btn btn-ghost btn-sm" onClick={() => { exitDeleteMode(); showToast('Modifiche annullate.', 'info') }}>
              <Icon.RotateCcw /> Annulla
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => showToast('Decision tree esportato (simulazione).', 'info')}>
              <Icon.Download /> Esporta
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => { exitDeleteMode(); showToast('Modifiche salvate.', 'success') }}>
              <Icon.Save /> Salva
            </button>
          </>
        }
      />

      <div className="page">
        <div className="dt-editor-layout">
          {/* Graph canvas */}
          <div>
            {/* UC-32: instruction banner when in delete mode */}
            {deleteMode && (
              <div className="alert alert-warning" style={{ marginBottom: 12 }}>
                <Icon.Warning />
                <span>
                  Modalità eliminazione — <strong>clicca un nodo</strong> nel grafo per selezionarlo.
                  <button className="btn btn-ghost btn-sm" style={{ marginLeft: 12 }} onClick={exitDeleteMode}>
                    <Icon.X /> Annulla
                  </button>
                </span>
              </div>
            )}

            <div className="card" style={{ marginBottom: 16 }}>
              <div className="editor-toolbar">
                <button className="btn btn-secondary btn-sm" onClick={() => { setShowAddNode(true); exitDeleteMode() }}>
                  <Icon.Plus /> Aggiungi nodo
                </button>
                {/* UC-32: toggle delete mode */}
                <button
                  className={`btn btn-sm ${deleteMode ? 'btn-danger' : 'btn-ghost'}`}
                  onClick={() => deleteMode ? exitDeleteMode() : enterDeleteMode()}
                >
                  <Icon.Trash /> {deleteMode ? 'Annulla eliminazione' : 'Elimina nodo'}
                </button>
                {/* UC-33: open edit arc modal */}
                <button className="btn btn-ghost btn-sm" onClick={() => { setShowEditArc(true); exitDeleteMode() }}>
                  <Icon.Edit /> Modifica arco
                </button>
              </div>

              {tree ? (
                <div style={{ padding: '16px' }}>
                  <TreeGraph
                    tree={tree}
                    onNodeClick={deleteMode ? handleNodeClick : null}
                    selectedNodeId={selectedDeleteNode?.id ?? null}
                  />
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

      {showAddNode && (
        <AddNodeModal onClose={() => setShowAddNode(false)} onAdd={() => { setShowAddNode(false); showToast('Nodo aggiunto (simulazione).', 'success') }} />
      )}
      {showAddDep && (
        <AddDepModal dt={{ ...dt, dependencies: deps }} allDTs={allDTs} onClose={() => setShowAddDep(false)} onAdd={handleAddDep} />
      )}

      {/* UC-33 / UC-34: edit arc modal */}
      {showEditArc && tree && (
        <EditArcModal tree={tree} onClose={() => setShowEditArc(false)} showToast={showToast} />
      )}

      {/* UC-32 confirm delete node */}
      {selectedDeleteNode && (
        <Modal
          title="Elimina nodo"
          onClose={exitDeleteMode}
          footer={
            <>
              <button className="btn btn-secondary" onClick={exitDeleteMode}>Annulla</button>
              <button className="btn btn-danger" onClick={() => {
                showToast(`Nodo "${selectedDeleteNode.id}" eliminato (simulazione).`, 'success')
                exitDeleteMode()
              }}>
                <Icon.Trash /> Elimina nodo
              </button>
            </>
          }
        >
          <div className="alert alert-error" style={{ marginBottom: 12 }}>
            <Icon.Warning />
            <span>Stai per eliminare il nodo <strong>{selectedDeleteNode.id}</strong> e tutti i suoi sotto-rami.</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', lineHeight: 1.6 }}>
            I collegamenti che puntano a questo nodo verranno rimossi e la struttura dell'albero verrà aggiornata.
            Questa operazione non è reversibile.
          </p>
        </Modal>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  )
}

/* ─── Main DT List Page ────────────────────────────────────────── */
export default function DecisionTreePage({ navigate }) {
  const { showToast: showListToast, toasts: listToasts, dismiss: listDismiss } = useToast()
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
                <button className="btn-icon" title="Esporta" onClick={() => showListToast(`Decision tree ${dt.reqId} esportato (simulazione).`, 'info')}><Icon.Download /></button>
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

      {showImport && <ImportDTModal onClose={() => setShowImport(false)} onImport={(name) => { handleImport(name); showListToast('Decision tree importato.', 'success') }} />}
      {toDelete   && (
        <Modal
          title="Elimina decision tree"
          onClose={() => setToDelete(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setToDelete(null)}>Annulla</button>
              <button className="btn btn-danger" onClick={() => { showListToast(`Decision tree ${toDelete.reqId} eliminato.`, 'error'); handleDelete() }}><Icon.Trash /> Elimina</button>
            </>
          }
        >
          <div className="alert alert-error">
            <Icon.Warning />
            <span>Stai per eliminare il decision tree <strong>{toDelete.reqId}</strong>. Questa operazione non è reversibile.</span>
          </div>
        </Modal>
      )}
      <ToastContainer toasts={listToasts} onDismiss={listDismiss} />
    </>
  )
}
