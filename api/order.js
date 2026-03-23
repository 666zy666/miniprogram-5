// api/order.js - 订单相关 API
const app = getApp()

function _req(url, options = {}) {
  const token = wx.getStorageSync('token') || app.globalData.token || ''
  const header = {
    'Content-Type': 'application/json'
  }
  if (token) {
    header['Authorization'] = 'Token ' + token
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + url,
      method: options.method || 'GET',
      data: options.data || {},
      header,
      success(res) {
        if (res.statusCode === 401) {
          wx.removeStorageSync('token')
          app.globalData.token = ''
          wx.showToast({
            title: '登录过期，请重新登录',
            icon: 'none'
          })
          wx.navigateTo({ url: '/pages/login/login' })
          reject(new Error('未授权'))
          return
        }
        resolve(res)
      },
      fail(err) {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

/** 买家订单列表，可按状态筛选 */
function getOrders(status) {
  const url = status ? `store/orders/my/?status=${status}` : 'store/orders/my/'
  return _req(url)
}

/** 卖家订单列表，可按状态筛选（后端若未支持 status，会忽略） */
function getSellerOrders(status) {
  const url = status ? `store/orders/seller/?status=${status}` : 'store/orders/seller/'
  return _req(url)
}

/** 创建订单（后端已要求 address_id 必填） */
function createOrder(product_id, address_id) {
  return _req('store/orders/', {
    method: 'POST',
    data: { product_id, address_id }
  })
}

/** 订单详情（买家/卖家可查看） */
function getOrderDetail(id) {
  return _req(`store/orders/${id}/`)
}

/** 支付订单：pending_payment -> pending_shipment */
function payOrder(id) {
  return _req(`store/orders/${id}/pay/`, { method: 'POST' })
}

/** 买家取消订单（未发货可取消） */
function cancelOrder(id) {
  return _req(`store/orders/${id}/cancel/`, { method: 'POST' })
}

/** 买家确认收货 */
function confirmReceipt(id) {
  // 使用新别名；旧 /confirm/ 仍兼容
  return _req(`store/orders/${id}/confirm-receipt/`, { method: 'POST' })
}

/** 管理员发货（当前后端 ship 路由绑定 AdminOrderShipView） */
function shipOrder(id, shipping_company, tracking_number) {
  return _req(`store/orders/${id}/ship/`, {
    method: 'POST',
    data: { shipping_company, tracking_number }
  })
}

module.exports = {
  getOrders,
  getSellerOrders,
  createOrder,
  getOrderDetail,
  payOrder,
  cancelOrder,
  confirmReceipt,
  shipOrder
}