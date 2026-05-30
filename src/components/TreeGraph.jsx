import { useMemo } from 'react'

/* ─── Layout algorithm ─────────────────────────────────────────
   Assigns (x, y) in [0,1] space to every node in the binary tree.
   x: midpoint of the node's horizontal range
   y: depth level
   ─────────────────────────────────────────────────────────────── */
function layoutTree(node, depth = 0, left = 0, right = 1, out = {}) {
  if (!node) return out
  const x = (left + right) / 2
  out[node.id] = { x, y: depth, node }
  if (node.yes) layoutTree(node.yes, depth + 1, left,     x, out)
  if (node.no)  layoutTree(node.no,  depth + 1, x, right, out)
  return out
}

function collectEdges(node, edges = []) {
  if (!node) return edges
  if (node.yes) { edges.push({ from: node.id, to: node.yes.id, label: 'Sì' }); collectEdges(node.yes, edges) }
  if (node.no)  { edges.push({ from: node.id, to: node.no.id,  label: 'No' }); collectEdges(node.no,  edges) }
  return edges
}

function getDepth(node) {
  if (!node) return 0
  return 1 + Math.max(getDepth(node.yes), getDepth(node.no))
}

/* ─── Node colors ──────────────────────────────────────────────── */
function nodeStyle(node, currentId, visitedIds = new Set(), answeredMap = {}) {
  const isCurrent   = node.id === currentId
  const isVisited   = visitedIds.has(node.id)
  const isResult    = !!node.result

  if (isCurrent) return { fill: '#2563eb', stroke: '#1d4ed8', text: '#fff', ring: true }
  if (isResult) {
    if (node.result === 'pass')           return { fill: '#dcfce7', stroke: '#16a34a', text: '#15803d' }
    if (node.result === 'fail')           return { fill: '#fee2e2', stroke: '#dc2626', text: '#dc2626' }
    if (node.result === 'not_applicable') return { fill: '#fef3c7', stroke: '#d97706', text: '#d97706' }
  }
  if (isVisited) return { fill: '#dbeafe', stroke: '#2563eb', text: '#1e40af' }
  return { fill: '#f8fafc', stroke: '#cbd5e1', text: '#334155' }
}

/* ─── Main component ───────────────────────────────────────────── */
export default function TreeGraph({
  tree,
  currentNodeId = null,
  visitedIds = new Set(),
  answeredMap = {},
  width = 680,
}) {
  const positions = useMemo(() => layoutTree(tree), [tree])
  const edges     = useMemo(() => collectEdges(tree), [tree])
  const depth     = useMemo(() => getDepth(tree), [tree])

  const PAD_X = 60
  const PAD_Y = 48
  const NODE_W = 130
  const NODE_H = 38
  const LEVEL_H = 90
  const svgHeight = PAD_Y * 2 + depth * LEVEL_H + NODE_H

  const toSvg = (x, y) => ({
    cx: PAD_X + x * (width - PAD_X * 2),
    cy: PAD_Y + y * LEVEL_H + NODE_H / 2,
  })

  const getNodeRect = (x, y) => {
    const { cx, cy } = toSvg(x, y)
    return { x: cx - NODE_W / 2, y: cy - NODE_H / 2, cx, cy }
  }

  return (
    <svg
      className="tree-graph-svg"
      viewBox={`0 0 ${width} ${svgHeight}`}
      style={{ height: svgHeight }}
    >
      {/* Edges */}
      {edges.map((e, i) => {
        const fromPos = positions[e.from]
        const toPos   = positions[e.to]
        if (!fromPos || !toPos) return null
        const from = getNodeRect(fromPos.x, fromPos.y)
        const to   = getNodeRect(toPos.x,   toPos.y)
        const isActive = visitedIds.has(e.from) && visitedIds.has(e.to)
        const mx = (from.cx + to.cx) / 2
        const my = (from.cy + to.cy) / 2

        return (
          <g key={i}>
            <path
              d={`M ${from.cx} ${from.cy + NODE_H / 2} C ${from.cx} ${from.cy + LEVEL_H * 0.5} ${to.cx} ${to.cy - LEVEL_H * 0.5} ${to.cx} ${to.cy - NODE_H / 2}`}
              fill="none"
              stroke={isActive ? '#2563eb' : '#e2e8f0'}
              strokeWidth={isActive ? 2 : 1.5}
              strokeDasharray={isActive ? 'none' : '4 3'}
            />
            {/* Edge label */}
            <rect
              x={mx - 14} y={my - 9}
              width={28} height={18}
              rx={9}
              fill={e.label === 'Sì' ? '#f0fdf4' : '#fef2f2'}
              stroke={e.label === 'Sì' ? '#bbf7d0' : '#fecaca'}
            />
            <text
              x={mx} y={my + 4}
              textAnchor="middle"
              fontSize={9}
              fontWeight={700}
              fill={e.label === 'Sì' ? '#16a34a' : '#dc2626'}
              fontFamily="Inter, system-ui, sans-serif"
            >
              {e.label}
            </text>
          </g>
        )
      })}

      {/* Nodes */}
      {Object.values(positions).map(({ x, y, node }) => {
        const { cx, cy } = toSvg(x, y)
        const rx = cx - NODE_W / 2
        const ry = cy - NODE_H / 2
        const style = nodeStyle(node, currentNodeId, visitedIds, answeredMap)
        const isResult = !!node.result
        const label = isResult
          ? node.result === 'not_applicable' ? 'N/A' : node.result.toUpperCase()
          : node.id
        const maxChars = Math.floor((NODE_W - 10) / 6.5)
        const dispLabel = label.length > maxChars ? label.slice(0, maxChars - 1) + '…' : label

        return (
          <g key={node.id}>
            {style.ring && (
              <rect
                x={rx - 3} y={ry - 3}
                width={NODE_W + 6} height={NODE_H + 6}
                rx={9}
                fill="none"
                stroke="#93c5fd"
                strokeWidth={2}
                opacity={0.6}
              />
            )}
            <rect
              x={rx} y={ry}
              width={NODE_W} height={NODE_H}
              rx={7}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={1.5}
            />
            <text
              x={cx}
              y={cy + 4.5}
              textAnchor="middle"
              fontSize={isResult ? 11 : 10}
              fontWeight={isResult ? 800 : (node.id === currentNodeId ? 700 : 600)}
              fill={style.text}
              fontFamily="Inter, system-ui, sans-serif"
              letterSpacing={isResult ? '0.05em' : '0'}
            >
              {dispLabel}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
