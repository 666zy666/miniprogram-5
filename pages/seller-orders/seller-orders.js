const app = getApp()
const { STATUS_TEXT, normalizeStatus } = require('../../utils/status-map.js')

Page({
  data: {
    orders: [],
    loading: true,
    tempData: {}
  },

  onShow() {
    this.loadOrders()
  },

  loadOrders() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      this.setData({ loading: false })
      return
    }

    this.setData({ loading: true })
    wx.request({
      url: app.globalData.baseUrl + 'store/orders/seller/',
      header: { 'Authorization': 'Token ' + token },
      success: (res) => {
        this.setData({ loading: false })
        if (res.statusCode === 200) {
          const orders = (res.data || []).map(o => {
            const s = normalizeStatus(o.status)
            return {
              ...o,
              _status: s,
              _statusText: STATUS_TEXT[s] || o.status
            }
          })
          this.setData({ orders })
        } else {
          wx.showToast({ title: res.data?.detail || '加载失败', icon: 'none' })
        }
      },
      fail: () => {
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  inputChange(e) {
    const id = e.currentTarget.dataset.id
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({ [`tempData.${id}.${field}`]: value })
  },

  shipOrder(e) {
    const id = e.currentTarget.dataset.id
    const temp = this.data.tempData[id] || {}
    const shipping_company = (temp.shipping_company || '').trim()
    const tracking_number = (temp.tracking_number || '').trim()

    if (!shipping_company || !tracking_number) {
      wx.showToast({ title: '请填写物流公司和单号', icon: 'none' })
      return
    }

    wx.showLoading({ title: '发货中...' })
    wx.request({
      url: app.globalData.baseUrl + `store/orders/${id}/`,
      method: 'PATCH',
      data: {
        action: 'ship',
        shipping_company,
        tracking_number
      },
      header: {
        'Authorization': 'Token ' + wx.getStorageSync('token'),
        'Content-Type': 'application/json'
      },
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200) {
          wx.showToast({ title: '已确认发货', icon: 'success' })
          this.setData({ [`tempData.${id}`]: {} })
          this.loadOrders()
        } else {
          wx.showToast({ title: res.data?.detail || '发货失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  completeOrder(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认完成',
      content: '确定买家已收到货并完成交易？',
      success: (m) => {
        if (!m.confirm) return
        wx.showLoading({ title: '处理中...' })
        wx.request({
          url: app.globalData.baseUrl + `store/orders/${id}/`,
          method: 'PATCH',
          data: { action: 'complete' },
          header: {
            'Authorization': 'Token ' + wx.getStorageSync('token'),
            'Content-Type': 'application/json'
          },
          success: (res) => {
            wx.hideLoading()
            if (res.statusCode === 200) {
              wx.showToast({ title: '订单已完成', icon: 'success' })
              this.loadOrders()
            } else {
              wx.showToast({ title: res.data?.detail || '操作失败', icon: 'none' })
            }
          },
          fail: () => {
            wx.hideLoading()
            wx.showToast({ title: '网络错误', icon: 'none' })
          }
        })
      }
    })
  },

  cancelOrder(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消订单',
      content: '确定要取消此订单？',
      success: (m) => {
        if (!m.confirm) return
        wx.showLoading({ title: '取消中...' })
        wx.request({
          url: app.globalData.baseUrl + `store/orders/${id}/`,
          method: 'PATCH',
          data: { action: 'cancel' },
          header: {
            'Authorization': 'Token ' + wx.getStorageSync('token'),
            'Content-Type': 'application/json'
          },
          success: (res) => {
            wx.hideLoading()
            if (res.statusCode === 200) {
              wx.showToast({ title: '订单已取消', icon: 'success' })
              this.loadOrders()
            } else {
              wx.showToast({ title: res.data?.detail || '取消失败', icon: 'none' })
            }
          },
          fail: () => {
            wx.hideLoading()
            wx.showToast({ title: '网络错误', icon: 'none' })
          }
        })
      }
    })
  }
})