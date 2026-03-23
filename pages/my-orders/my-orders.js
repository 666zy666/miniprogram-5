const { getOrders, payOrder, cancelOrder, confirmReceipt } = require('../../api/order.js')
const { STATUS_TEXT, STATUS_COLOR, STATUS_TABS, normalizeStatus } = require('../../utils/status-map.js')

Page({
  data: {
    tabs: STATUS_TABS,
    currentTab: 0,
    currentStatus: '',
    orders: [],
    loading: false,
    STATUS_TEXT,
    STATUS_COLOR
  },

  onLoad(options) {
    if (options.status) {
      const idx = STATUS_TABS.findIndex(t => t.key === options.status)
      if (idx >= 0) {
        this.setData({ currentTab: idx, currentStatus: options.status })
      }
    }
    this.loadOrders()
  },

  onShow() {
    this.loadOrders()
  },

  onPullDownRefresh() {
    this.loadOrders()
      .finally(() => wx.stopPullDownRefresh())
  },

  switchTab(e) {
    const idx = e.currentTarget.dataset.index
    const status = STATUS_TABS[idx].key
    this.setData({ currentTab: idx, currentStatus: status })
    this.loadOrders()
  },

  loadOrders() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      wx.navigateTo({ url: '/pages/login/login' })
      return Promise.resolve()
    }

    this.setData({ loading: true })

    return getOrders(this.data.currentStatus)
      .then(res => {
        this.setData({ loading: false })
        if (res.statusCode === 200) {
          const rawList = Array.isArray(res.data) ? res.data : (res.data.results || [])
          const orders = rawList.map(o => {
            const s = normalizeStatus(o.status)
            return {
              ...o,
              _status: s,
              _statusText: STATUS_TEXT[s] || o.status,
              _statusColor: STATUS_COLOR[s] || '#999'
            }
          })
          this.setData({ orders })
        } else {
          wx.showToast({ title: res.data?.detail || '加载失败', icon: 'none' })
        }
      })
      .catch(() => {
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      })
  },

  toOrderDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${id}` })
  },

  handlePay(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认支付',
      content: '确定支付该订单？',
      success: m => {
        if (!m.confirm) return
        wx.showLoading({ title: '支付中...' })
        payOrder(id).then(res => {
          wx.hideLoading()
          if (res.statusCode === 200) {
            wx.showToast({ title: '支付成功', icon: 'success' })
            this.loadOrders()
          } else {
            wx.showToast({ title: res.data?.detail || '支付失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          wx.showToast({ title: '网络错误', icon: 'none' })
        })
      }
    })
  },

  handleCancel(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消订单',
      content: '确定取消该订单？取消后无法恢复。',
      success: m => {
        if (!m.confirm) return
        wx.showLoading({ title: '处理中...' })
        cancelOrder(id).then(res => {
          wx.hideLoading()
          if (res.statusCode === 200) {
            wx.showToast({ title: '订单已取消', icon: 'success' })
            this.loadOrders()
          } else {
            wx.showToast({ title: res.data?.detail || '取消失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          wx.showToast({ title: '网络错误', icon: 'none' })
        })
      }
    })
  },

  handleConfirm(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认收货',
      content: '确认已收到货物？',
      success: m => {
        if (!m.confirm) return
        wx.showLoading({ title: '处理中...' })
        confirmReceipt(id).then(res => {
          wx.hideLoading()
          if (res.statusCode === 200) {
            wx.showToast({ title: '确认收货成功', icon: 'success' })
            this.loadOrders()
          } else {
            wx.showToast({ title: res.data?.detail || '操作失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          wx.showToast({ title: '网络错误', icon: 'none' })
        })
      }
    })
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})