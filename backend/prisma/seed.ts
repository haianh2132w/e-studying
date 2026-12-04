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

  // Thêm 3 học sinh vào lớp NestJS mẫu
  const nestClass = await prisma.class.findFirst({ where: { title: 'Lớp NestJS khóa 01' } });
  if (nestClass) {
    for (const userId of [studentIds[0], studentIds[2], studentIds[3]]) {
      const inClass = await prisma.classStudent.findFirst({ where: { classId: nestClass.id, userId } });
      if (!inClass) {
        await prisma.classStudent.create({ data: { classId: nestClass.id, userId, status: 'ACTIVE' } });
      }
    }
  }

  console.log('✅ Seed hoàn tất:');
  console.log('   - 3 giảng viên');
  console.log('   - 7 khóa học (mỗi khóa có chapter, bài học và quiz)');
  console.log('   - 1 lớp học mẫu');
  console.log('   - 2 bài viết mẫu');
  console.log('   - 5 học sinh (kèm enrollment và payment mẫu)');
}

main().finally(() => prisma.$disconnect());
