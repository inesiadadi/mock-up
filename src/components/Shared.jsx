import { useState, useEffect, useCallback } from 'react'
import { Icon } from './Icons'

/* ─── StatusBadge ──────────────────────────────────────────────── */
export function StatusBadge({ status }) {
  const map = {
    pass:          { cls: 'badge-pass',     label: 'PASS' },
    fail:          { cls: 'badge-fail',     label: 'FAIL' },
    not_applicable:{ cls: 'badge-na',       label: 'N/A' },
    not_evaluated: { cls: 'badge-pending',  label: 'Not Evaluated' },
    in_progress:   { cls: 'badge-progress', label: 'In Progress' },
    completed:     { cls: 'badge-pass',     label: 'Completed' },
  }
  const { cls, label } = map[status] ?? map['not_evaluated']
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {label}
    </span>
  )
}

/* ─── TypeBadge ─────────────────────────────────────────────────── */
export function TypeBadge({ type }) {
  const cls = {
    Network:   'type-network',
    Security:  'type-security',
    Privacy:   'type-privacy',
    Financial: 'type-financial',
  }[type] ?? 'type-network'
  return <span className={`type-badge ${cls}`}>{type}</span>
}

/* ─── Modal ─────────────────────────────────────────────────────── */
export function Modal({ title, onClose, children, footer, size = '' }) {
  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`modal ${size}`}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <Icon.X />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

/* ─── ConfirmModal ──────────────────────────────────────────────── */
export function ConfirmModal({ title, message, onConfirm, onCancel, danger = false }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Annulla</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Conferma</button>
        </>
      }
    >
      <p style={{ fontSize: 14, color: 'var(--gray-500)', lineHeight: 1.6 }}>{message}</p>
    </Modal>
  )
}

/* ─── Topbar ─────────────────────────────────────────────────────── */
export function Topbar({ crumbs = [], actions }) {
  return (
    <div className="topbar">
      <nav className="breadcrumb">
        {crumbs.map((c, i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {i > 0 && <span className="breadcrumb-sep">/</span>}
            <button
              className={`breadcrumb-item ${i === crumbs.length - 1 ? 'current' : ''}`}
              onClick={c.onClick}
              disabled={i === crumbs.length - 1}
            >
              {c.label}
            </button>
          </span>
        ))}
      </nav>
      {actions && <div className="topbar-actions">{actions}</div>}
    </div>
  )
}

/* ─── Sidebar ────────────────────────────────────────────────────── */
/* ─── Toast ──────────────────────────────────────────────────────── */
function ToastItem({ id, message, type, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(id), 3500)
    return () => clearTimeout(t)
  }, [id, onDismiss])
  const icons = {
    success: <Icon.CheckCircle />,
    info:    <Icon.Info />,
    warning: <Icon.Warning />,
    error:   <Icon.Warning />,
  }
  return (
    <div className={`toast toast-${type}`}>
      {icons[type] ?? icons.success}
      <span className="toast-msg">{message}</span>
      <button className="toast-close" onClick={() => onDismiss(id)}><Icon.X /></button>
    </div>
  )
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null
  return (
    <div className="toast-container">
      {toasts.map(t => <ToastItem key={t.id} {...t} onDismiss={onDismiss} />)}
    </div>
  )
}

export function useToast() {
  const [toasts, setToasts] = useState([])
  const dismiss  = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), [])
  const showToast = useCallback((message, type = 'success') => {
    setToasts(p => [...p, { id: Date.now() + Math.random(), message, type }])
  }, [])
  return { showToast, toasts, dismiss }
}

/* ─── Sidebar ────────────────────────────────────────────────────── */
export function Sidebar({ currentSection, navigate, device = null }) {
  const items = [
    { key: 'device',         label: 'Dispositivo',   Icon: Icon.Device },
    { key: 'decision-trees', label: 'Decision Tree', Icon: Icon.Tree },
  ]

  const allReqs       = device?.assets.flatMap(a => a.requirements) ?? []
  const passCount     = allReqs.filter(r => r.status === 'pass').length
  const failCount     = allReqs.filter(r => r.status === 'fail').length
  const deviceStatus  = !allReqs.length ? 'not_evaluated'
    : allReqs.some(r => r.status === 'fail')  ? 'fail'
    : allReqs.every(r => r.status === 'pass' || r.status === 'not_applicable') ? 'pass'
    : allReqs.some(r => r.status !== 'not_evaluated') ? 'in_progress'
    : 'not_evaluated'

  const statusColor = {
    pass:          'var(--green-500)',
    fail:          'var(--red-500)',
    in_progress:   'var(--blue)',
    not_evaluated: 'var(--gray-500)',
  }[deviceStatus] ?? 'var(--gray-500)'

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <div className="logo-icon">
            <Icon.Shield width={18} height={18} />
          </div>
          <div className="logo-text">
            <span className="logo-title">EN18031 Verify</span>
            <span className="logo-subtitle">Compliance Tool</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigazione</div>
        {items.map(({ key, label, Icon: Ic }) => (
          <button
            key={key}
            className={`sidebar-item ${currentSection === key ? 'active' : ''}`}
            onClick={() => navigate({ type: key })}
          >
            <Ic className="nav-icon" />
            {label}
          </button>
        ))}

        {/* ── Device info panel ── */}
        {device && (
          <div style={{
            margin: '6px 4px 4px',
            padding: '12px 14px',
            background: 'rgba(255,255,255,.06)',
            borderRadius: 10,
            borderLeft: `3px solid ${statusColor}`,
          }}>
            <p style={{
              fontSize: 12, fontWeight: 700, color: 'white',
              marginBottom: 2, lineHeight: 1.3,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {device.name}
            </p>
            <p style={{
              fontSize: 10, color: 'var(--gray-400)', marginBottom: 8,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {device.os}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <StatusBadge status={deviceStatus} />
              {allReqs.length > 0 && (
                <span style={{ fontSize: 10, color: 'var(--gray-500)', fontWeight: 600 }}>
                  {passCount + failCount}/{allReqs.length} req
                </span>
              )}
            </div>
          </div>
        )}
      </nav>
    </aside>
  )
}
