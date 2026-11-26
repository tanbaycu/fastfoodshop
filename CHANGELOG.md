# CHANGELOG — Món Ngon Express (`feature/ui-ux-enhancements`)

Tài liệu tổng hợp toàn bộ nâng cấp giao diện, tính năng, tối ưu kỹ thuật và kết quả kiểm thử trên nhánh `feature/ui-ux-enhancements` so với nhánh `main` (`9ad1f3b`).

---

## Tổng quan phạm vi thay đổi

- **Kiến trúc:** Pure HTML/CSS/JS (không bundler), Tailwind CSS CDN (`tailwind-config.js`), Lenis smooth scroll, AOS, Swiper, Leaflet `1.9.4` + OSRM routing, Phosphor Icons Duotone `2.1.2`.
- **Phạm vi trang:** Toàn bộ **14 trang HTML** (`index.html`, `menu.html`, `shop.html`, `product.html`, `cart.html`, `checkout.html`, `thank-you.html`, `tracking.html`, `profile.html`, `wishlist.html`, `login.html`, `register.html`, `gioithieu.html`, `lienhe.html`).
- **Tài nguyên nội bộ:** Hệ thống **69 tệp ảnh** trong `images/` (bao gồm **20 ảnh** lưu cục bộ từ `i.postimg.cc` trong `images/external/`) và `menu-hero.png`.

---

## 1. Hệ thống thiết kế UI/UX (Editorial Culinary Magazine & Peak Minimalism)

- **Bảng màu & Typography thống nhất (`tailwind-config.js`, `styles.css`):**
  - Bảng màu thương hiệu: `#FAF6F0` (Paper), `#181412` (Ink), `#C8232C` (Crimson), `#B7791F` (Ochre), `#1E4D3B` (Leaf) — loại bỏ hoàn toàn sắc tím/violet.
  - Phông chữ: `Playfair Display` (tiêu đề tạp chí), `Be Vietnam Pro` (nội dung tiếng Việt), `JetBrains Mono` (mã đơn, giá tiền `tabular-nums`, badge kỹ thuật).
- **Tầng tối giản tạp chí (`mne-minimalism.css` — 24 nhóm tinh chỉnh):**
  - Chuẩn hoá thước chữ responsive, lưới khoảng cách 8pt, số chương lớn (`.mne-chapter-num`), tiêu đề kèm đường kẻ ngang (`.mne-section-heading`), đường phân cách báo in (`.mne-rule-broadsheet`, `.mne-rule-labeled`).
  - Thống nhất hệ thống thẻ món tối giản (`.mne-card-minimal`, `.mne-card-editorial`), 3 biến thể nhãn chuẩn (`.mne-badge-hot`, `.mne-badge-new`, `.mne-badge-seasonal`), thanh trượt danh mục với vạch nhấn `::before`, và lưới stagger `data-reveal-group`.
  - Hỗ trợ trạng thái cuộn header (`.is-scrolled`), vùng chạm mobile `>= 44px`, thanh cuộn mảnh 5px, tôn trọng `prefers-reduced-motion` và tối ưu bản in.
- **Chế độ nền tối (Night Bistro Dark Mode) & Skeleton:**
  - Chuyển đổi sáng/tối đồng bộ qua `data-theme="dark"` với bảng màu `#14110F` / `#1E1916`, lưu bền vững trong `localStorage` (`mne_theme`).
  - Cập nhật `skeleton.css` với biến CSS tông ấm cho cả light và dark mode.

---

## 2. Tính năng & Modern Kits đã tích hợp

- **Bộ trải nghiệm thương mại điện tử (`mne-ux.js`):**
  - **Mini-Cart Drawer:** Ngăn kéo giỏ hàng trượt ngang kèm thanh tiến độ miễn phí vận chuyển (Freeship), đồng bộ thời gian thực với `cart.html`.
  - **Tìm kiếm toàn cục (`Ctrl + K`):** Hỗ trợ nạp danh mục lười (lazy catalog trên các trang tĩnh như `gioithieu.html`), tìm kiếm không dấu, debounce `300ms`.
  - **Quick-View Modal & Voucher Wallet:** Xem nhanh món, chọn size/topping/ghi chú, áp dụng mã giảm giá 1 chạm trực tiếp trong giỏ hàng.
  - **Recently Viewed & 1-Click Reorder:** Ghi nhớ món vừa xem và cho phép đặt lại đơn hàng cũ từ `profile.html`.
  - **Mobile Kit:** Thanh điều hướng đáy (`#mne-mobile-bottom-nav`), bottom sheet kéo thả mượt (`filter sheet`, `quick-view sheet`), thanh hành động dính (`sticky bar`) trên trang chi tiết món.
  - **Nhãn `"Đã đặt"` & Yêu thích:** Hiển thị nhãn `"Đã đặt"` trên các món từng mua ở `menu.html` dựa vào `orderHistory`; đồng bộ delegation nút yêu thích toàn trang.
- **Mô phỏng giao hàng trực tiếp chuẩn GrabFood (`mne-delivery.js`, `checkout.html`, `tracking.html`):**
  - **Bản đồ Checkout Pin-Drop:** Chọn điểm nhận/giao hàng trực quan, đổi chi nhánh bếp gần nhất (bao gồm Bếp Phú Mỹ Hưng — Quận 7), chọn giao hoả tốc & thưởng thêm cho tài xế.
  - **Bản đồ Tracking Leaflet + OSRM:** Định tuyến thực tế từ bếp đến điểm nhận, mô phỏng shipper di chuyển theo thời gian thực với radar ping, tuỳ chọn tốc độ mô phỏng (`1x`–`5x`), bộ lọc tile bản đồ cho Dark Mode.
  - **Tương tác đơn hàng:** Chat nhanh với tài xế kèm phản hồi tự động, đánh giá 5 sao + tag khen ngợi + tip sau giao hàng, viên thuốc nổi **Live Order Pill** theo dõi đơn từ mọi trang, dọn dẹp map/interval qua `beforeunload`.
- **Biểu tượng & Hiệu ứng 60fps (`mne-icons.js`, `mne-fx.js`):**
  - Di trú 100% sang **Phosphor Icons Duotone `2.1.2`** (`0` Lucide SVG còn sót).
  - Hiệu ứng đường cong Bezier bay vào giỏ hàng, gợn sóng khi nhấn (ripple), pháo hoa canvas theo bảng màu thương hiệu khi đặt đơn/đạt Freeship, nghiêng thẻ 3D (card tilt) có huỷ `requestAnimationFrame` khi rời chuột.
- **PWA, SEO & Thông báo (`manifest.json`, `sw.js`, `robots.txt`, `sitemap.xml`, `app.js`):**
  - Hợp nhất PWA manifest về một tệp `manifest.json` trên toàn bộ 14 trang (xoá `manifest.webmanifest` trùng lặp).
  - Service Worker `sw.js` (`mne-v3`) sử dụng `stale-while-revalidate` cho tài nguyên tĩnh và `network-first` cho điều hướng offline.
  - Bổ sung `robots.txt` và `sitemap.xml` (đầy đủ 14 URLs).
  - Nâng cấp hệ thống Toast trong `app.js`: xếp chồng tối đa 3 thông báo (`MNE_TOAST_MAX = 3`), hỗ trợ `success-persistent` (5 giây) và escape HTML.

---

## 3. Khắc phục lỗi bảo mật, mã hoá chữ & chất lượng mã (Audit + Hotfixes)

- **Khôi phục UTF-8 toàn dự án:** Sửa triệt để lỗi double-encoding tiếng Việt từ Windows-1252 ở commit `4eaa0fb` trên toàn bộ 14 trang HTML (`0` mojibake, `0` UTF-8 BOM, `0` ký tự điều khiển C1, `0` `U+FFFD`).
- **Nâng cấp Avatar sinh động (DiceBear 9.x `adventurer` SVG):** Thay toàn bộ `randomuser.me`, `ui-avatars.com`, avatar chữ viết tắt tài xế sang DiceBear Adventurer SVG nền màu thương hiệu (`#f7d2d4`, `#faebc8`, `#d1e6dd`, `#efe7da`) trong `index.html`, `gioithieu.html`, `auth.js`, `profile.html` và `tracking.html`.
- **Nội địa hoá ảnh `i.postimg.cc`:** Tải và nén tối ưu JPEG 20 ảnh từ `i.postimg.cc` vào `images/external/`, cập nhật đường dẫn trong `index.html`, `gioithieu.html`, `products.js` để loại bỏ lỗi timeout CDN ngoài.
- **Bảo mật & an toàn dữ liệu (`auth.js`, `app.js`, biểu mẫu):**
  - Băm mật khẩu đồng bộ bằng SHA-256 (FIPS 180-4) kèm salt ngẫu nhiên 16-byte (`sha256:<salt>:<hash>`), tự migrate mật khẩu cũ khi đăng nhập; `Auth.logout()` luôn chuyển về `index.html`.
  - Gỡ bỏ voucher backdoor giảm 100% (`TANBAYCU`) khỏi `app.js`; thêm chống tràn `localStorage` (`try/catch` + giải phóng khóa cũ) và chống đăng ký trùng listener `Escape`.
  - Bổ sung `autocomplete` chuẩn cho biểu mẫu (`checkout.html`, `login.html`, `register.html`, `profile.html`), nâng `minlength="8"` + thanh đo độ mạnh mật khẩu trên `register.html`, kiểm tra SĐT `/^0\d{9,10}$/` và địa chỉ mặc định trên `profile.html`, thêm empty state an toàn cho `thank-you.html`.
- **Tối ưu CSS & tải trang:** Thêm `defer` cho `mne-icons.js` trên 14/14 trang, `loading="lazy"` cho ảnh dưới màn hình đầu, hạ `z-index` grain overlay (`9000 -> 50`), đẩy `#back-to-top` lên `bottom: 5.5rem` trên desktop để không đè `#toast`, dọn dòng trống thừa trong `gioithieu.html`, xoá tệp thừa `init-lucide.js`.

---

## 4. Kết quả kiểm thử đã xác nhận

- **Kiểm tra cú pháp JS (`node --check`):** Pass trên toàn bộ các tệp JS + `sw.js`.
- **Vệ sinh mã nguồn:** `BOMs = []`, `Mojibake = []`, `Purples = []`, `UnexpectedImgs = []`.
- **SEO (`seo_checker.py`):** `14/14` trang đạt chuẩn, `0` vấn đề.
- **Accessibility (`accessibility_checker.py`):** `14/14` trang đạt chuẩn WCAG, `0` vấn đề.
- **Playwright E2E (`verify_site.py`, Chrome):** `failures: []`, `brokenImgs: []`, `overflowX: 0` trên toàn bộ 14 trang (desktop `1440px` & mobile `375px`), đầy đủ luồng tương tác Dark Mode, Ctrl+K Search, Mini-Cart Drawer, Voucher Wallet, Checkout Pin-Drop, Live Tracking Map, Driver Chat/Rating, Profile Reorder và Phosphor/FX.

---

## 5. Tóm tắt tệp thay đổi chính (so với `main`)

- **Thêm mới:** `CHANGELOG.md`, `mne-minimalism.css`, `mne-ux.js`, `mne-fx.js`, `mne-delivery.js`, `mne-icons.js`, `manifest.json`, `sw.js`, `robots.txt`, `sitemap.xml`, `vercel.json`, `shop.html`, `profile.html`, `wishlist.html`, `login.html`, `register.html`, `thank-you.html`, `tracking.html`, `images/` (69 ảnh nội bộ), `menu-hero.png`, `docs/PLAN_MENU_ENHANCEMENT.md`.
- **Cập nhật lớn:** `index.html`, `menu.html`, `product.html`, `cart.html`, `checkout.html`, `gioithieu.html`, `lienhe.html`, `app.js`, `auth.js`, `products.js`, `shop-products.js`, `styles.css`, `skeleton.css`, `tailwind-config.js`, `README.md`.
- **Xoá bỏ:** `init-lucide.js` (script thừa không còn tham chiếu), `manifest.webmanifest` (gộp về `manifest.json`).
