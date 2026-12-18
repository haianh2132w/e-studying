/**
 * Seed bổ sung (idempotent): thêm danh mục, giảng viên, khóa học và lớp học mới
 * để catalog được phân bố đều giữa các danh mục & giảng viên.
 *
 * Chạy:  npx tsx prisma/seed-extra.ts
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

type QuizSpec = { title: string; qs: [string, string, string, string, string][] }; // [câu hỏi, đúng, sai1, sai2, sai3]
type ChapterSpec = { title: string; lessons: string[]; quiz?: QuizSpec };
type CourseSpec = {
  slug: string;
  title: string;
  description: string;
  objectives: string;
  hours: number;
  price: number;
  salePrice: number;
  featured?: boolean;
  category: string;
  instructor: string; // username
  chapters: ChapterSpec[];
};

const COURSES: CourseSpec[] = [
  {
    slug: 'js-es6',
    title: 'JavaScript hiện đại ES6+ từ cơ bản',
    description: 'Nắm vững JavaScript hiện đại: cú pháp ES6+, bất đồng bộ và module để làm nền cho React, Node.js.',
    objectives: 'Viết mã JavaScript sạch, hiểu async/await và tổ chức dự án bằng ES Modules.',
    hours: 12, price: 350000, salePrice: 279000, category: 'Frontend', instructor: 'instructor02',
    chapters: [
      {
        title: 'Nền tảng JavaScript hiện đại',
        lessons: ['Biến, kiểu dữ liệu và let/const', 'Hàm, arrow function và scope', 'Destructuring, spread và template literal'],
        quiz: {
          title: 'Kiểm tra: Nền tảng JavaScript',
          qs: [
            ['let và const khác var ở điểm nào?', 'Có phạm vi block scope', 'Luôn là biến toàn cục', 'Không thể gán giá trị', 'Chỉ dùng trong hàm'],
            ['Cú pháp nào tạo arrow function?', '(a, b) => a + b', 'function => (a, b)', 'def (a, b):', 'lambda a, b'],
          ],
        },
      },
      { title: 'Bất đồng bộ và Module', lessons: ['Callback, Promise và async/await', 'Fetch API và xử lý lỗi', 'ES Modules và tổ chức mã nguồn'] },
    ],
  },
  {
    slug: 'linux-shell',
    title: 'Linux và Shell Script cho Developer',
    description: 'Làm chủ dòng lệnh Linux, phân quyền và viết Bash script tự động hóa công việc hằng ngày.',
    objectives: 'Thao tác thành thạo trên server Linux và tự động hóa bằng shell script, cron.',
    hours: 14, price: 400000, salePrice: 319000, category: 'DevOps', instructor: 'instructor03',
    chapters: [
      {
        title: 'Làm quen Linux',
        lessons: ['Cấu trúc thư mục và lệnh cơ bản', 'Phân quyền file với chmod/chown', 'Quản lý tiến trình và gói phần mềm'],
        quiz: {
          title: 'Kiểm tra: Linux cơ bản',
          qs: [
            ['Lệnh nào liệt kê nội dung thư mục?', 'ls', 'cd', 'rm', 'mkdir'],
            ['chmod 755 file có nghĩa là gì?', 'Chủ sở hữu rwx, nhóm và người khác r-x', 'Mọi người đều rwx', 'Chỉ chủ sở hữu được đọc', 'Xóa quyền thực thi'],
          ],
        },
      },
      { title: 'Shell Script tự động hóa', lessons: ['Biến, điều kiện và vòng lặp trong Bash', 'Cron job và tự động hóa tác vụ', 'Viết script deploy đơn giản'] },
    ],
  },
  {
    slug: 'aws-cp',
    title: 'AWS Cloud Practitioner cơ bản',
    description: 'Hiểu điện toán đám mây và các dịch vụ AWS cốt lõi: IAM, EC2, S3, RDS, VPC.',
    objectives: 'Nắm khái niệm cloud, vận hành dịch vụ AWS nền tảng và chuẩn bị cho chứng chỉ Cloud Practitioner.',
    hours: 16, price: 450000, salePrice: 359000, category: 'DevOps', instructor: 'instructor03',
    chapters: [
      {
        title: 'Tổng quan điện toán đám mây',
        lessons: ['Cloud là gì và mô hình IaaS/PaaS/SaaS', 'Hạ tầng toàn cầu của AWS', 'IAM: người dùng, nhóm và chính sách'],
        quiz: {
          title: 'Kiểm tra: Tổng quan Cloud',
          qs: [
            ['S3 thuộc nhóm dịch vụ nào?', 'Lưu trữ đối tượng', 'Máy chủ ảo', 'Cơ sở dữ liệu quan hệ', 'Mạng riêng ảo'],
            ['Dịch vụ nào quản lý quyền truy cập trên AWS?', 'IAM', 'EC2', 'RDS', 'Route 53'],
          ],
        },
      },
      { title: 'Dịch vụ cốt lõi của AWS', lessons: ['EC2 và máy chủ ảo', 'S3 lưu trữ đối tượng', 'RDS và VPC cơ bản'] },
    ],
  },
  {
    slug: 'py-data',
    title: 'Python cho phân tích dữ liệu',
    description: 'Từ Python nền tảng đến Pandas, NumPy để làm sạch, biến đổi và tổng hợp dữ liệu thực tế.',
    objectives: 'Tự xử lý một bộ dữ liệu thực tế từ đọc file, làm sạch đến thống kê tổng hợp.',
    hours: 18, price: 500000, salePrice: 399000, featured: true, category: 'Data & AI', instructor: 'instructor04',
    chapters: [
      {
        title: 'Python nền tảng cho dữ liệu',
        lessons: ['Cài đặt Python và Jupyter Notebook', 'List, dict và vòng lặp', 'Hàm và module'],
        quiz: {
          title: 'Kiểm tra: Python nền tảng',
          qs: [
            ['Thư viện nào dùng để xử lý dữ liệu dạng bảng?', 'Pandas', 'Flask', 'Django', 'Pytest'],
            ['Hàm nào xem 5 dòng đầu của DataFrame?', 'head()', 'top()', 'first()', 'peek()'],
          ],
        },
      },
      { title: 'Pandas và NumPy', lessons: ['DataFrame và Series với Pandas', 'Làm sạch và biến đổi dữ liệu', 'Nhóm và tổng hợp với groupby'] },
    ],
  },
  {
    slug: 'data-viz',
    title: 'Trực quan hóa dữ liệu với Matplotlib và Power BI',
    description: 'Biến dữ liệu thành biểu đồ và dashboard dễ hiểu bằng Matplotlib (Python) và Power BI.',
    objectives: 'Thiết kế biểu đồ đúng mục đích và xây dựng dashboard báo cáo cho doanh nghiệp.',
    hours: 14, price: 420000, salePrice: 329000, category: 'Data & AI', instructor: 'instructor04',
    chapters: [
      {
        title: 'Biểu đồ với Matplotlib',
        lessons: ['Biểu đồ đường, cột và tròn', 'Tùy biến màu sắc và nhãn', 'Subplot và xuất hình ảnh'],
        quiz: {
          title: 'Kiểm tra: Matplotlib',
          qs: [
            ['Biểu đồ nào phù hợp thể hiện xu hướng theo thời gian?', 'Biểu đồ đường', 'Biểu đồ tròn', 'Biểu đồ phân tán', 'Biểu đồ cây'],
            ['Matplotlib là thư viện của ngôn ngữ nào?', 'Python', 'Java', 'PHP', 'Go'],
          ],
        },
      },
      { title: 'Dashboard với Power BI', lessons: ['Kết nối nguồn dữ liệu', 'Thiết kế báo cáo và bộ lọc', 'Xuất bản và chia sẻ dashboard'] },
    ],
  },
  {
    slug: 'ml-basic',
    title: 'Machine Learning cơ bản với scikit-learn',
    description: 'Hiểu bản chất học máy và xây dựng mô hình hồi quy, phân loại đầu tiên bằng scikit-learn.',
    objectives: 'Huấn luyện, đánh giá và cải thiện mô hình ML cơ bản trên dữ liệu thực.',
    hours: 22, price: 650000, salePrice: 499000, featured: true, category: 'Data & AI', instructor: 'instructor04',
    chapters: [
      {
        title: 'Khái niệm Machine Learning',
        lessons: ['Học có giám sát và không giám sát', 'Chuẩn bị dữ liệu train/test', 'Hồi quy tuyến tính'],
        quiz: {
          title: 'Kiểm tra: Khái niệm ML',
          qs: [
            ['Dự đoán giá nhà thuộc loại bài toán nào?', 'Hồi quy', 'Phân cụm', 'Phân loại nhị phân', 'Sinh ảnh'],
            ['Tập test dùng để làm gì?', 'Đánh giá mô hình trên dữ liệu chưa thấy', 'Huấn luyện mô hình', 'Làm sạch dữ liệu', 'Tăng kích thước dữ liệu'],
          ],
        },
      },
      { title: 'Phân loại và đánh giá mô hình', lessons: ['Logistic Regression và Decision Tree', 'Accuracy, Precision, Recall', 'Overfitting và cross-validation'] },
    ],
  },
  {
    slug: 'flutter',
    title: 'Flutter xây dựng ứng dụng đa nền tảng',
    description: 'Xây dựng ứng dụng di động Android/iOS chỉ với một codebase bằng Flutter và Dart.',
    objectives: 'Tự xây dựng và phát hành một ứng dụng di động hoàn chỉnh có gọi API.',
    hours: 24, price: 600000, salePrice: 479000, featured: true, category: 'Mobile', instructor: 'instructor05',
    chapters: [
      {
        title: 'Làm quen Flutter và Dart',
        lessons: ['Cài đặt Flutter SDK', 'Ngôn ngữ Dart căn bản', 'Widget và cây giao diện'],
        quiz: {
          title: 'Kiểm tra: Flutter cơ bản',
          qs: [
            ['Flutter sử dụng ngôn ngữ lập trình nào?', 'Dart', 'Kotlin', 'Swift', 'C#'],
            ['Mọi thành phần giao diện trong Flutter là gì?', 'Widget', 'Activity', 'Fragment', 'Component'],
          ],
        },
      },
      { title: 'Xây dựng ứng dụng thực tế', lessons: ['Điều hướng và quản lý trạng thái', 'Gọi API và hiển thị danh sách', 'Đóng gói và phát hành ứng dụng'] },
    ],
  },
  {
    slug: 'react-native',
    title: 'React Native từ A đến Z',
    description: 'Tận dụng kiến thức React để xây dựng ứng dụng di động với React Native và Expo.',
    objectives: 'Xây dựng ứng dụng di động có điều hướng, quản lý state, lưu trữ cục bộ và gọi API.',
    hours: 20, price: 550000, salePrice: 429000, category: 'Mobile', instructor: 'instructor05',
    chapters: [
      {
        title: 'Nền tảng React Native',
        lessons: ['Expo và môi trường phát triển', 'Core Components và StyleSheet', 'Navigation giữa các màn hình'],
        quiz: {
          title: 'Kiểm tra: React Native cơ bản',
          qs: [
            ['React Native viết giao diện bằng gì?', 'JavaScript/TypeScript với React', 'Swift thuần', 'Kotlin thuần', 'HTML tĩnh'],
            ['Công cụ nào giúp chạy nhanh dự án React Native?', 'Expo', 'Webpack', 'Maven', 'Gradle riêng lẻ'],
          ],
        },
      },
      { title: 'Ứng dụng hoàn chỉnh', lessons: ['Quản lý state với Context', 'Lưu trữ cục bộ và gọi API', 'Build APK/IPA và phát hành'] },
    ],
  },
  {
    slug: 'figma-uiux',
    title: 'Thiết kế UI/UX với Figma',
    description: 'Học quy trình UX và thiết kế giao diện chuyên nghiệp bằng Figma từ wireframe đến prototype.',
    objectives: 'Thiết kế một sản phẩm web/app hoàn chỉnh và bàn giao cho lập trình viên.',
    hours: 15, price: 450000, salePrice: 349000, featured: true, category: 'Design', instructor: 'instructor05',
    chapters: [
      {
        title: 'Nguyên lý thiết kế UI/UX',
        lessons: ['Quy trình UX và nghiên cứu người dùng', 'Bố cục, màu sắc và typography', 'Wireframe low-fidelity'],
        quiz: {
          title: 'Kiểm tra: Nguyên lý UI/UX',
          qs: [
            ['Wireframe dùng để làm gì?', 'Phác thảo cấu trúc giao diện', 'Viết mã backend', 'Tối ưu SEO', 'Triển khai server'],
            ['Tính năng nào giúp khung co giãn theo nội dung trong Figma?', 'Auto Layout', 'Mask', 'Boolean', 'Blend'],
          ],
        },
      },
      { title: 'Thực hành với Figma', lessons: ['Frame, Auto Layout và Component', 'Prototype và tương tác', 'Bàn giao thiết kế cho lập trình viên'] },
    ],
  },
  {
    slug: 'design-system',
    title: 'Design System và Prototype nâng cao',
    description: 'Xây dựng hệ thống thiết kế nhất quán và prototype tương tác nâng cao cho sản phẩm số.',
    objectives: 'Tạo Design System có token, component, tài liệu và kiểm thử khả dụng với người dùng.',
    hours: 12, price: 400000, salePrice: 319000, category: 'Design', instructor: 'instructor05',
    chapters: [
      {
        title: 'Xây dựng Design System',
        lessons: ['Design token: màu, font, khoảng cách', 'Thư viện component tái sử dụng', 'Quy ước đặt tên và tài liệu hóa'],
        quiz: {
          title: 'Kiểm tra: Design System',
          qs: [
            ['Design token là gì?', 'Giá trị thiết kế được đặt tên để dùng lại', 'Một loại mật khẩu', 'Một định dạng ảnh', 'Một plugin trình duyệt'],
            ['Lợi ích chính của Design System?', 'Nhất quán và tăng tốc thiết kế', 'Tăng dung lượng file', 'Giảm số trang', 'Không cần developer'],
          ],
        },
      },
      { title: 'Prototype nâng cao', lessons: ['Biến và logic trong prototype', 'Micro-interaction và animation', 'Kiểm thử khả dụng với người dùng'] },
    ],
  },
];

type ClassSpec = {
  title: string;
  description: string;
  objectives: string;
  assessment: string;
  schedule: string;
  totalHours: number;
  price: number;
  salePrice: number;
  startDate: string;
  endDate: string;
  category: string;
  instructor: string;
  syllabus: string[];
  courses: string[]; // slug
};

const CLASSES: ClassSpec[] = [
  {
    title: 'Lớp JavaScript Full-stack Foundation K01',
    description: 'Lộ trình nền tảng: JavaScript hiện đại kết hợp React để bắt đầu sự nghiệp Frontend.',
    objectives: 'Làm chủ JavaScript ES6+ và xây dựng được ứng dụng React hoàn chỉnh đầu tiên.',
    assessment: '20% Chuyên cần, 30% Bài tập tuần, 50% Mini project cuối khóa.',
    schedule: 'Thứ 2 và thứ 5, 19:30 đến 21:30',
    totalHours: 28, price: 900000, salePrice: 690000,
    startDate: '2027-03-01', endDate: '2027-05-10',
    category: 'Frontend', instructor: 'instructor02',
    syllabus: [
      'Định hướng lộ trình và kiến trúc mini project tổng.',
      'Thực chiến: dựng giao diện và logic với JavaScript hiện đại.',
      'Thực chiến: chuyển sang React, gọi API và quản lý state.',
      'Review code, chữa lỗi thường gặp và deploy sản phẩm.',
    ],
    courses: ['js-es6', 'react'],
  },
  {
    title: 'Lớp Linux & Cloud Engineer K01',
    description: 'Từ dòng lệnh Linux đến vận hành hạ tầng đám mây AWS và container Docker.',
    objectives: 'Tự vận hành server Linux, triển khai dịch vụ trên AWS và đóng gói bằng Docker.',
    assessment: '10% Chuyên cần, 40% Lab thực hành, 50% Đồ án triển khai hạ tầng.',
    schedule: 'Thứ 3 và thứ 7, 19:00 đến 21:00',
    totalHours: 34, price: 1100000, salePrice: 850000,
    startDate: '2027-03-09', endDate: '2027-05-25',
    category: 'DevOps', instructor: 'instructor03',
    syllabus: [
      'Định hướng lộ trình Cloud Engineer và thiết kế hạ tầng mẫu.',
      'Thực chiến: dựng server Linux, phân quyền và tự động hóa bằng shell script.',
      'Thực chiến: triển khai ứng dụng lên AWS EC2/S3 kết hợp Docker.',
      'Review hạ tầng, tối ưu chi phí và xử lý sự cố.',
    ],
    courses: ['linux-shell', 'aws-cp', 'docker'],
  },
  {
    title: 'Lớp Data Analyst với Python K01',
    description: 'Lộ trình phân tích dữ liệu: Python, Pandas và trực quan hóa dashboard cho doanh nghiệp.',
    objectives: 'Hoàn thành một báo cáo phân tích dữ liệu thực tế kèm dashboard trực quan.',
    assessment: '15% Chuyên cần, 35% Bài tập phân tích, 50% Case study cuối khóa.',
    schedule: 'Thứ 4 và Chủ nhật, 19:30 đến 21:30',
    totalHours: 32, price: 800000, salePrice: 620000,
    startDate: '2027-03-15', endDate: '2027-05-30',
    category: 'Data & AI', instructor: 'instructor04',
    syllabus: [
      'Định hướng nghề Data Analyst và bộ dữ liệu thực tế dùng xuyên suốt lớp.',
      'Thực chiến: làm sạch và khám phá dữ liệu với Pandas.',
      'Thực chiến: dựng biểu đồ và dashboard kể chuyện bằng dữ liệu.',
      'Review báo cáo, trình bày kết quả và kỹ năng phỏng vấn.',
    ],
    courses: ['py-data', 'data-viz'],
  },
  {
    title: 'Lớp Machine Learning Ứng dụng K01',
    description: 'Từ dữ liệu đến mô hình: học máy cơ bản và ứng dụng giải bài toán dự đoán thực tế.',
    objectives: 'Xây dựng, đánh giá và trình bày một mô hình học máy giải quyết bài toán doanh nghiệp.',
    assessment: '15% Chuyên cần, 35% Lab huấn luyện mô hình, 50% Đồ án ML.',
    schedule: 'Thứ 3 và thứ 6, 20:00 đến 22:00',
    totalHours: 38, price: 1000000, salePrice: 780000,
    startDate: '2027-04-05', endDate: '2027-06-20',
    category: 'Data & AI', instructor: 'instructor04',
    syllabus: [
      'Định hướng lộ trình ML và chọn đề tài đồ án.',
      'Thực chiến: tiền xử lý dữ liệu và huấn luyện mô hình hồi quy.',
      'Thực chiến: mô hình phân loại, đánh giá và tinh chỉnh.',
      'Review đồ án, triển khai mô hình và định hướng nâng cao.',
    ],
    courses: ['py-data', 'ml-basic'],
  },
  {
    title: 'Lớp Mobile App Flutter & React Native K01',
    description: 'Lộ trình phát triển ứng dụng di động đa nền tảng với Flutter và React Native.',
    objectives: 'Phát triển và phát hành một ứng dụng di động hoàn chỉnh lên cửa hàng ứng dụng.',
    assessment: '10% Chuyên cần, 40% Mini app hàng tuần, 50% Đồ án ứng dụng.',
    schedule: 'Thứ 2 và thứ 6, 19:30 đến 21:30',
    totalHours: 42, price: 1000000, salePrice: 790000,
    startDate: '2027-04-12', endDate: '2027-07-05',
    category: 'Mobile', instructor: 'instructor05',
    syllabus: [
      'Định hướng lộ trình Mobile Developer và chọn ý tưởng ứng dụng.',
      'Thực chiến: dựng giao diện và điều hướng với Flutter.',
      'Thực chiến: chuyển đổi tư duy sang React Native và gọi API.',
      'Review ứng dụng, tối ưu hiệu năng và quy trình phát hành.',
    ],
    courses: ['flutter', 'react-native'],
  },
  {
    title: 'Lớp UI/UX Design Thực chiến K01',
    description: 'Lộ trình thiết kế sản phẩm số: từ nghiên cứu người dùng, Figma đến Design System.',
    objectives: 'Hoàn thành bộ thiết kế sản phẩm có prototype, Design System và tài liệu bàn giao.',
    assessment: '15% Chuyên cần, 35% Bài tập thiết kế, 50% Portfolio dự án cuối khóa.',
    schedule: 'Thứ 4 và thứ 7, 19:00 đến 21:00',
    totalHours: 26, price: 700000, salePrice: 540000,
    startDate: '2027-04-19', endDate: '2027-06-28',
    category: 'Design', instructor: 'instructor05',
    syllabus: [
      'Định hướng lộ trình UI/UX Designer và brief dự án portfolio.',
      'Thực chiến: nghiên cứu người dùng, wireframe và thiết kế giao diện trên Figma.',
      'Thực chiến: xây dựng Design System và prototype tương tác.',
      'Review portfolio, bàn giao cho developer và chuẩn bị phỏng vấn.',
    ],
    courses: ['figma-uiux', 'design-system'],
  },
];

// Slug → tiêu đề của các khóa đã có sẵn trong seed gốc (để ghép vào lớp mới)
const EXISTING_SLUG_TITLE: Record<string, string> = {
  react: 'React cho người mới bắt đầu',
  docker: 'Docker và Kubernetes cơ bản',
};

async function main() {
  // 1. Danh mục mới
  for (const name of ['Data & AI', 'Mobile', 'Design']) {
    await prisma.setting.upsert({
      where: { type_name: { type: 'CATEGORY', name } },
      update: {},
      create: { type: 'CATEGORY', name },
    });
  }
  const catId = async (name: string) =>
    (await prisma.setting.findFirstOrThrow({ where: { type: 'CATEGORY', name } })).id;

  // 2. Giảng viên mới
  const instructorRole = await prisma.setting.findFirstOrThrow({ where: { type: 'ROLE', name: 'INSTRUCTOR' } });
  const newInstructors = [
    { email: 'pham.nam@programmize.local', username: 'instructor04', fullName: 'Phạm Hoàng Nam', bio: 'Data Scientist với 7 năm kinh nghiệm phân tích dữ liệu, Machine Learning và BI cho doanh nghiệp.' },
    { email: 'vo.ha@programmize.local', username: 'instructor05', fullName: 'Võ Thu Hà', bio: 'Mobile Developer & Product Designer, từng phát hành nhiều ứng dụng Flutter/React Native và thiết kế hệ thống UI/UX.' },
  ];
  const insId: Record<string, number> = {};
  for (const d of newInstructors) {
    const u = await prisma.user.upsert({
      where: { username: d.username },
      update: {},
      create: {
        ...d,
        passwordHash: await bcrypt.hash('Instructor@12345', 12),
        roleId: instructorRole.id,
        emailVerified: true,
      },
    });
    insId[d.username] = u.id;
  }
  for (const username of ['instructor02', 'instructor03']) {
    const u = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (u) insId[username] = u.id;
  }

  // 3. Khóa học mới
  const courseIdBySlug: Record<string, number> = {};
  for (const [slug, title] of Object.entries(EXISTING_SLUG_TITLE)) {
    const c = await prisma.course.findFirst({ where: { title }, select: { id: true } });
    if (c) courseIdBySlug[slug] = c.id;
  }

  let createdCourses = 0;
  for (const c of COURSES) {
    let course = await prisma.course.findFirst({ where: { title: c.title }, select: { id: true } });
    if (!course) {
      course = await prisma.course.create({
        data: {
          title: c.title,
          description: c.description,
          objectives: c.objectives,
          durationHours: c.hours,
          price: c.price,
          salePrice: c.salePrice,
          isFeatured: Boolean(c.featured),
          categoryId: await catId(c.category),
          instructorId: insId[c.instructor],
          chapters: {
            create: c.chapters.map((ch, ci) => ({
              title: ch.title,
              position: ci + 1,
              status: 'PUBLISHED' as const,
              lessons: {
                create: ch.lessons.map((lt, li) => ({
                  title: lt,
                  type: 'VIDEO' as const,
                  resourceUrl: `https://example.com/${c.slug}-${ci + 1}-${li + 1}`,
                  durationMin: 8 + ((li * 5 + ci * 3) % 14),
                  position: li + 1,
                  isPreview: ci === 0 && li === 0,
                  status: 'PUBLISHED' as const,
                })),
              },
              quizzes: ch.quiz
                ? {
                    create: {
                      title: ch.quiz.title,
                      instructions: 'Chọn đáp án đúng nhất cho mỗi câu hỏi.',
                      status: 'PUBLISHED' as const,
                      questions: {
                        create: ch.quiz.qs.map(([content, right, w1, w2, w3], qi) => ({
                          content,
                          position: qi + 1,
                          answers: {
                            create: [
                              { content: right, isCorrect: true },
                              { content: w1 },
                              { content: w2 },
                              { content: w3 },
                            ],
                          },
                        })),
                      },
                    },
                  }
                : undefined,
            })),
          },
        },
        select: { id: true },
      });
      createdCourses += 1;
    }
    courseIdBySlug[c.slug] = course.id;
  }

  // 4. Lớp học mới
  let createdClasses = 0;
  for (const k of CLASSES) {
    if (await prisma.class.findFirst({ where: { title: k.title } })) continue;
    const courseIds = k.courses.map((s) => courseIdBySlug[s]).filter(Boolean);
    await prisma.class.create({
      data: {
        title: k.title,
        description: k.description,
        objectives: k.objectives,
        assessment: k.assessment,
        schedule: k.schedule,
        totalHours: k.totalHours,
        price: k.price,
        salePrice: k.salePrice,
        startDate: new Date(k.startDate),
        endDate: new Date(k.endDate),
        categoryId: await catId(k.category),
        instructorId: insId[k.instructor],
        syllabus: { create: k.syllabus.map((objective, i) => ({ sessionNo: i + 1, objective })) },
        courses: { create: courseIds.map((courseId) => ({ courseId })) },
      },
    });
    createdClasses += 1;
  }

  // 5. Một vài đăng ký mẫu để các bảng thống kê có số liệu
  const stu = async (username: string) =>
    (await prisma.user.findUnique({ where: { username }, select: { id: true } }))?.id;
  const plan: [string, string][] = [
    ['student01', 'py-data'], ['student01', 'js-es6'],
    ['student02', 'flutter'], ['student03', 'figma-uiux'],
    ['student04', 'ml-basic'], ['student05', 'linux-shell'],
  ];
  for (const [username, slug] of plan) {
    const userId = await stu(username);
    const courseId = courseIdBySlug[slug];
    if (!userId || !courseId) continue;
    if (await prisma.enrollment.findFirst({ where: { userId, courseId } })) continue;
    const course = await prisma.course.findUniqueOrThrow({ where: { id: courseId }, select: { price: true, salePrice: true } });
    const paid = Number(course.salePrice ?? course.price);
    await prisma.enrollment.create({
      data: {
        userId, courseId, pricePaid: paid, status: 'ACTIVE',
        payment: {
          create: {
            method: 'QR', amount: paid, status: 'SUCCESS',
            txnRef: `SEED-X-${userId}-${courseId}-${Date.now()}`,
            gatewayTxnNo: `GWX${userId}${courseId}`, paidAt: new Date(),
          },
        },
      },
    });
  }

  const daClass = await prisma.class.findFirst({ where: { title: 'Lớp Data Analyst với Python K01' } });
  const daStudent = await stu('student04');
  if (daClass && daStudent && !(await prisma.classStudent.findFirst({ where: { classId: daClass.id, userId: daStudent } }))) {
    const paid = Number(daClass.salePrice ?? daClass.price);
    await prisma.enrollment.create({
      data: {
        userId: daStudent, classId: daClass.id, pricePaid: paid, status: 'ACTIVE',
        payment: {
          create: {
            method: 'QR', amount: paid, status: 'SUCCESS',
            txnRef: `SEED-XC-${daStudent}-${daClass.id}-${Date.now()}`,
            gatewayTxnNo: `GWXC${daStudent}${daClass.id}`, paidAt: new Date(),
          },
        },
      },
    });
    await prisma.classStudent.create({ data: { classId: daClass.id, userId: daStudent, status: 'ACTIVE' } });
  }

  console.log(`✅ Seed bổ sung hoàn tất: +${createdCourses} khóa học, +${createdClasses} lớp học, 3 danh mục & 2 giảng viên mới (nếu chưa có).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
