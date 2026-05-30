import { StatusBadge, TypeBadge, Topbar } from '../components/Shared'
import { Icon } from '../components/Icons'

export default function AssetDetailPage({ device, assetId, navigate }) {
  const asset = device?.assets.find(a => a.id === assetId)

  if (!device || !asset) return <div className="page"><p>Asset non trovato.</p></div>

  const reqs      = asset.requirements
  const passCount = reqs.filter(r => r.status === 'pass').length
  const failCount = reqs.filter(r => r.status === 'fail').length
  const naCount   = reqs.filter(r => r.status === 'not_applicable').length
  const pendCount = reqs.filter(r => r.status === 'not_evaluated').length

  const assetStatus = !reqs.length ? 'not_evaluated'
    : reqs.some(r => r.status === 'in_progress') ? 'in_progress'
    : reqs.some(r => r.status === 'fail') ? 'fail'
    : reqs.every(r => r.status === 'pass' || r.status === 'not_applicable') ? 'pass'
    : reqs.some(r => r.status !== 'not_evaluated') ? 'in_progress'
    : 'not_evaluated'

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Dispositivo', onClick: () => navigate({ type: 'device-detail' }) },
          { label: device.name,   onClick: () => navigate({ type: 'device-detail' }) },
          { label: asset.name },
        ]}
        actions={
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate({ type: 'evaluation' })}
            disabled={!reqs.length}
          >
            <Icon.Play /> Avvia valutazione
          </button>
        }
      />

      <div className="page">
        {/* Asset info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40, height: 40,
                background: 'var(--blue-50)', borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)',
              }}>
                <Icon.Layers width={20} height={20} />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy)' }}>{asset.name}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                  <TypeBadge type={asset.type} />
                  {asset.sensitive && (
                    <span style={{
                      fontSize: 11, fontWeight: 600, color: 'var(--red-600)',
                      background: 'var(--red-50)', padding: '2px 8px', borderRadius: 4,
                    }}>
                      <Icon.Lock width={12} height={12} style={{ marginRight: 4 }} />Sensibile
                    </span>
                  )}
                </div>
              </div>
            </div>
            <StatusBadge status={assetStatus} />
          </div>

          {asset.description && (
            <div className="card-body">
              <div className="detail-field">
                <label>Descrizione</label>
                <p>{asset.description}</p>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        {reqs.length > 0 && (
          <div className="stats-row" style={{ marginBottom: 20 }}>
            {[
              { label: 'Totale requisiti', value: reqs.length, cls: 'blue' },
              { label: 'PASS',             value: passCount,   cls: 'green' },
              { label: 'FAIL',             value: failCount,   cls: 'red' },
              { label: 'N/A',              value: naCount,     cls: 'amber' },
              { label: 'Da valutare',      value: pendCount,   cls: '' },
            ].map(({ label, value, cls }) => (
              <div key={label} className="stat-card">
                <span className="stat-label">{label}</span>
                <span className={`stat-value ${cls}`}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Requirements list */}
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)', marginBottom: 12 }}>
          Requisiti EN18031
        </h2>

        {reqs.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div style={{ color: 'var(--gray-300)', marginBottom: 10 }}><Icon.FileText width={36} height={36} /></div>
              <p className="empty-title">Nessun requisito</p>
              <p className="empty-sub">I requisiti vengono associati automaticamente durante la valutazione.</p>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Codice</th>
                    <th>Nome requisito</th>
                    <th>Stato</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {reqs.map(req => (
                    <tr key={req.id}>
                      <td><span className="req-code">{req.id}</span></td>
                      <td><span style={{ fontSize: 13, color: 'var(--navy-700)' }}>{req.name}</span></td>
                      <td><StatusBadge status={req.status} /></td>
                      <td>
                        {req.status !== 'not_evaluated' && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate({ type: 'evaluation' })}
                          >
                            <Icon.RotateCcw /> Riesegui
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
