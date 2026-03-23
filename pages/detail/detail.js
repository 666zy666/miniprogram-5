const { request } = require('../../utils/request.js')
const app = getApp()

Page({
  data: {
    id: null,
    product: {},
    images: [],
    loading: true,
    isFavorited: false,
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },

  loadDetail() {
    wx.showLoading({ title: '加载中...' })

    wx.request({
      url: app.globalData.baseUrl + `store/products/${this.data.id}/`,
      header: {
        'Authorization': 'Token ' + (wx.getStorageSync('token') || '')
      },
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200) {
          const product = res.data
          this.setData({
            product,
            images: product.images || [],
            loading: false
          })
        } else {
          wx.showToast({ title: '商品不存在或加载失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  // 拨打电话
  callSeller() {
    const phone = this.data.product.contact_value
    if (phone) {
      wx.makePhoneCall({ phoneNumber: phone })
    } else {
      wx.showToast({ title: '暂无联系方式', icon: 'none' })
    }
  },

  // 复制微信号
  copyContact() {
    const wechat = this.data.product.contact_value
    if (wechat) {
      wx.setClipboardData({
        data: wechat,
        success: () => wx.showToast({ title: '已复制微信号' })
      })
    } else {
      wx.showToast({ title: '暂无联系方式', icon: 'none' })
    }
  },

  // 预览图片
  previewImage(e) {
    const current = e.currentTarget.dataset.url
    const urls = this.data.images.map(item => item.image)
    wx.previewImage({ current, urls })
  },

  // 购买：先取地址，再创建订单，再模拟支付
  buyNow() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }

    wx.showModal({
      title: '确认购买',
      content: `确定以 ¥${this.data.product.price} 购买 ${this.data.product.title} ？`,
      success: (m) => {
        if (!m.confirm) return
        this.createOrderWithAddress()
      }
    })
  },

  createOrderWithAddress() {
    const token = wx.getStorageSync('token')
    wx.showLoading({ title: '获取地址...' })

    // 1) 先拿地址列表（取默认地址，没有默认就取第一条）
    wx.request({
      url: app.globalData.baseUrl + 'account/addresses/',
      method: 'GET',
      header: {
        'Authorization': 'Token ' + token
      },
      success: (addrRes) => {
        if (addrRes.statusCode !== 200) {
          wx.hideLoading()
          wx.showToast({ title: '地址加载失败', icon: 'none' })
          return
        }

        const list = Array.isArray(addrRes.data) ? addrRes.data : (addrRes.data.results || [])
        if (!list.length) {
          wx.hideLoading()
          wx.showModal({
            title: '请先添加地址',
            content: '下单前需要先填写收货地址',
            success: (r) => {
              if (r.confirm) wx.navigateTo({ url: '/pages/address/address-list' })
            }
          })
          return
        }

        const defaultAddr = list.find(i => i.is_default) || list[0]

        // 2) 创建订单（必须带 address_id）
        wx.showLoading({ title: '创建订单...' })
        wx.request({
          url: app.globalData.baseUrl + 'store/orders/',
          method: 'POST',
          data: {
            product_id: this.data.id,
            address_id: defaultAddr.id
          },
          header: {
            'Authorization': 'Token ' + token,
            'Content-Type': 'application/json'
          },
          success: (res) => {
            wx.hideLoading()
            if (res.statusCode === 201) {
              const orderId = res.data.id
              this.simulatePayment(orderId)
            } else {
              wx.showToast({ title: res.data?.detail || '创建订单失败', icon: 'none' })
            }
          },
          fail: () => {
            wx.hideLoading()
            wx.showToast({ title: '网络错误', icon: 'none' })
          }
        })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  },

  toggleFavorite() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }

    const productId = this.data.product.id
    const isFavorited = this.data.isFavorited
    const url = isFavorited ? `store/favorites/remove/${productId}/` : `store/favorites/add/`
    const method = isFavorited ? 'DELETE' : 'POST'

    request(url, {
      method,
      data: isFavorited ? {} : { product: productId },
      header: { 'Authorization': `Token ${token}` }
    }).then(res => {
      if (res.statusCode === 201 || res.statusCode === 204) {
        this.setData({ isFavorited: !isFavorited })
        wx.showToast({
          title: isFavorited ? '取消收藏成功' : '收藏成功',
          icon: 'success'
        })
      } else {
        wx.showToast({ title: '操作失败', icon: 'none' })
      }
    }).catch(() => {
      wx.showToast({ title: '网络错误', icon: 'none' })
    })
  },

  simulatePayment(orderId) {
    wx.showLoading({ title: '支付中...' })

    wx.request({
      url: app.globalData.baseUrl + 'store/orders/simulate-pay/',
      method: 'POST',
      data: { order_id: orderId },
      header: {
        'Authorization': 'Token ' + wx.getStorageSync('token'),
        'Content-Type': 'application/json'
      },
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200 && res.data.code === 0) {
          wx.showModal({
            title: '支付成功（模拟）',
            content: '订单已支付成功！\n交易号：' + res.data.data.transaction_id,
            showCancel: false,
            success: () => {
              wx.navigateTo({ url: '/pages/my-orders/my-orders' })
            }
          })
        } else {
          wx.showToast({ title: res.data?.msg || res.data?.detail || '支付失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
    })
  }
})