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
export function Sidebar({ currentSection, navigate }) {
  const items = [
    { key: 'device',        label: 'Dispositivo',    Icon: Icon.Device },
    { key: 'decision-trees', label: 'Decision Tree',  Icon: Icon.Tree },
  ]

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
      </nav>

      <div className="sidebar-footer">
        <p className="sidebar-version" style={{ fontSize: 11, color: 'var(--navy-600)' }}>
          v0.5.0 — Coderius Group
        </p>
      </div>
    </aside>
  )
}
