/* ────────────────────────────────────────────────────────────────
   Mock data — EN18031 Compliance Verification
   ──────────────────────────────────────────────────────────────── */

export const REQUIREMENT_NAMES = {
  'ACM-01': 'Access Control Mechanism – Basic',
  'ACM-02': 'Access Control Mechanism – Policy Enforcement',
  'ACM-03': 'Access Control Mechanism – Privilege Separation',
  'AUM-01': 'Authentication Mechanism – User Identity',
  'AUM-02': 'Authentication Mechanism – Password Policy',
  'AUM-03': 'Authentication Mechanism – Multi-factor',
}

const makeReqs = (statuses) =>
  Object.entries(statuses).map(([id, status]) => ({
    id,
    name: REQUIREMENT_NAMES[id] ?? id,
    status, // 'not_evaluated' | 'in_progress' | 'pass' | 'fail' | 'not_applicable'
    path: status === 'pass' || status === 'fail' || status === 'not_applicable'
      ? [
          { node: 'Q1', question: 'Does the device implement access control mechanisms for this asset?', answer: 'yes' },
          { node: 'Q2', question: 'Are the access control mechanisms properly documented and configured?', answer: status === 'pass' ? 'yes' : 'no' },
          ...(status === 'pass' ? [{ node: 'Q3', question: 'Is a default-deny policy enforced?', answer: 'yes' }] : []),
          { node: status === 'pass' ? 'PASS' : status === 'fail' ? 'FAIL' : 'N/A', result: status },
        ]
      : [],
  }))

export const initialDevices = [
  {
    id: 'dev-001',
    name: 'SmartRouter X200',
    os: 'OpenWRT 23.05',
    description: 'Industrial-grade wireless router for IoT edge deployments. Supports Wi-Fi 6 and multiple VPN protocols.',
    status: 'not_evaluated',
    assets: [
      {
        id: 'ast-001',
        name: 'Network Interface',
        type: 'Network',
        description: 'Primary Ethernet and Wi-Fi interface handling all network traffic ingress/egress.',
        sensitive: false,
        status: 'not_evaluated',
        requirements: makeReqs({ 'ACM-01': 'not_evaluated', 'ACM-02': 'not_evaluated', 'AUM-01': 'not_evaluated' }),
      },
      {
        id: 'ast-002',
        name: 'Admin Panel',
        type: 'Security',
        description: 'Web-based management interface for device configuration and monitoring.',
        sensitive: true,
        status: 'not_evaluated',
        requirements: makeReqs({ 'ACM-01': 'not_evaluated', 'AUM-01': 'not_evaluated', 'AUM-02': 'not_evaluated', 'AUM-03': 'not_evaluated' }),
      },
    ],
  },
  {
    id: 'dev-002',
    name: 'IoT Sensor Hub v3',
    os: 'Zephyr RTOS 3.5',
    description: 'Multi-protocol sensor aggregation hub for industrial monitoring. Supports BLE, Zigbee, and LoRaWAN.',
    status: 'pass',
    assets: [
      {
        id: 'ast-003',
        name: 'BLE Module',
        type: 'Network',
        description: 'Bluetooth Low Energy interface for short-range sensor pairing.',
        sensitive: false,
        status: 'completed',
        requirements: makeReqs({ 'ACM-01': 'pass', 'AUM-01': 'pass' }),
      },
      {
        id: 'ast-004',
        name: 'Credential Store',
        type: 'Security',
        description: 'Encrypted storage for device keys and authentication tokens.',
        sensitive: true,
        status: 'completed',
        requirements: makeReqs({ 'ACM-01': 'pass', 'ACM-02': 'pass', 'AUM-01': 'pass', 'AUM-02': 'pass' }),
      },
    ],
  },
  {
    id: 'dev-003',
    name: 'Connected Camera Pro',
    os: 'Linux 5.15 (Buildroot)',
    description: 'IP security camera with edge AI capabilities. Streams H.265 video to cloud storage.',
    status: 'fail',
    assets: [
      {
        id: 'ast-005',
        name: 'RTSP Stream',
        type: 'Privacy',
        description: 'Real-time video streaming service exposed on the local network.',
        sensitive: true,
        status: 'completed',
        requirements: makeReqs({ 'ACM-01': 'fail', 'ACM-02': 'fail', 'AUM-01': 'pass' }),
      },
      {
        id: 'ast-006',
        name: 'Cloud Upload',
        type: 'Financial',
        description: 'HTTPS client for uploading video segments to cloud storage service.',
        sensitive: false,
        status: 'completed',
        requirements: makeReqs({ 'ACM-01': 'pass', 'AUM-01': 'not_applicable' }),
      },
    ],
  },
]

/* ────────────────────────────────────────────────────────────────
   Decision Trees
   ──────────────────────────────────────────────────────────────── */

export const buildDecisionTree = (id) => ({
  'ACM-01': {
    id: 'Q1',
    text: 'Does the device implement access control mechanisms for this asset?',
    yes: {
      id: 'Q2',
      text: 'Are the ACMs properly documented and configured according to the device security policy?',
      yes: {
        id: 'Q3',
        text: 'Is a default-deny policy enforced (deny all except explicitly permitted)?',
        yes: { id: 'PASS', result: 'pass', text: 'PASS' },
        no:  { id: 'FAIL', result: 'fail', text: 'FAIL' },
      },
      no: { id: 'FAIL2', result: 'fail', text: 'FAIL' },
    },
    no: {
      id: 'Q4',
      text: 'Is access control explicitly excluded by the device risk assessment for this asset class?',
      yes: { id: 'NA', result: 'not_applicable', text: 'N/A' },
      no:  { id: 'FAIL3', result: 'fail', text: 'FAIL' },
    },
  },
  'ACM-02': {
    id: 'Q1',
    text: 'Is a formal access control policy defined for this asset?',
    yes: {
      id: 'Q2',
      text: 'Does the system enforce the policy at all access points?',
      yes: { id: 'PASS', result: 'pass', text: 'PASS' },
      no:  { id: 'FAIL', result: 'fail', text: 'FAIL' },
    },
    no: {
      id: 'Q3',
      text: 'Is the asset classified as low-risk by the security analysis?',
      yes: { id: 'NA', result: 'not_applicable', text: 'N/A' },
      no:  { id: 'FAIL2', result: 'fail', text: 'FAIL' },
    },
  },
  'AUM-01': {
    id: 'Q1',
    text: 'Does the device require user authentication to access this asset?',
    yes: {
      id: 'Q2',
      text: 'Does the authentication mechanism uniquely identify each user?',
      yes: {
        id: 'Q3',
        text: 'Are failed authentication attempts logged and limited?',
        yes: { id: 'PASS', result: 'pass', text: 'PASS' },
        no:  { id: 'FAIL', result: 'fail', text: 'FAIL' },
      },
      no: { id: 'FAIL2', result: 'fail', text: 'FAIL' },
    },
    no: {
      id: 'Q4',
      text: 'Is the asset accessible only from a trusted internal network with no external exposure?',
      yes: { id: 'NA', result: 'not_applicable', text: 'N/A' },
      no:  { id: 'FAIL3', result: 'fail', text: 'FAIL' },
    },
  },
  'AUM-02': {
    id: 'Q1',
    text: 'Does the device enforce a password complexity policy?',
    yes: {
      id: 'Q2',
      text: 'Does the policy require minimum length ≥ 8 characters with mixed character classes?',
      yes: { id: 'PASS', result: 'pass', text: 'PASS' },
      no:  { id: 'FAIL', result: 'fail', text: 'FAIL' },
    },
    no: {
      id: 'Q3',
      text: 'Does the device use an alternative mechanism (e.g. hardware token, certificate)?',
      yes: { id: 'NA', result: 'not_applicable', text: 'N/A' },
      no:  { id: 'FAIL2', result: 'fail', text: 'FAIL' },
    },
  },
  'AUM-03': {
    id: 'Q1',
    text: 'Does the device support multi-factor authentication?',
    yes: {
      id: 'Q2',
      text: 'Is MFA enforced for privileged operations?',
      yes: { id: 'PASS', result: 'pass', text: 'PASS' },
      no:  { id: 'FAIL', result: 'fail', text: 'FAIL' },
    },
    no: {
      id: 'Q3',
      text: 'Is the device classified as low-security profile per EN 18031 Annex B?',
      yes: { id: 'NA', result: 'not_applicable', text: 'N/A' },
      no:  { id: 'FAIL2', result: 'fail', text: 'FAIL' },
    },
  },
}[id] ?? null)

export const mockDecisionTrees = [
  { id: 'dt-acm01', reqId: 'ACM-01', reqName: 'Access Control Mechanism – Basic', dependencies: [] },
  { id: 'dt-acm02', reqId: 'ACM-02', reqName: 'Access Control Mechanism – Policy Enforcement', dependencies: ['ACM-01'] },
  { id: 'dt-acm03', reqId: 'ACM-03', reqName: 'Access Control Mechanism – Privilege Separation', dependencies: ['ACM-01', 'ACM-02'] },
  { id: 'dt-aum01', reqId: 'AUM-01', reqName: 'Authentication Mechanism – User Identity', dependencies: [] },
  { id: 'dt-aum02', reqId: 'AUM-02', reqName: 'Authentication Mechanism – Password Policy', dependencies: ['AUM-01'] },
  { id: 'dt-aum03', reqId: 'AUM-03', reqName: 'Authentication Mechanism – Multi-factor', dependencies: ['AUM-01', 'AUM-02'] },
]
