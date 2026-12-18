# Frontend

Giao diện React cho nền tảng học trực tuyến Programmize. Ứng dụng gọi API NestJS qua tiền tố `/api` và dùng HashRouter nên có thể host trên static server mà không cần cấu hình rewrite.

## Chạy trên máy

Cần Node.js và backend đang chạy ở `http://localhost:3000`.

```bash
npm install
copy .env.example .env
npm run dev
```

Mở `http://localhost:5173`. Vite proxy `/api` sang `http://localhost:3000`, nên không cần đổi gì thêm khi phát triển.

Các lệnh khác:

```bash
npm run build    # tạo bản build trong dist/
npm run preview  # chạy thử bản build ở cổng 4173
```

`index.html` có đoạn script tự chuyển sang `./dist/index.html` khi mở bằng Live Server hoặc cổng khác 5173 và 4173. Muốn xem bằng cách đó thì phải chạy `npm run build` trước.

## Biến môi trường

| Biến | Ý nghĩa |
| --- | --- |
| `VITE_API_BASE_URL` | Địa chỉ API. Mặc định `/api`, dùng proxy của Vite khi phát triển |

Khi frontend và backend khác origin, đặt `VITE_API_BASE_URL` thành URL đầy đủ, ví dụ `https://api.example.com/api`, và thêm origin của frontend vào `FRONTEND_URL` bên backend. Request gửi kèm cookie nên backend phải bật CORS với `credentials: true`.

## Cấu trúc thư mục

```text
src/
├── main.jsx                    điểm vào, mount App
├── App.jsx                     AppProvider, HashRouter, ToastContainer
├── routes/
│   ├── AppRoutes.jsx           khai báo toàn bộ route
│   └── RequireRole.jsx         chặn route theo role
├── context/
│   └── AppContext.jsx          trạng thái dùng chung và các hàm gọi API
├── services/
│   ├── api.js                  fetch wrapper, CSRF, refresh token
│   └── adapters.js             chuyển dữ liệu backend sang model của UI
├── pages/
│   ├── auth/                   đăng nhập, đăng ký, xác thực email, quên mật khẩu
│   ├── public/                 trang chủ, khóa học, lớp học, flashcards
│   ├── blog/                   danh sách bài viết, chi tiết, bài của tôi
│   ├── student/                dashboard, khóa học của tôi, thanh toán, học bài
│   ├── instructor/             quản lý khóa học, chương, lớp, học sinh
│   └── admin/                  dashboard, tài khoản, khóa học, lớp, cấu hình, audit
├── components/
│   ├── layout/                 PublicLayout, DashboardLayout
│   └── common/                 ThemeToggle, ToastContainer, FlashcardStudyPlayer
├── styles/                     CSS chia theo variables, base, layout, components
└── utils/
    ├── format.js               định dạng tiền VND
    └── security.js             làm sạch HTML, kiểm tra mật khẩu, kiểm tra URL
```

## Định tuyến

Ứng dụng dùng `HashRouter`, nên đường dẫn trên trình duyệt có dạng `/#/my-courses`. Cách này hợp với host tĩnh vì không cần server trả `index.html` cho mọi path.

`RequireRole` so sánh cấp role theo thứ tự `Student` 1, `Instructor` 2, `Admin` 3. Người chưa đăng nhập bị đẩy về `/login`. Người đăng nhập nhưng thiếu quyền thấy trang 403.

Các nhóm route:

| Nhóm | Đường dẫn |
| --- | --- |
| Công khai | `/`, `/home`, `/public-courses`, `/public-course-details/:id`, `/public-classes`, `/public-class-details/:id`, `/flashcards`, `/blog`, `/poster-details/:id` |
| Tài khoản | `/login`, `/register`, `/verify`, `/forgot-password` |
| Học sinh | `/profile`, `/student-dashboard`, `/my-courses`, `/my-classes`, `/my-class-details/:id`, `/my-enrollments`, `/my-posters`, `/my-drafts`, `/create-poster`, `/enrollment`, `/vnpay-sandbox`, `/enrollment-success` |
| Giảng viên | `/instructor/courses`, `/instructor/chapter/:chapterId`, `/instructor/classes`, `/instructor/class/:classId/students` |
| Quản trị | `/admin/dashboard`, `/admin/accounts`, `/admin/courses`, `/admin/classes`, `/admin/settings`, `/admin/posters`, `/admin/security` |
| Dự phòng | `*` chuyển về `/` |

Các route học sinh dùng `minRole="Student"`, nghĩa là giảng viên và admin cũng vào được. Route giảng viên yêu cầu `Instructor`, route quản trị yêu cầu `Admin`.

Hiện chưa có route `/learn/:id`. Nhiều trang vẫn tạo link tới `/learn/:id` và import `LessonAndQuizPlayerPage`, nhưng `AppRoutes.jsx` chưa khai báo route này, nên link rơi về trang chủ. Muốn mở trang học bài cần thêm route trỏ tới component đó.

## Gọi API

`src/services/api.js` bọc `fetch` và xử lý vài việc chung:

- Gửi `credentials: 'include'` để cookie đăng nhập đi kèm.
- Với request không phải GET, HEAD, OPTIONS, đọc cookie `csrf_token` và gắn vào header `x-csrf-token`.
- Gặp 401 ở endpoint không thuộc `/auth/`, gọi `POST /api/auth/refresh` một lần rồi thử lại request ban đầu.
- Lỗi trả về dưới dạng `ApiError`, có `status` và `data`.

`AppContext` giữ trạng thái chung:

- `backendStatus`: `checking`, `connected`, `db_down` hoặc `offline`.
- Dữ liệu công khai: khóa học, lớp học, bài viết, danh mục.
- `currentUser`, danh sách đăng ký của người dùng, tiến độ bài học, tiến độ flashcard.
- Các hàm đăng nhập, đăng xuất, đăng ký, xác thực email, đăng ký khóa học, thanh toán, cập nhật hồ sơ.

Khi khởi động, ứng dụng gọi `GET /api/health`. Nếu backend và database đều chạy, nó nạp dữ liệu công khai rồi gọi `GET /api/users/me` để khôi phục phiên đăng nhập từ cookie. Nếu chưa đăng nhập, người dùng được coi là khách.

`src/services/adapters.js` chuyển dữ liệu backend sang dạng mà các trang đang dùng. Ví dụ `adaptCourse` đổi `thumbnailUrl` thành `thumbnail_url`, gộp `price` và `salePrice`, còn `adaptUser` chuẩn hóa role thành `Student`, `Instructor` hoặc `Admin`. File này cũng gán ảnh mặc định khi dữ liệu thiếu ảnh.

## Đăng nhập và lưu trữ

Access token và refresh token nằm trong cookie HttpOnly, JavaScript không đọc được. Chỉ cookie `csrf_token` là đọc được để gắn vào header.

Ứng dụng chỉ lưu hai giá trị trong `localStorage`:

| Key | Nội dung |
| --- | --- |
| `programmize_last_account` | Id, họ tên, username, email, role và avatar của tài khoản đăng nhập gần nhất, dùng để điền sẵn form đăng nhập |
| `programmize_dark` | `1` hoặc `0`, trạng thái giao diện tối |

Khi khởi động, `AppContext` xóa các key `programmize_*` còn sót từ bản demo cũ, trừ hai key trên. Dữ liệu ứng dụng lấy từ API, không lưu trong trình duyệt.

## Bảo mật phía client

`src/utils/security.js` có các hàm:

- `validatePasswordComplexity`: kiểm tra tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.
- `sanitizeHtml`: làm sạch HTML bằng DOMPurify trước khi render, chỉ cho phép các thẻ và thuộc tính cần thiết.
- `sanitizeInput`: xóa toàn bộ thẻ HTML khỏi chuỗi nhập.
- `safeHttpUrl`: chỉ chấp nhận URL `http` và `https`, chặn `javascript:` và `data:`.

Đây là lớp kiểm tra phía client để hiển thị và tránh lỗi nhập liệu. Backend vẫn phải tự kiểm tra quyền và dữ liệu.

## Build và triển khai

```bash
npm run build
```

Kết quả nằm trong `dist/`. Vì `vite.config.js` đặt `base: './'`, bản build chạy được cả ở thư mục con. HashRouter cũng bỏ yêu cầu rewrite URL, nên chỉ cần trỏ web server vào `dist/`.

Nếu deploy tách domain, nhớ đặt `VITE_API_BASE_URL` trước khi build. Biến này được nhúng vào bundle lúc build, đổi sau khi build không có tác dụng.

## Kiểm thử

`package.json` hiện chỉ có `dev`, `build` và `preview`. Chưa có script lint hoặc test tự động.
