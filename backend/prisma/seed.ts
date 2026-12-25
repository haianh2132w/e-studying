import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  //1. Roles
  for (const name of ['STUDENT', 'INSTRUCTOR', 'ADMIN']) {
    await prisma.setting.upsert({
      where: { type_name: { type: 'ROLE', name } },
      update: {},
      create: { type: 'ROLE', name },
    });
  }

  //2. Categories
  for (const name of ['Backend', 'Frontend', 'Database', 'DevOps']) {
    await prisma.setting.upsert({
      where: { type_name: { type: 'CATEGORY', name } },
      update: {},
      create: { type: 'CATEGORY', name },
    });
  }

  const cat = async (name: string) =>
    (await prisma.setting.findFirstOrThrow({ where: { type: 'CATEGORY', name } })).id;

  //3. Admin
  const adminRole = await prisma.setting.findFirstOrThrow({ where: { type: 'ROLE', name: 'ADMIN' } });
  await prisma.user.upsert({
    where: { email: 'admin@programmize.local' },
    update: {},
    create: {
      email: 'admin@programmize.local',
      username: 'admin',
      fullName: 'System Admin',
      passwordHash: await bcrypt.hash('Admin@12345', 12),
      roleId: adminRole.id,
      emailVerified: true,
    },
  });

  //4. Instructors
  const instructorRole = await prisma.setting.findFirstOrThrow({ where: { type: 'ROLE', name: 'INSTRUCTOR' } });

  const instructorData = [
    {
      email: 'nguyen.giang@programmize.local',
      username: 'instructor01',
      fullName: 'Nguyễn Văn Giảng',
      bio: 'Senior Backend Engineer với 8 năm kinh nghiệm, chuyên NestJS, Node.js và hệ thống phân tán.',
      password: 'Instructor@12345',
    },
    {
      email: 'tran.linh@programmize.local',
      username: 'instructor02',
      fullName: 'Trần Thị Linh',
      bio: 'Frontend Lead tại công ty product, có 6 năm kinh nghiệm React, Next.js và UI/UX.',
      password: 'Instructor@12345',
    },
    {
      email: 'le.minh@programmize.local',
      username: 'instructor03',
      fullName: 'Lê Minh Tuấn',
      bio: 'DevOps & Cloud Engineer, chuyên Docker, Kubernetes và CI/CD pipelines trên AWS/GCP.',
      password: 'Instructor@12345',
    },
  ];

  const instructors: Record<string, { id: number }> = {};
  for (const d of instructorData) {
    const u = await prisma.user.upsert({
      where: { username: d.username },
      update: { email: d.email, fullName: d.fullName, bio: d.bio },
      create: {
        email: d.email,
        username: d.username,
        fullName: d.fullName,
        bio: d.bio,
        passwordHash: await bcrypt.hash(d.password, 12),
        roleId: instructorRole.id,
        emailVerified: true,
      },
    });
    instructors[d.username] = { id: u.id };
  }

  const ins1 = instructors['instructor01'].id; // Backend
  const ins2 = instructors['instructor02'].id; // Frontend
  const ins3 = instructors['instructor03'].id; // DevOps / DB

  // 5. Courses (kèm chapter, lesson, quiz)
  type CourseSpec = {
    title: string;
    description: string;
    objectives: string;
    durationHours: number;
    price: number;
    salePrice?: number;
    isFeatured: boolean;
    categoryId: number;
    instructorId: number;
    chapters: ChapterSpec[];
  };

  type ChapterSpec = {
    title: string;
    position: number;
    status: 'PUBLISHED' | 'DRAFT';
    lessons: LessonSpec[];
    quiz?: QuizSpec;
  };

  type LessonSpec = {
    title: string;
    type: 'VIDEO' | 'DOCUMENT' | 'LINK';
    resourceUrl: string;
    durationMin: number;
    position: number;
    isPreview?: boolean;
    status: 'PUBLISHED' | 'DRAFT';
  };

  type QuizSpec = {
    title: string;
    instructions: string;
    status: 'PUBLISHED' | 'DRAFT';
    questions: QuestionSpec[];
  };

  type QuestionSpec = {
    content: string;
    position: number;
    answers: { content: string; isCorrect?: boolean }[];
  };

  const courses: CourseSpec[] = [
    //Course 1: NestJS 
    {
      title: 'NestJS từ cơ bản đến nâng cao',
      description: 'Xây dựng REST API hoàn chỉnh với NestJS, Prisma và MySQL.',
      objectives: 'Hiểu kiến trúc module, xây dựng API có xác thực và phân quyền.',
      durationHours: 20,
      price: 500000,
      salePrice: 399000,
      isFeatured: true,
      categoryId: await cat('Backend'),
      instructorId: ins1,
      chapters: [
        {
          title: 'Giới thiệu NestJS',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Tổng quan khóa học', type: 'VIDEO', resourceUrl: 'https://example.com/nest-1-1', durationMin: 8, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Cài đặt Node.js và NestJS CLI', type: 'VIDEO', resourceUrl: 'https://example.com/nest-1-2', durationMin: 12, position: 2, status: 'PUBLISHED' },
            { title: 'Module, Controller, Service', type: 'VIDEO', resourceUrl: 'https://example.com/nest-1-3', durationMin: 20, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Giới thiệu NestJS',
            instructions: 'Chọn đáp án đúng nhất cho mỗi câu hỏi.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'NestJS được xây dựng dựa trên nền tảng nào?',
                position: 1,
                answers: [
                  { content: 'Express.js / Fastify', isCorrect: true },
                  { content: 'Django' },
                  { content: 'Spring Boot' },
                  { content: 'Laravel' },
                ],
              },
              {
                content: 'Decorator nào dùng để đánh dấu một class là Controller trong NestJS?',
                position: 2,
                answers: [
                  { content: '@Controller()', isCorrect: true },
                  { content: '@Service()' },
                  { content: '@Route()' },
                  { content: '@Handler()' },
                ],
              },
              {
                content: 'Lệnh nào dùng để tạo project NestJS mới?',
                position: 3,
                answers: [
                  { content: 'nest new <project-name>', isCorrect: true },
                  { content: 'npx create-nest-app' },
                  { content: 'npm init nest' },
                  { content: 'nest create app' },
                ],
              },
            ],
          },
        },
        {
          title: 'Kết nối Database với Prisma',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Cài đặt Prisma và cấu hình schema', type: 'VIDEO', resourceUrl: 'https://example.com/nest-2-1', durationMin: 18, position: 1, status: 'PUBLISHED' },
            { title: 'Migration và Prisma Client', type: 'VIDEO', resourceUrl: 'https://example.com/nest-2-2', durationMin: 15, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Prisma ORM',
            instructions: 'Trả lời các câu hỏi về Prisma.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'File nào dùng để định nghĩa schema trong Prisma?',
                position: 1,
                answers: [
                  { content: 'schema.prisma', isCorrect: true },
                  { content: 'prisma.json' },
                  { content: 'database.yml' },
                  { content: 'models.ts' },
                ],
              },
              {
                content: 'Lệnh nào tạo migration mới trong Prisma?',
                position: 2,
                answers: [
                  { content: 'npx prisma migrate dev', isCorrect: true },
                  { content: 'npx prisma push' },
                  { content: 'npx prisma generate' },
                  { content: 'npx prisma sync' },
                ],
              },
            ],
          },
        },
        {
          title: 'Nội dung nháp',
          position: 3,
          status: 'DRAFT',
          lessons: [
            { title: 'Bài đang soạn thảo', type: 'VIDEO', resourceUrl: 'https://example.com/draft', durationMin: 5, position: 1, status: 'DRAFT' },
          ],
        },
      ],
    },

    // ── Course 2: React ───────────────────────────────────────────────────────
    {
      title: 'React cho người mới bắt đầu',
      description: 'Làm quen component, state và hook qua các ví dụ thực tế.',
      objectives: 'Tự dựng được một ứng dụng React nhỏ hoàn chỉnh.',
      durationHours: 12,
      price: 0,
      isFeatured: true,
      categoryId: await cat('Frontend'),
      instructorId: ins2,
      chapters: [
        {
          title: 'Làm quen với React',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'React là gì? Tại sao dùng React?', type: 'VIDEO', resourceUrl: 'https://example.com/react-1-1', durationMin: 10, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'JSX và Component đầu tiên', type: 'VIDEO', resourceUrl: 'https://example.com/react-1-2', durationMin: 15, position: 2, status: 'PUBLISHED' },
            { title: 'Props và State cơ bản', type: 'VIDEO', resourceUrl: 'https://example.com/react-1-3', durationMin: 18, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Nền tảng React',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'React là gì?',
                position: 1,
                answers: [
                  { content: 'Thư viện JavaScript để xây dựng giao diện người dùng', isCorrect: true },
                  { content: 'Hệ quản trị cơ sở dữ liệu' },
                  { content: 'Một ngôn ngữ lập trình mới' },
                  { content: 'Framework backend' },
                ],
              },
              {
                content: 'JSX là gì trong React?',
                position: 2,
                answers: [
                  { content: 'Cú pháp mở rộng cho phép viết HTML trong JavaScript', isCorrect: true },
                  { content: 'Một ngôn ngữ lập trình' },
                  { content: 'Một thư viện CSS' },
                  { content: 'Công cụ build' },
                ],
              },
              {
                content: 'Hook nào dùng để quản lý state trong function component?',
                position: 3,
                answers: [
                  { content: 'useState', isCorrect: true },
                  { content: 'useData' },
                  { content: 'useVariable' },
                  { content: 'useStore' },
                ],
              },
            ],
          },
        },
        {
          title: 'Hooks và Side Effects',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'useEffect và vòng đời component', type: 'VIDEO', resourceUrl: 'https://example.com/react-2-1', durationMin: 20, position: 1, status: 'PUBLISHED' },
            { title: 'useContext và quản lý state toàn cục', type: 'VIDEO', resourceUrl: 'https://example.com/react-2-2', durationMin: 22, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: React Hooks',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'useEffect với dependency array rỗng [] chạy khi nào?',
                position: 1,
                answers: [
                  { content: 'Chỉ chạy một lần sau lần render đầu tiên', isCorrect: true },
                  { content: 'Chạy mỗi khi component re-render' },
                  { content: 'Không bao giờ chạy' },
                  { content: 'Chạy khi component unmount' },
                ],
              },
              {
                content: 'Hook nào được dùng để tránh tính toán nặng mỗi lần render?',
                position: 2,
                answers: [
                  { content: 'useMemo', isCorrect: true },
                  { content: 'useEffect' },
                  { content: 'useRef' },
                  { content: 'useState' },
                ],
              },
            ],
          },
        },
      ],
    },

    // ── Course 3: MySQL ───────────────────────────────────────────────────────
    {
      title: 'MySQL và thiết kế cơ sở dữ liệu',
      description: 'Từ chuẩn hóa dữ liệu đến tối ưu truy vấn với index.',
      objectives: 'Thiết kế được lược đồ 3NF và viết truy vấn hiệu quả.',
      durationHours: 15,
      price: 300000,
      isFeatured: false,
      categoryId: await cat('Database'),
      instructorId: ins3,
      chapters: [
        {
          title: 'Nền tảng SQL',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Giới thiệu về cơ sở dữ liệu quan hệ', type: 'VIDEO', resourceUrl: 'https://example.com/mysql-1-1', durationMin: 12, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Câu lệnh SELECT, WHERE, ORDER BY', type: 'VIDEO', resourceUrl: 'https://example.com/mysql-1-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
            { title: 'JOIN: INNER, LEFT, RIGHT', type: 'VIDEO', resourceUrl: 'https://example.com/mysql-1-3', durationMin: 25, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: SQL cơ bản',
            instructions: 'Chọn câu trả lời đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Câu lệnh nào dùng để lấy dữ liệu từ bảng?',
                position: 1,
                answers: [
                  { content: 'SELECT', isCorrect: true },
                  { content: 'GET' },
                  { content: 'FETCH' },
                  { content: 'RETRIEVE' },
                ],
              },
              {
                content: 'INNER JOIN trả về gì?',
                position: 2,
                answers: [
                  { content: 'Các hàng có giá trị khớp ở cả hai bảng', isCorrect: true },
                  { content: 'Tất cả hàng của bảng bên trái' },
                  { content: 'Tất cả hàng của bảng bên phải' },
                  { content: 'Tất cả hàng của cả hai bảng' },
                ],
              },
              {
                content: 'Index trong MySQL có tác dụng gì?',
                position: 3,
                answers: [
                  { content: 'Tăng tốc độ truy vấn', isCorrect: true },
                  { content: 'Giảm dung lượng lưu trữ' },
                  { content: 'Mã hóa dữ liệu' },
                  { content: 'Tạo backup tự động' },
                ],
              },
            ],
          },
        },
        {
          title: 'Thiết kế Schema chuẩn hóa',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Chuẩn hóa 1NF, 2NF, 3NF', type: 'VIDEO', resourceUrl: 'https://example.com/mysql-2-1', durationMin: 30, position: 1, status: 'PUBLISHED' },
            { title: 'Foreign Key và Referential Integrity', type: 'VIDEO', resourceUrl: 'https://example.com/mysql-2-2', durationMin: 18, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Thiết kế CSDL',
            instructions: 'Trả lời các câu hỏi về chuẩn hóa.',
            status: 'PUBLISHED',
            questions: [
              {
                content: '3NF yêu cầu bảng phải đạt điều kiện gì?',
                position: 1,
                answers: [
                  { content: 'Đã đạt 2NF và không có phụ thuộc bắc cầu', isCorrect: true },
                  { content: 'Chỉ cần có Primary Key' },
                  { content: 'Không được có NULL' },
                  { content: 'Tất cả cột phải là số' },
                ],
              },
            ],
          },
        },
      ],
    },

    // ── Course 4: TypeScript ──────────────────────────────────────────────────
    {
      title: 'TypeScript nâng cao cho lập trình viên',
      description: 'Nắm vững hệ thống kiểu, generic, decorator và các pattern TypeScript trong dự án thực tế.',
      objectives: 'Viết code TypeScript chặt chẽ, dùng generic linh hoạt và tích hợp decorator vào framework.',
      durationHours: 18,
      price: 450000,
      salePrice: 349000,
      isFeatured: true,
      categoryId: await cat('Backend'),
      instructorId: ins1,
      chapters: [
        {
          title: 'Type System chuyên sâu',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Union, Intersection và Literal Types', type: 'VIDEO', resourceUrl: 'https://example.com/ts-1-1', durationMin: 15, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Generic Functions và Constraints', type: 'VIDEO', resourceUrl: 'https://example.com/ts-1-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
            { title: 'Conditional Types và Mapped Types', type: 'VIDEO', resourceUrl: 'https://example.com/ts-1-3', durationMin: 25, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: TypeScript Type System',
            instructions: 'Chọn câu trả lời đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'TypeScript là gì?',
                position: 1,
                answers: [
                  { content: 'Superset của JavaScript với hệ thống kiểu tĩnh', isCorrect: true },
                  { content: 'Ngôn ngữ lập trình độc lập' },
                  { content: 'Framework JavaScript' },
                  { content: 'Thư viện UI' },
                ],
              },
              {
                content: 'Keyword nào dùng để định nghĩa kiểu tùy chỉnh trong TypeScript?',
                position: 2,
                answers: [
                  { content: 'type hoặc interface', isCorrect: true },
                  { content: 'class' },
                  { content: 'struct' },
                  { content: 'define' },
                ],
              },
              {
                content: 'Generic <T> trong TypeScript có tác dụng gì?',
                position: 3,
                answers: [
                  { content: 'Cho phép viết code linh hoạt dùng được với nhiều kiểu dữ liệu', isCorrect: true },
                  { content: 'Chỉ hoạt động với kiểu number' },
                  { content: 'Thay thế cho any' },
                  { content: 'Tạo ra kiểu union' },
                ],
              },
            ],
          },
        },
        {
          title: 'Decorator và Metadata',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Class Decorator và Method Decorator', type: 'VIDEO', resourceUrl: 'https://example.com/ts-2-1', durationMin: 22, position: 1, status: 'PUBLISHED' },
            { title: 'Reflect Metadata và DI pattern', type: 'VIDEO', resourceUrl: 'https://example.com/ts-2-2', durationMin: 25, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Decorator',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Decorator trong TypeScript là gì?',
                position: 1,
                answers: [
                  { content: 'Hàm đặc biệt dùng để gắn thêm metadata hoặc hành vi cho class/method', isCorrect: true },
                  { content: 'Một kiểu dữ liệu' },
                  { content: 'Vòng lặp đặc biệt' },
                  { content: 'Cú pháp import module' },
                ],
              },
            ],
          },
        },
      ],
    },

    // ── Course 5: Docker & Kubernetes ─────────────────────────────────────────
    {
      title: 'Docker và Kubernetes cơ bản',
      description: 'Container hóa ứng dụng với Docker, triển khai và quản lý với Kubernetes trên môi trường thực tế.',
      objectives: 'Tự đóng gói ứng dụng thành container, viết docker-compose và deploy lên Kubernetes cluster.',
      durationHours: 22,
      price: 599000,
      salePrice: 499000,
      isFeatured: false,
      categoryId: await cat('DevOps'),
      instructorId: ins3,
      chapters: [
        {
          title: 'Docker cơ bản',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Container vs Virtual Machine', type: 'VIDEO', resourceUrl: 'https://example.com/docker-1-1', durationMin: 12, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Viết Dockerfile và build image', type: 'VIDEO', resourceUrl: 'https://example.com/docker-1-2', durationMin: 25, position: 2, status: 'PUBLISHED' },
            { title: 'Docker Compose cho môi trường dev', type: 'VIDEO', resourceUrl: 'https://example.com/docker-1-3', durationMin: 20, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Docker cơ bản',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Docker Image khác Docker Container ở điểm nào?',
                position: 1,
                answers: [
                  { content: 'Image là template tĩnh, Container là instance đang chạy từ image', isCorrect: true },
                  { content: 'Image chạy được, Container thì không' },
                  { content: 'Chúng hoàn toàn giống nhau' },
                  { content: 'Container lớn hơn Image' },
                ],
              },
              {
                content: 'Lệnh nào dùng để build Docker image từ Dockerfile?',
                position: 2,
                answers: [
                  { content: 'docker build -t <name> .', isCorrect: true },
                  { content: 'docker create <name>' },
                  { content: 'docker run <name>' },
                  { content: 'docker compile <name>' },
                ],
              },
              {
                content: 'File docker-compose.yml dùng để làm gì?',
                position: 3,
                answers: [
                  { content: 'Định nghĩa và chạy nhiều container cùng lúc', isCorrect: true },
                  { content: 'Build một image duy nhất' },
                  { content: 'Upload image lên Docker Hub' },
                  { content: 'Giám sát container' },
                ],
              },
            ],
          },
        },
        {
          title: 'Kubernetes Essentials',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Kiến trúc Kubernetes: Pod, Node, Cluster', type: 'VIDEO', resourceUrl: 'https://example.com/k8s-2-1', durationMin: 20, position: 1, status: 'PUBLISHED' },
            { title: 'Deployment và Service', type: 'VIDEO', resourceUrl: 'https://example.com/k8s-2-2', durationMin: 28, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Kubernetes',
            instructions: 'Trả lời câu hỏi về Kubernetes.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Pod trong Kubernetes là gì?',
                position: 1,
                answers: [
                  { content: 'Đơn vị nhỏ nhất trong Kubernetes, chứa một hoặc nhiều container', isCorrect: true },
                  { content: 'Một máy chủ vật lý' },
                  { content: 'Một Docker image' },
                  { content: 'Một mạng ảo' },
                ],
              },
              {
                content: 'Kubernetes Service dùng để làm gì?',
                position: 2,
                answers: [
                  { content: 'Expose và load balance traffic đến các Pod', isCorrect: true },
                  { content: 'Lưu trữ dữ liệu' },
                  { content: 'Build Docker image' },
                  { content: 'Giám sát tài nguyên' },
                ],
              },
            ],
          },
        },
      ],
    },

    // ── Course 6: Next.js ─────────────────────────────────────────────────────
    {
      title: 'Next.js Full-stack từ A đến Z',
      description: 'Xây dựng ứng dụng full-stack với Next.js 14, App Router, Server Actions và Tailwind CSS.',
      objectives: 'Deploy được ứng dụng web hoàn chỉnh có SSR, SSG và tích hợp database.',
      durationHours: 25,
      price: 650000,
      salePrice: 499000,
      isFeatured: true,
      categoryId: await cat('Frontend'),
      instructorId: ins2,
      chapters: [
        {
          title: 'App Router và Routing',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'File-based Routing trong Next.js 14', type: 'VIDEO', resourceUrl: 'https://example.com/next-1-1', durationMin: 15, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Layout, Loading và Error Boundaries', type: 'VIDEO', resourceUrl: 'https://example.com/next-1-2', durationMin: 18, position: 2, status: 'PUBLISHED' },
            { title: 'Dynamic Routes và Params', type: 'VIDEO', resourceUrl: 'https://example.com/next-1-3', durationMin: 15, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Next.js Routing',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Trong Next.js App Router, file nào đóng vai trò là trang chính của route?',
                position: 1,
                answers: [
                  { content: 'page.tsx', isCorrect: true },
                  { content: 'index.tsx' },
                  { content: 'route.tsx' },
                  { content: 'main.tsx' },
                ],
              },
              {
                content: 'Server Component trong Next.js có ưu điểm gì?',
                position: 2,
                answers: [
                  { content: 'Render phía server, giảm JavaScript bundle gửi về client', isCorrect: true },
                  { content: 'Chỉ chạy được ở client' },
                  { content: 'Không thể fetch data' },
                  { content: 'Luôn cần dùng useState' },
                ],
              },
              {
                content: 'Server Actions trong Next.js dùng để làm gì?',
                position: 3,
                answers: [
                  { content: 'Xử lý form và mutation dữ liệu trực tiếp từ Server Component', isCorrect: true },
                  { content: 'Style CSS' },
                  { content: 'Routing' },
                  { content: 'Quản lý state' },
                ],
              },
            ],
          },
        },
        {
          title: 'Data Fetching và Caching',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'SSR, SSG và ISR', type: 'VIDEO', resourceUrl: 'https://example.com/next-2-1', durationMin: 22, position: 1, status: 'PUBLISHED' },
            { title: 'Tích hợp Prisma với Next.js', type: 'VIDEO', resourceUrl: 'https://example.com/next-2-2', durationMin: 28, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Data Fetching',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'SSG (Static Site Generation) là gì?',
                position: 1,
                answers: [
                  { content: 'Trang được build sẵn tại thời điểm deploy', isCorrect: true },
                  { content: 'Trang render lại mỗi request' },
                  { content: 'Trang chỉ render ở client' },
                  { content: 'Trang không có data' },
                ],
              },
            ],
          },
        },
      ],
    },

    // ── Course 7: PostgreSQL ──────────────────────────────────────────────────
    {
      title: 'PostgreSQL nâng cao',
      description: 'Khai thác sức mạnh của PostgreSQL: window function, CTE, partition, full-text search và JSON.',
      objectives: 'Tối ưu truy vấn phức tạp và sử dụng thành thạo các tính năng nâng cao của PostgreSQL.',
      durationHours: 16,
      price: 350000,
      isFeatured: false,
      categoryId: await cat('Database'),
      instructorId: ins3,
      chapters: [
        {
          title: 'Window Functions và CTE',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Common Table Expressions (WITH)', type: 'VIDEO', resourceUrl: 'https://example.com/pg-1-1', durationMin: 20, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'ROW_NUMBER, RANK, DENSE_RANK', type: 'VIDEO', resourceUrl: 'https://example.com/pg-1-2', durationMin: 25, position: 2, status: 'PUBLISHED' },
            { title: 'LAG, LEAD và phân tích dữ liệu chuỗi thời gian', type: 'VIDEO', resourceUrl: 'https://example.com/pg-1-3', durationMin: 22, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Window Functions',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Window Function khác Aggregate Function ở điểm gì?',
                position: 1,
                answers: [
                  { content: 'Window Function không gộp các hàng lại, vẫn trả về từng hàng riêng lẻ', isCorrect: true },
                  { content: 'Window Function nhanh hơn Aggregate Function' },
                  { content: 'Chúng hoàn toàn giống nhau' },
                  { content: 'Window Function chỉ dùng được với MySQL' },
                ],
              },
              {
                content: 'Mệnh đề nào bắt buộc khi dùng Window Function?',
                position: 2,
                answers: [
                  { content: 'OVER()', isCorrect: true },
                  { content: 'GROUP BY' },
                  { content: 'HAVING' },
                  { content: 'PARTITION' },
                ],
              },
              {
                content: 'CTE (Common Table Expression) được khai báo bằng từ khóa nào?',
                position: 3,
                answers: [
                  { content: 'WITH', isCorrect: true },
                  { content: 'DEFINE' },
                  { content: 'DECLARE' },
                  { content: 'CREATE TEMP' },
                ],
              },
            ],
          },
        },
        {
          title: 'Full-text Search và JSON',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Full-text Search với tsvector và tsquery', type: 'VIDEO', resourceUrl: 'https://example.com/pg-2-1', durationMin: 28, position: 1, status: 'PUBLISHED' },
            { title: 'Làm việc với kiểu dữ liệu JSON/JSONB', type: 'VIDEO', resourceUrl: 'https://example.com/pg-2-2', durationMin: 24, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: PostgreSQL nâng cao',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'JSONB khác JSON trong PostgreSQL ở điểm nào?',
                position: 1,
                answers: [
                  { content: 'JSONB lưu dạng binary, hỗ trợ index và truy vấn nhanh hơn', isCorrect: true },
                  { content: 'JSON nhanh hơn JSONB' },
                  { content: 'Chúng hoàn toàn giống nhau' },
                  { content: 'JSONB không hỗ trợ nested object' },
                ],
              },
            ],
          },
        },
      ],
    },
<<<<<<< HEAD

    // ── Course 8: Node.js & Express REST API ──────────────────────────────────
    {
      title: 'Node.js và Express REST API thực chiến',
      description: 'Xây dựng RESTful API chuẩn sản xuất với Express, Middleware, JWT, Rate Limiting và xử lý lỗi tập trung.',
      objectives: 'Tự thiết kế, bảo mật và triển khai API backend với Node.js & Express.',
      durationHours: 18,
      price: 450000,
      salePrice: 350000,
      isFeatured: true,
      categoryId: await cat('Backend'),
      instructorId: ins1,
      chapters: [
        {
          title: 'Kiến trúc Express & Middleware',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Event Loop và Non-blocking I/O trong Node.js', type: 'VIDEO', resourceUrl: 'https://example.com/node-1-1', durationMin: 15, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Routing, Controller và Error Handling Middleware', type: 'VIDEO', resourceUrl: 'https://example.com/node-1-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
            { title: 'Validate dữ liệu request với Zod/Joi', type: 'VIDEO', resourceUrl: 'https://example.com/node-1-3', durationMin: 18, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Express & Middleware',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Hàm nào trong Express middleware dùng để chuyển điều khiển sang middleware tiếp theo?',
                position: 1,
                answers: [
                  { content: 'next()', isCorrect: true },
                  { content: 'continue()' },
                  { content: 'forward()' },
                  { content: 'pass()' },
                ],
              },
              {
                content: 'Error-handling middleware trong Express nhận bao nhiêu tham số?',
                position: 2,
                answers: [
                  { content: '4 tham số (err, req, res, next)', isCorrect: true },
                  { content: '2 tham số (err, res)' },
                  { content: '3 tham số (req, res, next)' },
                  { content: '1 tham số (err)' },
                ],
              },
            ],
          },
        },
        {
          title: 'Xác thực & Bảo mật API',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'JWT Access & Refresh Token với HttpOnly Cookie', type: 'VIDEO', resourceUrl: 'https://example.com/node-2-1', durationMin: 24, position: 1, status: 'PUBLISHED' },
            { title: 'CORS, Helmet và Rate Limiting', type: 'VIDEO', resourceUrl: 'https://example.com/node-2-2', durationMin: 16, position: 2, status: 'PUBLISHED' },
          ],
        },
      ],
    },

    // ── Course 9: Tailwind CSS & UI Hiện Đại ──────────────────────────────────
    {
      title: 'Tailwind CSS và Thiết kế UI Hiện đại',
      description: 'Làm chủ Utility-First CSS, Flexbox, Grid, Dark Mode và xây dựng Design System responsive chuyên nghiệp.',
      objectives: 'Thiết kế nhanh giao diện web đẹp, chuẩn responsive trên mọi kích thước màn hình.',
      durationHours: 14,
      price: 350000,
      salePrice: 249000,
      isFeatured: false,
      categoryId: await cat('Frontend'),
      instructorId: ins2,
      chapters: [
        {
          title: 'Tư duy Utility-First & Layout',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Cài đặt Tailwind CSS và cấu hình Theme', type: 'VIDEO', resourceUrl: 'https://example.com/tw-1-1', durationMin: 12, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Flexbox và CSS Grid trong Tailwind', type: 'VIDEO', resourceUrl: 'https://example.com/tw-1-2', durationMin: 22, position: 2, status: 'PUBLISHED' },
            { title: 'Responsive Breakpoints (sm, md, lg, xl)', type: 'VIDEO', resourceUrl: 'https://example.com/tw-1-3', durationMin: 18, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Tailwind CSS cơ bản',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Tailwind CSS áp dụng chiến lược responsive theo hướng nào?',
                position: 1,
                answers: [
                  { content: 'Mobile-first (mặc định cho mobile, dùng md:/lg: cho màn lớn hơn)', isCorrect: true },
                  { content: 'Desktop-first' },
                  { content: 'Chỉ hỗ trợ màn hình laptop' },
                  { content: 'Không hỗ trợ media query' },
                ],
              },
            ],
          },
        },
        {
          title: 'Dark Mode & Component tái sử dụng',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Thiết kế Dark Mode với CSS Variables', type: 'VIDEO', resourceUrl: 'https://example.com/tw-2-1', durationMin: 18, position: 1, status: 'PUBLISHED' },
            { title: 'Animation, Transition và Micro-interactions', type: 'VIDEO', resourceUrl: 'https://example.com/tw-2-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
          ],
        },
      ],
    },

    // ── Course 10: Git, GitHub Actions & CI/CD ────────────────────────────────
    {
      title: 'Git, GitHub Actions và CI/CD thực chiến',
      description: 'Quy trình làm việc nhóm chuyên nghiệp với Git Flow, Pull Request, tự động test và deploy với GitHub Actions.',
      objectives: 'Thành thạo xử lý xung đột Git và tự dựng pipeline CI/CD cho ứng dụng Full-stack.',
      durationHours: 16,
      price: 400000,
      salePrice: 299000,
      isFeatured: false,
      categoryId: await cat('DevOps'),
      instructorId: ins3,
      chapters: [
        {
          title: 'Git nâng cao & Quy trình nhóm',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Branching, Merge vs Rebase và Cherry-pick', type: 'VIDEO', resourceUrl: 'https://example.com/git-1-1', durationMin: 18, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Code Review, Pull Request và xử lý Merge Conflict', type: 'VIDEO', resourceUrl: 'https://example.com/git-1-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Git & CI/CD',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'File workflow của GitHub Actions được đặt trong thư mục nào?',
                position: 1,
                answers: [
                  { content: '.github/workflows/', isCorrect: true },
                  { content: '.git/actions/' },
                  { content: 'ci/github/' },
                  { content: 'workflows/' },
                ],
              },
            ],
          },
        },
        {
          title: 'Tự động hóa với GitHub Actions',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Viết workflow chạy Lint, Test và Build tự động', type: 'VIDEO', resourceUrl: 'https://example.com/git-2-1', durationMin: 22, position: 1, status: 'PUBLISHED' },
            { title: 'Build Docker Image và Deploy tự động lên VPS', type: 'VIDEO', resourceUrl: 'https://example.com/git-2-2', durationMin: 25, position: 2, status: 'PUBLISHED' },
          ],
        },
      ],
    },

    // ── Course 11: Bảo mật Ứng dụng Web (OWASP Top 10) ────────────────────────
    {
      title: 'Bảo mật Ứng dụng Web thực chiến (OWASP Top 10)',
      description: 'Hiểu bản chất và cách phòng chống SQL Injection, XSS, CSRF, Broken Access Control, SSRF và lỗi xác thực.',
      objectives: 'Kiểm tra lỗ hổng và gia cố bảo mật toàn diện cho ứng dụng Frontend & Backend.',
      durationHours: 20,
      price: 600000,
      salePrice: 449000,
      isFeatured: true,
      categoryId: await cat('Backend'),
      instructorId: ins1,
      chapters: [
        {
          title: 'Injection, XSS và CSRF',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'SQL Injection và Parameterized Queries', type: 'VIDEO', resourceUrl: 'https://example.com/sec-1-1', durationMin: 18, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Stored/Reflected XSS và HTML Sanitization', type: 'VIDEO', resourceUrl: 'https://example.com/sec-1-2', durationMin: 22, position: 2, status: 'PUBLISHED' },
            { title: 'CSRF và Double-Submit Cookie Pattern', type: 'VIDEO', resourceUrl: 'https://example.com/sec-1-3', durationMin: 20, position: 3, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: OWASP Top 10',
            instructions: 'Chọn đáp án đúng nhất.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Thuộc tính cookie nào ngăn JavaScript đọc trực tiếp JWT token khi có XSS?',
                position: 1,
                answers: [
                  { content: 'HttpOnly', isCorrect: true },
                  { content: 'Public' },
                  { content: 'Max-Age' },
                  { content: 'Domain' },
                ],
              },
              {
                content: 'Cách phòng chống SQL Injection hiệu quả nhất là gì?',
                position: 2,
                answers: [
                  { content: 'Dùng Parameterized Queries / Prepared Statements (ORM)', isCorrect: true },
                  { content: 'Ẩn tên cột trên giao diện' },
                  { content: 'Mã hóa base64 câu lệnh SQL' },
                  { content: 'Chỉ kiểm tra ở phía Frontend' },
                ],
              },
            ],
          },
        },
        {
          title: 'Xác thực, Phân quyền & Upload an toàn',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'RBAC, Ownership Check và chống IDOR', type: 'VIDEO', resourceUrl: 'https://example.com/sec-2-1', durationMin: 24, position: 1, status: 'PUBLISHED' },
            { title: 'Kiểm tra Magic Bytes khi upload file và chống Zip Bomb', type: 'VIDEO', resourceUrl: 'https://example.com/sec-2-2', durationMin: 20, position: 2, status: 'PUBLISHED' },
          ],
        },
      ],
    },

    // ── Course 12: Redis, Caching & Hiệu năng Hệ thống ────────────────────────
    {
      title: 'Redis, Caching và Tối ưu Hiệu năng Hệ thống',
      description: 'Tăng tốc ứng dụng gấp nhiều lần với Redis Cache, Rate Limiter, Pub/Sub và chiến lược Cache Invalidation.',
      objectives: 'Áp dụng thành thạo các cấu trúc dữ liệu Redis và tối ưu tải cho database.',
      durationHours: 15,
      price: 480000,
      salePrice: 379000,
      isFeatured: false,
      categoryId: await cat('Database'),
      instructorId: ins3,
      chapters: [
        {
          title: 'Nền tảng Redis & Chiến lược Cache',
          position: 1,
          status: 'PUBLISHED',
          lessons: [
            { title: 'String, Hash, List, Set và Sorted Set trong Redis', type: 'VIDEO', resourceUrl: 'https://example.com/redis-1-1', durationMin: 18, position: 1, isPreview: true, status: 'PUBLISHED' },
            { title: 'Cache-Aside, Write-Through và TTL', type: 'VIDEO', resourceUrl: 'https://example.com/redis-1-2', durationMin: 22, position: 2, status: 'PUBLISHED' },
          ],
          quiz: {
            title: 'Kiểm tra: Redis & Caching',
            instructions: 'Chọn đáp án đúng.',
            status: 'PUBLISHED',
            questions: [
              {
                content: 'Chiến lược Cache-Aside hoạt động như thế nào khi bị cache miss?',
                position: 1,
                answers: [
                  { content: 'Ứng dụng đọc từ DB, lưu lại vào Redis kèm TTL rồi trả về client', isCorrect: true },
                  { content: 'Trả lỗi 404 ngay lập tức' },
                  { content: 'Xóa toàn bộ Redis' },
                  { content: 'Chỉ ghi vào DB mà không lưu cache' },
                ],
              },
            ],
          },
        },
        {
          title: 'Ứng dụng Redis trong thực tế',
          position: 2,
          status: 'PUBLISHED',
          lessons: [
            { title: 'Xây dựng Distributed Rate Limiter với Redis', type: 'VIDEO', resourceUrl: 'https://example.com/redis-2-1', durationMin: 20, position: 1, status: 'PUBLISHED' },
            { title: 'Message Queue và Pub/Sub cơ bản', type: 'VIDEO', resourceUrl: 'https://example.com/redis-2-2', durationMin: 18, position: 2, status: 'PUBLISHED' },
          ],
        },
      ],
    },
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  ];

  // ─── Tạo course + chapters + lessons + quizzes ───────────────────────────────
  for (const courseSpec of courses) {
    const { chapters, ...courseData } = courseSpec;
    const exists = await prisma.course.findFirst({ where: { title: courseData.title } });
    if (exists) continue;

    await prisma.course.create({
      data: {
        ...courseData,
        chapters: {
          create: chapters.map(({ quiz, lessons, ...chapterData }) => ({
            ...chapterData,
            lessons: { create: lessons },
            quizzes: quiz
              ? {
                  create: {
                    title: quiz.title,
                    instructions: quiz.instructions,
                    status: quiz.status,
                    questions: {
                      create: quiz.questions.map(({ answers, ...q }) => ({
                        ...q,
                        answers: { create: answers },
                      })),
                    },
                  },
                }
              : undefined,
          })),
        },
      },
    });
  }

<<<<<<< HEAD
  // ─── 6. Các lớp học mẫu (kèm khóa học tặng kèm & giáo trình chi tiết) ────────
  const findCourse = async (title: string) =>
    prisma.course.findFirstOrThrow({ where: { title }, select: { id: true } });

  const nestCourse = await findCourse('NestJS từ cơ bản đến nâng cao');
  const reactCourse = await findCourse('React cho người mới bắt đầu');
  const mysqlCourse = await findCourse('MySQL và thiết kế cơ sở dữ liệu');
  const tsCourse = await findCourse('TypeScript nâng cao cho lập trình viên');
  const dockerCourse = await findCourse('Docker và Kubernetes cơ bản');
  const nextCourse = await findCourse('Next.js Full-stack từ A đến Z');
  const pgCourse = await findCourse('PostgreSQL nâng cao');
  const nodeCourse = await findCourse('Node.js và Express REST API thực chiến');
  const twCourse = await findCourse('Tailwind CSS và Thiết kế UI Hiện đại');
  const gitCourse = await findCourse('Git, GitHub Actions và CI/CD thực chiến');
  const secCourse = await findCourse('Bảo mật Ứng dụng Web thực chiến (OWASP Top 10)');
  const redisCourse = await findCourse('Redis, Caching và Tối ưu Hiệu năng Hệ thống');

  const classSpecs = [
    {
      title: 'Lớp NestJS khóa 01',
      description: 'Lớp học trực tiếp, thực hành xây dựng API cùng giảng viên.',
      objectives: 'Hoàn thành một dự án backend hoàn chỉnh sau 2 tháng.',
      assessment: 'Bài tập hàng tuần và dự án cuối khóa.',
      schedule: 'Thứ 3 và thứ 5, 19:00 đến 21:00',
      totalHours: 30,
      price: 1500000,
      salePrice: 1200000,
      startDate: new Date('2026-12-15'),
      endDate: new Date('2027-02-15'),
      categoryId: await cat('Backend'),
      instructorId: ins1,
      syllabus: [
        { sessionNo: 1, objective: 'Làm quen NestJS, module, controller, service.' },
        { sessionNo: 2, objective: 'Kết nối database với Prisma.' },
        { sessionNo: 3, objective: 'Xác thực JWT và phân quyền.' },
      ],
      courseIds: [nestCourse.id, tsCourse.id],
    },
    {
      title: 'Lớp Frontend React & Next.js Thực Chiến K02',
      description: 'Lộ trình từ React cơ bản đến xây dựng ứng dụng Next.js Full-stack và giao diện Tailwind CSS chuẩn sản xuất.',
      objectives: 'Xây dựng và deploy hoàn chỉnh sản phẩm web Frontend hiện đại có SSR, tối ưu SEO và responsive.',
      assessment: '20% Chuyên cần, 30% Mini-projects hàng tuần, 50% Đồ án tốt nghiệp.',
      schedule: 'Thứ 2 và thứ 4, 19:30 đến 21:30',
      totalHours: 36,
      price: 1400000,
      salePrice: 990000,
      startDate: new Date('2027-01-10'),
      endDate: new Date('2027-03-20'),
      categoryId: await cat('Frontend'),
      instructorId: ins2,
      syllabus: [
        { sessionNo: 1, objective: 'Tư duy Component, Hooks và quản lý State trong React.' },
        { sessionNo: 2, objective: 'Thiết kế hệ thống UI Responsive & Dark Mode với Tailwind CSS.' },
        { sessionNo: 3, objective: 'App Router, Server Components và Server Actions trong Next.js.' },
        { sessionNo: 4, objective: 'Tích hợp API thực tế, tối ưu hiệu năng và deploy lên Vercel.' },
      ],
      courseIds: [reactCourse.id, nextCourse.id, twCourse.id],
    },
    {
      title: 'Lớp Backend Node.js & Bảo Mật Web K01',
      description: 'Chuyên sâu thiết kế REST API với Node.js/Express, TypeScript và phòng chống lỗ hổng OWASP Top 10.',
      objectives: 'Thiết kế hệ thống API an toàn, chịu tải tốt và vượt qua kiểm thử bảo mật cơ bản.',
      assessment: '15% Chuyên cần, 35% Lab thực hành bảo mật, 50% Đồ án API cuối khóa.',
      schedule: 'Thứ 3 và thứ 6, 19:30 đến 21:30',
      totalHours: 40,
      price: 1800000,
      salePrice: 1290000,
      startDate: new Date('2027-01-15'),
      endDate: new Date('2027-04-05'),
      categoryId: await cat('Backend'),
      instructorId: ins1,
      syllabus: [
        { sessionNo: 1, objective: 'Kiến trúc Express API, Middleware và TypeScript nâng cao.' },
        { sessionNo: 2, objective: 'Authentication bằng HttpOnly JWT Cookie, Refresh Rotation & CSRF.' },
        { sessionNo: 3, objective: 'Phòng chống SQLi, XSS, IDOR và bảo mật upload file.' },
        { sessionNo: 4, objective: 'Audit Logging, Rate Limiting và review đồ án thực tế.' },
      ],
      courseIds: [nodeCourse.id, tsCourse.id, secCourse.id],
    },
    {
      title: 'Lớp DevOps Docker, Kubernetes & CI/CD K01',
      description: 'Thực hành container hóa hệ thống, dựng pipeline CI/CD bằng GitHub Actions và triển khai lên Kubernetes.',
      objectives: 'Tự động hóa quy trình build-test-deploy và vận hành dịch vụ ổn định trên môi trường cloud/VPS.',
      assessment: '10% Chuyên cần, 40% Lab Docker/CI-CD, 50% Triển khai hệ thống thực tế.',
      schedule: 'Thứ 7 và Chủ nhật, 09:00 đến 11:30',
      totalHours: 32,
      price: 1500000,
      salePrice: 1090000,
      startDate: new Date('2027-02-01'),
      endDate: new Date('2027-04-15'),
      categoryId: await cat('DevOps'),
      instructorId: ins3,
      syllabus: [
        { sessionNo: 1, objective: 'Dockerfile multi-stage build và Docker Compose cho Full-stack.' },
        { sessionNo: 2, objective: 'Git Flow, Pull Request và tự động hóa test/build với GitHub Actions.' },
        { sessionNo: 3, objective: 'Kubernetes Pod, Deployment, Service và Ingress.' },
        { sessionNo: 4, objective: 'Monitoring, Logging và xử lý sự cố Production.' },
      ],
      courseIds: [dockerCourse.id, gitCourse.id],
    },
    {
      title: 'Lớp Database Master: MySQL, PostgreSQL & Redis K01',
      description: 'Lớp chuyên sâu thiết kế CSDL quan hệ, tối ưu truy vấn SQL, đánh index và tăng tốc bằng Redis Caching.',
      objectives: 'Làm chủ thiết kế schema chuẩn hóa, phân tích EXPLAIN plan và xây dựng tầng cache hiệu quả.',
      assessment: '15% Chuyên cần, 35% Bài tập tối ưu truy vấn, 50% Case study thiết kế DB.',
      schedule: 'Thứ 4 và thứ 6, 19:00 đến 21:00',
      totalHours: 34,
      price: 1600000,
      salePrice: 1150000,
      startDate: new Date('2027-02-10'),
      endDate: new Date('2027-04-25'),
      categoryId: await cat('Database'),
      instructorId: ins3,
      syllabus: [
        { sessionNo: 1, objective: 'Thiết kế Schema 3NF, Foreign Key và Index trong MySQL.' },
        { sessionNo: 2, objective: 'Window Functions, CTE và JSONB trong PostgreSQL.' },
        { sessionNo: 3, objective: 'Chiến lược Caching với Redis và phòng chống Cache Stampede.' },
        { sessionNo: 4, objective: 'Đo hiệu năng, Transaction Isolation và tối ưu hệ thống chịu tải.' },
      ],
      courseIds: [mysqlCourse.id, pgCourse.id, redisCourse.id],
    },
  ];

  for (const spec of classSpecs) {
    const existingClass = await prisma.class.findFirst({ where: { title: spec.title } });
    if (existingClass) continue;
    const { syllabus, courseIds, ...classData } = spec;
    await prisma.class.create({
      data: {
        ...classData,
        syllabus: { create: syllabus },
        courses: { create: courseIds.map((courseId) => ({ courseId })) },
      },
    });
  }

  // ─── 6b. Bộ Flashcard mẫu gắn theo khóa học ──────────────────────────────────
  const deckSpecs = [
    {
      title: 'NestJS Core Concepts',
      description: 'Ôn tập nhanh Decorator, DI, Guard, Interceptor và Prisma trong NestJS.',
      authorId: ins1,
      courseId: nestCourse.id,
      cards: [
        { front: 'Thứ tự thực thi Request Lifecycle trong NestJS là gì?', back: 'Middleware → Guards → Interceptors (before) → Pipes → Controller/Handler → Interceptors (after) → Exception Filters.', hint: 'Nhớ chuỗi M-G-I-P-H-I-F', tag: 'Lifecycle' },
        { front: 'Sự khác biệt giữa @Injectable() và @Controller()?', back: '@Controller() xử lý HTTP request/route; @Injectable() đánh dấu provider (service/guard/interceptor) để NestJS quản lý qua Dependency Injection.', hint: 'DI Container', tag: 'Core' },
        { front: 'ValidationPipe với whitelist: true và forbidNonWhitelisted: true làm gì?', back: 'Tự động loại bỏ field lạ và trả 400 Bad Request nếu client gửi lên field không khai báo trong DTO.', hint: 'Chống Mass Assignment', tag: 'Security' },
      ],
    },
    {
      title: 'React Hooks & State Mastery',
      description: 'Tổng hợp các hook cốt lõi và best practice tránh re-render thừa.',
      authorId: ins2,
      courseId: reactCourse.id,
      cards: [
        { front: 'Khi nào nên dùng useMemo và useCallback?', back: 'useMemo ghi nhớ kết quả tính toán nặng; useCallback giữ nguyên tham chiếu hàm giữa các lần render (hữu ích khi truyền vào useEffect deps hoặc React.memo).', hint: 'Memoization', tag: 'Hooks' },
        { front: 'Tại sao không được gọi Hook bên trong câu lệnh if hoặc vòng lặp?', back: 'React dựa vào thứ tự gọi Hook cố định qua mỗi lần render để ánh xạ đúng state tương ứng.', hint: 'Rules of Hooks', tag: 'Core' },
        { front: 'Cleanup function trong useEffect chạy khi nào?', back: 'Chạy trước khi effect chạy lại ở lần render mới và khi component bị unmount (dùng để hủy timer, listener, subscription).', hint: 'Tránh memory leak', tag: 'Effects' },
      ],
    },
    {
      title: 'OWASP Top 10 & Web Security',
      description: 'Các lỗ hổng bảo mật web phổ biến và cách phòng chống chuẩn.',
      authorId: ins1,
      courseId: secCourse.id,
      cards: [
        { front: 'Double-Submit Cookie chống CSRF hoạt động thế nào?', back: 'Server cấp cookie csrf_token (JS đọc được); mỗi request ghi gửi thêm header x-csrf-token trùng khớp. Trang web lạ không đọc được cookie do Same-Origin Policy nên không giả mạo được header.', hint: 'Header == Cookie', tag: 'CSRF' },
        { front: 'Tại sao cần kiểm tra Magic Bytes khi upload file thay vì chỉ xem đuôi file?', back: 'Kẻ tấn công có thể đổi tên file độc hại thành .png/.pdf và sửa header MIME; kiểm tra Magic Bytes xác minh định dạng nhị phân thực sự ở đầu file.', hint: 'Ví dụ PNG bắt đầu bằng 89 50 4E 47', tag: 'Upload' },
        { front: 'IDOR (Insecure Direct Object Reference) là gì?', back: 'Lỗi cho phép user đổi ID trên URL/body để truy cập hoặc sửa dữ liệu của người khác do backend thiếu bước kiểm tra quyền sở hữu (Ownership Check).', hint: 'Broken Access Control', tag: 'Access' },
      ],
    },
    {
      title: 'Docker & Kubernetes Essentials',
      description: 'Các khái niệm trọng tâm về Container, Image, Pod và Service.',
      authorId: ins3,
      courseId: dockerCourse.id,
      cards: [
        { front: 'Lợi ích chính của Multi-stage Dockerfile là gì?', back: 'Tách giai đoạn build (chứa compiler, devDependencies) khỏi image chạy production → giảm dung lượng image và thu nhỏ bề mặt tấn công.', hint: 'AS builder', tag: 'Docker' },
        { front: 'Pod và Deployment trong Kubernetes khác nhau thế nào?', back: 'Pod là đơn vị chạy container nhỏ nhất (tạm thời); Deployment quản lý số lượng replica Pod, tự khởi động lại khi lỗi và hỗ trợ rolling update.', hint: 'Declarative scaling', tag: 'K8s' },
      ],
    },
  ];

  for (const d of deckSpecs) {
    const exists = await prisma.flashcardDeck.findFirst({ where: { title: d.title } });
    if (exists) continue;
    await prisma.flashcardDeck.create({
      data: {
        title: d.title,
        description: d.description,
        isPublic: false,
        authorId: d.authorId,
        courseId: d.courseId,
        cards: {
          create: d.cards.map((c, idx) => ({ ...c, position: idx + 1 })),
        },
=======
  // ─── 6. Lớp học mẫu ─────────────────────────────────────────────────────────
  const nestCourse = await prisma.course.findFirstOrThrow({ where: { title: 'NestJS từ cơ bản đến nâng cao' } });
  if (!(await prisma.class.findFirst({ where: { title: 'Lớp NestJS khóa 01' } }))) {
    await prisma.class.create({
      data: {
        title: 'Lớp NestJS khóa 01',
        description: 'Lớp học trực tiếp, thực hành xây dựng API cùng giảng viên.',
        objectives: 'Hoàn thành một dự án backend hoàn chỉnh sau 2 tháng.',
        assessment: 'Bài tập hàng tuần và dự án cuối khóa.',
        schedule: 'Thứ 3 và thứ 5, 19:00 đến 21:00',
        totalHours: 30,
        price: 1500000,
        salePrice: 1200000,
        startDate: new Date('2026-12-15'),
        endDate: new Date('2027-02-15'),
        categoryId: await cat('Backend'),
        instructorId: ins1,
        syllabus: {
          create: [
            { sessionNo: 1, objective: 'Làm quen NestJS, module, controller, service.' },
            { sessionNo: 2, objective: 'Kết nối database với Prisma.' },
            { sessionNo: 3, objective: 'Xác thực JWT và phân quyền.' },
          ],
        },
        courses: { create: [{ courseId: nestCourse.id }] },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      },
    });
  }

  // ─── 7. Bài viết mẫu ─────────────────────────────────────────────────────────
  const posts = [
    { title: 'Lộ trình học backend cho người mới', status: 'PUBLISHED' as const },
    { title: 'Bài nháp chưa công khai', status: 'DRAFT' as const },
  ];
  for (const p of posts) {
    if (await prisma.post.findFirst({ where: { title: p.title } })) continue;
    await prisma.post.create({
      data: {
        title: p.title,
        content: '<p>Nội dung bài viết mẫu.</p>',
        status: p.status,
        publishedAt: p.status === 'PUBLISHED' ? new Date() : null,
        authorId: ins1,
        categoryId: await cat('Backend'),
      },
    });
  }

  // ─── 8. Học sinh mẫu + Enrollment ───────────────────────────────────────────
  const studentRole = await prisma.setting.findFirstOrThrow({ where: { type: 'ROLE', name: 'STUDENT' } });

  const studentData = [
    { email: 'an.nguyen@student.local',   username: 'student01', fullName: 'Nguyễn Minh An' },
    { email: 'binh.tran@student.local',   username: 'student02', fullName: 'Trần Thị Bình' },
    { email: 'cuong.le@student.local',    username: 'student03', fullName: 'Lê Văn Cường' },
    { email: 'dung.pham@student.local',   username: 'student04', fullName: 'Phạm Thị Dung' },
    { email: 'em.hoang@student.local',    username: 'student05', fullName: 'Hoàng Văn Em' },
  ];

  const studentPwHash = await bcrypt.hash('Student@12345', 12);
  const studentIds: number[] = [];

  for (const d of studentData) {
    const u = await prisma.user.upsert({
      where: { username: d.username },
      update: { email: d.email, fullName: d.fullName },
      create: {
        email: d.email,
        username: d.username,
        fullName: d.fullName,
        passwordHash: studentPwHash,
        roleId: studentRole.id,
        emailVerified: true,
      },
    });
    studentIds.push(u.id);
  }

  // Lấy danh sách khoá học để enroll
  const allCourses = await prisma.course.findMany({
    where: { isActive: true },
    select: { id: true, price: true, salePrice: true },
  });

  // Mỗi học sinh enroll vào 2-3 khoá học ngẫu nhiên (theo thứ tự cố định để idempotent)
  const enrollmentPlan: { userId: number; courseId: number }[] = [
    // student01 → khoá 1, 2, 4
    { userId: studentIds[0], courseId: allCourses[0]?.id },
    { userId: studentIds[0], courseId: allCourses[1]?.id },
    { userId: studentIds[0], courseId: allCourses[3]?.id },
    // student02 → khoá 2, 6
    { userId: studentIds[1], courseId: allCourses[1]?.id },
    { userId: studentIds[1], courseId: allCourses[5]?.id },
    // student03 → khoá 3, 4, 5
    { userId: studentIds[2], courseId: allCourses[2]?.id },
    { userId: studentIds[2], courseId: allCourses[3]?.id },
    { userId: studentIds[2], courseId: allCourses[4]?.id },
    // student04 → khoá 1, 3
    { userId: studentIds[3], courseId: allCourses[0]?.id },
    { userId: studentIds[3], courseId: allCourses[2]?.id },
    // student05 → khoá 5, 6, 7
    { userId: studentIds[4], courseId: allCourses[4]?.id },
    { userId: studentIds[4], courseId: allCourses[5]?.id },
    { userId: studentIds[4], courseId: allCourses[6]?.id },
  ].filter(e => e.courseId != null);

  for (const { userId, courseId } of enrollmentPlan) {
    const existing = await prisma.enrollment.findFirst({ where: { userId, courseId } });
    if (existing) continue;

    const course = allCourses.find(c => c.id === courseId)!;
    const pricePaid = Number(course.salePrice ?? course.price);
    const isFree = pricePaid === 0;

    await prisma.enrollment.create({
      data: {
        userId,
        courseId,
        pricePaid,
        status: 'ACTIVE',
        payment: isFree
          ? undefined
          : {
              create: {
                method: 'QR',
                amount: pricePaid,
                status: 'SUCCESS',
                txnRef: `SEED-${userId}-${courseId}-${Date.now()}`,
                gatewayTxnNo: `GW${userId}${courseId}`,
                paidAt: new Date(),
              },
            },
      },
    });
  }

<<<<<<< HEAD
  // Thêm 3 học sinh vào lớp NestJS mẫu (tạo cả Enrollment ACTIVE lẫn ClassStudent để khớp AccessService)
  const nestClass = await prisma.class.findFirst({ where: { title: 'Lớp NestJS khóa 01' } });
  if (nestClass) {
    const classPricePaid = Number(nestClass.salePrice ?? nestClass.price);
    for (const userId of [studentIds[0], studentIds[2], studentIds[3]]) {
      const existingClassEnr = await prisma.enrollment.findFirst({
        where: { userId, classId: nestClass.id },
      });
      if (!existingClassEnr) {
        await prisma.enrollment.create({
          data: {
            userId,
            classId: nestClass.id,
            pricePaid: classPricePaid,
            status: 'ACTIVE',
            payment:
              classPricePaid === 0
                ? undefined
                : {
                    create: {
                      method: 'QR',
                      amount: classPricePaid,
                      status: 'SUCCESS',
                      txnRef: `SEED-CLS-${userId}-${nestClass.id}-${Date.now()}`,
                      gatewayTxnNo: `GWCLS${userId}${nestClass.id}`,
                      paidAt: new Date(),
                    },
                  },
          },
        });
      }
=======
  // Thêm 3 học sinh vào lớp NestJS mẫu
  const nestClass = await prisma.class.findFirst({ where: { title: 'Lớp NestJS khóa 01' } });
  if (nestClass) {
    for (const userId of [studentIds[0], studentIds[2], studentIds[3]]) {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      const inClass = await prisma.classStudent.findFirst({ where: { classId: nestClass.id, userId } });
      if (!inClass) {
        await prisma.classStudent.create({ data: { classId: nestClass.id, userId, status: 'ACTIVE' } });
      }
    }
  }

  console.log('✅ Seed hoàn tất:');
  console.log('   - 3 giảng viên');
<<<<<<< HEAD
  console.log('   - 12 khóa học (mỗi khóa có chapter, bài học và quiz)');
  console.log('   - 5 lớp học mẫu (kèm khóa học đi kèm và giáo trình)');
  console.log('   - 4 bộ flashcard mẫu');
=======
  console.log('   - 7 khóa học (mỗi khóa có chapter, bài học và quiz)');
  console.log('   - 1 lớp học mẫu');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  console.log('   - 2 bài viết mẫu');
  console.log('   - 5 học sinh (kèm enrollment và payment mẫu)');
}

main().finally(() => prisma.$disconnect());
