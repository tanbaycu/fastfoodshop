# 🍜 Món Ngon Express — Website Đặt Đồ Ăn Nhanh Trực Tuyến

<p align="center">
  <img src="https://i.postimg.cc/X7hKdt1R/Thi-t-k-ch-a-c-t-n-1.png" alt="Món Ngon Express Logo" width="120">
</p>

<p align="center">
  <strong>Đồ án tốt nghiệp</strong> — Website thương mại điện tử đặt đồ ăn nhanh trực tuyến
</p>

<p align="center">
  <a href="#tính-năng">Tính năng</a> •
  <a href="#công-nghệ">Công nghệ</a> •
  <a href="#cấu-trúc-dự-án">Cấu trúc</a> •
  <a href="#cài-đặt--chạy-dự-án">Cài đặt</a> •
  <a href="#tác-giả">Tác giả</a>
</p>

---

## 📋 Giới thiệu

**Món Ngon Express** là một website đặt đồ ăn nhanh trực tuyến được phát triển như đồ án tốt nghiệp. Dự án mô phỏng một hệ thống thương mại điện tử hoàn chỉnh cho lĩnh vực ẩm thực, cho phép người dùng duyệt thực đơn, thêm món vào giỏ hàng, quản lý đơn hàng và thanh toán trực tuyến.

Website được thiết kế với giao diện hiện đại, responsive trên mọi thiết bị, tập trung vào trải nghiệm người dùng (UX) mượt mà và thẩm mỹ cao (UI).

---

## ✨ Tính năng

### 🏠 Trang chủ (`index.html`)
- Hero section với animation hấp dẫn
- Giới thiệu danh mục món ăn nổi bật
- Banner khuyến mãi và ưu đãi
- Hiệu ứng scroll mượt mà (Lenis Smooth Scroll)

### 📖 Thực đơn (`menu.html`)
- Hiển thị danh sách món ăn theo danh mục
- Lọc theo loại: Cơm, Phở & Bún, Bánh mì, Món ăn nhanh, Đồ uống, Tráng miệng
- Tìm kiếm món ăn
- Thêm vào giỏ hàng nhanh

### 🏪 Cửa hàng (`shop.html`)
- Danh sách sản phẩm với grid layout responsive
- Xem chi tiết sản phẩm
- Sắp xếp và lọc sản phẩm

### 🛒 Giỏ hàng (`cart.html`)
- Quản lý sản phẩm trong giỏ hàng
- Tăng/giảm số lượng, xóa sản phẩm
- Áp dụng mã giảm giá (coupon)
- Tính tổng tiền tự động

### 💳 Thanh toán (`checkout.html`)
- Form thông tin giao hàng
- Mã giảm giá / coupon system
- Xác nhận đơn hàng

### 📄 Chi tiết sản phẩm (`product.html`)
- Hình ảnh sản phẩm chi tiết
- Mô tả, giá cả, đánh giá
- Sản phẩm liên quan

### ℹ️ Giới thiệu (`gioithieu.html`)
- Câu chuyện thương hiệu
- Giá trị cốt lõi
- Timeline hành trình phát triển
- Đánh giá từ khách hàng (testimonials)

### 📞 Liên hệ (`lienhe.html`)
- Thông tin liên hệ
- Form gửi tin nhắn

### 👤 Tài khoản
- Đăng nhập (`login.html`) / Đăng ký (`register.html`)
- Hồ sơ người dùng (`profile.html`)
- Danh sách yêu thích (`wishlist.html`)

### 🎁 Tính năng bổ sung
- Modal khuyến mãi với coupon code
- Dark mode ready
- Hiệu ứng AOS (Animate On Scroll)
- Swiper slider cho testimonials
- Back to top button
- Responsive trên mọi thiết bị (Mobile, Tablet, Desktop)

---

## 🛠️ Công nghệ

| Công nghệ | Mục đích |
|---|---|
| **HTML5** | Cấu trúc ngữ nghĩa (semantic) |
| **Tailwind CSS** (CDN) | Styling nhanh, responsive, utility-first |
| **JavaScript** (Vanilla) | Logic ứng dụng, tương tác UI |
| **LocalStorage** | Lưu trữ giỏ hàng, thông tin người dùng |
| **Lucide Icons** | Bộ icon hiện đại, nhẹ |
| **AOS Library** | Animation khi cuộn trang |
| **Swiper.js** | Slider / Carousel |
| **Lenis** | Smooth scrolling |
| **Google Fonts** | Typography (Be Vietnam Pro) |

---

## 📁 Cấu trúc dự án

```
fastfoodshop/
├── index.html          # Trang chủ
├── menu.html           # Trang thực đơn
├── shop.html           # Trang cửa hàng
├── product.html        # Trang chi tiết sản phẩm
├── cart.html            # Trang giỏ hàng
├── checkout.html       # Trang thanh toán
├── thank-you.html      # Trang cảm ơn sau thanh toán
├── gioithieu.html      # Trang giới thiệu
├── lienhe.html         # Trang liên hệ
├── login.html          # Trang đăng nhập
├── register.html       # Trang đăng ký
├── profile.html        # Trang hồ sơ người dùng
├── wishlist.html       # Trang yêu thích
├── products.js         # Dữ liệu sản phẩm
├── auth.js             # Xác thực người dùng
├── init-lucide.js      # Khởi tạo Lucide icons
├── tailwind-config.js  # Cấu hình Tailwind CSS
├── skeleton.css        # Skeleton loading CSS
├── menu-hero.png       # Hình ảnh hero thực đơn
├── images/             # Thư mục hình ảnh
├── docs/               # Tài liệu dự án
└── README.md           # File README (bạn đang đọc)
```

---

## 🚀 Cài đặt & Chạy dự án

### Yêu cầu
- Trình duyệt web hiện đại (Chrome, Firefox, Edge, Safari)
- Không yêu cầu cài đặt server backend (dự án sử dụng hoàn toàn frontend)

### Cách chạy

1. **Clone repository:**
   ```bash
   git clone https://github.com/tanbaycu/fastfoodshop.git
   ```

2. **Mở dự án:**
   ```bash
   cd fastfoodshop
   ```

3. **Chạy với Live Server:**
   - Sử dụng extension **Live Server** trong VS Code
   - Hoặc mở trực tiếp file `index.html` trong trình duyệt

4. **Truy cập:**
   ```
   http://localhost:5500/index.html
   ```

---

## 🎨 Screenshots

### Trang chủ
> Giao diện trang chủ với hero section, danh mục món ăn và banner khuyến mãi.

### Thực đơn
> Danh sách món ăn với bộ lọc theo danh mục, tìm kiếm và thêm vào giỏ hàng nhanh.

### Giỏ hàng & Thanh toán
> Quản lý giỏ hàng, áp dụng mã giảm giá và quy trình thanh toán mượt mà.

---

## 📌 Ghi chú

- Dữ liệu sản phẩm được lưu trữ trong file `products.js` (static data)
- Giỏ hàng và thông tin người dùng được lưu trong `LocalStorage` của trình duyệt
- Dự án sử dụng CDN cho Tailwind CSS, Lucide Icons, AOS, Swiper.js — cần có kết nối internet
- Hình ảnh sản phẩm được host trên **Postimg**

---

## 📜 License

Dự án này được phát triển phục vụ mục đích học tập và đồ án tốt nghiệp.

© 2026 Món Ngon Express — Thiết kế & phát triển bởi **tanbaycu**

---

## 👤 Tác giả

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/tanbaycu">
        <img src="https://github.com/tanbaycu.png" width="100px;" alt="tanbaycu" style="border-radius: 50%;"/>
        <br />
        <sub><b>tanbaycu</b></sub>
      </a>
      <br />
      <sub>Full-stack Developer & UI/UX Designer</sub>
      <br />
      <a href="mailto:tanbaycu@gmail.com">📧 tanbaycu@gmail.com</a>
    </td>
  </tr>
</table>

---

<p align="center">
  Made with ❤️ by <strong>tanbaycu</strong>
</p>
