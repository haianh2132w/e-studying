# Backend

API cho nền tảng học trực tuyến, viết bằng NestJS, Prisma và MySQL. Mọi endpoint nằm dưới tiền tố `/api`.

## Chạy trên máy

Cần Node.js và MySQL.

```bash
npm install
copy .env.example .env
```

Điền `DATABASE_URL`, `JWT_ACCESS_SECRET` và `FRONTEND_URL` trong `.env`. Các biến còn lại có thể để trống khi phát triển.

```bash
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

Máy chủ chạy ở `http://localhost:3000`. Swagger ở `http://localhost:3000/api/docs` khi `NODE_ENV` khác `production`.

Các lệnh khác:

```bash
npm run build       # biên dịch vào dist/
npm run start:prod  # chạy bản đã build
npm run lint
npm test
```

`prisma db seed` đọc `prisma/seed.ts`, khai báo trong `prisma.config.ts`. Seed tạo 3 role, 4 danh mục, 1 admin, 3 giảng viên, 7 khóa học kèm chương, bài học và quiz, 1 lớp học, 2 bài viết và 5 học sinh.

Tài khoản seed:

| Vai trò | Đăng nhập | Mật khẩu |
| --- | --- | --- |
| Admin | `admin@programmize.local` | `Admin@12345` |
| Giảng viên | `instructor01` | `Instructor@12345` |
| Học sinh | `student01` | `Student@12345` |

## Biến môi trường

| Biến | Ý nghĩa |
| --- | --- |
| `NODE_ENV` | `development` hoặc `production` |
| `PORT` | Cổng máy chủ, mặc định 3000 |
| `FRONTEND_URL` | Origin được phép gọi API. Bắt buộc, thiếu thì request kèm cookie từ frontend bị chặn |
| `TRUST_PROXY` | Đặt `true` khi chạy sau Nginx hoặc reverse proxy để lấy đúng IP người dùng |
| `DATABASE_URL` | Chuỗi kết nối MySQL |
| `JWT_ACCESS_SECRET` | Khóa ký access token. Bắt buộc |
| `JWT_REFRESH_SECRET` | Có trong `.env.example` nhưng code hiện tại không dùng |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` | Cấu hình SMTP. Để trống khi phát triển thì mã OTP in ra log |
| `CLOUDINARY_URL` | Cấu hình Cloudinary cho ảnh đại diện |
| `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME` | Thông tin tạo ảnh VietQR |
| `SEPAY_WEBHOOK_KEY` | API key để xác thực webhook SePay |
| `ENABLE_DEV_PAYMENT_BYPASS` | Đặt `true` để mở endpoint giả lập thanh toán, chỉ có tác dụng khi `NODE_ENV=development` |

Thiếu `MAIL_HOST` ở production thì ứng dụng báo lỗi ngay lúc khởi động. Thiếu cấu hình Cloudinary thì API upload avatar trả 503, phần còn lại vẫn chạy.

## Cấu trúc thư mục

```text

├── src/
│   ├── main.ts                 khởi động, helmet, cookie-parser, CORS, ValidationPipe,Swagger
│   ├── app.module.ts           gom toàn bộ module
│   ├── common/                 guard, decorator, filter, interceptor và tiện ích dùng chung
│   ├── prisma/                 PrismaService
│   ├── auth/                   đăng ký, xác thực email, đăng nhập, refresh, quên mật khẩu
│   ├── users/                  hồ sơ cá nhân và avatar
│   ├── categories/             danh mục
│   ├── courses/                khóa học và chương
│   ├── classes/                lớp học
│   ├── posts/                  bài viết
│   ├── home/                   dữ liệu trang chủ
│   ├── lessons/                nội dung bài học và file đính kèm
│   ├── progress/               tiến độ học
│   ├── quizzes/                quiz và câu hỏi
│   ├── enrollments/            đăng ký khóa học và lớp học
│   ├── payments/               thanh toán, VietQR và webhook SePay
│   ├── access/                 kiểm tra quyền xem khóa học
│   ├── ownership/              kiểm tra quyền sở hữu nội dung
│   ├── instructor/             API cho giảng viên
│   ├── admin/                  API cho quản trị
│   ├── uploads/                tải file bài học
│   ├── imports/                nhập Excel
│   ├── cloudinary/             cấu hình Cloudinary cho ảnh đại diện
│   ├── mail/                   gửi email OTP
│   ├── flashcards/             bộ thẻ ghi nhớ
│   └── audit/                  ghi nhật ký thao tác  
├── prisma/
│   ├── schema.prisma           lược đồ dữ liệu
│   ├── migrations/             migration
│   └── seed.ts                 dữ liệu mẫu
└── storage/
    └── lesson-files/           file bài học dạng DOCUMENT
```

## Xác thực

Đăng nhập bằng `POST /api/auth/login` với `identifier` (email hoặc username) và `password`. Thành công thì server đặt 3 cookie:

| Cookie | Thời hạn | Thuộc tính |
| --- | --- | --- |
| `access_token` | 15 phút | HttpOnly, SameSite=Lax |
| `refresh_token` | 7 ngày | HttpOnly, SameSite=Lax, path `/api/auth` |
| `csrf_token` | 7 ngày | JavaScript đọc được, SameSite=Lax |

Access token là JWT và được đọc từ cookie `access_token`. Refresh token là chuỗi ngẫu nhiên, DB chỉ lưu SHA-256. Mỗi lần gọi `POST /api/auth/refresh`, token cũ bị thu hồi và server cấp cặp token mới.

Mọi request không phải GET, HEAD, OPTIONS phải gửi header `x-csrf-token` trùng với cookie `csrf_token`. Các endpoint có `@SkipCsrf()` như đăng nhập, đăng ký, quên mật khẩu và webhook được bỏ qua kiểm tra này.

Frontend phải gửi kèm cookie: `credentials: 'include'` với fetch hoặc `withCredentials: true` với axios.

Đăng nhập bị giới hạn 5 lần mỗi phút theo IP. Đăng ký 5 lần, gửi lại mã 3 lần, quên mật khẩu 3 lần và đặt lại mật khẩu 5 lần mỗi phút. Toàn bộ API có giới hạn chung 100 request mỗi phút.

Mã OTP gồm 6 số, hết hạn sau 10 phút, lưu dưới dạng hash và tối đa 5 lần thử.

## Phân quyền

Ba role là `STUDENT`, `INSTRUCTOR` và `ADMIN`. Role lưu trong bảng Setting, gắn với User qua `roleId`.

- `@Roles('ADMIN')` dùng cho toàn bộ `/api/admin/*` và các endpoint import người dùng, khóa học, lớp học.
- `@Roles('INSTRUCTOR', 'ADMIN')` dùng cho `/api/instructor/*`, upload file bài học, import học sinh và import quiz.
- Nội dung công khai có `@Public()`.
- `AccessService.canAccessCourse` quyết định ai được xem một khóa học: admin, giảng viên sở hữu, học sinh đã mua trực tiếp, hoặc học sinh thuộc lớp có khóa đó và đã thanh toán lớp.
- `OwnershipService` chặn giảng viên sửa nội dung của giảng viên khác. Admin đi qua được.

## API

Công khai:

- `GET /api/health`
- `GET /api/categories`
- `GET /api/courses`, `GET /api/courses/:id`
- `GET /api/classes`, `GET /api/classes/:id`
- `GET /api/posts`, `GET /api/posts/:id`
- `GET /api/home`
- `GET /api/lessons/:id`, trả nội dung nếu bài xem thử hoặc người gọi đã có quyền
- `GET /api/lessons/:id/file`
- `POST /api/auth/register`, `/api/auth/verify-email`, `/api/auth/resend-code`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/forgot-password`, `/api/auth/reset-password`
- `POST /api/payments/sepay/webhook`

Đã đăng nhập:

- `GET /api/users/me`, `PATCH /api/users/me`, `PATCH /api/users/me/password`, `POST /api/users/me/avatar`, `DELETE /api/users/me/avatar`
- `POST /api/enrollments`
- `GET /api/me/enrollments`, `/api/me/courses`, `/api/me/classes`, `/api/me/classes/:id`
- `POST /api/lessons/:id/complete`, `GET /api/courses/:id/progress`
- `GET /api/quizzes/:id`, `POST /api/quizzes/:id/submit`
- `GET /api/payments/:txnRef/status`
- `GET/POST/PATCH/DELETE /api/flashcards`, `POST /api/flashcards/cards/:cardId/progress`, `POST /api/flashcards/:id/reset`
- `POST /api/posts`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id`
- `GET /api/me/posts`, `/api/me/posts/drafts`, `/api/me/posts/:id`

Giảng viên và admin:

- `/api/instructor/courses`, `/api/instructor/courses/:id/chapters`, `/api/instructor/courses/:id/chapters/order`
- `/api/instructor/chapters/:id`, bài học, quiz và câu hỏi
- `/api/instructor/classes`, học sinh trong lớp, syllabus, danh sách khóa học của lớp
- `GET /api/imports/templates/:type`
- `POST /api/instructor/classes/:id/students/import`, `POST /api/instructor/chapters/:id/quizzes/import`

Admin:

- `GET /api/admin/dashboard`
- `/api/admin/users`, `/api/admin/courses`, `/api/admin/classes`, `/api/admin/settings`
- `GET /api/admin/posts`, `DELETE /api/admin/posts/:id`
- `GET /api/admin/audit-logs`
- `POST /api/admin/users/import`, `/api/admin/courses/import`, `/api/admin/classes/import`

Xem đầy đủ tham số và mã lỗi ở Swagger khi chạy development.

## Thanh toán

Đăng ký khóa học hoặc lớp học tạo Enrollment ở trạng thái PENDING và Payment PENDING. Nếu giá bằng 0 thì Enrollment chuyển ACTIVE ngay.

Với đơn có phí, server tạo `txnRef` dạng `PRG` + 13 chữ số + 8 ký tự hex và trả URL ảnh VietQR. Người dùng chuyển khoản với nội dung là `txnRef`.

SePay gọi webhook khi có tiền vào tài khoản. Server kiểm tra API key, bỏ qua giao dịch không phải tiền vào, tìm `txnRef` trong nội dung chuyển khoản, đối chiếu số tiền và chỉ kích hoạt khi nhận đủ. Bước chốt chạy trong transaction và chỉ đổi Payment khi còn PENDING, nên webhook gửi lặp không kích hoạt hai lần. Khi thành công, Enrollment chuyển ACTIVE; nếu là lớp thì thêm ClassStudent ACTIVE.

`POST /api/payments/dev/:txnRef/confirm` giả lập thanh toán thành công. Endpoint này trả 404 trừ khi `NODE_ENV=development` và `ENABLE_DEV_PAYMENT_BYPASS=true`. Nó chỉ áp dụng cho giao dịch QR và chỉ với giao dịch của chính người gọi.

## Upload và nhập Excel

File bài học chỉ đính kèm được cho bài type DOCUMENT, tối đa 20MB, nhận PDF, DOCX và PPTX. Server tự đặt tên file bằng UUID và lưu ở `storage/lesson-files`. Khi tải xuống, server kiểm tra lại quyền xem khóa học; bài xem thử thì ai cũng tải được.

Ảnh đại diện nhận JPG, PNG, WebP, được đưa lên Cloudinary với kích thước 400x400.

Nhập Excel dùng ExcelJS. Template tải ở `/api/imports/templates/:type`. Logic đọc file nằm trong `src/imports/`.

## Ghi nhật ký

`AuditInterceptor` ghi các request POST, PUT, PATCH, DELETE của giảng viên và admin vào bảng AuditLog. Nó không ghi body, chỉ ghi user, action, entity, id, IP và kết quả SUCCESS hoặc DENIED. Học sinh không bị ghi. Đăng nhập thất bại được ghi riêng trong AuthService, kèm lý do như BAD_PASSWORD, UNKNOWN_USER, INACTIVE hoặc UNVERIFIED.

## Kiểm thử

`npm test` chạy Vitest và `npm run test:e2e` dùng cấu hình e2e. Repo hiện chưa có file test; các script đã khai báo trong `package.json`. Để gọi thử API bằng tay, dùng các file trong `src/http/`.
