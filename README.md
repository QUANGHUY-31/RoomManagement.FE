# 🏠 RoomManagement — Frontend

Ứng dụng quản lý phòng trọ xây dựng bằng **React + TypeScript + Vite**, hỗ trợ hai vai trò người dùng: **Admin** và **Tenant (Người thuê)**.

---

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Tech Stack](#-tech-stack)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [Cài đặt & Chạy dự án](#-cài-đặt--chạy-dự-án)
- [Biến môi trường](#-biến-môi-trường)
- [Phân quyền](#-phân-quyền)
- [Các trang chính](#-các-trang-chính)

---

## ✨ Tính năng

### 👑 Admin
- **Dashboard** — Thống kê tổng quan: số phòng, hợp đồng, doanh thu theo tháng/năm với biểu đồ cột và đường.
- **Quản lý phòng** — Xem danh sách, thêm phòng mới, xem chi tiết, xoá phòng.
- **Quản lý người thuê (Tenants)** — Xem và thêm người thuê.
- **Quản lý hợp đồng** — Tạo, xem chi tiết, theo dõi trạng thái hợp đồng.
- **Quản lý hoá đơn** — Tạo hoá đơn (điện, nước, dịch vụ), theo dõi trạng thái thanh toán.

### 👤 Người thuê (Tenant)
- **Phòng của tôi** — Xem thông tin phòng đang thuê.
- **Hợp đồng của tôi** — Xem chi tiết hợp đồng hiện tại.
- **Hoá đơn của tôi** — Tra cứu lịch sử hoá đơn và trạng thái thanh toán.

---

## 🛠 Tech Stack

| Công nghệ | Phiên bản | Mục đích |
|---|---|---|
| React | 19 | UI Framework |
| TypeScript | ~6.0 | Type safety |
| Vite | 8 | Build tool & dev server |
| Tailwind CSS | 4 | Styling |
| React Router DOM | 7 | Routing & phân quyền |
| Axios | 1.x | HTTP client |
| React Hook Form | 7 | Quản lý form |
| Recharts | 3 | Biểu đồ dashboard |
| shadcn/ui + Radix UI | — | Component library |
| Lucide React | — | Icon |

---

## 📁 Cấu trúc dự án

```
src/
├── api/
│   └── axiosClient.ts        # Axios instance, interceptor JWT
├── components/
│   ├── auth/
│   │   ├── ProtectedRoute.tsx  # Bảo vệ route chưa đăng nhập
│   │   └── RequireRole.tsx     # Phân quyền theo role
│   ├── common/
│   │   └── Layout.tsx          # Layout chính với sidebar
│   └── ui/                     # shadcn/ui components
├── modals/
│   ├── AddRoomModal.tsx
│   ├── AddTenantModal.tsx
│   ├── CreateContractModal.tsx
│   ├── CreateBillModal.tsx
│   └── DeleteRoomModal.tsx
├── pages/
│   ├── Auth/                   # Login, Register
│   ├── Dashboard/              # Thống kê (Admin)
│   ├── Rooms/                  # Danh sách & chi tiết phòng
│   ├── Tenants/                # Quản lý người thuê (Admin)
│   ├── Contracts/              # Danh sách & chi tiết hợp đồng
│   ├── Bills/                  # Quản lý hoá đơn
│   └── Users/                  # My Room, My Contract, My Bill
├── services/
│   ├── authService.ts
│   ├── roomService.ts
│   ├── tenantService.ts
│   ├── contractService.ts
│   ├── billService.ts
│   └── dashboardService.ts
├── types/                      # TypeScript interfaces
└── router.tsx                  # Cấu hình routes
```

---

## 🚀 Cài đặt & Chạy dự án

### Yêu cầu

- **Node.js** >= 18
- **npm** >= 9

### Các bước

```bash
# 1. Clone repository
git clone https://github.com/your-username/RoomManagement.FE.git
cd RoomManagement.FE

# 2. Cài đặt dependencies
npm install

# 3. Tạo file biến môi trường
cp .env.example .env
# Chỉnh sửa .env theo hướng dẫn bên dưới

# 4. Chạy development server
npm run dev
```

Ứng dụng sẽ chạy tại: `http://localhost:5173`

### Scripts

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy development server |
| `npm run build` | Build production |
| `npm run preview` | Preview bản build |
| `npm run lint` | Kiểm tra linting |

---

## 🔧 Biến môi trường

Tạo file `.env` tại thư mục gốc:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> Mặc định API được cấu hình tại `http://localhost:5000/api`. Đảm bảo backend đang chạy trước khi khởi động frontend.

---

## 🔐 Phân quyền

Ứng dụng sử dụng **JWT Token** lưu trong `localStorage` và hệ thống phân quyền theo role:

| Role | Quyền truy cập |
|---|---|
| `Admin` | Dashboard, Rooms, Tenants, Contracts, Bills |
| `Tenant` | My Room, My Contract, My Bill |

- Người dùng chưa đăng nhập sẽ bị chuyển hướng về `/login`.
- Khi mở trang ngoài quyền, Admin được đưa về `/dashboard` và Tenant về `/my-room`.
- Phiên hết hạn hoặc dùng vai trò cũ cần đăng nhập lại để nhận JWT mới.

---

## 🗺 Các trang chính

| Route | Mô tả | Role |
|---|---|---|
| `/login` | Đăng nhập | Public |
| `/register` | Đăng ký | Public |
| `/dashboard` | Thống kê tổng quan | Admin |
| `/rooms` | Danh sách phòng | Admin |
| `/rooms/:id` | Chi tiết phòng | Admin |
| `/tenants` | Quản lý người thuê | Admin |
| `/contracts` | Danh sách hợp đồng | Admin |
| `/contracts/:id` | Chi tiết hợp đồng | Admin |
| `/bills` | Quản lý hoá đơn | Admin |
| `/bills/:id` | Chi tiết hóa đơn | Admin |
| `/my-room` | Phòng của tôi | Tenant |
| `/my-contract` | Hợp đồng của tôi | Tenant |
| `/my-bill` | Hoá đơn của tôi và thanh toán online | Tenant |
| `/payment-result` | Kết quả thanh toán VNPAY | Tenant |

---

## 🔗 Backend

Dự án này yêu cầu backend API đang chạy. Xem repository backend tại:  
👉 **[RoomManagement — Backend]**

---

## 📄 Licence

MIT
