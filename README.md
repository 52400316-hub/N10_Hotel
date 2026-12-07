# HotelUP – Hệ thống quản lý khách sạn

HotelUP hỗ trợ quản lý một lượt lưu trú từ lúc khách tìm và đặt phòng đến khi lễ tân nhận phòng, điều phối dịch vụ, trả phòng và ghi nhận thanh toán. Quản lý có thể theo dõi tình trạng phòng và doanh thu. Quản trị viên có thể quản lý tài khoản nhân viên và tra cứu nhật ký thao tác.

**Nhóm 10** thực hiện đồ án học phần **Công nghệ phần mềm** tại **Khoa Công nghệ thông tin, Trường Đại học Tôn Đức Thắng**.

| Họ và tên | MSSV |
| --- | --- |
| Dương Đặng Quỳnh Hương | `52200242` |
| Trương Tiến Phong | `52400303` |
| Nguyễn Quý Vũ | `52101012` |
| Nguyễn La Thắng | `52400316` |

| Vai trò | Nghiệp vụ chính |
| --- | --- |
| Khách hàng | Tìm và đặt phòng, khai báo trước khi nhận phòng, gửi và theo dõi yêu cầu dịch vụ, xem hóa đơn. |
| Lễ tân | Tra cứu và xử lý đơn đặt phòng, check-in, phân công dịch vụ, check-out và ghi nhận thanh toán tại quầy. |
| Nhân viên dịch vụ | Tiếp nhận yêu cầu được giao, cập nhật tiến độ và xác nhận vệ sinh phòng. |
| Quản lý | Quản lý phòng, loại phòng và danh mục dịch vụ, tra cứu hồ sơ khách, xem sơ đồ phòng và báo cáo doanh thu. |
| Quản trị viên | Quản lý tài khoản và vai trò của nhân viên, tra cứu nhật ký thao tác. |

## Kiến trúc và công nghệ

HotelUP tổ chức theo mô hình ba tầng, với **38 màn hình nghiệp vụ**, **18 API endpoint** và **20 bảng dữ liệu**.

| Tầng | Công nghệ và nhiệm vụ |
| --- | --- |
| Giao diện | HTML5, CSS3 và JavaScript thuần (Vanilla JS) hiển thị các màn hình tiếng Việt theo vai trò và gửi yêu cầu đến API. |
| Nghiệp vụ | RESTful API viết bằng PHP 8 trong `backend/api/`, trao đổi JSON và truy cập cơ sở dữ liệu qua PDO (`pdo_mysql`). |
| Dữ liệu | MariaDB/MySQL trên XAMPP lưu tài khoản, phòng, lượt lưu trú, dịch vụ, hóa đơn, thanh toán và nhật ký. |

## Cài đặt và khởi chạy trên XAMPP

1. Chép thư mục dự án vào `C:\xampp\htdocs\hotel-ui`. Kiểm tra tệp `index.html` nằm ngay trong thư mục này.
2. Mở **XAMPP Control Panel** và bấm **Start** cho **Apache** và **MySQL**. Bản XAMPP cần có PHP 8 và tiện ích `pdo_mysql`.
3. Trong phpMyAdmin, mở tab **Cơ sở dữ liệu (Databases)**, tạo cơ sở dữ liệu tên `hotelup` với đối chiếu `utf8mb4_unicode_ci`. [Mở phpMyAdmin](http://localhost/phpmyadmin/)
4. Chọn cơ sở dữ liệu `hotelup` ở thanh bên, mở tab **Nhập (Import)**, chọn tệp SQL rồi bấm **Nhập (Import)** để tạo 20 bảng và nạp dữ liệu mẫu. [Tệp `database/hotelup_mysql.sql`](database/hotelup_mysql.sql)
5. Truy cập `http://localhost/hotel-ui/` và chọn **Đăng nhập**. [Mở HotelUP](http://localhost/hotel-ui/)

Nếu trang không tải được dữ liệu, mở API kiểm tra kết nối. Kết quả thành công có `"ok": true` và `"database": "hotelup"`. Nếu API báo lỗi, kiểm tra dịch vụ MySQL, cơ sở dữ liệu vừa nhập, tiện ích `pdo_mysql` và cấu hình kết nối trong `backend/api/db.php` nếu XAMPP dùng thiết lập khác mặc định. [Kiểm tra kết nối](http://localhost/hotel-ui/backend/api/health.php)

## Tài khoản trải nghiệm

Các tài khoản dưới đây có sẵn sau khi nhập dữ liệu mẫu. Trong cùng một trình duyệt, hãy **Đăng xuất** trước khi chuyển sang vai trò tiếp theo. [Mở trang đăng nhập](http://localhost/hotel-ui/auth/login.html)

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Khách hàng | `khach@hotelup.vn` | `password` |
| Lễ tân | `le.tan@hotelup.vn` | `password` |
| Nhân viên dịch vụ | `nhan.vien@hotelup.vn` | `password` |
| Quản lý | `manager@hotelup.vn` | `password` |
| Quản trị viên | `admin@hotelup.vn` | `password` |

## Kịch bản trải nghiệm theo vai trò

Dùng cùng một đơn đặt phòng cho toàn bộ kịch bản. Để thao tác ngay, chọn **1 khách, 1 phòng**, ngày nhận là **hôm nay** và ngày trả là **ngày mai**. Chọn hạng **Standard** hoặc một hạng khác còn phòng.

### 1. Khách hàng tìm phòng, đặt phòng và gửi yêu cầu dịch vụ

1. Đăng nhập bằng tài khoản **Khách hàng**. Tại trang chủ khách, điền ngày nhận, ngày trả và số khách, sau đó bấm **Tìm phòng**. Chọn một hạng còn chỗ, bấm **Đặt phòng**, kiểm tra thông tin rồi bấm **Xác nhận đặt phòng**. Ghi lại mã `BK-…` trên màn hình **Đặt phòng thành công**. [Mở trang chủ khách](http://localhost/hotel-ui/customer/home.html)
2. Bấm **Xem chi tiết đặt phòng** rồi chọn **Yêu cầu dịch vụ**. Kiểm tra mã đơn vừa tạo, chọn **Giặt ủi** với số lượng **1** và bấm **Gửi yêu cầu**. Ghi lại mã `SR-…` trên trang theo dõi để lễ tân tìm đúng yêu cầu. [Mở trang theo dõi yêu cầu](http://localhost/hotel-ui/customer/service-tracking.html)

### 2. Lễ tân check-in và phân công dịch vụ

1. Đăng nhập bằng tài khoản **Lễ tân**. Mở **Check-in**, nhập mã `BK-…`, bấm **Tìm** rồi bấm **Check-in** ở dòng tương ứng. Chọn phòng được đề xuất, nhập số giấy tờ giả lập như `DEMO001` và bấm **Xác nhận Check-in**. Ghi lại số phòng thực tế để đối chiếu ở bước vệ sinh. [Mở Check-in](http://localhost/hotel-ui/reception/checkin.html)
2. Mở **Phân công yêu cầu dịch vụ**, tìm dòng có mã `SR-…`, chọn nhân viên **Trần Quốc Bảo** rồi bấm **Phân công**. [Mở trang phân công](http://localhost/hotel-ui/reception/service-assign.html)

### 3. Nhân viên dịch vụ hoàn tất yêu cầu

Đăng nhập bằng tài khoản **Nhân viên dịch vụ**. Trong **Công việc được giao**, tìm mã `SR-…`, bấm **Bắt đầu xử lý**, sau đó bấm **Hoàn tất**. Yêu cầu đã hoàn tất sẽ được tính vào hóa đơn khi lễ tân check-out. [Mở công việc được giao](http://localhost/hotel-ui/service/tasks.html)

### 4. Lễ tân check-out và ghi nhận thanh toán

1. Đăng nhập lại bằng tài khoản **Lễ tân**. Mở **Check-out & hóa đơn**, tìm mã `BK-…` và bấm **Check-out** ở đúng lượt lưu trú. Kiểm tra tiền phòng và tiền giặt ủi rồi bấm **Xác nhận Check-out & tạo hóa đơn**. Phòng chuyển sang **Chờ dọn dẹp** và hệ thống tạo tác vụ vệ sinh. [Mở Check-out & hóa đơn](http://localhost/hotel-ui/reception/checkout.html)
2. Bấm **Xem hóa đơn tại quầy**. Trong phần **Ghi nhận thanh toán**, chọn **Tiền mặt**, giữ số tiền bằng số dư còn lại và bấm **Xác nhận thanh toán**. Kiểm tra hóa đơn hiển thị **Đã thanh toán**. Khoản thu này dùng dữ liệu mô phỏng. [Mở thanh toán tại quầy](http://localhost/hotel-ui/reception/payment.html)

### 5. Nhân viên dịch vụ vệ sinh phòng sau check-out

Đăng nhập lại bằng tài khoản **Nhân viên dịch vụ**. Mở **Vệ sinh phòng**, tìm tác vụ **Dọn phòng** theo số phòng đã ghi, rồi lần lượt bấm **Nhận việc**, **Bắt đầu dọn** và **Xác nhận vệ sinh xong**. Phòng chuyển về **Sẵn sàng**. [Mở trang vệ sinh phòng](http://localhost/hotel-ui/service/room-cleaning.html)

### 6. Quản lý xem doanh thu và sơ đồ phòng

1. Đăng nhập bằng tài khoản **Quản lý**. Trong **Báo cáo thống kê**, chọn khoảng ngày bao gồm ngày vừa lập hóa đơn và thu tiền, sau đó bấm **Xem báo cáo**. Đối chiếu **Tiền phòng trên hóa đơn**, **Tiền dịch vụ trên hóa đơn** và **Tiền đã thu**. Các chỉ số tổng hợp cả dữ liệu mẫu trong kỳ đã chọn. [Mở báo cáo thống kê](http://localhost/hotel-ui/manager/reports.html)
2. Mở **Tình trạng phòng** và tìm số phòng trên sơ đồ theo tầng. Sau khi nhân viên xác nhận vệ sinh, phòng hiển thị **Sẵn sàng**. [Mở sơ đồ phòng](http://localhost/hotel-ui/manager/room-board.html)

### 7. Quản trị viên kiểm tra tài khoản và nhật ký

1. Đăng nhập bằng tài khoản **Quản trị viên**. Mở **Tài khoản nhân viên** để xem vai trò và trạng thái của các tài khoản nội bộ. [Mở danh sách tài khoản](http://localhost/hotel-ui/admin/accounts.html)
2. Mở **Nhật ký thao tác**, nhập `le.tan@hotelup.vn` vào ô **Email người thao tác**, chọn ngày vừa chạy kịch bản và bấm **Lọc**. Đối chiếu các bản ghi nhận phòng, phân công, trả phòng và thanh toán. [Mở nhật ký thao tác](http://localhost/hotel-ui/admin/audit-logs.html)

## Cấu trúc thư mục dự án

```text
hotel-ui/
├── admin/
├── assets/
├── auth/
├── backend/
│   └── api/
├── customer/
├── database/
│   └── hotelup_mysql.sql
├── manager/
├── reception/
├── service/
├── tests/
│   └── unit_test.php
└── index.html
```

## Kiểm thử tự động (Unit Test)

Từ thư mục gốc `C:\xampp\htdocs\hotel-ui`, chạy lệnh sau.

```powershell
C:\xampp\php\php.exe tests/unit_test.php
```

Bộ kiểm thử gồm 24 ca theo mẫu AAA (Arrange – Act – Assert). Kết quả mong đợi là **24/24 ca đạt** (`PASS: 24 | FAIL: 0`). Bộ kiểm thử dùng dữ liệu giả lập trong bộ nhớ và không kết nối tới cơ sở dữ liệu `hotelup`, nên không làm thay đổi dữ liệu.
