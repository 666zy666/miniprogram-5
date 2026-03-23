// pages/admin/users.js - 用户管理
const { getUsers } = require('../../api/admin.js')

Page({
  data: {
    users: [],
    loading: false,
    keyword: '',
    nextUrl: null,
    hasMore: false,
    loadingMore: false
  },

  onShow() {
    this.loadUsers()
  },

  onPullDownRefresh() {
    this.loadUsers().finally(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this.loadMore()
    }
  },

  inputKeyword(e) {
    this.setData({ keyword: e.detail.value })
  },

  search() {
    this.loadUsers()
  },

  clearSearch() {
    this.setData({ keyword: '' })
    this.loadUsers()
  },

  loadUsers() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      wx.navigateBack()
      return Promise.resolve()
    }

    this.setData({ loading: true, nextUrl: null, hasMore: false })

    return getUsers(this.data.keyword)
      .then(res => {
        this.setData({ loading: false })

        if (res.statusCode === 200) {
          const body = res.data
          const users = Array.isArray(body) ? body : (body.results || [])
          const nextUrl = (!Array.isArray(body) && body.next) ? body.next : null
          this.setData({ users, nextUrl, hasMore: !!nextUrl })
        } else if (res.statusCode === 403) {
          wx.showToast({ title: '无管理员权限', icon: 'none' })
        } else {
          wx.showToast({ title: (res.data && res.data.detail) || '加载失败', icon: 'none' })
        }
      })
      .catch(() => {
        this.setData({ loading: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      })
  },

  loadMore() {
    if (!this.data.nextUrl || this.data.loadingMore) return

    this.setData({ loadingMore: true })
    const token = wx.getStorageSync('token')

    wx.request({
      url: this.data.nextUrl,
      method: 'GET',
      header: { Authorization: token ? 'Token ' + token : '' },
      success: res => {
        if (res.statusCode === 200) {
          const body = res.data
          const raw = Array.isArray(body) ? body : (body.results || [])
          const nextUrl = (!Array.isArray(body) && body.next) ? body.next : null

          this.setData({
            users: this.data.users.concat(raw),
            nextUrl,
            hasMore: !!nextUrl,
            loadingMore: false
          })
        } else {
          this.setData({ loadingMore: false })
          wx.showToast({ title: '加载更多失败', icon: 'none' })
        }
      },
      fail: () => {
        this.setData({ loadingMore: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  toUserDetail(e) {
    const id = e.currentTarget.dataset.id
    if (!id) {
      wx.showToast({ title: '缺少用户ID', icon: 'none' })
      return
    }
    wx.navigateTo({ url: `/pages/admin/user-detail?id=${id}` })
  }
})