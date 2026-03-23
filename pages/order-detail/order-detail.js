const { getOrderDetail, payOrder, cancelOrder, confirmReceipt } = require('../../api/order.js')
const { STATUS_TEXT, STATUS_COLOR, normalizeStatus } = require('../../utils/status-map.js')

Page({
  data: {
    id: null,
    order: null,
    loading: true,
    operating: false,
    // 按钮显示控制
    canPay: false,
    canCancel: false,
    canConfirm: false
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },

  onShow() {
    if (this.data.id) this.loadDetail()
  },

  computeActions(status) {
    // 对齐后端状态流：
    // pending_payment -> pay/cancel
    // pending_shipment -> cancel(未发货可取消)
    // pending_receipt -> confirm
    return {
      canPay: status === 'pending_payment',
      canCancel: status === 'pending_payment' || status === 'pending_shipment',
      canConfirm: status === 'pending_receipt'
    }
  },

  loadDetail() {
    this.setData({ loading: true })
    getOrderDetail(this.data.id).then(res => {
      this.setData({ loading: false })
      if (res.statusCode === 200) {
        const o = res.data
        const _status = normalizeStatus(o.status)
        const actions = this.computeActions(_status)

        this.setData({
          order: {
            ...o,
            _status,
            _statusText: STATUS_TEXT[_status] || o.status,
            _statusColor: STATUS_COLOR[_status] || '#999',
            id: o.id,
            product_title: o.product_title || o.product_name,
            product_image: o.product_image,
            seller_username: o.seller_username || o.seller,
            price: o.price || o.total_price,
            created_at: o.created_at,
            shipping_address: o.shipping_address || o.address,
            recipient_name: o.recipient_name || o.address_name,
            recipient_phone: o.recipient_phone || o.address_phone
          },
          ...actions
        })
      } else {
        wx.showToast({ title: res.data?.detail || '加载失败', icon: 'none' })
      }
    }).catch(() => this.setData({ loading: false }))
  },

  handlePay() {
    if (!this.data.canPay || this.data.operating) return
    wx.showModal({
      title: '确认支付',
      content: '确定支付该订单？',
      success: res => {
        if (!res.confirm) return
        this.setData({ operating: true })
        wx.showLoading({ title: '支付中...' })
        payOrder(this.data.id).then(res => {
          wx.hideLoading()
          this.setData({ operating: false })
          if (res.statusCode === 200) {
            wx.showToast({ title: '支付成功', icon: 'success' })
            this.loadDetail()
          } else {
            wx.showToast({ title: res.data?.detail || '支付失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          this.setData({ operating: false })
        })
      }
    })
  },

  handleCancel() {
    if (!this.data.canCancel || this.data.operating) return
    wx.showModal({
      title: '取消订单',
      content: '确定取消该订单？',
      success: res => {
        if (!res.confirm) return
        this.setData({ operating: true })
        wx.showLoading({ title: '处理中...' })
        cancelOrder(this.data.id).then(res => {
          wx.hideLoading()
          this.setData({ operating: false })
          if (res.statusCode === 200) {
            wx.showToast({ title: '订单已取消', icon: 'success' })
            this.loadDetail()
          } else {
            wx.showToast({ title: res.data?.detail || '取消失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          this.setData({ operating: false })
        })
      }
    })
  },

  handleConfirm() {
    if (!this.data.canConfirm || this.data.operating) return
    wx.showModal({
      title: '确认收货',
      content: '确认已收到货物？',
      success: res => {
        if (!res.confirm) return
        this.setData({ operating: true })
        wx.showLoading({ title: '处理中...' })
        confirmReceipt(this.data.id).then(res => {
          wx.hideLoading()
          this.setData({ operating: false })
          if (res.statusCode === 200) {
            wx.showToast({ title: '确认收货成功', icon: 'success' })
            this.loadDetail()
          } else {
            wx.showToast({ title: res.data?.detail || '操作失败', icon: 'none' })
          }
        }).catch(() => {
          wx.hideLoading()
          this.setData({ operating: false })
        })
      }
    })
  },

  goBack() {
    wx.navigateBack()
  }
})