# Món Ngon Express

<p align="center">
  <img src="images/brand/logo-mark.svg" alt="Món Ngon Express" width="72" />
</p>

Dự án web đặt đồ ăn Việt trực tuyến mình tự làm năm **lớp 12** để học và thực hành làm giao diện web với HTML, CSS và JavaScript thuần.

Toàn bộ trang web chạy hoàn toàn ở phía trình duyệt (**Frontend tĩnh**), dùng `LocalStorage` để lưu tạm dữ liệu nên không cần cài đặt backend hay cơ sở dữ liệu — tải về mở lên là dùng thử được ngay.

- **Xem thử bản web:** https://fastfoodshop.vercel.app

## Tính năng chính

- **Xem & tìm món:** Duyệt thực đơn, tìm nhanh (`Ctrl + K`), lọc theo danh mục / mức giá và sắp xếp món ăn.
- **Chi tiết món:** Chọn khẩu phần, thêm món kèm (topping), ghi chú cho bếp và lưu danh sách yêu thích.
- **Giỏ hàng & đặt đơn mẫu:** Ngăn giỏ hàng trượt nhanh, thử mã giảm giá (`12A4`), điền thông tin nhận hàng và xem hóa đơn.
- **Theo dõi đơn minh họa:** Mô phỏng lộ trình giao hàng trên bản đồ (`Leaflet` + OpenStreetMap).
- **Giao diện:** Hỗ trợ chế độ Sáng / Tối, hiệu ứng skeleton khi tải dữ liệu, hiển thị tốt trên cả điện thoại và máy tính.

## Công nghệ sử dụng

- **Giao diện:** HTML5, CSS3, Tailwind CSS (đã biên dịch ra file CSS tĩnh)
- **Xử lý tương tác:** Vanilla JavaScript + `LocalStorage`
- **Bản đồ:** Leaflet & OpenStreetMap

## Cách chạy thử trên máy

1. Tải mã nguồn về máy:
   ```bash
   git clone https://github.com/tanbaycu/fastfoodshop.git
   cd fastfoodshop
   ```
2. Mở thư mục bằng tiện ích **Live Server** trên VS Code, hoặc chạy server tĩnh bằng Python:
   ```bash
   python -m http.server 5500
   ```
3. Mở trình duyệt truy cập `http://localhost:5500`.

## Ghi chú

Đây là sản phẩm học tập cá nhân thời cấp 3 (lớp 12) nên toàn bộ món ăn, tài khoản, mã giảm giá và quy trình thanh toán trên web đều là dữ liệu mô phỏng phục vụ việc học.

---

Thực hiện bởi **[tanbaycu](https://github.com/tanbaycu)**.
