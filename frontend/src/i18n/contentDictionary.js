// Bilingual content dictionary (Vietnamese <-> English)
// Ensures courses, classes, chapters, lessons, quizzes, flashcards, posts, and bios
// are NEVER mixed half-English / half-Vietnamese in either language mode.

const CONTENT_EN = {
  // === Instructor Bios ===
  'Senior Backend Engineer với 8 năm kinh nghiệm, chuyên NestJS, Node.js và hệ thống phân tán.':
    'Senior Backend Engineer with 8 years of experience specializing in NestJS, Node.js, and distributed systems.',
  'Frontend Lead tại công ty product, có 6 năm kinh nghiệm React, Next.js và UI/UX.':
    'Frontend Lead at a product company with 6 years of experience in React, Next.js, and UI/UX.',
  'DevOps & Cloud Engineer, chuyên Docker, Kubernetes và CI/CD pipelines trên AWS/GCP.':
    'DevOps & Cloud Engineer specializing in Docker, Kubernetes, and CI/CD pipelines on AWS/GCP.',

  // === 12 Course Titles ===
  'NestJS từ cơ bản đến nâng cao': 'NestJS from Fundamentals to Advanced',
  'React cho người mới bắt đầu': 'React for Beginners',
  'MySQL và thiết kế cơ sở dữ liệu': 'MySQL and Database Design',
  'TypeScript nâng cao cho lập trình viên': 'Advanced TypeScript for Developers',
  'Docker và Kubernetes cơ bản': 'Docker and Kubernetes Fundamentals',
  'Next.js Full-stack từ A đến Z': 'Next.js Full-Stack from A to Z',
  'PostgreSQL nâng cao': 'Advanced PostgreSQL',
  'Node.js và Express REST API thực chiến': 'Practical Node.js & Express REST API',
  'Tailwind CSS và Thiết kế UI Hiện đại': 'Tailwind CSS and Modern UI Design',
  'Git, GitHub Actions và CI/CD thực chiến': 'Practical Git, GitHub Actions & CI/CD',
  'Bảo mật Ứng dụng Web thực chiến (OWASP Top 10)': 'Practical Web Application Security (OWASP Top 10)',
  'Redis, Caching và Tối ưu Hiệu năng Hệ thống': 'Redis, Caching & System Performance Optimization',

  // === 12 Course Descriptions ===
  'Xây dựng REST API hoàn chỉnh với NestJS, Prisma và MySQL.':
    'Build complete production REST APIs with NestJS, Prisma, and MySQL.',
  'Làm quen component, state và hook qua các ví dụ thực tế.':
    'Master components, state, and hooks through practical real-world examples.',
  'Từ chuẩn hóa dữ liệu đến tối ưu truy vấn với index.':
    'From data normalization to query optimization with indexes.',
  'Nắm vững hệ thống kiểu, generic, decorator và các pattern TypeScript trong dự án thực tế.':
    'Master the type system, generics, decorators, and TypeScript patterns in real projects.',
  'Container hóa ứng dụng với Docker, triển khai và quản lý với Kubernetes trên môi trường thực tế.':
    'Containerize applications with Docker and deploy/manage them with Kubernetes in production.',
  'Xây dựng ứng dụng full-stack với Next.js 14, App Router, Server Actions và Tailwind CSS.':
    'Build full-stack web apps with Next.js 14, App Router, Server Actions, and Tailwind CSS.',
  'Khai thác sức mạnh của PostgreSQL: window function, CTE, partition, full-text search và JSON.':
    'Unlock the power of PostgreSQL: window functions, CTEs, partitioning, full-text search, and JSON.',
  'Xây dựng RESTful API chuẩn sản xuất với Express, Middleware, JWT, Rate Limiting và xử lý lỗi tập trung.':
    'Build production-ready RESTful APIs with Express, Middleware, JWT, Rate Limiting, and centralized error handling.',
  'Làm chủ Utility-First CSS, Flexbox, Grid, Dark Mode và xây dựng Design System responsive chuyên nghiệp.':
    'Master Utility-First CSS, Flexbox, Grid, Dark Mode, and build a professional responsive Design System.',
  'Quy trình làm việc nhóm chuyên nghiệp với Git Flow, Pull Request, tự động test và deploy với GitHub Actions.':
    'Professional team workflow with Git Flow, Pull Requests, automated testing, and deployment using GitHub Actions.',
  'Hiểu bản chất và cách phòng chống SQL Injection, XSS, CSRF, Broken Access Control, SSRF và lỗi xác thực.':
    'Understand and defend against SQL Injection, XSS, CSRF, Broken Access Control, SSRF, and authentication flaws.',
  'Tăng tốc ứng dụng gấp nhiều lần với Redis Cache, Rate Limiter, Pub/Sub và chiến lược Cache Invalidation.':
    'Accelerate application performance with Redis Cache, Rate Limiters, Pub/Sub, and Cache Invalidation strategies.',

  // === 12 Course Objectives ===
  'Hiểu kiến trúc module, xây dựng API có xác thực và phân quyền.':
    'Understand modular architecture and build APIs with authentication and authorization.',
  'Tự dựng được một ứng dụng React nhỏ hoàn chỉnh.':
    'Build a complete standalone React web application from scratch.',
  'Thiết kế được lược đồ 3NF và viết truy vấn hiệu quả.':
    'Design 3NF database schemas and write high-performance SQL queries.',
  'Viết code TypeScript chặt chẽ, dùng generic linh hoạt và tích hợp decorator vào framework.':
    'Write strictly typed TypeScript code, use generics flexibly, and integrate decorators into frameworks.',
  'Tự đóng gói ứng dụng thành container, viết docker-compose và deploy lên Kubernetes cluster.':
    'Package applications into containers, write docker-compose files, and deploy to a Kubernetes cluster.',
  'Deploy được ứng dụng web hoàn chỉnh có SSR, SSG và tích hợp database.':
    'Deploy complete full-stack web apps with SSR, SSG, and database integration.',
  'Tối ưu truy vấn phức tạp và sử dụng thành thạo các tính năng nâng cao của PostgreSQL.':
    'Optimize complex queries and master advanced PostgreSQL capabilities.',
  'Tự thiết kế, bảo mật và triển khai API backend với Node.js & Express.':
    'Design, secure, and deploy backend APIs with Node.js & Express.',
  'Thiết kế nhanh giao diện web đẹp, chuẩn responsive trên mọi kích thước màn hình.':
    'Rapidly design polished, responsive web interfaces across all screen sizes.',
  'Thành thạo xử lý xung đột Git và tự dựng pipeline CI/CD cho ứng dụng Full-stack.':
    'Resolve Git merge conflicts confidently and build automated CI/CD pipelines for full-stack apps.',
  'Kiểm tra lỗ hổng và gia cố bảo mật toàn diện cho ứng dụng Frontend & Backend.':
    'Audit vulnerabilities and harden security across both Frontend and Backend applications.',
  'Áp dụng thành thạo các cấu trúc dữ liệu Redis và tối ưu tải cho database.':
    'Apply Redis data structures effectively and offload heavy traffic from databases.',

  // === Chapters ===
  'Giới thiệu NestJS': 'Introduction to NestJS',
  'Kết nối Database với Prisma': 'Connecting Databases with Prisma',
  'Nội dung nháp': 'Draft Content',
  'Làm quen với React': 'Getting Started with React',
  'Hooks và Side Effects': 'Hooks and Side Effects',
  'Nền tảng SQL': 'SQL Fundamentals',
  'Thiết kế Schema chuẩn hóa': 'Normalized Schema Design',
  'Type System chuyên sâu': 'Deep Dive into the Type System',
  'Decorator và Metadata': 'Decorators and Metadata',
  'Docker cơ bản': 'Docker Fundamentals',
  'Kubernetes Essentials': 'Kubernetes Essentials',
  'App Router và Routing': 'App Router and Routing',
  'Data Fetching và Caching': 'Data Fetching and Caching',
  'Window Functions và CTE': 'Window Functions and CTEs',
  'Full-text Search và JSON': 'Full-Text Search and JSON',
  'Kiến trúc Express & Middleware': 'Express Architecture & Middleware',
  'Xác thực & Bảo mật API': 'API Authentication & Security',
  'Tư duy Utility-First & Layout': 'Utility-First Mindset & Layout',
  'Dark Mode & Component tái sử dụng': 'Dark Mode & Reusable Components',
  'Git nâng cao & Quy trình nhóm': 'Advanced Git & Team Workflow',
  'Tự động hóa với GitHub Actions': 'Automation with GitHub Actions',
  'Injection, XSS và CSRF': 'Injection, XSS, and CSRF',
  'Xác thực, Phân quyền & Upload an toàn': 'Authentication, Authorization & Secure Uploads',
  'Nền tảng Redis & Chiến lược Cache': 'Redis Fundamentals & Caching Strategies',
  'Ứng dụng Redis trong thực tế': 'Real-World Redis Applications',

  // === Lessons ===
  'Tổng quan khóa học': 'Course Overview',
  'Cài đặt Node.js và NestJS CLI': 'Installing Node.js and NestJS CLI',
  'Module, Controller, Service': 'Modules, Controllers, and Services',
  'Cài đặt Prisma và cấu hình schema': 'Installing Prisma and Configuring Schema',
  'Migration và Prisma Client': 'Migrations and Prisma Client',
  'Bài đang soạn thảo': 'Draft Lesson in Progress',
  'React là gì? Tại sao dùng React?': 'What is React? Why Use React?',
  'JSX và Component đầu tiên': 'JSX and Your First Component',
  'Props và State cơ bản': 'Props and State Fundamentals',
  'useEffect và vòng đời component': 'useEffect and Component Lifecycle',
  'useContext và quản lý state toàn cục': 'useContext and Global State Management',
  'Giới thiệu về cơ sở dữ liệu quan hệ': 'Introduction to Relational Databases',
  'Câu lệnh SELECT, WHERE, ORDER BY': 'SELECT, WHERE, and ORDER BY Clauses',
  'JOIN: INNER, LEFT, RIGHT': 'JOIN: INNER, LEFT, RIGHT',
  'Chuẩn hóa 1NF, 2NF, 3NF': 'Normalization: 1NF, 2NF, 3NF',
  'Foreign Key và Referential Integrity': 'Foreign Keys and Referential Integrity',
  'Union, Intersection và Literal Types': 'Union, Intersection, and Literal Types',
  'Generic Functions và Constraints': 'Generic Functions and Constraints',
  'Conditional Types và Mapped Types': 'Conditional Types and Mapped Types',
  'Class Decorator và Method Decorator': 'Class Decorators and Method Decorators',
  'Reflect Metadata và DI pattern': 'Reflect Metadata and the DI Pattern',
  'Container vs Virtual Machine': 'Containers vs Virtual Machines',
  'Viết Dockerfile và build image': 'Writing Dockerfiles and Building Images',
  'Docker Compose cho môi trường dev': 'Docker Compose for Development',
  'Kiến trúc Kubernetes: Pod, Node, Cluster': 'Kubernetes Architecture: Pod, Node, Cluster',
  'Deployment và Service': 'Deployments and Services',
  'File-based Routing trong Next.js 14': 'File-Based Routing in Next.js 14',
  'Layout, Loading và Error Boundaries': 'Layouts, Loading States, and Error Boundaries',
  'Dynamic Routes và Params': 'Dynamic Routes and Params',
  'SSR, SSG và ISR': 'SSR, SSG, and ISR',
  'Tích hợp Prisma với Next.js': 'Integrating Prisma with Next.js',
  'Common Table Expressions (WITH)': 'Common Table Expressions (WITH)',
  'ROW_NUMBER, RANK, DENSE_RANK': 'ROW_NUMBER, RANK, DENSE_RANK',
  'LAG, LEAD và phân tích dữ liệu chuỗi thời gian': 'LAG, LEAD, and Time-Series Data Analysis',
  'Full-text Search với tsvector và tsquery': 'Full-Text Search with tsvector and tsquery',
  'Làm việc với kiểu dữ liệu JSON/JSONB': 'Working with JSON/JSONB Data Types',
  'Event Loop và Non-blocking I/O trong Node.js': 'Event Loop and Non-Blocking I/O in Node.js',
  'Routing, Controller và Error Handling Middleware': 'Routing, Controllers, and Error-Handling Middleware',
  'Validate dữ liệu request với Zod/Joi': 'Validating Request Data with Zod/Joi',
  'JWT Access & Refresh Token với HttpOnly Cookie': 'JWT Access & Refresh Tokens with HttpOnly Cookies',
  'CORS, Helmet và Rate Limiting': 'CORS, Helmet, and Rate Limiting',
  'Cài đặt Tailwind CSS và cấu hình Theme': 'Installing Tailwind CSS and Theme Configuration',
  'Flexbox và CSS Grid trong Tailwind': 'Flexbox and CSS Grid in Tailwind',
  'Responsive Breakpoints (sm, md, lg, xl)': 'Responsive Breakpoints (sm, md, lg, xl)',
  'Thiết kế Dark Mode với CSS Variables': 'Designing Dark Mode with CSS Variables',
  'Animation, Transition và Micro-interactions': 'Animations, Transitions, and Micro-Interactions',
  'Branching, Merge vs Rebase và Cherry-pick': 'Branching, Merge vs Rebase, and Cherry-Pick',
  'Code Review, Pull Request và xử lý Merge Conflict': 'Code Review, Pull Requests, and Resolving Merge Conflicts',
  'Viết workflow chạy Lint, Test và Build tự động': 'Writing Automated Lint, Test, and Build Workflows',
  'Build Docker Image và Deploy tự động lên VPS': 'Building Docker Images and Auto-Deploying to VPS',
  'SQL Injection và Parameterized Queries': 'SQL Injection and Parameterized Queries',
  'Stored/Reflected XSS và HTML Sanitization': 'Stored/Reflected XSS and HTML Sanitization',
  'CSRF và Double-Submit Cookie Pattern': 'CSRF and the Double-Submit Cookie Pattern',
  'RBAC, Ownership Check và chống IDOR': 'RBAC, Ownership Checks, and Preventing IDOR',
  'Kiểm tra Magic Bytes khi upload file và chống Zip Bomb': 'Checking Magic Bytes on File Upload & Preventing Zip Bombs',
  'String, Hash, List, Set và Sorted Set trong Redis': 'Strings, Hashes, Lists, Sets, and Sorted Sets in Redis',
  'Cache-Aside, Write-Through và TTL': 'Cache-Aside, Write-Through, and TTL',
  'Xây dựng Distributed Rate Limiter với Redis': 'Building a Distributed Rate Limiter with Redis',
  'Message Queue và Pub/Sub cơ bản': 'Message Queues and Pub/Sub Basics',

  // === Quizzes ===
  'Kiểm tra: Giới thiệu NestJS': 'Quiz: Introduction to NestJS',
  'Kiểm tra: Prisma ORM': 'Quiz: Prisma ORM',
  'Kiểm tra: Nền tảng React': 'Quiz: React Fundamentals',
  'Kiểm tra: React Hooks': 'Quiz: React Hooks',
  'Kiểm tra: SQL cơ bản': 'Quiz: SQL Basics',
  'Kiểm tra: Thiết kế CSDL': 'Quiz: Database Design',
  'Kiểm tra: TypeScript Type System': 'Quiz: TypeScript Type System',
  'Kiểm tra: Decorator': 'Quiz: Decorators',
  'Kiểm tra: Docker cơ bản': 'Quiz: Docker Fundamentals',
  'Kiểm tra: Kubernetes': 'Quiz: Kubernetes',
  'Kiểm tra: Next.js Routing': 'Quiz: Next.js Routing',
  'Kiểm tra: Data Fetching': 'Quiz: Data Fetching',
  'Kiểm tra: Window Functions': 'Quiz: Window Functions',
  'Kiểm tra: PostgreSQL nâng cao': 'Quiz: Advanced PostgreSQL',
  'Kiểm tra: Express & Middleware': 'Quiz: Express & Middleware',
  'Kiểm tra: Tailwind CSS cơ bản': 'Quiz: Tailwind CSS Basics',
  'Kiểm tra: Git & CI/CD': 'Quiz: Git & CI/CD',
  'Kiểm tra: OWASP Top 10': 'Quiz: OWASP Top 10',
  'Kiểm tra: Redis & Caching': 'Quiz: Redis & Caching',
  'Chọn đáp án đúng nhất cho mỗi câu hỏi.': 'Select the best answer for each question.',
  'Trả lời các câu hỏi về Prisma.': 'Answer the questions about Prisma.',
  'Chọn đáp án đúng nhất.': 'Select the best answer.',
  'Chọn câu trả lời đúng.': 'Select the correct answer.',
  'Chọn câu trả lời đúng nhất.': 'Select the best answer.',
  'Chọn đáp án đúng.': 'Select the correct answer.',
  'Trả lời các câu hỏi về chuẩn hóa.': 'Answer the questions about database normalization.',
  'Trả lời câu hỏi về Kubernetes.': 'Answer the questions about Kubernetes.',

  // === 5 Class Titles ===
  'Lớp NestJS khóa 01': 'NestJS Bootcamp Cohort 01',
  'Lớp Frontend React & Next.js Thực Chiến K02': 'Practical Frontend React & Next.js Bootcamp K02',
  'Lớp Backend Node.js & Bảo Mật Web K01': 'Backend Node.js & Web Security Bootcamp K01',
  'Lớp DevOps Docker, Kubernetes & CI/CD K01': 'DevOps Docker, Kubernetes & CI/CD Bootcamp K01',
  'Lớp Database Master: MySQL, PostgreSQL & Redis K01': 'Database Mastery: MySQL, PostgreSQL & Redis K01',

  // === 5 Class Descriptions ===
  'Lớp học trực tiếp, thực hành xây dựng API cùng giảng viên.':
    'Live mentor-led class focused on hands-on REST API development.',
  'Lộ trình từ React cơ bản đến xây dựng ứng dụng Next.js Full-stack và giao diện Tailwind CSS chuẩn sản xuất.':
    'Structured roadmap from React fundamentals to production Next.js full-stack apps with Tailwind CSS.',
  'Chuyên sâu thiết kế REST API với Node.js/Express, TypeScript và phòng chống lỗ hổng OWASP Top 10.':
    'In-depth REST API engineering with Node.js/Express, TypeScript, and OWASP Top 10 defense.',
  'Thực hành container hóa hệ thống, dựng pipeline CI/CD bằng GitHub Actions và triển khai lên Kubernetes.':
    'Hands-on system containerization, CI/CD pipelines with GitHub Actions, and Kubernetes deployment.',
  'Lớp chuyên sâu thiết kế CSDL quan hệ, tối ưu truy vấn SQL, đánh index và tăng tốc bằng Redis Caching.':
    'Deep dive into relational DB design, SQL query tuning, indexing, and Redis caching acceleration.',

  // === 5 Class Objectives ===
  'Hoàn thành một dự án backend hoàn chỉnh sau 2 tháng.':
    'Complete a production-ready backend project within 2 months.',
  'Xây dựng và deploy hoàn chỉnh sản phẩm web Frontend hiện đại có SSR, tối ưu SEO và responsive.':
    'Build and deploy a modern responsive Frontend web product with SSR and SEO optimization.',
  'Thiết kế hệ thống API an toàn, chịu tải tốt và vượt qua kiểm thử bảo mật cơ bản.':
    'Design secure, scalable API architectures that pass foundational security testing.',
  'Tự động hóa quy trình build-test-deploy và vận hành dịch vụ ổn định trên môi trường cloud/VPS.':
    'Automate build-test-deploy workflows and run reliable services on cloud/VPS environments.',
  'Làm chủ thiết kế schema chuẩn hóa, phân tích EXPLAIN plan và xây dựng tầng cache hiệu quả.':
    'Master normalized schema design, EXPLAIN plan analysis, and efficient caching layers.',

  // === 5 Class Assessments ===
  'Bài tập hàng tuần và dự án cuối khóa.': 'Weekly assignments and capstone project.',
  '20% Chuyên cần, 30% Mini-projects hàng tuần, 50% Đồ án tốt nghiệp.':
    '20% Attendance, 30% Weekly Mini-Projects, 50% Capstone Project.',
  '15% Chuyên cần, 35% Lab thực hành bảo mật, 50% Đồ án API cuối khóa.':
    '15% Attendance, 35% Security Labs, 50% Final API Project.',
  '10% Chuyên cần, 40% Lab Docker/CI-CD, 50% Triển khai hệ thống thực tế.':
    '10% Attendance, 40% Docker/CI-CD Labs, 50% Live Production Deployment.',
  '15% Chuyên cần, 35% Bài tập tối ưu truy vấn, 50% Case study thiết kế DB.':
    '15% Attendance, 35% Query Optimization Labs, 50% Database Design Case Study.',

  // === 5 Class Schedules ===
  'Thứ 3 và thứ 5, 19:00 đến 21:00': 'Tue & Thu, 19:00 - 21:00',
  'Thứ 2 và thứ 4, 19:30 đến 21:30': 'Mon & Wed, 19:30 - 21:30',
  'Thứ 3 và thứ 6, 19:30 đến 21:30': 'Tue & Fri, 19:30 - 21:30',
  'Thứ 7 và Chủ nhật, 09:00 đến 11:30': 'Sat & Sun, 09:00 - 11:30',
  'Thứ 4 và thứ 6, 19:00 đến 21:00': 'Wed & Fri, 19:00 - 21:00',

  // === Class Syllabus Objectives ===
  'Làm quen NestJS, module, controller, service.': 'Introduction to NestJS modules, controllers, and services.',
  'Kết nối database với Prisma.': 'Connecting databases with Prisma ORM.',
  'Xác thực JWT và phân quyền.': 'JWT authentication and role-based authorization.',
  'Tư duy Component, Hooks và quản lý State trong React.': 'Component thinking, Hooks, and State management in React.',
  'Thiết kế hệ thống UI Responsive & Dark Mode với Tailwind CSS.': 'Designing Responsive UI Systems & Dark Mode with Tailwind CSS.',
  'App Router, Server Components và Server Actions trong Next.js.': 'App Router, Server Components, and Server Actions in Next.js.',
  'Tích hợp API thực tế, tối ưu hiệu năng và deploy lên Vercel.': 'Integrating live APIs, performance tuning, and deploying to Vercel.',
  'Kiến trúc Express API, Middleware và TypeScript nâng cao.': 'Express API architecture, Middleware, and advanced TypeScript.',
  'Authentication bằng HttpOnly JWT Cookie, Refresh Rotation & CSRF.': 'Authentication with HttpOnly JWT Cookies, Refresh Rotation & CSRF protection.',
  'Phòng chống SQLi, XSS, IDOR và bảo mật upload file.': 'Defending against SQLi, XSS, IDOR, and securing file uploads.',
  'Audit Logging, Rate Limiting và review đồ án thực tế.': 'Audit Logging, Rate Limiting, and real-world project reviews.',
  'Dockerfile multi-stage build và Docker Compose cho Full-stack.': 'Multi-stage Dockerfiles and Docker Compose for full-stack apps.',
  'Git Flow, Pull Request và tự động hóa test/build với GitHub Actions.': 'Git Flow, Pull Requests, and automated test/build with GitHub Actions.',
  'Kubernetes Pod, Deployment, Service và Ingress.': 'Kubernetes Pods, Deployments, Services, and Ingress.',
  'Monitoring, Logging và xử lý sự cố Production.': 'Monitoring, Logging, and Production Incident Response.',
  'Thiết kế Schema 3NF, Foreign Key và Index trong MySQL.': '3NF Schema Design, Foreign Keys, and Indexing in MySQL.',
  'Window Functions, CTE và JSONB trong PostgreSQL.': 'Window Functions, CTEs, and JSONB in PostgreSQL.',
  'Chiến lược Caching với Redis và phòng chống Cache Stampede.': 'Redis Caching strategies and preventing Cache Stampede.',
  'Đo hiệu năng, Transaction Isolation và tối ưu hệ thống chịu tải.': 'Benchmarking, Transaction Isolation, and high-load system tuning.',

  // === Flashcards ===
  'Ôn tập nhanh Decorator, DI, Guard, Interceptor và Prisma trong NestJS.':
    'Quick review of Decorators, DI, Guards, Interceptors, and Prisma in NestJS.',
  'Tổng hợp các hook cốt lõi và best practice tránh re-render thừa.':
    'Core React hooks and best practices to avoid unnecessary re-renders.',
  'Các lỗ hổng bảo mật web phổ biến và cách phòng chống chuẩn.':
    'Common web security vulnerabilities and standard defense techniques.',
  'Các khái niệm trọng tâm về Container, Image, Pod và Service.':
    'Essential concepts covering Containers, Images, Pods, and Services.',
  'Thứ tự thực thi Request Lifecycle trong NestJS là gì?':
    'What is the execution order of the NestJS Request Lifecycle?',
  'Middleware → Guards → Interceptors (before) → Pipes → Controller/Handler → Interceptors (after) → Exception Filters.':
    'Middleware → Guards → Interceptors (before) → Pipes → Controller/Handler → Interceptors (after) → Exception Filters.',
  'Nhớ chuỗi M-G-I-P-H-I-F': 'Remember the M-G-I-P-H-I-F sequence',
  'Sự khác biệt giữa @Injectable() và @Controller()?':
    'What is the difference between @Injectable() and @Controller()?',
  '@Controller() xử lý HTTP request/route; @Injectable() đánh dấu provider (service/guard/interceptor) để NestJS quản lý qua Dependency Injection.':
    '@Controller() handles HTTP requests/routes; @Injectable() marks a provider (service/guard/interceptor) for NestJS Dependency Injection.',
  'ValidationPipe với whitelist: true và forbidNonWhitelisted: true làm gì?':
    'What does ValidationPipe with whitelist: true and forbidNonWhitelisted: true do?',
  'Tự động loại bỏ field lạ và trả 400 Bad Request nếu client gửi lên field không khai báo trong DTO.':
    'Automatically strips unknown fields and returns 400 Bad Request if the client sends fields not declared in the DTO.',
  'Chống Mass Assignment': 'Prevents Mass Assignment',
  'Khi nào nên dùng useMemo và useCallback?':
    'When should you use useMemo and useCallback?',
  'useMemo ghi nhớ kết quả tính toán nặng; useCallback giữ nguyên tham chiếu hàm giữa các lần render (hữu ích khi truyền vào useEffect deps hoặc React.memo).':
    'useMemo caches expensive computed values; useCallback preserves function references across renders (useful for useEffect deps or React.memo).',
  'Tại sao không được gọi Hook bên trong câu lệnh if hoặc vòng lặp?':
    'Why must Hooks not be called inside conditionals or loops?',
  'React dựa vào thứ tự gọi Hook cố định qua mỗi lần render để ánh xạ đúng state tương ứng.':
    'React relies on a consistent Hook call order across renders to map each state slot accurately.',
  'Cleanup function trong useEffect chạy khi nào?':
    'When does the cleanup function in useEffect run?',
  'Chạy trước khi effect chạy lại ở lần render mới và khi component bị unmount (dùng để hủy timer, listener, subscription).':
    'Runs before the effect re-executes on subsequent renders and when the component unmounts (to clear timers, listeners, or subscriptions).',
  'Tránh memory leak': 'Prevents memory leaks',
  'Double-Submit Cookie chống CSRF hoạt động thế nào?':
    'How does the Double-Submit Cookie pattern prevent CSRF?',
  'Server cấp cookie csrf_token (JS đọc được); mỗi request ghi gửi thêm header x-csrf-token trùng khớp. Trang web lạ không đọc được cookie do Same-Origin Policy nên không giả mạo được header.':
    'The server sets a readable csrf_token cookie; every mutating request must send a matching x-csrf-token header. Cross-origin sites cannot read the cookie due to Same-Origin Policy.',
  'Tại sao cần kiểm tra Magic Bytes khi upload file thay vì chỉ xem đuôi file?':
    'Why verify Magic Bytes on file upload instead of trusting the file extension?',
  'Kẻ tấn công có thể đổi tên file độc hại thành .png/.pdf và sửa header MIME; kiểm tra Magic Bytes xác minh định dạng nhị phân thực sự ở đầu file.':
    'Attackers can rename malicious files to .png/.pdf and spoof MIME headers; Magic Bytes verify the true binary signature at the start of the file.',
  'Ví dụ PNG bắt đầu bằng 89 50 4E 47': 'Example: PNG starts with 89 50 4E 47',
  'IDOR (Insecure Direct Object Reference) là gì?':
    'What is IDOR (Insecure Direct Object Reference)?',
  'Lỗi cho phép user đổi ID trên URL/body để truy cập hoặc sửa dữ liệu của người khác do backend thiếu bước kiểm tra quyền sở hữu (Ownership Check).':
    'A flaw allowing users to manipulate IDs in URLs/bodies to access or modify another user\'s data due to missing backend Ownership Checks.',
  'Lợi ích chính của Multi-stage Dockerfile là gì?':
    'What is the main benefit of a Multi-stage Dockerfile?',
  'Tách giai đoạn build (chứa compiler, devDependencies) khỏi image chạy production → giảm dung lượng image và thu nhỏ bề mặt tấn công.':
    'Separates the build stage (compilers, devDependencies) from the production runtime image, shrinking image size and attack surface.',
  'Pod và Deployment trong Kubernetes khác nhau thế nào?':
    'How do a Pod and a Deployment differ in Kubernetes?',
  'Pod là đơn vị chạy container nhỏ nhất (tạm thời); Deployment quản lý số lượng replica Pod, tự khởi động lại khi lỗi và hỗ trợ rolling update.':
    'A Pod is the smallest ephemeral execution unit; a Deployment manages Pod replicas, self-healing, and rolling updates.',

  // === Blog Posts ===
  'Lộ trình học backend cho người mới': 'Backend Learning Roadmap for Beginners',
  'Bài nháp chưa công khai': 'Unpublished Draft Post',
  '<p>Nội dung bài viết mẫu.</p>': '<p>Sample blog article content covering core backend concepts, REST APIs, databases, and security best practices.</p>',
  'Nội dung bài viết mẫu.': 'Sample blog article content covering core backend concepts, REST APIs, databases, and security best practices.',
};

// Clean up any mixed English titles into pure Vietnamese when lang === 'vi'
const CONTENT_VI_POLISH = {
  'NestJS Core Concepts': 'Khái niệm cốt lõi NestJS',
  'React Hooks & State Mastery': 'Làm chủ React Hooks và Quản lý State',
  'OWASP Top 10 & Web Security': 'OWASP Top 10 và Bảo mật Ứng dụng Web',
  'Docker & Kubernetes Essentials': 'Nền tảng Docker và Kubernetes',
  'Kubernetes Essentials': 'Nền tảng Kubernetes',
  'Lớp Database Master: MySQL, PostgreSQL & Redis K01': 'Lớp Chuyên sâu Cơ sở dữ liệu: MySQL, PostgreSQL & Redis K01',
  'Type System chuyên sâu': 'Hệ thống kiểu dữ liệu chuyên sâu',
  'App Router và Routing': 'App Router và Định tuyến',
  'Data Fetching và Caching': 'Lấy dữ liệu và Bộ nhớ đệm (Caching)',
  'Container vs Virtual Machine': 'So sánh Container và Máy ảo (Virtual Machine)',
  'Full-text Search và JSON': 'Tìm kiếm toàn văn (Full-text Search) và JSON',
  'Window Functions và CTE': 'Hàm cửa sổ (Window Functions) và CTE',
  'Dark Mode & Component tái sử dụng': 'Chế độ tối và Component tái sử dụng',
  'Tư duy Utility-First & Layout': 'Tư duy Utility-First và Bố cục giao diện',
  'Next.js Full-stack từ A đến Z': 'Next.js Toàn diện từ A đến Z',
  'System Admin': 'Quản trị viên Hệ thống',
};

export function localizeContent(text, lang) {
  if (typeof text !== 'string' || !text) return text;
  const trimmed = text.trim();
  const sessionMatch = /^Session\s+(\d+)$/i.exec(trimmed);
  if (sessionMatch) {
    return lang === 'vi' ? `Buổi ${sessionMatch[1]}` : `Session ${sessionMatch[1]}`;
  }
  const buoiMatch = /^Buổi\s+(\d+)$/i.exec(trimmed);
  if (buoiMatch) {
    return lang === 'vi' ? `Buổi ${buoiMatch[1]}` : `Session ${buoiMatch[1]}`;
  }
  if (lang === 'en') {
    if (CONTENT_EN[trimmed]) return CONTENT_EN[trimmed];
    return text;
  }
  if (CONTENT_VI_POLISH[trimmed]) return CONTENT_VI_POLISH[trimmed];
  return text;
}

export function localizeCourse(course, lang) {
  if (!course) return course;
  return {
    ...course,
    rawTitle: course.rawTitle ?? course.title,
    title: localizeContent(course.title, lang),
    description: localizeContent(course.description, lang),
    objectives: localizeContent(course.objectives, lang),
    instructor_bio: localizeContent(course.instructor_bio, lang),
    chapters: Array.isArray(course.chapters)
      ? course.chapters.map((ch) => ({
          ...ch,
          title: localizeContent(ch.title, lang),
          description: localizeContent(ch.description, lang),
          lessons: Array.isArray(ch.lessons)
            ? ch.lessons.map((l) => ({
                ...l,
                title: localizeContent(l.title, lang),
              }))
            : ch.lessons,
          quizzes: Array.isArray(ch.quizzes)
            ? ch.quizzes.map((q) => ({
                ...q,
                title: localizeContent(q.title, lang),
                instructions: localizeContent(q.instructions, lang),
              }))
            : ch.quizzes,
        }))
      : course.chapters,
    instructor: course.instructor
      ? {
          ...course.instructor,
          bio: localizeContent(course.instructor.bio, lang),
        }
      : course.instructor,
  };
}

export function localizeClass(cls, lang) {
  if (!cls) return cls;
  let localizedSyllabus = cls.syllabus;
  if (Array.isArray(cls.syllabus)) {
    localizedSyllabus = cls.syllabus.map((s) => ({
      ...s,
      objective: localizeContent(s.objective, lang),
      objectives: localizeContent(s.objectives, lang),
      title: localizeContent(s.title, lang),
    }));
  } else if (cls.syllabus && typeof cls.syllabus === 'object') {
    localizedSyllabus = {
      ...cls.syllabus,
      objectives: localizeContent(cls.syllabus.objectives, lang),
      assessment: localizeContent(cls.syllabus.assessment, lang),
      start_time: localizeContent(cls.syllabus.start_time, lang),
      lessons: Array.isArray(cls.syllabus.lessons)
        ? cls.syllabus.lessons.map((s) => ({
            ...s,
            title: localizeContent(s.title, lang),
            objectives: localizeContent(s.objectives, lang),
            objective: localizeContent(s.objective, lang),
          }))
        : cls.syllabus.lessons,
    };
  }
  return {
    ...cls,
    rawTitle: cls.rawTitle ?? cls.title,
    title: localizeContent(cls.title, lang),
    description: localizeContent(cls.description, lang),
    objectives: localizeContent(cls.objectives, lang),
    assessment: localizeContent(cls.assessment, lang),
    schedule: localizeContent(cls.schedule, lang),
    syllabus: localizedSyllabus,
    courses: Array.isArray(cls.courses)
      ? cls.courses.map((entry) => {
          if (entry?.course) {
            return { ...entry, course: localizeCourse(entry.course, lang) };
          }
          return localizeCourse(entry, lang);
        })
      : cls.courses,
    instructor: cls.instructor
      ? {
          ...cls.instructor,
          bio: localizeContent(cls.instructor.bio, lang),
        }
      : cls.instructor,
  };
}

export function localizeDeck(deck, lang) {
  if (!deck) return deck;
  return {
    ...deck,
    title: localizeContent(deck.title, lang),
    description: localizeContent(deck.description, lang),
    course_title: localizeContent(deck.course_title, lang),
    course: deck.course ? { ...deck.course, title: localizeContent(deck.course.title, lang) } : deck.course,
    cards: Array.isArray(deck.cards)
      ? deck.cards.map((card) => ({
          ...card,
          front: localizeContent(card.front, lang),
          back: localizeContent(card.back, lang),
          hint: localizeContent(card.hint, lang),
        }))
      : deck.cards,
  };
}

export function localizePost(post, lang) {
  if (!post) return post;
  return {
    ...post,
    title: localizeContent(post.title, lang),
    excerpt: localizeContent(post.excerpt, lang),
    content: localizeContent(post.content, lang),
  };
}

export function localizeEnrollment(enr, lang) {
  if (!enr) return enr;
  return {
    ...enr,
    title: localizeContent(enr.title, lang),
  };
}
