// pages/admin/dashboard.js
const app = getApp()
const { getAdminStats } = require('../../api/admin.js')
const { normalizeStatus, STATUS_TEXT, STATUS_COLOR } = require('../../utils/status-map.js')

Page({
  data: {
    stats: {
      userCount: '--',
      productCount: '--',
      orderCount: '--',
      totalSales: '0'
    },
    recentOrders: [],
    loading: true
  },

  onLoad() {
    if (!this.checkAdmin()) return
    this.loadData()
  },

  onShow() {
    if (!this._isAdmin) return
    this.loadData()
  },

  onPullDownRefresh() {
    if (!this._isAdmin) return wx.stopPullDownRefresh()
    this.loadData().finally(() => wx.stopPullDownRefresh())
  },

  checkAdmin() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      this._isAdmin = false
      return false
    }

    // 前端快速判断；真正权限以后端 403 为准
    const userInfo = wx.getStorageSync('userInfo') || {}
    if (userInfo.is_staff === false) {
      wx.showToast({ title: '需要管理员权限', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1000)
      this._isAdmin = false
      return false
    }

    this._isAdmin = true
    return true
  },

  loadData() {
    this.setData({ loading: true })

    const statsPromise = getAdminStats()
      .then(res => {
        // 兼容两种返回：
        // 1) wx.request响应对象 {statusCode, data}
        // 2) 已处理后的纯对象
        let raw = {}
        if (res && typeof res.statusCode !== 'undefined') {
          if (res.statusCode === 403) {
            wx.showToast({ title: '无管理员权限', icon: 'none' })
            return
          }
          if (res.statusCode !== 200) return
          raw = res.data || {}
        } else {
          raw = res || {}
        }

        const stats = {
          userCount: raw.userCount ?? raw.total_users ?? '--',
          productCount: raw.productCount ?? raw.total_products ?? '--',
          orderCount: raw.orderCount ?? raw.total_orders ?? '--',
          totalSales: String(raw.totalSales ?? raw.total_revenue ?? '0')
        }
        this.setData({ stats })
      })
      .catch(() => {
        wx.showToast({ title: '统计加载失败', icon: 'none' })
      })

    const ordersPromise = new Promise(resolve => {
      const token = wx.getStorageSync('token')
      wx.request({
        url: app.globalData.baseUrl + 'account/admin/orders/',
        method: 'GET',
        header: {
          Authorization: token ? 'Token ' + token : ''
        },
        success: (res) => {
          if (res.statusCode === 200) {
            const list = Array.isArray(res.data) ? res.data : (res.data.results || [])
            const recentOrders = list.slice(0, 5).map(o => {
              const s = normalizeStatus(o.status)
              return {
                ...o,
                _status: s,
                _statusText: STATUS_TEXT[s] || o.status,
                _statusColor: STATUS_COLOR[s] || '#999'
              }
            })
            this.setData({ recentOrders })
          }
          resolve()
        },
        fail: () => resolve()
      })
    })

    return Promise.all([statsPromise, ordersPromise])
      .finally(() => this.setData({ loading: false }))
  },

  toUsers() {
    wx.navigateTo({ url: '/pages/admin/users' })
  },

  toProducts() {
    wx.navigateTo({ url: '/pages/admin/products' })
  },

  toOrders() {
    wx.navigateTo({ url: '/pages/admin/orders' })
  },

  toOrderDetail(e) {
    const id = e.currentTarget.dataset.id
    if (!id) {
      wx.showToast({ title: '缺少订单ID', icon: 'none' })
      return
    }
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${id}` })
  }
})