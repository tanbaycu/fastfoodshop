# DESIGN.md - Món Ngon Express

## Sản phẩm
- **Mục tiêu:** Web đặt đồ ăn Việt giao nóng trong 30 phút và cửa hàng đặc sản gia vị cho thực khách cá nhân và nhóm văn phòng tại TP. Hồ Chí Minh.
- **Lối vào:** Khách vãng lai có thể duyệt thực đơn, chọn món, áp mã giảm giá, thanh toán và theo dõi hành trình tài xế trực tiếp; đăng nhập là tùy chọn để lưu hồ sơ và sổ địa chỉ.

## Định hướng giao diện (Editorial Art Direction)
- **Kiểu chữ:** `Fraunces` (serif quang học có đầy đủ dấu tiếng Việt, thẳng và nghiêng) cho tiêu đề hiển thị, giá món, số thứ tự và lời trích dẫn; `Inter` cho văn bản giao diện và mô tả; `JetBrains Mono` cho mã đơn hàng và mã ưu đãi.
- **Nhận diện thương hiệu (`images/brand/`):** Biểu tượng bếp Việt độc quyền kết hợp tô nóng, ngọn lửa ẩm thực, đôi đũa và ngôi sao 4 cánh (`logo-mark.svg`, `favicon.svg`, `logo-lockup.svg`, bộ biểu tượng PWA `192/512/180/32` và ảnh chia sẻ xã hội `og-banner.jpg` `1200x630`), tích hợp dạng inline SVG sắc nét vào `.ed-brand-mark`, ngăn kéo di động và trang đăng nhập/đăng ký.
- **Khung vỏ dùng chung (`mne-editorial.css`):**
  - Thanh đầu trang nổi dạng viên thuốc (`.ed-header-bar`) với biểu tượng thương hiệu xoay nhẹ (`.ed-brand-mark`), cụm điều hướng viên thuốc (`.ed-nav`), các nút biểu tượng tròn đồng bộ và nút gọi món chính `.ed-pill-ink`.
  - Chân trang dạng tờ giấy mực bo tròn (`.ed-footer-sheet`) đạt chuẩn tương phản WCAG AA với tiêu đề mời bữa cỡ lớn, form nhận thư mỗi thứ Sáu và chữ thương hiệu viền nét khổng lồ *"Món Ngon."*.
  - Hỗ trợ 3 chế độ hiển thị **Sáng / Tối / Hệ thống** đồng bộ toàn bộ màu nền giấy ấm (`--ed-cream`), tấm đảo màu mực (`.ed-invert`) và bản đồ Leaflet.
- **Banner biên tập nổi bật (`images/banners/editorial-*.jpg`):**
  - Dải thông báo ưu đãi đầu trang `.ed-promo-ribbon` cùng 3 banner chia đôi đặc trưng (`.ed-banner`, `.ed-banner-invert`, `.ed-banner-arch`) trên `index.html` (ưu đãi 43% mã `12A4`), `menu.html` (combo trưa Freeship 200K + sao chép mã `GIAM10`), và `shop.html` (tủ gia vị và quà biếu thủ công).
- **Kỹ thuật SEO & Hiệu năng Lighthouse 100/100:**
  - Tách 3 tệp CSS đồng bộ siêu gọn theo màn cửa hàng chính (`styles-index.min.css`, `styles-catalog.min.css`, `styles-product.min.css`) kết hợp nạp trễ tệp lớp phủ hộp thoại `styles-overlays.min.css` chỉ khi có tương tác người dùng hoặc mở hộp thoại (triệt tiêu hoàn toàn `styleLayout` sau FCP) và `tailwind.generated.css` cho 10 trang phụ; dựng sẵn SVG biểu tượng tĩnh, cụm nút đầu trang khách, thanh điều hướng đáy di động `#mne-mobile-bottom-nav` và thanh lọc di động `#mne-mobile-filter-bar` trực tiếp trong HTML (`0ms` hydration, `0.000` CLS), chia nhịp dựng thẻ món 1 món/lượt với ủy quyền sự kiện duy nhất, trì hoãn phần đánh giá và món liên quan trên `product.html` bằng `IntersectionObserver` và nạp Lenis theo nhu cầu khi cuộn chuột trên máy tính.
  - Tự lưu trữ 4 tệp phông chữ tĩnh `.woff2` (`Fraunces` thường/nghiêng `font-display: optional` hỗ trợ tiếng Việt, tổng 52.6 KB, `0.000` CLS) trong `fonts/` kết hợp system UI sans cho nội dung thân bài (0 KB tải thêm), vẽ toàn bộ biểu tượng bằng inline SVG trong `mne-icons.js` (cô lập `contain: layout style size`, 0 KB CSS/font biểu tượng ngoài), dùng ảnh đáp ứng `srcset`/`sizes` (`680w`/`800w`/`1600w`) và ảnh thu nhỏ `120x120` `< 6 KB` cùng `fetchpriority="high"` cho ảnh LCP.
  - Đầy đủ thẻ `canonical`, `robots`, Open Graph, Twitter Card và dữ liệu có cấu trúc JSON-LD (`Restaurant`/`Organization`/`WebSite`, `Menu`, `CollectionPage`, `Product` động, `AboutPage`, `ContactPage`/`LocalBusiness`, `BreadcrumbList`), đồng bộ `sitemap.xml`, `robots.txt` và bộ nhớ đệm Service Worker `mne-v12`.
- **Màu thương hiệu:** Đỏ son `#c8232c` (sáng) và `#ef5350` (tối), mực than `#1d1d1f` và giấy ấm `#f3ede3`; tuyệt đối không dùng tông tím/violet.
- **Ngôn ngữ tạo hình nổi bật:**
  - Tiêu đề serif chèn ảnh dạng viên thuốc (`.ed-capsule`), dấu sao 4 cánh (`.ed-star`) và con dấu tròn xoay (`.ed-seal`).
  - Khung ảnh vòm kèm viền đứt và đĩa gạch sọc (`.ed-arch`, `.ed-stripes`), lưới tạp chí 2x2 cho món đầu danh mục (tự động giữ lưới đều khi ít hơn 5 món).
  - Các lớp phủ và hộp thoại sáng tạo riêng cho máy tính và di động (`mne-ux.js`):
    - **Giỏ hàng (`#mne-cart-drawer`):** Phiếu gọi món in thả xuống từ góc đầu trang (cắt răng cưa chân phiếu) trên máy tính và bảng kéo đáy bo tròn trên di động.
    - **Xem nhanh món (`#mne-quickview-modal`):** Cửa sổ chia đôi khung ảnh vòm + bước tùy chọn đánh số `01/02/03` trên máy tính; bảng toàn chiều rộng kèm thanh đặt món cố định đáy trên di động.
    - **Quà thành viên (`#gift-tooltip`):** Tấm vé xé giảm `43%` có rãnh bấm lỗ hai mép và ô sao chép mã `12A4` (ngang trên máy tính, dọc trượt đáy trên di động).
    - **Ví ưu đãi (`#mne-voucher-modal`):** Sổ vé mời với cuống vé nổi bật, xem trước số tiền tiết kiệm tức thì và kéo đóng trên di động.
    - **Tìm kiếm toàn cục (`#mne-search-modal`, `Ctrl+K`):** Bảng danh mục món ăn có ảnh vòm thu nhỏ, bộ lọc viên thuốc và nút thêm nhanh.
    - **Món vừa xem (`#mne-recently-viewed`):** Dải danh mục 4 cột đánh số `01–04` trên máy tính và cuộn ngang bám khớp trên di động.

## Màn đã dựng (14 trang)
- Cửa hàng và đặt món: `index.html`, `menu.html`, `shop.html`, `product.html`
- Giỏ hàng và giao nhận: `cart.html`, `checkout.html`, `thank-you.html`, `tracking.html`
- Tài khoản và xác thực: `login.html`, `register.html`, `profile.html`, `wishlist.html`
- Thông tin thương hiệu: `gioithieu.html`, `lienhe.html`

## Bảng luồng chính
| Hành động | Bắt đầu từ | Kết quả / Đích đến |
| --- | --- | --- |
| Duyệt và thêm món nhanh | `index.html` / `menu.html` / `shop.html` | Cập nhật số lượng trên biểu tượng giỏ, mở phiếu gọi món thả xuống |
| Tùy chỉnh khẩu phần và món kèm | `product.html` / Hộp thoại xem nhanh | Cập nhật phiếu gọi món trực tiếp, cộng giá chính xác, lưu `localStorage.cart` |
| Tìm kiếm toàn cục | `Ctrl+K` / nút kính lúp trên đầu trang | Lọc tức thì thực đơn và cửa hàng, thêm vào giỏ hoặc mở `product.html` |
| Áp mã ưu đãi | Hộp quà `43%` / Ví ưu đãi / Giỏ hàng | Lưu `appliedVoucher`, tự tính mức giảm trên phiếu giỏ hàng và thanh toán |
| Thanh toán và ghim bản đồ | `cart.html` -> `checkout.html` | Tính khoảng cách bếp gần nhất, tạo đơn và mở hóa đơn in `thank-you.html` |
| Theo dõi tài xế trực tiếp | `thank-you.html` / thanh nổi đơn hàng -> `tracking.html` | Mô phỏng lộ trình OSRM trên Leaflet, nhắn tin tài xế, đánh giá và thưởng |
| Quản lý tài khoản và địa chỉ | `login.html` / `register.html` -> `profile.html` | Lưu hồ sơ, sổ địa chỉ mặc định, xem lịch sử đơn và đặt lại một chạm |
