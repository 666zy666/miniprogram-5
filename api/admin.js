// api/admin.js - 管理员相关 API（生产版：不使用 mock 回退）
const app = getApp()

function _req(url, options = {}) {
  const token = wx.getStorageSync('token') || app.globalData.token || ''
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        Authorization: token ? 'Token ' + token : '',
        'Content-Type': 'application/json'
      },
      success(res) { resolve(res) },
      fail(err) { reject(err) }
    })
  })
}

// ========== 用户管理 ==========

/** 获取用户列表（管理员接口） */
function getUsers(keyword) {
  const url = keyword
    ? `account/admin/users/?keyword=${encodeURIComponent(keyword)}`
    : 'account/admin/users/'
  return _req(url)
}

/** 获取用户详情 */
function getUserDetail(id) {
  return _req(`account/admin/users/${id}/`)
}

/** 更新用户（如启用/禁用） */
function updateUser(id, data) {
  return _req(`account/admin/users/${id}/`, {
    method: 'PATCH',
    data
  })
}

// ========== 商品管理 ==========

function getAllProducts(keyword) {
  const url = keyword
    ? `account/admin/products/?keyword=${encodeURIComponent(keyword)}`
    : 'account/admin/products/'
  return _req(url)
}

function deleteProduct(id) {
  return _req(`account/admin/products/${id}/`, { method: 'DELETE' })
}

// ========== 订单管理 ==========

function getAllOrders(status, keyword) {
  let url = 'account/admin/orders/'
  const params = []
  if (status) params.push(`status=${encodeURIComponent(status)}`)
  if (keyword) params.push(`keyword=${encodeURIComponent(keyword)}`)
  if (params.length) url += `?${params.join('&')}`
  return _req(url)
}

function updateOrderStatus(id, action, extra = {}) {
  // 若你后端仅在 store/orders/{id}/ 支持 action，可保留此写法
  return _req(`store/orders/${id}/`, {
    method: 'PATCH',
    data: { action, ...extra }
  })
}

// ========== 统计 ==========

function getAdminStats() {
  return _req('account/admin/stats/')
}

module.exports = {
  getUsers,
  getUserDetail,
  updateUser,
  getAllProducts,
  deleteProduct,
  getAllOrders,
  updateOrderStatus,
  getAdminStats
}