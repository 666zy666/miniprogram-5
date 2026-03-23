const STATUS_TEXT = {
  pending_payment: '待付款',
  pending_shipment: '待发货',
  pending_receipt: '待收货',
  completed: '已完成',
  cancelled: '已取消'
}

const STATUS_COLOR = {
  pending_payment: '#fa8c16',
  pending_shipment: '#1677ff',
  pending_receipt: '#13c2c2',
  completed: '#52c41a',
  cancelled: '#999999'
}

// Tab key 必须与后端查询参数一致
const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'pending_payment', label: '待付款' },
  { key: 'pending_shipment', label: '待发货' },
  { key: 'pending_receipt', label: '待收货' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' }
]

function normalizeStatus(status) {
  const s = (status || '').toLowerCase()
  const map = {
    // 新状态
    pending_payment: 'pending_payment',
    pending_shipment: 'pending_shipment',
    pending_receipt: 'pending_receipt',
    completed: 'completed',
    cancelled: 'cancelled',
    // 旧状态兼容
    pending: 'pending_payment',
    paid: 'pending_shipment',
    shipped: 'pending_receipt'
  }
  return map[s] || s
}

module.exports = {
  STATUS_TEXT,
  STATUS_COLOR,
  STATUS_TABS,
  normalizeStatus
}