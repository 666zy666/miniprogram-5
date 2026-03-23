# 二手机械交易平台 — 小程序端

微信小程序，对接 `666zy666/backend`（Python/Django）后端，提供二手机械设备的浏览、交易、个人中心及管理后台功能。

---

## 功能概览

### 用户端页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `pages/index/index` | 商品列表、分类筛选 |
| 搜索 | `pages/search/search` | 关键词搜索商品 |
| 商品详情 | `pages/detail/detail` | 商品图文详情、收藏、购买 |
| 发布商品 | `pages/publish/publish` | 发布/编辑二手商品 |
| 我的 | `pages/my/my` | 个人中心入口汇总 |
| 登录 | `pages/login/login` | 账号密码登录 |
| 注册 | `pages/register/register` | 新用户注册 |
| 我的发布 | `pages/my-publish/my-publish` | 查看已发布商品 |
| 我的收藏 | `pages/my-favorites/my-favorites` | 收藏的商品列表 |
| 我的订单 | `pages/my-orders/my-orders` | 买家订单（含5状态Tab + 下拉刷新） |
| 待处理订单 | `pages/seller-orders/seller-orders` | 卖家待发货订单，可填物流发货 |
| 订单详情 | `pages/order-detail/order-detail` | 订单完整信息 + 操作按钮 |
| 个人信息编辑 | `pages/profile/edit-profile` | 修改头像、昵称、手机、邮箱 |
| 修改密码 | `pages/profile/change-password` | 旧密码校验 + 新密码强度校验 |
| 地址列表 | `pages/address/address-list` | 收货地址管理，设默认地址 |
| 地址编辑 | `pages/address/address-edit` | 新增/编辑收货地址 |

### 管理后台页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 仪表盘 | `pages/admin/dashboard` | 数据统计总览（用户/商品/订单/GMV） |
| 用户管理 | `pages/admin/users` | 用户列表 + 搜索 + 分页 |
| 商品管理 | `pages/admin/products` | 商品列表 + 搜索 + 编辑/删除 |
| 订单管理 | `pages/admin/orders` | 订单列表 + Tab筛选 + 搜索 + 操作 |

---

## 订单状态流转

```
下单
 │
 ▼
PENDING_PAYMENT（待付款）── 取消 ──► CANCELLED（已取消）
 │
 │ 支付
 ▼
PENDING_SHIPMENT（待发货）── 取消 ──► CANCELLED
 │
 │ 卖家发货
 ▼
PENDING_RECEIPT（待收货）
 │
 │ 买家确认收货
 ▼
COMPLETED（已完成）
```

| 状态 | 枚举值 | 颜色 | 买家操作 | 卖家操作 |
|------|--------|------|----------|----------|
| 待付款 | `PENDING_PAYMENT` | 橙色 | 支付 / 取消 | 取消 |
| 待发货 | `PENDING_SHIPMENT` | 紫色 | 无（等待） | 填物流并发货 |
| 待收货 | `PENDING_RECEIPT` | 蓝色 | 确认收货 | 无 |
| 已完成 | `COMPLETED` | 绿色 | 无 | 无 |
| 已取消 | `CANCELLED` | 灰色 | 无 | 无 |

---

## API 接口依赖（后端 `666zy666/backend`）

### 认证
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `account/login/` | 登录，返回 Token |
| POST | `account/register/` | 注册 |
| GET | `account/profile/` | 获取个人信息 |
| PUT/PATCH | `account/profile/` | 更新个人信息 |
| POST | `account/avatar/` | 上传头像 |
| POST | `account/change-password/` | 修改密码 |

### 地址管理
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `account/addresses/` | 地址列表 |
| POST | `account/addresses/` | 新增地址 |
| PUT | `account/addresses/{id}/` | 更新地址 |
| DELETE | `account/addresses/{id}/` | 删除地址 |
| POST | `account/addresses/{id}/set-default/` | 设为默认地址 |

### 商品
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `store/products/` | 商品列表（支持 `search` 参数） |
| GET | `store/products/{id}/` | 商品详情 |
| POST | `store/products/` | 发布商品 |
| PUT/PATCH | `store/products/{id}/` | 编辑商品 |
| DELETE | `store/products/{id}/` | 删除商品 |
| GET | `store/my-products/` | 我发布的商品 |
| GET | `store/favorites/` | 我的收藏 |
| POST | `store/favorites/` | 收藏商品 |
| DELETE | `store/favorites/{id}/` | 取消收藏 |

### 订单
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `store/orders/my/` | 买家订单列表（支持 `status` 参数） |
| GET | `store/orders/seller/` | 卖家待处理订单列表 |
| GET | `store/orders/{id}/` | 订单详情 |
| POST | `store/orders/` | 创建订单 |
| POST | `store/orders/{id}/pay/` | 支付订单（模拟） |
| POST | `store/orders/{id}/cancel/` | 取消订单 |
| POST | `store/orders/{id}/confirm/` | 确认收货 |
| PATCH | `store/orders/{id}/` | 更新订单（发货：`action=ship`） |

### 管理后台（需管理员权限）
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `account/users/` | 用户列表（支持 `search` 参数） |
| GET | `store/orders/` | 全量订单列表 |

---

## 状态码与常量

统一在 `utils/status-map.js` 中定义：
- `ORDER_STATUS` — 状态枚举对象
- `STATUS_TEXT` — 状态 → 中文文案映射
- `STATUS_COLOR` — 状态 → 颜色映射
- `STATUS_TABS` — 订单列表 Tab 配置
- `normalizeStatus(status)` — 兼容旧版后端状态字符串转换

---

## 项目配置

```js
// app.js
globalData: {
  baseUrl: 'http://<your-server-ip>:8000/api/',
  token: '',
  userInfo: null,
  isLogin: false
}
```

将 `baseUrl` 替换为你的后端服务地址。

---

## 演示脚本

完整业务流程演示步骤见 [docs/demo-script.md](docs/demo-script.md)。
