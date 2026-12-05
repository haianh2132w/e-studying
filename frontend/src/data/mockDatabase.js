// Initial database matching the 18-table MySQL 3NF schema & UI screenshots from the USTH Programmize Report

export const INITIAL_SETTINGS = [
  { setting_id: 1, setting_name: 'Admin', type_id: null, type_name: 'User Role', priority: 1, value: 'ROLE_ADMIN', status: 1, description: 'Full platform control, user governance, master data and system settings.' },
  { setting_id: 2, setting_name: 'Instructor', type_id: null, type_name: 'User Role', priority: 2, value: 'ROLE_INSTRUCTOR', status: 1, description: 'Manage assigned courses, chapters, lessons, quizzes, and class syllabuses.' },
  { setting_id: 3, setting_name: 'Student', type_id: null, type_name: 'User Role', priority: 3, value: 'ROLE_STUDENT', status: 1, description: 'Enroll in courses and classes, watch lectures, complete quizzes, and write blog posts.' },
  { setting_id: 4, setting_name: 'Programming', type_id: null, type_name: 'Course Category', priority: 1, value: 'CAT_PROG', status: 1, description: 'Core software engineering, programming languages, and web development.' },
  { setting_id: 5, setting_name: 'Database', type_id: null, type_name: 'Course Category', priority: 2, value: 'CAT_DB', status: 1, description: 'Relational databases, SQL optimization, 3NF schema design, and cloud persistence.' },
  { setting_id: 6, setting_name: 'Cyber Security', type_id: null, type_name: 'Course Category', priority: 3, value: 'CAT_SEC', status: 1, description: 'Application security, RBAC, OWASP WSTG, penetration testing, and defense-in-depth.' },
  { setting_id: 7, setting_name: 'AI & Data Science', type_id: null, type_name: 'Course Category', priority: 4, value: 'CAT_DS', status: 1, description: 'Python data analysis, Pandas, visualization, and AI tools for developers.' },
  { setting_id: 8, setting_name: 'UI/UX Design', type_id: null, type_name: 'Course Category', priority: 5, value: 'CAT_UIUX', status: 1, description: 'User interface fundamentals, Figma wireframing, prototyping, and usability testing.' },
  { setting_id: 9, setting_name: 'DevOps & Cloud', type_id: null, type_name: 'Course Category', priority: 6, value: 'CAT_DEVOPS', status: 1, description: 'Docker containers, CI/CD pipelines, Linux administration, and cloud deployment.' },
  { setting_id: 10, setting_name: 'Community & Campus', type_id: null, type_name: 'Blog Category', priority: 1, value: 'BLOG_MARS', status: 1, description: 'Creative community articles, campus life, and fun student stories.' },
  { setting_id: 11, setting_name: 'Math', type_id: null, type_name: 'Blog Category', priority: 2, value: 'BLOG_MATH', status: 1, description: 'Discrete mathematics, algorithms, logic, and computational foundations.' },
  { setting_id: 12, setting_name: 'Security & Dev', type_id: null, type_name: 'Blog Category', priority: 3, value: 'BLOG_SEC', status: 0, description: 'Archived category for legacy security bulletins.' }
];

export const INITIAL_USERS = [
  {
    user_id: 1,
    fullname: 'Liam Nguyen',
    username: 'student01',
    email: 'liam.nguyen@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$xJwL5v5z8U6Q9kR3mP2n1eY8vK1wZ0qR4sT6uV8wX0yZ2aB4cD6eF',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-05'
  },
  {
    user_id: 2,
    fullname: 'Emma Wilson',
    username: 'student02',
    email: 'emma.wilson@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$TomHashBcryptSalt1024IterationsSecure',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-06'
  },
  {
    user_id: 3,
    fullname: 'Chloe Vo',
    username: 'student03',
    email: 'chloe.vo@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$JennyHashBcryptSalt1024IterationsSecure',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-07'
  },
  {
    user_id: 4,
    fullname: 'Noah Bui',
    username: 'student04',
    email: 'noah.bui@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$ColeHashBcryptSalt1024IterationsSecure',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-08'
  },
  {
    user_id: 5,
    fullname: 'Ethan Dang',
    username: 'student05',
    email: 'ethan.dang@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$TimHashBcryptSalt1024IterationsSecure',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-09'
  },
  {
    user_id: 6,
    fullname: 'Sophia Hoang',
    username: 'student06',
    email: 'sophia.hoang@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$Teacher1HashBcryptSalt1024Iterations',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-10'
  },
  {
    user_id: 7,
    fullname: 'Sarah Le',
    username: 'instructor04',
    email: 'sarah.le@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Instructor@123',
    password_hash: '$2a$10$Teacher01HashBcryptSalt1024Iterations',
    role_id: 2,
    role: 'Instructor',
    status: 1,
    created_at: '2025-01-10'
  },
  {
    user_id: 8,
    fullname: 'Mia Truong',
    username: 'student07',
    email: 'mia.truong@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$Teacher02HashBcryptSalt1024Iterations',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-11'
  },
  {
    user_id: 9,
    fullname: 'Prof. Alex Nguyen',
    username: 'instructor02',
    email: 'alex.nguyen@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Instructor@123',
    password_hash: '$2a$10$DeemceeHashBcryptSalt1024Iterations',
    role_id: 2,
    role: 'Instructor',
    status: 1,
    created_at: '2025-01-12'
  },
  {
    user_id: 10,
    fullname: 'David Pham',
    username: 'instructor03',
    email: 'david.pham@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Instructor@123',
    password_hash: '$2a$10$TrungHienHashBcryptSalt1024Iterations',
    role_id: 2,
    role: 'Instructor',
    status: 1,
    created_at: '2025-01-12'
  },
  {
    user_id: 11,
    fullname: 'Dr. Minh Tran',
    username: 'instructor01',
    email: 'minh.tran@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Instructor@123',
    password_hash: '$2a$10$HuyDepZaiHashBcryptSalt1024Iterations',
    role_id: 2,
    role: 'Instructor',
    status: 1,
    created_at: '2025-01-14'
  },
  {
    user_id: 12,
    fullname: 'System Admin',
    username: 'admin',
    email: 'admin@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Admin@123',
    password_hash: '$2a$10$AdminHuyNguyenBcryptSalt1024Iterations',
    role_id: 1,
    role: 'Admin',
    status: 1,
    created_at: '2025-01-01'
  },
  {
    user_id: 13,
    fullname: 'Lucas Do',
    username: 'student08',
    email: 'lucas.do@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$TrungHieuBcryptSalt1024Iterations',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-18'
  },
  {
    user_id: 14,
    fullname: 'Grace Vu',
    username: 'student09',
    email: 'grace.vu@programmize.edu',
    avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    password_plain: 'Student@123',
    password_hash: '$2a$10$ThaiThaiPentestBcryptSalt1024Iter',
    role_id: 3,
    role: 'Student',
    status: 1,
    created_at: '2025-01-19'
  }
];

export const INITIAL_COURSES = [
  {
    course_id: 1,
    course_name: 'ReactJS Advanced',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 99000,
    sale_price: 49000,
    thumbnail_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80',
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
     instructor_bio: 'Senior Frontend Architect & Full-Stack Instructor at Programmize. Specializes in React, UI/UX Systems, and Java Web.',
    duration: 4680,
    description: 'Modern frontend development with React, Hooks, Context API, role-based routing, and web application performance optimization.',
    status: 1,
    featured: true
  },
  {
    course_id: 2,
    course_name: 'Cyber Security Basics',
    category_id: 6,
    category_name: 'Cyber Security',
    listed_price: 99000,
    sale_price: 49000,
    thumbnail_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    instructor_bio: 'Application Security Researcher & Lead Instructor. Focused on OWASP WSTG, Penetration Testing, and Java EE Filter chains.',
    duration: 3600,
    description: 'Information security fundamentals: hands-on defense against SQL Injection, XSS, CSRF, IDOR, Bcrypt hashing, and penetration testing with Burp Suite.',
    status: 1,
    featured: true
  },
  {
    course_id: 3,
    course_name: 'Fundamental Databases',
    category_id: 5,
    category_name: 'Database',
    listed_price: 150000,
    sale_price: 120000,
    thumbnail_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80',
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    instructor_bio: 'Database Architect & Backend Engineer specializing in MySQL 8.0, 3NF normalization, and JDBC PreparedStatements.',
    duration: 800,
    description: '3NF relational database design with MySQL 8.0, query optimization under 500ms, transaction management, and Aiven Cloud MySQL integration.',
    status: 1,
    featured: true
  },
  {
    course_id: 4,
    course_name: 'Python Programming',
    category_id: 7,
    category_name: 'AI & Data Science',
    listed_price: 120000,
    sale_price: 89000,
    thumbnail_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&auto=format&fit=crop&q=80',
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    instructor_bio: 'Python & Data Science Educator helping students build a rock-solid foundation in scripting, automation, and data analysis.',
    duration: 3960,
    description: 'Master Python from scratch: core syntax, data structures, object-oriented programming, data analysis with Pandas, and visualization.',
    status: 1,
    featured: true
  },
  {
    course_id: 5,
    course_name: 'Java Web Basics',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 200000,
    sale_price: 190000,
    thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    instructor_id: 10,
    instructor_name: 'David Pham',
    instructor_bio: 'Enterprise Java Developer experienced in Jakarta EE, Servlet 5.0, JSP/JSTL, Apache Tomcat 10, and MVC architecture.',
    duration: 4680,
    description: 'Learn Java Web from A to Z with JSP/Servlet, clean MVC architecture, RBAC authorization, and online payment gateway integration.',
    status: 1,
    featured: true
  },
  {
    course_id: 6,
    course_name: 'C Programming',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 49000,
    sale_price: 40000,
    thumbnail_url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&auto=format&fit=crop&q=80',
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
    instructor_bio: 'Systems programming specialist teaching C, C++, memory management, and low-level computer architecture.',
    duration: 2400,
    description: 'Foundational C programming: pointers, dynamic memory allocation, core data structures, and algorithms for computer science students.',
    status: 1,
    featured: true
  },
  {
    course_id: 7,
    course_name: 'C++ Programming',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 49000,
    sale_price: 30000,
    thumbnail_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
    instructor_bio: 'Systems programming specialist teaching C, C++, OOP, and competitive programming.',
    duration: 2800,
    description: 'Object-oriented programming with C++ and the Standard Template Library (STL) for competitive programming and high-performance software.',
    status: 1,
    featured: true
  },
  {
    course_id: 8,
    course_name: 'Java Core',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 100000,
    sale_price: 100000,
    thumbnail_url: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&auto=format&fit=crop&q=80',
    instructor_id: 10,
    instructor_name: 'David Pham',
    instructor_bio: 'Java Backend Instructor.',
    duration: 3200,
    description: 'Master OOP, Collections Framework, Exception Handling, Java Streams, and Multithreading in Java.',
    status: 1,
    featured: true
  },
  {
    course_id: 9,
    course_name: 'Front - End Basics',
    category_id: 8,
    category_name: 'UI/UX Design',
    listed_price: 100000,
    sale_price: 90000,
    thumbnail_url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
    instructor_bio: 'Frontend & UI/UX Instructor.',
    duration: 4680,
    description: 'Design modern UI/UX interfaces with Figma, semantic HTML5, CSS3 Flexbox/Grid, Bootstrap 5.3, and ES6+ JavaScript.',
    status: 1,
    featured: true
  },
  {
    course_id: 10,
    course_name: 'AI Tools For Developers',
    category_id: 7,
    category_name: 'AI & Data Science',
    listed_price: 100000,
    sale_price: 80000,
    thumbnail_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80',
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    instructor_bio: 'AI & Security Engineer.',
    duration: 1800,
    description: 'Boost developer productivity 5x: write unit tests, conduct security reviews, and optimize SQL queries with modern AI tools.',
    status: 1,
    featured: true
  },
  {
    course_id: 11,
    course_name: 'Data Structures and Algorithms',
    category_id: 4,
    category_name: 'Programming',
    listed_price: 99000,
    sale_price: 49000,
    thumbnail_url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80',
    instructor_id: 7,
    instructor_name: 'Sarah Le',
    instructor_bio: 'Algorithms & Competitive Programming Mentor.',
    duration: 4200,
    description: 'In-depth data structures and algorithms: binary trees, graphs, dynamic programming, and technical interview preparation.',
    status: 1,
    featured: true
  },
  {
    course_id: 12,
    course_name: 'Docker & DevOps Fundamentals',
    category_id: 9,
    category_name: 'DevOps & Cloud',
    listed_price: 120000,
    sale_price: 79000,
    thumbnail_url: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&auto=format&fit=crop&q=80',
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
    instructor_bio: 'Full-Stack & DevOps Instructor specializing in Docker, CI/CD, and cloud deployments.',
    duration: 2400,
    description: 'Master Linux CLI, Git workflows, Docker containers, multi-service Docker Compose stacks, and automated CI/CD deployment pipelines.',
    status: 1,
    featured: true
  }
];

export const INITIAL_CHAPTERS = [
  // Course 1 & 9 UI/UX & Frontend chapters (matching Screenshot 7.4.2)
  {
    chapter_id: 101,
    course_id: 1,
    chapter_name: 'Chapter 1: UI/UX Fundamentals',
    description: 'Core principles of visual hierarchy, typography, color systems, and modern component architecture.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-05'
  },
  {
    chapter_id: 102,
    course_id: 1,
    chapter_name: 'Chapter 2: Design Tools and Wireframing',
    description: 'Using Figma, Sketch, and creating wireframes and prototypes',
    order_index: 2,
    status: 1,
    created_at: '2025-01-06'
  },
  {
    chapter_id: 103,
    course_id: 1,
    chapter_name: 'Chapter 3: User Research and Testing',
    description: 'Conducting usability studies, A/B testing, and translating wireframes into React components.',
    order_index: 3,
    status: 1,
    created_at: '2025-01-07'
  },
  // Course 4 Python Programming chapters (matching Screenshot 7.4.2 Lesson Player & 7.4.3 Instructor Course 7)
  {
    chapter_id: 201,
    course_id: 4,
    chapter_name: 'Chapter 1: Getting Started with Python',
    description: 'Introduction to Computer Science, installing Python 3, IDE configuration, and running your first script.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-08'
  },
  {
    chapter_id: 202,
    course_id: 4,
    chapter_name: 'Python Fundamentals',
    description: 'Variables, primitive data types, arithmetic operators, control flow, and functions.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-09'
  },
  {
    chapter_id: 203,
    course_id: 4,
    chapter_name: 'Data Analysis with Pandas & Visualization',
    description: 'Working with DataFrames, cleaning datasets, and plotting insightful charts.',
    order_index: 3,
    status: 1,
    created_at: '2025-01-10'
  },
  // Course 2 Cyber Security Basics chapters
  {
    chapter_id: 301,
    course_id: 2,
    chapter_name: 'Chapter 1: Authentication, Bcrypt & RBAC Filter Chain',
    description: 'Implementing multi-layered security filters, password salting with jBCrypt, and session rotation.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-10'
  },
  {
    chapter_id: 302,
    course_id: 2,
    chapter_name: 'Chapter 2: OWASP Top Vulnerabilities (SQLi, XSS, CSRF, IDOR)',
    description: 'Hands-on vulnerability discovery with Burp Suite, sqlmap, Nikto, and defensive coding with PreparedStatement.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-11'
  },
  // Course 3 Fundamental Databases chapters
  {
    chapter_id: 401,
    course_id: 3,
    chapter_name: 'Chapter 1: Relational Modeling & 3NF Normalization',
    description: 'Designing the 18-table Programmize ERD without data redundancy.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-11'
  },
  {
    chapter_id: 402,
    course_id: 3,
    chapter_name: 'Chapter 2: JDBC PreparedStatements & Transaction Control',
    description: 'Safe parameter binding, auto-generated keys, and atomic commit/rollback operations.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-12'
  },
  // Course 5 Java Web Basics chapters
  {
    chapter_id: 501,
    course_id: 5,
    chapter_name: 'Chapter 1: Jakarta Servlet 5.0 & JSP MVC Architecture',
    description: 'Request handling, Filter chains, Servlets, JSTL rendering, and separation of concerns.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-12'
  },
  {
    chapter_id: 502,
    course_id: 5,
    chapter_name: 'Chapter 2: RBAC Filters, Session Security & Payment Gateway',
    description: 'Protecting routes with Servlet Filters, HttpSession rotation, and server-side checkout verification.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-13'
  },
  // Course 6 C Programming chapters
  {
    chapter_id: 601,
    course_id: 6,
    chapter_name: 'Chapter 1: C Fundamentals, Memory Layout & Pointers',
    description: 'Compiling with GCC, stack vs heap memory, pointer arithmetic, and arrays.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-13'
  },
  {
    chapter_id: 602,
    course_id: 6,
    chapter_name: 'Chapter 2: Dynamic Memory, Structs & Linked Lists',
    description: 'Using malloc/calloc/free safely, preventing memory leaks, and building linked lists in C.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-14'
  },
  // Course 7 C++ Programming chapters
  {
    chapter_id: 701,
    course_id: 7,
    chapter_name: 'Chapter 1: Object-Oriented Programming & RAII in C++',
    description: 'Classes, constructors/destructors, inheritance, virtual functions, and smart pointers.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-14'
  },
  {
    chapter_id: 702,
    course_id: 7,
    chapter_name: 'Chapter 2: Standard Template Library (STL) & Algorithms',
    description: 'Mastering vector, map, unordered_map, priority_queue, iterators, and std::sort.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-15'
  },
  // Course 8 Java Core chapters
  {
    chapter_id: 801,
    course_id: 8,
    chapter_name: 'Chapter 1: OOP Principles, Interfaces & Collections Framework',
    description: 'Encapsulation, polymorphism, List/Set/Map implementations, and equals/hashCode contracts.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-15'
  },
  {
    chapter_id: 802,
    course_id: 8,
    chapter_name: 'Chapter 2: Java Streams, Exception Handling & Multithreading',
    description: 'Functional pipelines with Lambdas & Streams, custom exceptions, and ExecutorService concurrency.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-16'
  },
  // Course 9 Front - End Basics chapters
  {
    chapter_id: 901,
    course_id: 9,
    chapter_name: 'Chapter 1: Semantic HTML5, CSS Flexbox & Grid Systems',
    description: 'Accessible HTML structure, responsive CSS Flexbox/Grid layouts, and Figma-to-CSS workflow.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-16'
  },
  {
    chapter_id: 902,
    course_id: 9,
    chapter_name: 'Chapter 2: Modern JavaScript ES6+ & Interactive DOM',
    description: 'Arrow functions, destructuring, async/await fetch calls, and event delegation.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-17'
  },
  // Course 10 AI Tools For Developers chapters
  {
    chapter_id: 1001,
    course_id: 10,
    chapter_name: 'Chapter 1: Prompt Engineering & AI-Assisted Development',
    description: 'Structured prompting, context management, refactoring workflows, and avoiding AI hallucinations.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-17'
  },
  {
    chapter_id: 1002,
    course_id: 10,
    chapter_name: 'Chapter 2: Automated Testing, Security Reviews & SQL Tuning',
    description: 'Generating unit/E2E tests, auditing OWASP security issues, and optimizing slow database queries with AI.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-18'
  },
  // Course 11 Data Structures and Algorithms chapters
  {
    chapter_id: 1101,
    course_id: 11,
    chapter_name: 'Chapter 1: Trees, Heaps & Graph Traversal Algorithms',
    description: 'Binary Search Trees, BFS/DFS, Dijkstra shortest path, and complexity analysis.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-18'
  },
  {
    chapter_id: 1102,
    course_id: 11,
    chapter_name: 'Chapter 2: Dynamic Programming & Technical Interview Patterns',
    description: 'Memoization vs tabulation, sliding window, two pointers, and knapsack state transitions.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-19'
  },
  // Course 12 Docker & DevOps Fundamentals chapters
  {
    chapter_id: 1201,
    course_id: 12,
    chapter_name: 'Chapter 1: Linux CLI, Git & Docker Containers',
    description: 'Containerization fundamentals, writing production Dockerfiles, and orchestrating services with Docker Compose.',
    order_index: 1,
    status: 1,
    created_at: '2025-01-19'
  },
  {
    chapter_id: 1202,
    course_id: 12,
    chapter_name: 'Chapter 2: CI/CD Pipelines & Cloud Deployment',
    description: 'Automated testing with GitHub Actions, Nginx reverse proxies, HTTPS certificates, and zero-downtime releases.',
    order_index: 2,
    status: 1,
    created_at: '2025-01-20'
  }
];

export const INITIAL_LESSONS = [
  // Chapter 101 (Course 1)
  {
    lesson_id: 1001,
    chapter_id: 101,
    lesson_name: '1.1: Introduction to Design Systems & Component Thinking',
    lesson_type: 'VIDEO',
    content: '<h3>Design Systems & Component Thinking</h3><p>Learn how modern interfaces are decomposed into reusable tokens, atomic elements, and responsive layouts.</p><ul><li>Typography scales and contrast ratios</li><li>8pt spacing grid system</li><li>Consistent interactive states (hover, focus, disabled)</li></ul>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    duration: 720,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 1, resource_name: 'UI-UX-Design-System-Slides.pdf', resource_type: 'PDF', file_size: '2.4 MB' },
      { resource_id: 2, resource_name: 'Figma-Starter-Kit.fig', resource_type: 'FILE', file_size: '4.1 MB' }
    ]
  },
  {
    lesson_id: 1002,
    chapter_id: 101,
    lesson_name: '1.2: Color Theory, Accessibility & Responsive Breakpoints',
    lesson_type: 'VIDEO',
    content: '<h3>Accessibility & Responsive Layouts</h3><p>Ensuring WCAG 2.1 AA compliance across desktop, tablet, and mobile viewports with under 3s page load latency.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 102 (Course 1 - exact match with Screenshot 7.4.2)
  {
    lesson_id: 1003,
    chapter_id: 102,
    lesson_name: '2.1: Getting Started with Figma',
    lesson_type: 'VIDEO',
    content: '<h3>Getting Started with Figma</h3><p>Setting up frames, auto-layout, constraints, and shared component libraries for rapid wireframing.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: [
      { resource_id: 3, resource_name: 'Figma-Shortcuts-CheatSheet.pdf', resource_type: 'PDF', file_size: '1.1 MB' }
    ]
  },
  {
    lesson_id: 1004,
    chapter_id: 102,
    lesson_name: '2.2: Creating Wireframes',
    lesson_type: 'VIDEO',
    content: '<h3>Creating High-Conversion Wireframes</h3><p>Designing the Guest, Student, Instructor, and Admin user flows from low-fidelity sketches to interactive prototypes.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 103 (Course 1)
  {
    lesson_id: 1005,
    chapter_id: 103,
    lesson_name: '3.1: Usability Testing & React State Integration',
    lesson_type: 'VIDEO',
    content: '<h3>Usability Testing & React Implementation</h3><p>Transforming validated prototypes into modular React components with clean state management.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 1006,
    chapter_id: 103,
    lesson_name: '3.2: Performance Optimization (<3s Load Latency)',
    lesson_type: 'VIDEO',
    content: '<h3>Optimizing Web Performance</h3><p>Code splitting, asset compression via Cloudinary CDN, and minimizing re-renders.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 201 (Course 4 Python - exact match with Screenshot 7.4.2 Lesson Player)
  {
    lesson_id: 2001,
    chapter_id: 201,
    lesson_name: '1. What is Python?',
    lesson_type: 'VIDEO',
    content: '<h3>What is Computer Science & Python?</h3><p>Python is an interpreted, high-level, general-purpose programming language created by Guido van Rossum. Its design philosophy emphasizes code readability with the use of significant indentation.</p><h4>Key Takeaways:</h4><ul><li>Why Python is the #1 language for Data Science, AI, and Backend Automation.</li><li>How the Python Interpreter executes bytecode on the Python Virtual Machine (PVM).</li><li>Writing clean, Pythonic code following PEP 8 standards.</li></ul>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    duration: 600,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 4, resource_name: 'Lecture-01-What-Is-Python.pdf', resource_type: 'PDF', file_size: '1.8 MB' },
      { resource_id: 5, resource_name: 'hello_world_examples.py', resource_type: 'CODE', file_size: '12 KB' }
    ]
  },
  {
    lesson_id: 2002,
    chapter_id: 201,
    lesson_name: '2. Installing Python and IDE Setup',
    lesson_type: 'VIDEO',
    content: '<h3>Installing Python 3.12 & Configuring VS Code / PyCharm</h3><p>Step-by-step guide to setting up virtual environments (<code>venv</code>), managing packages with <code>pip</code>, and configuring linters.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 2,
    is_preview: 1,
    status: 1,
    resources: []
  },
  {
    lesson_id: 2003,
    chapter_id: 201,
    lesson_name: '6. Python Test',
    lesson_type: 'VIDEO',
    content: '<h3>Hands-on Python Environment Verification</h3><p>Running interactive scripts in REPL and verifying standard library modules.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 3,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 202 (Course 4 Python Fundamentals)
  {
    lesson_id: 2004,
    chapter_id: 202,
    lesson_name: '1. Variables and Data Types',
    lesson_type: 'VIDEO',
    content: '<h3>Variables and Dynamic Typing in Python</h3><p>Working with integers, floats, strings, booleans, lists, tuples, sets, and dictionaries.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 2005,
    chapter_id: 202,
    lesson_name: '2. Operators and Expressions',
    lesson_type: 'VIDEO',
    content: '<h3>Arithmetic, Comparison, Logical & Bitwise Operators</h3><p>Building complex boolean expressions and mastering operator precedence.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 301 & 302 (Course 2 Cyber Security)
  {
    lesson_id: 3001,
    chapter_id: 301,
    lesson_name: '1.1: Defense-in-Depth Filter Architecture & Bcrypt Hashing',
    lesson_type: 'VIDEO',
    content: '<h3>Multi-Layered Security Filter Chain</h3><p>Understanding how <code>RateLimitFilter</code>, <code>SecurityHeadersFilter</code>, <code>XSSFilter</code>, <code>SessionSecurityFilter</code>, and <code>AuthorizationFilter</code> protect web endpoints.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 6, resource_name: 'Security-Filter-Architecture.pdf', resource_type: 'PDF', file_size: '3.2 MB' }
    ]
  },
  {
    lesson_id: 3002,
    chapter_id: 302,
    lesson_name: '2.1: Preventing SQL Injection, XSS, CSRF & Price Manipulation IDOR',
    lesson_type: 'VIDEO',
    content: '<h3>Mitigating OWASP Top 10 Vulnerabilities</h3><p>Comparing vulnerable string-concatenated SQL with parameterized <code>PreparedStatement</code>, Synchronizer CSRF tokens, and server-side price lookup before VNPay redirection.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 950,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Chapter 401 & 402 (Course 3 Fundamental Databases)
  {
    lesson_id: 4001,
    chapter_id: 401,
    lesson_name: '1.1: 3NF Database Normalization & ERD Design',
    lesson_type: 'VIDEO',
    content: '<h3>Designing the 18-Table E-Learning Schema</h3><p>Eliminating transitive dependencies and designing recursive lookup tables like <code>setting</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 800,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 7, resource_name: '3NF-ERD-Blueprint.pdf', resource_type: 'PDF', file_size: '2.1 MB' }
    ]
  },
  {
    lesson_id: 4002,
    chapter_id: 402,
    lesson_name: '2.1: Parameterized Queries, Indexing & ACID Transactions',
    lesson_type: 'VIDEO',
    content: '<h3>Atomic Transactions & Composite Indexes</h3><p>Learn how B-Tree composite indexes cut query latency below 500ms and how commit/rollback protects payment consistency.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: [
      { resource_id: 8, resource_name: 'MySQL-Transaction-Cheatsheet.pdf', resource_type: 'PDF', file_size: '1.4 MB' }
    ]
  },
  // Course 5 Java Web Basics
  {
    lesson_id: 5001,
    chapter_id: 501,
    lesson_name: '1.1: Servlet Lifecycle, HttpServletRequest & Dispatcher',
    lesson_type: 'VIDEO',
    content: '<h3>Jakarta Servlet 5.0 Request Pipeline</h3><p>Understand <code>init()</code>, <code>service()</code>, <code>doGet()</code>, <code>doPost()</code>, and clean MVC forwarding to JSP views.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 9, resource_name: 'Servlet-MVC-Starter.zip', resource_type: 'CODE', file_size: '1.6 MB' }
    ]
  },
  {
    lesson_id: 5002,
    chapter_id: 501,
    lesson_name: '1.2: JSP Expression Language (EL), JSTL & DAO Layer',
    lesson_type: 'VIDEO',
    content: '<h3>Separating Views from Business Logic</h3><p>Render dynamic tables safely with <code>&lt;c:out&gt;</code> XSS escaping and organize MySQL access with DAO classes.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 5003,
    chapter_id: 502,
    lesson_name: '2.1: Building an RBAC AuthorizationFilter & CSRF Protection',
    lesson_type: 'VIDEO',
    content: '<h3>Role-Based Access Control with Servlet Filters</h3><p>Intercept incoming requests to verify session roles (Student, Instructor, Admin) and validate CSRF tokens on every POST form.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 960,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 5004,
    chapter_id: 502,
    lesson_name: '2.2: Integrating Server-Side Payment Checkout & Return Callbacks',
    lesson_type: 'VIDEO',
    content: '<h3>Tamper-Proof Payment Callbacks</h3><p>Generate HMAC-SHA512 signed payment requests, verify transaction status on callback, and activate student enrollments atomically.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 6 C Programming
  {
    lesson_id: 6001,
    chapter_id: 601,
    lesson_name: '1.1: C Compilation Pipeline, Data Types & Stack Frames',
    lesson_type: 'VIDEO',
    content: '<h3>From Source Code to Machine Binary</h3><p>Explore preprocessing, compilation, assembly, linking with GCC, and how local variables live on the call stack.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 10, resource_name: 'C-Memory-Model-Slides.pdf', resource_type: 'PDF', file_size: '1.9 MB' }
    ]
  },
  {
    lesson_id: 6002,
    chapter_id: 601,
    lesson_name: '1.2: Pointers, Dereferencing & Array Decay',
    lesson_type: 'VIDEO',
    content: '<h3>Mastering Pointers in C</h3><p>Understand address-of (<code>&amp;</code>), dereference (<code>*</code>), pointer arithmetic, and passing values by reference to functions.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 6003,
    chapter_id: 602,
    lesson_name: '2.1: Dynamic Allocation with malloc, calloc, realloc & free',
    lesson_type: 'VIDEO',
    content: '<h3>Heap Memory Management Without Leaks</h3><p>Allocate variable-sized buffers safely, always check for <code>NULL</code>, and avoid dangling pointers or double-free bugs.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 6004,
    chapter_id: 602,
    lesson_name: '2.2: Building a Singly Linked List Using Structs',
    lesson_type: 'VIDEO',
    content: '<h3>Structs & Self-Referential Nodes</h3><p>Implement insertion, traversal, deletion, and full memory cleanup for a singly linked list in C.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 7 C++ Programming
  {
    lesson_id: 7001,
    chapter_id: 701,
    lesson_name: '1.1: Classes, Encapsulation, Constructors & RAII',
    lesson_type: 'VIDEO',
    content: '<h3>Resource Acquisition Is Initialization (RAII)</h3><p>Bind heap and file resources to object lifetimes using constructors, destructors, and <code>std::unique_ptr</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 11, resource_name: 'Modern-Cpp-RAII-Guide.pdf', resource_type: 'PDF', file_size: '1.5 MB' }
    ]
  },
  {
    lesson_id: 7002,
    chapter_id: 701,
    lesson_name: '1.2: Inheritance, Virtual Methods & Polymorphism',
    lesson_type: 'VIDEO',
    content: '<h3>Runtime Polymorphism & vtables</h3><p>Use <code>virtual</code>, <code>override</code>, and abstract base classes to design extensible C++ architectures.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 7003,
    chapter_id: 702,
    lesson_name: '2.1: STL Sequence & Associative Containers',
    lesson_type: 'VIDEO',
    content: '<h3>Choosing the Right STL Container</h3><p>Compare time complexities and memory trade-offs of <code>std::vector</code>, <code>std::deque</code>, <code>std::map</code>, and <code>std::unordered_map</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 7004,
    chapter_id: 702,
    lesson_name: '2.2: Iterators, Lambdas & std::algorithm in Competitive Programming',
    lesson_type: 'VIDEO',
    content: '<h3>Writing Concise High-Speed C++</h3><p>Use <code>std::sort</code>, <code>std::lower_bound</code>, and custom lambda comparators to solve algorithmic problems cleanly.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 8 Java Core
  {
    lesson_id: 8001,
    chapter_id: 801,
    lesson_name: '1.1: Four Pillars of OOP, Abstract Classes & Interfaces',
    lesson_type: 'VIDEO',
    content: '<h3>Clean Object-Oriented Design in Java</h3><p>Design loosely coupled components using interfaces, dependency inversion, and immutable DTO classes.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 12, resource_name: 'Java-Core-OOP-Notes.pdf', resource_type: 'PDF', file_size: '2.0 MB' }
    ]
  },
  {
    lesson_id: 8002,
    chapter_id: 801,
    lesson_name: '1.2: Java Collections Framework (ArrayList, HashSet, HashMap)',
    lesson_type: 'VIDEO',
    content: '<h3>Inside HashMap & Hashing Contracts</h3><p>Understand bucket hashing, collisions, treeification in Java 8+, and why overriding <code>equals()</code> requires overriding <code>hashCode()</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 8003,
    chapter_id: 802,
    lesson_name: '2.1: Functional Programming with Lambdas, Optional & Streams API',
    lesson_type: 'VIDEO',
    content: '<h3>Declarative Data Pipelines in Java</h3><p>Chain <code>filter()</code>, <code>map()</code>, <code>groupingBy()</code>, and eliminate <code>NullPointerException</code> with <code>Optional</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 8004,
    chapter_id: 802,
    lesson_name: '2.2: Checked vs Unchecked Exceptions & ExecutorService Threads',
    lesson_type: 'VIDEO',
    content: '<h3>Robust Error Handling & Concurrency</h3><p>Manage thread pools safely with <code>ExecutorService</code> and <code>CompletableFuture</code> without race conditions.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 960,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 9 Front - End Basics
  {
    lesson_id: 9001,
    chapter_id: 901,
    lesson_name: '1.1: Semantic HTML5, Forms & WCAG Accessibility',
    lesson_type: 'VIDEO',
    content: '<h3>Meaningful Document Structure</h3><p>Use <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, and accessible form labels for SEO and screen readers.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 13, resource_name: 'HTML5-CSS3-Starter-Kit.zip', resource_type: 'CODE', file_size: '1.2 MB' }
    ]
  },
  {
    lesson_id: 9002,
    chapter_id: 901,
    lesson_name: '1.2: Responsive Layouts with CSS Flexbox, Grid & Variables',
    lesson_type: 'VIDEO',
    content: '<h3>Modern Layout Engineering</h3><p>Build fluid multi-column grids, dark/light theme CSS custom properties, and mobile-first breakpoints.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 9003,
    chapter_id: 902,
    lesson_name: '2.1: JavaScript ES6+ Essentials (Destructuring, Modules, Spread)',
    lesson_type: 'VIDEO',
    content: '<h3>Writing Modern Clean JavaScript</h3><p>Master <code>let/const</code>, template literals, array methods (<code>map</code>, <code>filter</code>, <code>reduce</code>), and ES module imports.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 9004,
    chapter_id: 902,
    lesson_name: '2.2: Async/Await, Fetch API & DOM Event Delegation',
    lesson_type: 'VIDEO',
    content: '<h3>Connecting Frontend UI to REST APIs</h3><p>Fetch JSON data asynchronously, handle loading/error states gracefully, and update the DOM without page reloads.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    pdf_url: '',
    duration: 840,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 10 AI Tools For Developers
  {
    lesson_id: 10001,
    chapter_id: 1001,
    lesson_name: '1.1: Structured Prompting & Context Engineering for Coding',
    lesson_type: 'VIDEO',
    content: '<h3>Getting Production-Grade Code from AI</h3><p>Provide clear constraints, file context, expected interfaces, and edge cases to multiply engineering velocity safely.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 600,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 14, resource_name: 'Developer-Prompt-Playbook.pdf', resource_type: 'PDF', file_size: '1.7 MB' }
    ]
  },
  {
    lesson_id: 10002,
    chapter_id: 1001,
    lesson_name: '1.2: AI Refactoring, Debugging & Detecting Hallucinations',
    lesson_type: 'VIDEO',
    content: '<h3>Verify Before You Ship</h3><p>Use AI to diagnose stack traces and refactor legacy modules while verifying APIs, types, and edge cases with automated checks.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 660,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 10003,
    chapter_id: 1002,
    lesson_name: '2.1: Generating Unit & Integration Tests with Vitest / Jest',
    lesson_type: 'VIDEO',
    content: '<h3>AI-Accelerated Test Coverage</h3><p>Turn specification edge cases into comprehensive unit tests, mocks, and regression test suites in minutes.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 10004,
    chapter_id: 1002,
    lesson_name: '2.2: AI Security Auditing & SQL Execution Plan Optimization',
    lesson_type: 'VIDEO',
    content: '<h3>Faster Reviews & Faster Queries</h3><p>Combine AI code review prompts with <code>EXPLAIN ANALYZE</code> to spot N+1 queries, missing indexes, and authorization gaps.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 11 Data Structures and Algorithms
  {
    lesson_id: 11001,
    chapter_id: 1101,
    lesson_name: '1.1: Binary Search Trees, Balanced Trees & Priority Heaps',
    lesson_type: 'VIDEO',
    content: '<h3>Logarithmic Search & Priority Queues</h3><p>Analyze O(log n) tree operations, tree traversals (inorder, preorder, postorder), and binary heap scheduling.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 15, resource_name: 'Big-O-And-Trees-CheatSheet.pdf', resource_type: 'PDF', file_size: '2.3 MB' }
    ]
  },
  {
    lesson_id: 11002,
    chapter_id: 1101,
    lesson_name: '1.2: Graph Representations, BFS, DFS & Dijkstra Shortest Path',
    lesson_type: 'VIDEO',
    content: '<h3>Solving Real-World Graph Problems</h3><p>Compare adjacency lists vs matrices, detect cycles with DFS, find shortest paths with BFS and Dijkstra using a min-heap.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 960,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 11003,
    chapter_id: 1102,
    lesson_name: '2.1: Dynamic Programming — Memoization vs Bottom-Up Tabulation',
    lesson_type: 'VIDEO',
    content: '<h3>Breaking Problems into Overlapping Subproblems</h3><p>Step through Fibonacci, Coin Change, Longest Common Subsequence, and 0/1 Knapsack state transitions.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    pdf_url: '',
    duration: 960,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 11004,
    chapter_id: 1102,
    lesson_name: '2.2: Sliding Window, Two Pointers & Coding Interview Strategy',
    lesson_type: 'VIDEO',
    content: '<h3>From Brute Force to Optimal O(n)</h3><p>Recognize classic interview patterns, communicate trade-offs clearly, and verify edge cases on dry runs.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    pdf_url: '',
    duration: 900,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  // Course 12 Docker & DevOps Fundamentals
  {
    lesson_id: 12001,
    chapter_id: 1201,
    lesson_name: '1.1: Containerization Fundamentals & Multi-Stage Dockerfiles',
    lesson_type: 'VIDEO',
    content: '<h3>Packaging Apps with Docker</h3><p>Understand image layers, caching, non-root users, and multi-stage builds to shrink Node.js and Java container images by 80%.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 1,
    status: 1,
    resources: [
      { resource_id: 16, resource_name: 'Docker-Production-CheatSheet.pdf', resource_type: 'PDF', file_size: '1.5 MB' }
    ]
  },
  {
    lesson_id: 12002,
    chapter_id: 1201,
    lesson_name: '1.2: Multi-Container Stacks with Docker Compose & Volumes',
    lesson_type: 'VIDEO',
    content: '<h3>Running Frontend, Backend & MySQL Together</h3><p>Define isolated bridge networks, persistent database volumes, and health checks inside <code>docker-compose.yml</code>.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 12003,
    chapter_id: 1202,
    lesson_name: '2.1: Automated Build, Lint & Test Pipelines with GitHub Actions',
    lesson_type: 'VIDEO',
    content: '<h3>Continuous Integration on Every Push</h3><p>Configure workflow triggers, dependency caching, secrets management, and automated pull-request verification gates.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    pdf_url: '',
    duration: 720,
    order_index: 1,
    is_preview: 0,
    status: 1,
    resources: []
  },
  {
    lesson_id: 12004,
    chapter_id: 1202,
    lesson_name: '2.2: Nginx Reverse Proxy, HTTPS & Cloud Deployment',
    lesson_type: 'VIDEO',
    content: '<h3>Shipping Safely to Production</h3><p>Route frontend and <code>/api</code> traffic through Nginx with Let\'s Encrypt TLS, environment variables, and rolling restarts.</p>',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    pdf_url: '',
    duration: 780,
    order_index: 2,
    is_preview: 0,
    status: 1,
    resources: []
  }
];

export const INITIAL_QUIZZES = [
  {
    quiz_id: 1,
    chapter_id: 201,
    course_id: 4,
    title: 'Quiz: First quiz',
    description: 'Practice assessment covering computer science basics, Python interpreter architecture, and PEP 8 fundamentals.',
    questions: [
      {
        question_id: 101,
        content: 'What is the primary role of the Python Interpreter when executing a .py script?',
        explanation: 'Python compiles source code into bytecode (.pyc) and executes it on the Python Virtual Machine (PVM).',
        answers: [
          { answer_id: 1, content: 'It compiles source code into bytecode and runs it on the Python Virtual Machine (PVM)', is_correct: true },
          { answer_id: 2, content: 'It requires manual memory allocation with malloc() and free() before execution', is_correct: false },
          { answer_id: 3, content: 'It only runs inside a web browser DOM like client-side JavaScript', is_correct: false },
          { answer_id: 4, content: 'It converts Python code directly into MySQL stored procedures', is_correct: false }
        ]
      },
      {
        question_id: 102,
        content: 'Which command creates an isolated virtual environment in Python 3?',
        explanation: 'The built-in venv module is invoked via python -m venv <env_name>.',
        answers: [
          { answer_id: 5, content: 'python -m venv .venv', is_correct: true },
          { answer_id: 6, content: 'pip install --global-isolation', is_correct: false },
          { answer_id: 7, content: 'javac -cp . Main.py', is_correct: false },
          { answer_id: 8, content: 'npm init python-env', is_correct: false }
        ]
      },
      {
        question_id: 103,
        content: 'How does Python define code blocks such as loops, conditionals, and functions?',
        explanation: 'Python uses consistent whitespace indentation (typically 4 spaces per PEP 8) instead of curly braces.',
        answers: [
          { answer_id: 9, content: 'By indentation level (typically 4 spaces per PEP 8)', is_correct: true },
          { answer_id: 10, content: 'Only with curly braces { } and semicolons ;', is_correct: false },
          { answer_id: 11, content: 'Using BEGIN and END SQL keywords', is_correct: false },
          { answer_id: 12, content: 'With XML closing tags', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 2,
    chapter_id: 201,
    course_id: 4,
    title: 'Quiz: Second quiz',
    description: 'Practice quiz on Python data types, variables, and basic input/output operations.',
    questions: [
      {
        question_id: 201,
        content: 'Which of the following is an immutable built-in data type in Python?',
        explanation: 'Tuples (tuple) cannot be modified after creation, whereas lists, dicts, and sets are mutable.',
        answers: [
          { answer_id: 13, content: 'tuple', is_correct: true },
          { answer_id: 14, content: 'list', is_correct: false },
          { answer_id: 15, content: 'dict', is_correct: false },
          { answer_id: 16, content: 'set', is_correct: false }
        ]
      },
      {
        question_id: 202,
        content: 'What is the output of type(3.14) in Python?',
        explanation: 'Decimal numbers are represented as float objects in Python.',
        answers: [
          { answer_id: 17, content: "<class 'float'>", is_correct: true },
          { answer_id: 18, content: "<class 'decimal'>", is_correct: false },
          { answer_id: 19, content: "<class 'int'>", is_correct: false },
          { answer_id: 20, content: "<class 'str'>", is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 3,
    chapter_id: 102,
    course_id: 1,
    title: 'Quiz: Figma & Wireframing Mastery',
    description: 'Check your understanding of Auto-Layout, Wireframing, and UI/UX workflows.',
    questions: [
      {
        question_id: 301,
        content: 'What is the main advantage of using Figma Auto-Layout when designing UI components?',
        explanation: 'Auto-Layout allows frames to dynamically resize as content changes, closely mirroring CSS Flexbox.',
        answers: [
          { answer_id: 21, content: 'Components dynamically resize and adapt to padding, spacing, and text changes like CSS Flexbox', is_correct: true },
          { answer_id: 22, content: 'It automatically writes backend MySQL queries', is_correct: false },
          { answer_id: 23, content: 'It encrypts user passwords with BCrypt', is_correct: false },
          { answer_id: 24, content: 'It replaces the need for HTML', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 4,
    chapter_id: 302,
    course_id: 2,
    title: 'Quiz: Web Security & OWASP Defense',
    description: 'Test your knowledge on SQL Injection, XSS, CSRF Synchronizer Tokens, and Bcrypt.',
    questions: [
      {
        question_id: 401,
        content: 'Why does PreparedStatement completely prevent SQL Injection compared to string concatenation?',
        explanation: 'PreparedStatement compiles the SQL structure upfront and sends bound parameters separately as literal data, never executable SQL code.',
        answers: [
          { answer_id: 25, content: 'The SQL query structure is compiled once and parameters are bound strictly as literal data, never executable code', is_correct: true },
          { answer_id: 26, content: 'It hides the URL bar in the user browser', is_correct: false },
          { answer_id: 27, content: 'It disables port 8080 on Apache Tomcat', is_correct: false },
          { answer_id: 28, content: 'It converts all SQL tables into Excel files', is_correct: false }
        ]
      },
      {
        question_id: 402,
        content: 'How does the Synchronizer Token Pattern protect against Cross-Site Request Forgery (CSRF)?',
        explanation: 'A cryptographically random token stored in the user session is required in every state-changing POST request.',
        answers: [
          { answer_id: 29, content: 'By requiring a session-bound SecureRandom CSRF token on every state-changing POST request', is_correct: true },
          { answer_id: 30, content: 'By trusting hidden pricePaid inputs from any external HTML form', is_correct: false },
          { answer_id: 31, content: 'By storing plaintext passwords in localStorage', is_correct: false },
          { answer_id: 32, content: 'By allowing cross-origin form submissions without validation', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 5,
    chapter_id: 402,
    course_id: 3,
    title: 'Quiz: 3NF Normalization & Transactions',
    description: 'Check your mastery of relational normalization, B-Tree indexing, and ACID transactions.',
    questions: [
      {
        question_id: 501,
        content: 'Which anomaly does Third Normal Form (3NF) specifically eliminate?',
        explanation: '3NF removes transitive dependencies where a non-key column depends on another non-key column.',
        answers: [
          { answer_id: 33, content: 'Transitive dependencies between non-key attributes', is_correct: true },
          { answer_id: 34, content: 'The need for primary keys on tables', is_correct: false },
          { answer_id: 35, content: 'Foreign key constraints between tables', is_correct: false },
          { answer_id: 36, content: 'Auto-increment integer IDs', is_correct: false }
        ]
      },
      {
        question_id: 502,
        content: 'What happens if an error occurs halfway through a SQL transaction?',
        explanation: 'Atomicity ensures all partial writes are rolled back so the database stays consistent.',
        answers: [
          { answer_id: 37, content: 'All operations in the transaction are rolled back', is_correct: true },
          { answer_id: 38, content: 'Only the failing query is skipped while earlier writes remain', is_correct: false },
          { answer_id: 39, content: 'The entire table is dropped automatically', is_correct: false },
          { answer_id: 40, content: 'Indexes are permanently disabled', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 6,
    chapter_id: 502,
    course_id: 5,
    title: 'Quiz: Java Web MVC & Servlet Security',
    description: 'Assess your understanding of Jakarta Servlet lifecycles, JSTL escaping, and RBAC Filter chains.',
    questions: [
      {
        question_id: 601,
        content: 'Why should JSTL <c:out> be used when rendering user-supplied strings in JSP?',
        explanation: '<c:out> HTML-encodes special characters like < and >, preventing Reflected and Stored XSS.',
        answers: [
          { answer_id: 41, content: 'It automatically HTML-escapes special characters to prevent XSS', is_correct: true },
          { answer_id: 42, content: 'It compiles JavaScript directly into bytecode', is_correct: false },
          { answer_id: 43, content: 'It bypasses Servlet Filters for faster loading', is_correct: false },
          { answer_id: 44, content: 'It connects directly to MySQL without a DAO', is_correct: false }
        ]
      },
      {
        question_id: 602,
        content: 'Where should role-based authorization checks be enforced in a Java Web MVC app?',
        explanation: 'Enforcing RBAC centrally in a Servlet Filter prevents accidental bypass on individual endpoints.',
        answers: [
          { answer_id: 45, content: 'In a server-side Servlet Filter before requests reach protected Servlets', is_correct: true },
          { answer_id: 46, content: 'Only by hiding navigation links with CSS display: none', is_correct: false },
          { answer_id: 47, content: 'In browser cookies editable by JavaScript', is_correct: false },
          { answer_id: 48, content: 'Inside SQL table comments', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 7,
    chapter_id: 602,
    course_id: 6,
    title: 'Quiz: C Pointers & Dynamic Memory',
    description: 'Verify your understanding of pointers, stack vs heap allocation, and memory safety in C.',
    questions: [
      {
        question_id: 701,
        content: 'Which function dynamically allocates heap memory in C and returns a void* pointer?',
        explanation: 'malloc(size) allocates uninitialized bytes on the heap and returns NULL if allocation fails.',
        answers: [
          { answer_id: 49, content: 'malloc()', is_correct: true },
          { answer_id: 50, content: 'printf()', is_correct: false },
          { answer_id: 51, content: 'sizeof()', is_correct: false },
          { answer_id: 52, content: 'strlen()', is_correct: false }
        ]
      },
      {
        question_id: 702,
        content: 'What bug occurs when heap memory allocated with malloc() is never released with free()?',
        explanation: 'Unreleased heap allocations accumulate over time and cause a memory leak.',
        answers: [
          { answer_id: 53, content: 'A memory leak', is_correct: true },
          { answer_id: 54, content: 'A compile-time syntax error', is_correct: false },
          { answer_id: 55, content: 'Automatic garbage collection', is_correct: false },
          { answer_id: 56, content: 'Division by zero', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 8,
    chapter_id: 702,
    course_id: 7,
    title: 'Quiz: C++ OOP & STL Containers',
    description: 'Test your knowledge of RAII, smart pointers, and C++ STL time complexities.',
    questions: [
      {
        question_id: 801,
        content: 'What is the average time complexity of lookup in std::unordered_map?',
        explanation: 'std::unordered_map is backed by a hash table, providing O(1) average lookup time.',
        answers: [
          { answer_id: 57, content: 'O(1) average', is_correct: true },
          { answer_id: 58, content: 'O(n log n) always', is_correct: false },
          { answer_id: 59, content: 'O(n^2) average', is_correct: false },
          { answer_id: 60, content: 'O(2^n)', is_correct: false }
        ]
      },
      {
        question_id: 802,
        content: 'Which modern C++ smart pointer enforces sole ownership and automatically frees memory when out of scope?',
        explanation: 'std::unique_ptr cannot be copied, guaranteeing single ownership and automatic RAII cleanup.',
        answers: [
          { answer_id: 61, content: 'std::unique_ptr', is_correct: true },
          { answer_id: 62, content: 'void*', is_correct: false },
          { answer_id: 63, content: 'std::vector<int>', is_correct: false },
          { answer_id: 64, content: 'char[]', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 9,
    chapter_id: 802,
    course_id: 8,
    title: 'Quiz: Java Collections & Streams API',
    description: 'Check your understanding of HashMap contracts, Java Streams, and Optional.',
    questions: [
      {
        question_id: 901,
        content: 'In Java, if two objects are equal according to equals(), what MUST be true about hashCode()?',
        explanation: 'Equal objects must produce the exact same hashCode() so HashMap and HashSet locate them in the same bucket.',
        answers: [
          { answer_id: 65, content: 'They must return the same integer hashCode()', is_correct: true },
          { answer_id: 66, content: 'They must return completely different hash codes', is_correct: false },
          { answer_id: 67, content: 'hashCode() must always throw an exception', is_correct: false },
          { answer_id: 68, content: 'They cannot be stored in any Collection', is_correct: false }
        ]
      },
      {
        question_id: 902,
        content: 'Which Java Stream operation is a terminal operation that triggers pipeline execution?',
        explanation: 'collect() is terminal, whereas filter() and map() are lazy intermediate operations.',
        answers: [
          { answer_id: 69, content: 'collect()', is_correct: true },
          { answer_id: 70, content: 'filter()', is_correct: false },
          { answer_id: 71, content: 'map()', is_correct: false },
          { answer_id: 72, content: 'peek()', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 10,
    chapter_id: 902,
    course_id: 9,
    title: 'Quiz: HTML5, CSS Grid & ES6+ JavaScript',
    description: 'Assess your frontend layout and modern JavaScript fundamentals.',
    questions: [
      {
        question_id: 1001,
        content: 'When should you prefer CSS Grid over CSS Flexbox?',
        explanation: 'CSS Grid excels at two-dimensional layouts (rows and columns simultaneously), while Flexbox is designed for one-dimensional axes.',
        answers: [
          { answer_id: 73, content: 'When aligning items in two dimensions (both rows and columns at once)', is_correct: true },
          { answer_id: 74, content: 'Only when writing backend SQL queries', is_correct: false },
          { answer_id: 75, content: 'When you want to disable responsive design', is_correct: false },
          { answer_id: 76, content: 'CSS Grid cannot be used with HTML5', is_correct: false }
        ]
      },
      {
        question_id: 1002,
        content: 'What does the async keyword before a JavaScript function guarantee?',
        explanation: 'An async function always returns a Promise and allows using await inside its body.',
        answers: [
          { answer_id: 77, content: 'The function always returns a Promise', is_correct: true },
          { answer_id: 78, content: 'It blocks the browser UI thread until finished', is_correct: false },
          { answer_id: 79, content: 'It disables try/catch error handling', is_correct: false },
          { answer_id: 80, content: 'It executes only in Node.js, never in browsers', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 11,
    chapter_id: 1002,
    course_id: 10,
    title: 'Quiz: AI Tools & Safe Developer Workflows',
    description: 'Verify best practices for prompt engineering, AI code verification, and testing.',
    questions: [
      {
        question_id: 1101,
        content: 'What is the most reliable way to guard against AI-generated bugs or hallucinated APIs?',
        explanation: 'Always review diffs carefully and run compilers, linters, and automated tests before merging.',
        answers: [
          { answer_id: 81, content: 'Review the diff and verify with type checks, linters, and automated tests', is_correct: true },
          { answer_id: 82, content: 'Deploy directly to production without running builds', is_correct: false },
          { answer_id: 83, content: 'Paste production database secrets into public chat prompts', is_correct: false },
          { answer_id: 84, content: 'Delete existing unit tests so nothing fails', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 12,
    chapter_id: 1102,
    course_id: 11,
    title: 'Quiz: Trees, Graphs & Dynamic Programming',
    description: 'Practice classic computer science and technical interview concepts.',
    questions: [
      {
        question_id: 1201,
        content: 'Which graph traversal algorithm finds the shortest path in an unweighted graph?',
        explanation: 'Breadth-First Search (BFS) explores nodes level by level, guaranteeing the minimum number of edges.',
        answers: [
          { answer_id: 85, content: 'Breadth-First Search (BFS)', is_correct: true },
          { answer_id: 86, content: 'Depth-First Search (DFS)', is_correct: false },
          { answer_id: 87, content: 'Bubble Sort', is_correct: false },
          { answer_id: 88, content: 'Binary Search on an unsorted array', is_correct: false }
        ]
      },
      {
        question_id: 1202,
        content: 'What two properties indicate a problem can be solved with Dynamic Programming?',
        explanation: 'Dynamic Programming applies when a problem exhibits optimal substructure and overlapping subproblems.',
        answers: [
          { answer_id: 89, content: 'Optimal substructure and overlapping subproblems', is_correct: true },
          { answer_id: 90, content: 'Random output and constant space only', is_correct: false },
          { answer_id: 91, content: 'Unsorted input and no base case', is_correct: false },
          { answer_id: 92, content: 'Only works on strings of length 1', is_correct: false }
        ]
      }
    ]
  },
  {
    quiz_id: 13,
    chapter_id: 1202,
    course_id: 12,
    title: 'Quiz: Docker Containers & CI/CD Pipelines',
    description: 'Test your mastery of Dockerfiles, persistent volumes, and automated CI/CD deployments.',
    questions: [
      {
        question_id: 1301,
        content: 'What is the main advantage of using a multi-stage Dockerfile in production?',
        explanation: 'Multi-stage builds compile code in a builder stage and copy only runtime artifacts into a minimal final image, reducing size and attack surface.',
        answers: [
          { answer_id: 93, content: 'Smaller final images and reduced attack surface by excluding build tools from runtime', is_correct: true },
          { answer_id: 94, content: 'It installs a full desktop GUI inside every container', is_correct: false },
          { answer_id: 95, content: 'It bypasses all environment variables automatically', is_correct: false },
          { answer_id: 96, content: 'It disables container networking', is_correct: false }
        ]
      },
      {
        question_id: 1302,
        content: 'Why should database data directories be mounted to a Docker Volume?',
        explanation: 'Container filesystems are ephemeral; Docker Volumes persist database files safely across container restarts and upgrades.',
        answers: [
          { answer_id: 97, content: 'So database data persists safely across container restarts and recreations', is_correct: true },
          { answer_id: 98, content: 'So data is automatically wiped every time the container restarts', is_correct: false },
          { answer_id: 99, content: 'To store database passwords in public Git history', is_correct: false },
          { answer_id: 100, content: 'To convert MySQL tables into PNG images', is_correct: false }
        ]
      }
    ]
  }
];

export const INITIAL_CLASSES = [
  {
    class_id: 1,
    class_name: 'DS1',
    full_title: 'DS1 - Python for Data Science Intensive Class',
    category_id: 7,
    category_name: 'AI & Data Science',
    thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    number_of_students: 25,
    total_hours: 48,
    listed_price: 250000,
    sale_price: 180000,
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    status: 1,
    description: 'Live instructor-led online class on Data Science with Python, Pandas, NumPy, and a real-world capstone project.',
    start_date: '2025-02-10',
    end_date: '2025-05-15',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    included_course_ids: [4, 10],
    announcements: [
      {
        id: 101,
        title: 'Welcome to DS1 Cohort — External Meeting Link & Pre-class Checklist',
        content: 'Please complete Chapter 1 in the included Python Programming course before Session 1. Our external Google Meet room link for scheduled sessions: https://meet.google.com/programmize-ds1-cohort',
        author_name: 'Dr. Minh Tran',
        created_at: '2025-02-08 18:00'
      },
      {
        id: 102,
        title: 'Lab 2 Dataset & Office Hours',
        content: 'The e-learning CSV dataset for Pandas cleaning is attached in Session 2. Join Thursday office hours on Zoom if you need help with groupby aggregations.',
        author_name: 'Dr. Minh Tran',
        created_at: '2025-02-14 09:30'
      }
    ],
    syllabus: {
      syllabus_id: 1,
      total_hours: 48,
      start_time: '19:30',
      end_time: '21:30',
      days_of_week: ['Monday', 'Wednesday', 'Friday'],
      attendance: 10,
      assignments: 30,
      final_exam: 60,
      objectives: 'Master Python data manipulation, exploratory data analysis (EDA), statistical visualization, and build an end-to-end data pipeline.',
      lessons: [
        {
          lesson_id: 1,
          sessionNo: 1,
          title: 'Session 1: Python Environment & NumPy Vectorization',
          objectives: 'Set up JupyterLab and master N-dimensional array operations.',
          status: 'COMPLETED',
          scheduled_at: '2025-02-10 19:30',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Build a vectorized NumPy matrix benchmark comparing loop vs broadcasting speed.'
        },
        {
          lesson_id: 2,
          sessionNo: 2,
          title: 'Session 2: Data Wrangling & Cleaning with Pandas',
          objectives: 'Handle missing values, merges, group-by aggregations, and time series.',
          status: 'UPCOMING',
          scheduled_at: '2025-02-12 19:30',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Clean the enrollment CSV dataset, impute missing timestamps, and export summary KPIs.'
        },
        {
          lesson_id: 3,
          sessionNo: 3,
          title: 'Session 3: Data Visualization with Matplotlib & Seaborn',
          objectives: 'Design publication-quality charts and interactive dashboards.',
          status: 'UPCOMING',
          scheduled_at: '2025-02-14 19:30',
          record_url: '',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Create a 4-panel dashboard visualizing student retention and quiz score distributions.'
        },
        {
          lesson_id: 4,
          sessionNo: 4,
          title: 'Session 4: Capstone Project Defense & Final Assessment',
          objectives: 'Present findings on real-world e-learning dataset.',
          status: 'UPCOMING',
          scheduled_at: '2025-02-17 19:30',
          record_url: '',
          material_url: '',
          assignment: 'Submit GitHub repository URL and 5-minute slide deck before final defense.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 501, user_id: 1, fullname: 'Liam Nguyen', email: 'liam.nguyen@programmize.edu', status: 1, enrolled_at: '2025-01-12 09:30:00', price_paid: 180000, payment_method: 'VNPay' },
      { enrollment_id: 502, user_id: 2, fullname: 'Emma Wilson', email: 'emma.wilson@programmize.edu', status: 1, enrolled_at: '2025-01-14 14:15:00', price_paid: 180000, payment_method: 'VNPay' },
      { enrollment_id: 503, user_id: 13, fullname: 'Lucas Do', email: 'lucas.do@programmize.edu', status: 1, enrolled_at: '2025-01-16 20:05:00', price_paid: 180000, payment_method: 'VNPay' }
    ]
  },
  {
    class_id: 2,
    class_name: 'SEC-01',
    full_title: 'SEC-01 - Web Application Security & Pentesting Lab',
    category_id: 6,
    category_name: 'Cyber Security',
    thumbnail_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
    number_of_students: 20,
    total_hours: 36,
    listed_price: 300000,
    sale_price: 220000,
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    status: 1,
    description: 'Hands-on web application penetration testing following OWASP WSTG on Kali Linux with Nmap, Nikto, Gobuster, Burp Suite, sqlmap, and Hydra; building RBAC security filters.',
    start_date: '2025-02-15',
    end_date: '2025-04-30',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    included_course_ids: [2, 3],
    announcements: [
      {
        id: 201,
        title: 'Kali Linux VM Setup & External Zoom Meeting Link',
        content: 'Download the OWASP Juice Shop Docker image before Session 1. Join our Tuesday/Thursday sessions via Zoom: https://zoom.us/j/programmize-sec-01',
        author_name: 'Dr. Minh Tran',
        created_at: '2025-02-13 20:00'
      }
    ],
    syllabus: {
      syllabus_id: 2,
      total_hours: 36,
      start_time: '18:30',
      end_time: '20:30',
      days_of_week: ['Tuesday', 'Thursday'],
      attendance: 15,
      assignments: 35,
      final_exam: 50,
      objectives: 'Identify and remediate SQLi, XSS, CSRF, IDOR, and Session Fixation vulnerabilities in enterprise web apps.',
      lessons: [
        {
          lesson_id: 5,
          sessionNo: 1,
          title: 'Session 1: Reconnaissance with Nmap, Nikto & Gobuster',
          objectives: 'Enumerate ports, server headers, and hidden endpoints.',
          status: 'COMPLETED',
          scheduled_at: '2025-02-15 18:30',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Submit a reconnaissance report listing open ports, headers, and discovered directories.'
        },
        {
          lesson_id: 6,
          sessionNo: 2,
          title: 'Session 2: Exploiting & Fixing SQLi and XSS',
          objectives: 'Validate payloads with Burp Repeater and patch with PreparedStatement + XSS sanitizer.',
          status: 'UPCOMING',
          scheduled_at: '2025-02-18 18:30',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Patch the vulnerable login and search endpoints and attach Burp verification screenshots.'
        },
        {
          lesson_id: 7,
          sessionNo: 3,
          title: 'Session 3: CSRF Double-Submit Cookie & Price Integrity',
          objectives: 'Prevent forged state-changing requests and client-side price tampering.',
          status: 'UPCOMING',
          scheduled_at: '2025-02-20 18:30',
          record_url: '',
          material_url: '',
          assignment: 'Implement CsrfGuard verification and server-side checkout price lookup.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 504, user_id: 1, fullname: 'Liam Nguyen', email: 'liam.nguyen@programmize.edu', status: 1, enrolled_at: '2025-01-15 11:00:00', price_paid: 220000, payment_method: 'VNPay' },
      { enrollment_id: 505, user_id: 14, fullname: 'Grace Vu', email: 'grace.vu@programmize.edu', status: 1, enrolled_at: '2025-01-17 16:40:00', price_paid: 220000, payment_method: 'VNPay' }
    ]
  },
  {
    class_id: 3,
    class_name: 'FE-REACT-02',
    full_title: 'FE-REACT-02 - Modern Frontend Engineering with ReactJS',
    category_id: 4,
    category_name: 'Programming',
    thumbnail_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
    number_of_students: 30,
    total_hours: 40,
    listed_price: 200000,
    sale_price: 150000,
    instructor_id: 9,
    instructor_name: 'Prof. Alex Nguyen',
    status: 1,
    description: 'Build a complete Single Page Application with ReactJS, React Router, Context API, and clean UI/UX architecture.',
    start_date: '2025-03-01',
    end_date: '2025-05-20',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    included_course_ids: [1, 9],
    announcements: [
      {
        id: 301,
        title: 'Starter Vite + React 18 Template & External Google Meet Link',
        content: 'Clone the starter repository before our kickoff session. External meeting link for Tuesday/Saturday classes: https://meet.google.com/programmize-react-02',
        author_name: 'Prof. Alex Nguyen',
        created_at: '2025-02-27 14:15'
      }
    ],
    syllabus: {
      syllabus_id: 3,
      total_hours: 40,
      start_time: '20:00',
      end_time: '22:00',
      days_of_week: ['Tuesday', 'Saturday'],
      attendance: 10,
      assignments: 40,
      final_exam: 50,
      objectives: 'Build production-ready React applications with role-based dashboards, interactive forms, and clean state architecture.',
      lessons: [
        {
          lesson_id: 8,
          sessionNo: 1,
          title: 'Session 1: Modern ES6+ & React Component Architecture',
          objectives: 'Understand virtual DOM, props, and declarative UI.',
          status: 'COMPLETED',
          scheduled_at: '2025-03-01 20:00',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Build a reusable CourseCard and FilterBar with responsive CSS Grid.'
        },
        {
          lesson_id: 9,
          sessionNo: 2,
          title: 'Session 2: Hooks, Context & Protected RBAC Routes',
          objectives: 'Implement multi-role navigation for Guest, Student, Instructor, and Admin.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-04 20:00',
          record_url: '',
          material_url: '',
          assignment: 'Create a RequireRole route guard and persistent session context.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 506, user_id: 3, fullname: 'Chloe Vo', email: 'chloe.vo@programmize.edu', status: 1, enrolled_at: '2025-01-18 10:20:00', price_paid: 150000, payment_method: 'VNPay' }
    ]
  },
  {
    class_id: 4,
    class_name: 'JAVA-BE-01',
    full_title: 'JAVA-BE-01 - Java Enterprise & Web Engineering Cohort',
    category_id: 4,
    category_name: 'Programming',
    thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    number_of_students: 24,
    total_hours: 44,
    listed_price: 280000,
    sale_price: 210000,
    instructor_id: 10,
    instructor_name: 'David Pham',
    status: 1,
    description: 'Instructor-guided cohort covering Java Core OOP, Collections, Streams, Jakarta Servlet MVC, RBAC Filters, and MySQL persistence.',
    start_date: '2025-03-10',
    end_date: '2025-05-30',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    included_course_ids: [8, 5],
    announcements: [
      {
        id: 401,
        title: 'JDK 21 + Apache Tomcat 10 Setup & External Meeting Link',
        content: 'Install JDK 21 and IntelliJ IDEA before Session 1. Our external Google Meet link for Monday/Thursday sessions: https://meet.google.com/programmize-java-be-01',
        author_name: 'David Pham',
        created_at: '2025-03-08 19:00'
      }
    ],
    syllabus: {
      syllabus_id: 4,
      total_hours: 44,
      start_time: '19:00',
      end_time: '21:00',
      days_of_week: ['Monday', 'Thursday'],
      attendance: 10,
      assignments: 35,
      final_exam: 55,
      objectives: 'Build secure, scalable Java backend web applications from OOP fundamentals to full MVC architecture.',
      lessons: [
        {
          lesson_id: 10,
          sessionNo: 1,
          title: 'Session 1: Java OOP Architecture, Collections & Streams Lab',
          objectives: 'Design clean domain models and write concise stream processing pipelines.',
          status: 'COMPLETED',
          scheduled_at: '2025-03-10 19:00',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Implement an in-memory student gradebook using Map, Comparator, and Java Streams.'
        },
        {
          lesson_id: 11,
          sessionNo: 2,
          title: 'Session 2: Jakarta Servlet 5.0, JSP/JSTL & DAO Pattern',
          objectives: 'Wire Servlets to MySQL PreparedStatements without SQL injection.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-13 19:00',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Create CRUD Servlets and JSP views with JSTL XSS escaping for courses.'
        },
        {
          lesson_id: 12,
          sessionNo: 3,
          title: 'Session 3: RBAC Filter Chain, CSRF & Checkout Capstone',
          objectives: 'Protect admin/instructor endpoints and finalize the e-learning project.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-17 19:00',
          record_url: '',
          material_url: '',
          assignment: 'Deploy the final WAR package and submit your GitHub repository link.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 507, user_id: 4, fullname: 'Noah Bui', email: 'noah.bui@programmize.edu', status: 1, enrolled_at: '2025-02-20 11:10:00', price_paid: 210000, payment_method: 'VNPay' }
    ]
  },
  {
    class_id: 5,
    class_name: 'DSA-CPP-01',
    full_title: 'DSA-CPP-01 - Algorithms, C++ STL & Interview Bootcamp',
    category_id: 4,
    category_name: 'Programming',
    thumbnail_url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80',
    number_of_students: 28,
    total_hours: 40,
    listed_price: 240000,
    sale_price: 169000,
    instructor_id: 7,
    instructor_name: 'Sarah Le',
    status: 1,
    description: 'Intensive problem-solving cohort mastering C++ STL, Trees, Graphs, Dynamic Programming, and timed mock technical interviews.',
    start_date: '2025-03-15',
    end_date: '2025-06-05',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    included_course_ids: [11, 7],
    announcements: [
      {
        id: 501,
        title: 'Problem Sheet & Zoom Room Link for Weekly Practice',
        content: 'Bookmark the 50-problem LeetCode & Codeforces sheet before kickoff. External Zoom room for Wednesday/Sunday sessions: https://zoom.us/j/programmize-dsa-01',
        author_name: 'Sarah Le',
        created_at: '2025-03-12 16:30'
      }
    ],
    syllabus: {
      syllabus_id: 5,
      total_hours: 40,
      start_time: '19:30',
      end_time: '21:30',
      days_of_week: ['Wednesday', 'Sunday'],
      attendance: 10,
      assignments: 40,
      final_exam: 50,
      objectives: 'Achieve confident O(n)/O(n log n) problem-solving speed for Big Tech and university algorithm exams.',
      lessons: [
        {
          lesson_id: 13,
          sessionNo: 1,
          title: 'Session 1: C++ STL Mastery, Two Pointers & Sliding Window',
          objectives: 'Use unordered_map, priority_queue, and linear-time window patterns.',
          status: 'COMPLETED',
          scheduled_at: '2025-03-15 19:30',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Solve 5 sliding-window & hash-map problems and push commented C++ solutions.'
        },
        {
          lesson_id: 14,
          sessionNo: 2,
          title: 'Session 2: Binary Trees, BFS/DFS & Dijkstra Shortest Path',
          objectives: 'Model grid and network problems as graphs and prove time complexity.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-19 19:30',
          record_url: '',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Implement Dijkstra with a min-heap and topological sort for course prerequisites.'
        },
        {
          lesson_id: 15,
          sessionNo: 3,
          title: 'Session 3: Dynamic Programming & Live Mock Interview',
          objectives: 'Identify DP states, optimize memory from 2D to 1D, and practice whiteboarding.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-23 19:30',
          record_url: '',
          material_url: '',
          assignment: 'Complete the 90-minute timed mock assessment and submit solution write-ups.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 508, user_id: 5, fullname: 'Ethan Dang', email: 'ethan.dang@programmize.edu', status: 1, enrolled_at: '2025-02-22 15:45:00', price_paid: 169000, payment_method: 'VNPay' }
    ]
  },
  {
    class_id: 6,
    class_name: 'DB-CLOUD-01',
    full_title: 'DB-CLOUD-01 - MySQL 3NF, Indexing & Cloud Persistence',
    category_id: 5,
    category_name: 'Database',
    thumbnail_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80',
    number_of_students: 22,
    total_hours: 32,
    listed_price: 220000,
    sale_price: 159000,
    instructor_id: 11,
    instructor_name: 'Dr. Minh Tran',
    status: 1,
    description: 'Hands-on database engineering class covering 3NF ERD design, EXPLAIN query tuning, ACID transactions, and cloud MySQL deployment.',
    start_date: '2025-03-20',
    end_date: '2025-05-25',
    record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    included_course_ids: [3, 4],
    announcements: [
      {
        id: 601,
        title: 'MySQL Workbench & Aiven Cloud DB Guide + Meeting Link',
        content: 'Create your free MySQL sandbox before Session 1. External Google Meet link for Tuesday/Friday sessions: https://meet.google.com/programmize-db-01',
        author_name: 'Dr. Minh Tran',
        created_at: '2025-03-18 10:00'
      }
    ],
    syllabus: {
      syllabus_id: 6,
      total_hours: 32,
      start_time: '20:00',
      end_time: '22:00',
      days_of_week: ['Tuesday', 'Friday'],
      attendance: 15,
      assignments: 35,
      final_exam: 50,
      objectives: 'Design normalized relational schemas and optimize production SQL queries under strict latency budgets.',
      lessons: [
        {
          lesson_id: 16,
          sessionNo: 1,
          title: 'Session 1: 18-Table ERD Design & 3NF Normalization Lab',
          objectives: 'Eliminate data redundancy and configure foreign keys with proper cascade rules.',
          status: 'COMPLETED',
          scheduled_at: '2025-03-20 20:00',
          record_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Submit an exported 3NF ERD diagram and DDL migration script for an LMS.'
        },
        {
          lesson_id: 17,
          sessionNo: 2,
          title: 'Session 2: B-Tree Composite Indexes & EXPLAIN Query Tuning',
          objectives: 'Analyze slow queries and reduce execution time under 100ms.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-25 20:00',
          record_url: '',
          material_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          assignment: 'Benchmark 5 slow queries before and after composite index tuning.'
        },
        {
          lesson_id: 18,
          sessionNo: 3,
          title: 'Session 3: ACID Transactions, Locks & Cloud Backup Strategy',
          objectives: 'Prevent race conditions in checkout flows and automate MySQL backups.',
          status: 'UPCOMING',
          scheduled_at: '2025-03-28 20:00',
          record_url: '',
          material_url: '',
          assignment: 'Write a transactional enrollment script with rollback tests on failure.'
        }
      ]
    },
    enrolled_students: [
      { enrollment_id: 509, user_id: 13, fullname: 'Lucas Do', email: 'lucas.do@programmize.edu', status: 1, enrolled_at: '2025-02-25 09:00:00', price_paid: 159000, payment_method: 'VNPay' }
    ]
  }
];

export const INITIAL_POSTERS = [
  {
    post_id: 1,
    user_id: 1,
    author_name: 'Liam Nguyen',
    author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'How to study Mars Language',
    slug: 'how-to-study-mars-language',
    excerpt: 'This poster will show you the steps to learn Mars Language',
    content: `<p>Welcome to the ultimate guide on <strong>How to study Mars Language</strong>! Whether you are preparing for interplanetary software engineering or decoding cryptic legacy codebases, learning a new syntax takes curiosity and structured practice.</p>
    <h4>Step 1: Master the Core Phonetics & Symbols</h4>
    <p>Just like learning C pointers or regular expressions, start by breaking down unfamiliar tokens into recognizable patterns. Spend 20 minutes every morning reviewing flashcards.</p>
    <h4>Step 2: Build Mini Projects with Friends</h4>
    <p>Practice speaking and writing in study groups on Programmize. Share your weekly progress in the community blog and get feedback from instructors!</p>`,
    thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    status: 1, // 1: Published, 0: Draft
    category_id: 10,
    category_name: 'Community & Campus',
    view_count: 342,
    created_at: '3 weeks ago',
    published_at: '2025-01-02'
  },
  {
    post_id: 2,
    user_id: 14,
    author_name: 'Grace Vu',
    author_avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    title: 'WorldCup2026',
    slug: 'worldcup-2026',
    excerpt: 'Cristiano Ronaldo is a football legend that has managed to conquer the world of soccer and fashion as well.',
    content: `<p>Cristiano Ronaldo is a football legend that has managed to conquer the world of soccer and fashion as well. As we look ahead to <strong>WorldCup 2026</strong>, sports analytics and real-time telemetry are transforming how teams prepare and strategize.</p>
    <h4>Data Science in Modern Football</h4>
    <p>Using Python and Pandas, analysts track player heatmaps, expected goals (xG), sprint recovery times, and passing networks in real time.</p>`,
    thumbnail_url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&auto=format&fit=crop&q=80',
    status: 1,
    category_id: 10,
    category_name: 'Community & Campus',
    view_count: 518,
    created_at: '2 weeks ago',
    published_at: '2025-01-08'
  },
  {
    post_id: 3,
    user_id: 9,
    author_name: 'Prof. Alex Nguyen',
    author_avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    title: 'Discrete Mathematics & Graph Theory for Competitive Programming',
    slug: 'discrete-math-graph-theory',
    excerpt: 'Understanding shortest path algorithms, trees, and modular arithmetic for technical interviews.',
    content: `<p>A strong foundation in <strong>Discrete Mathematics</strong> separates good coders from great problem solvers. In this article, we explore how Dijkstra's algorithm, Minimum Spanning Trees, and Big-O complexity guide real-world system design.</p>`,
    thumbnail_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
    status: 1,
    category_id: 11,
    category_name: 'Math',
    view_count: 289,
    created_at: '1 week ago',
    published_at: '2025-01-12'
  },
  {
    post_id: 4,
    user_id: 11,
    author_name: 'Dr. Minh Tran',
    author_avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    title: 'How We Secured Programmize Against SQLi, XSS, and CSRF',
    slug: 'how-we-secured-programmize-rbac',
    excerpt: 'A deep dive into our 10-layer security architecture: jBCrypt, PreparedStatements, Synchronizer CSRF tokens, and Magic Byte validation.',
    content: `<p>Security cannot be an afterthought. In the <strong>Programmize</strong> platform, every incoming HTTP request passes through a dedicated security filter chain before touching a single Servlet or DAO:</p>
    <ul>
      <li><strong>RateLimitFilter:</strong> Blocks brute-force login attempts (5 attempts -> 15-minute lockout) and throttles automated scanners (100 req/min per IP -> HTTP 429).</li>
      <li><strong>SecurityHeadersFilter:</strong> Enforces CSP, HSTS, X-Frame-Options: SAMEORIGIN, and X-Content-Type-Options: nosniff.</li>
      <li><strong>XSSFilter & XSSRequestWrapper:</strong> Sanitizes dangerous script patterns and encodes outputs.</li>
      <li><strong>CSRFFilter:</strong> Validates 32-byte SecureRandom Synchronizer Tokens on all POST requests.</li>
      <li><strong>PreparedStatement DAOs:</strong> Parameterizes all SQL queries to eliminate SQL injection.</li>
    </ul>`,
    thumbnail_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    status: 1,
    category_id: 4,
    category_name: 'Programming',
    view_count: 640,
    created_at: '4 days ago',
    published_at: '2025-01-16'
  },
  {
    post_id: 5,
    user_id: 1,
    author_name: 'Liam Nguyen',
    author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'My Notes on Python Pandas & Data Cleaning (Draft)',
    slug: 'my-notes-on-python-pandas-draft',
    excerpt: 'Work-in-progress cheat sheet covering DataFrame indexing, loc vs iloc, and handling missing NaN values.',
    content: `<p>Draft notes from Course 4: Python Programming and Class DS1. Still adding code snippets on groupby() and pivot_table()...</p>`,
    thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    status: 0, // Draft
    category_id: 4,
    category_name: 'Programming',
    view_count: 0,
    created_at: '2 days ago',
    published_at: null
  }
];

export const INITIAL_ENROLLMENTS = [
  {
    enrollment_id: 101,
    user_id: 1,
    type: 'course',
    item_id: 4,
    title: 'Python Programming',
    thumbnail_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&auto=format&fit=crop&q=80',
    instructor_name: 'Dr. Minh Tran',
    price_paid: 89000,
    payment_method: 'VNPay',
    enrolled_at: '2025-01-10 14:22:10',
    status: 1,
    progress: 65
  },
  {
    enrollment_id: 102,
    user_id: 1,
    type: 'course',
    item_id: 2,
    title: 'Cyber Security Basics',
    thumbnail_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
    instructor_name: 'Dr. Minh Tran',
    price_paid: 49000,
    payment_method: 'VNPay',
    enrolled_at: '2025-01-11 09:15:44',
    status: 1,
    progress: 40
  },
  {
    enrollment_id: 103,
    user_id: 1,
    type: 'class',
    item_id: 1,
    title: 'DS1 - Python for Data Science Intensive Class',
    thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    instructor_name: 'Dr. Minh Tran',
    price_paid: 180000,
    payment_method: 'VNPay',
    enrolled_at: '2025-01-12 09:30:00',
    status: 1,
    progress: 50
  }
];

export const INITIAL_AUDIT_LOGS = [
  { id: 1, timestamp: '2025-01-19 14:40:33', event: 'ACCOUNT_LOCKED', severity: 'CRITICAL', actor: 'student09 (192.168.1.10)', details: '5 failed login attempts exceeded threshold (Hydra brute-force detected). Account locked for 15 minutes.' },
  { id: 2, timestamp: '2025-01-19 15:47:12', event: 'RATE_LIMIT_EXCEEDED', severity: 'WARNING', actor: '192.168.1.10', details: 'Exceeded 100 requests/min during directory enumeration (Gobuster). Returned HTTP 429 Too Many Requests.' },
  { id: 3, timestamp: '2025-01-19 16:10:05', event: 'LOGIN_SUCCESS', severity: 'INFO', actor: 'Liam Nguyen (student01)', details: 'Authenticated via BCrypt.checkpw(). Session ID rotated and CSRF Synchronizer Token generated.' },
  { id: 4, timestamp: '2025-01-19 16:25:40', event: 'FILE_VALIDATED', severity: 'INFO', actor: 'Dr. Minh Tran (Instructor)', details: 'Uploaded lesson resource Lecture-01-What-Is-Python.pdf (1.8 MB). Magic bytes %PDF-1.5 verified & uploaded to Cloudinary.' },
  { id: 5, timestamp: '2025-01-19 17:02:19', event: 'ROLE_CHANGED', severity: 'WARNING', actor: 'System Admin (Admin)', details: 'Updated account ID #9 (Prof. Alex Nguyen) role assignment to Instructor.' }
];

export const INITIAL_FLASHCARD_DECKS = [
  {
    deck_id: 1,
    title: 'Web Security & OWASP Defense Essentials',
    description: 'Master bcrypt timing-attack prevention, CSRF Double-Submit Cookie, magic-byte file checks, and server-side payment integrity.',
    is_public: false,
    author_id: 11,
    author_name: 'Dr. Minh Tran',
    course_id: 2,
    course_title: 'Cyber Security Basics',
    chapter_id: 302,
    chapter_title: 'Chapter 2: OWASP Top Vulnerabilities (SQLi, XSS, CSRF, IDOR)',
    class_id: 2,
    class_title: 'SEC-01 - Web Application Security & Pentesting Lab',
    updated_at: '2025-02-15',
    cards: [
      {
        card_id: 1001,
        tag: 'Auth',
        front: 'How does the NestJS backend store user passwords & prevent timing attacks?',
        back: 'Uses bcrypt (cost 12) and compares against a dummyHash even when the user does not exist so response times stay constant.',
        hint: 'Think about hashing cost factor and constant-time comparison.'
      },
      {
        card_id: 1002,
        tag: 'CSRF',
        front: 'How does CsrfGuard protect state-changing requests (POST/PATCH/PUT/DELETE)?',
        back: 'Double-Submit Cookie pattern: validates that the x-csrf-token request header matches the csrf_token cookie set during login/refresh.',
        hint: 'Compare header value vs cookie value.'
      },
      {
        card_id: 1003,
        tag: 'Uploads',
        front: 'How does the backend defend against fake file extensions and Excel Zip Bombs?',
        back: 'Checks extension whitelist + MIME + binary Magic Bytes (file-validator.ts) and caps uncompressed ZIP size <= 30MB while rejecting Excel formulas.',
        hint: 'Look beyond the filename extension.'
      },
      {
        card_id: 1004,
        tag: 'Payments',
        front: 'How does the backend prevent client-side price tampering during checkout?',
        back: 'EnrollmentsService.create() ignores client prices and queries authoritative price/salePrice directly from MySQL via Prisma.',
        hint: 'Never trust hidden price inputs from the browser.'
      }
    ]
  },
  {
    deck_id: 2,
    title: 'Python & Pandas Data Science Flashcards',
    description: 'Core Python types, NumPy vectorization, and Pandas DataFrame operations for Class DS1 & Python Programming.',
    is_public: false,
    author_id: 11,
    author_name: 'Dr. Minh Tran',
    course_id: 4,
    course_title: 'Python Programming',
    chapter_id: 201,
    chapter_title: 'Chapter 1: Getting Started with Python',
    class_id: 1,
    class_title: 'DS1 - Python for Data Science Intensive Class',
    updated_at: '2025-02-12',
    cards: [
      {
        card_id: 2001,
        tag: 'Python Core',
        front: 'What is the difference between a Python list and a tuple?',
        back: 'Lists ([]) are mutable (can append, modify, remove items). Tuples (()) are immutable, faster, and can be used as dictionary keys.',
        hint: 'Mutability and hashability.'
      },
      {
        card_id: 2002,
        tag: 'Pandas',
        front: 'What is the difference between df.loc[] and df.iloc[] in Pandas?',
        back: 'df.loc[] selects rows/columns by label (inclusive slice end), whereas df.iloc[] selects strictly by integer position (exclusive slice end).',
        hint: 'l = label, i = integer.'
      },
      {
        card_id: 2003,
        tag: 'NumPy',
        front: 'Why is NumPy vectorization dramatically faster than Python for-loops?',
        back: 'NumPy arrays store homogeneous data in contiguous C memory and execute compiled C/SIMD loops without Python per-element type checks.',
        hint: 'Contiguous memory + C extensions.'
      },
      {
        card_id: 2004,
        tag: 'Data Cleaning',
        front: 'How do you drop rows with missing values vs fill missing values in Pandas?',
        back: 'Use df.dropna(subset=[...]) to remove rows with NaN, or df.fillna(value) / df["col"].fillna(df["col"].median()) to impute missing entries.',
        hint: 'Two built-in DataFrame methods ending in na().'
      }
    ]
  },
  {
    deck_id: 3,
    title: 'ReactJS Architecture, Hooks & Routing',
    description: 'Interview and project flashcards covering Hooks, Context API, reconciliation, and RBAC routes for FE-REACT-02.',
    is_public: false,
    author_id: 9,
    author_name: 'Prof. Alex Nguyen',
    course_id: 1,
    course_title: 'ReactJS Advanced',
    chapter_id: 101,
    chapter_title: 'Chapter 1: UI/UX Fundamentals',
    class_id: 3,
    class_title: 'FE-REACT-02 - Modern Frontend Engineering with ReactJS',
    updated_at: '2025-03-01',
    cards: [
      {
        card_id: 3001,
        tag: 'Hooks',
        front: 'Why should you always return a cleanup function in useEffect when subscribing to timers or event listeners?',
        back: 'Cleanup runs before re-running the effect or unmounting the component, preventing memory leaks and duplicate listeners.',
        hint: 'Think about clearInterval and removeEventListener.'
      },
      {
        card_id: 3002,
        tag: 'Reconciliation',
        front: 'Why is using array index as React key problematic for dynamic lists?',
        back: 'Reordering, inserting, or deleting items shifts indices, causing React to reuse wrong component state and DOM nodes.',
        hint: 'Always prefer stable unique IDs.'
      },
      {
        card_id: 3003,
        tag: 'RBAC',
        front: 'How does a RequireRole wrapper protect Instructor and Admin routes in React Router?',
        back: 'It checks currentUser and role hierarchy before rendering children; unauthenticated users redirect to /login, unauthorized roles see 403 Forbidden.',
        hint: 'Authentication vs Authorization.'
      }
    ]
  },
  {
    deck_id: 4,
    title: 'MySQL 3NF & Query Optimization',
    description: 'Database normalization, composite indexes, and ACID transactions for Fundamental Databases.',
    is_public: false,
    author_id: 11,
    author_name: 'Dr. Minh Tran',
    course_id: 3,
    course_title: 'Fundamental Databases',
    chapter_id: 401,
    chapter_title: 'Chapter 1: Relational Modeling & 3NF Normalization',
    class_id: 6,
    class_title: 'DB-CLOUD-01 - MySQL 3NF, Indexing & Cloud Persistence',
    updated_at: '2025-02-01',
    cards: [
      {
        card_id: 4001,
        tag: 'Normalization',
        front: 'What condition defines Third Normal Form (3NF)?',
        back: 'A table is in 2NF and has no transitive dependencies: every non-key attribute depends only on the primary key, not on another non-key attribute.',
        hint: 'The key, the whole key, and nothing but the key.'
      },
      {
        card_id: 4002,
        tag: 'Indexing',
        front: 'How does a composite index @@index([courseId, position]) optimize queries?',
        back: 'MySQL uses the leftmost prefix rule: queries filtering by courseId (and optionally sorting by position) scan the B-Tree index without a full table sort.',
        hint: 'Leftmost prefix rule.'
      },
      {
        card_id: 4003,
        tag: 'Transactions',
        front: 'Why use prisma.$transaction when activating an Enrollment and Payment together?',
        back: 'Guarantees atomicity so a failed payment update rolls back the enrollment change, preventing half-written inconsistent database states.',
        hint: 'All-or-nothing execution.'
      }
    ]
  },
  {
    deck_id: 5,
    title: 'Java Web MVC & Servlet Security',
    description: 'Flashcards covering Jakarta Servlet lifecycle, JSTL XSS protection, and RBAC Filters.',
    is_public: false,
    author_id: 10,
    author_name: 'David Pham',
    course_id: 5,
    course_title: 'Java Web Basics',
    chapter_id: 501,
    chapter_title: 'Chapter 1: Jakarta Servlet 5.0 & JSP MVC Architecture',
    class_id: 4,
    class_title: 'JAVA-BE-01 - Java Enterprise & Web Engineering Cohort',
    updated_at: '2025-02-02',
    cards: [
      {
        card_id: 5001,
        tag: 'Servlet',
        front: 'What are the three core lifecycle methods of a Jakarta Servlet?',
        back: 'init() when first loaded, service() (dispatching to doGet/doPost) per request, and destroy() on shutdown.',
        hint: 'Start, serve, stop.'
      },
      {
        card_id: 5002,
        tag: 'MVC',
        front: 'What is the difference between RequestDispatcher.forward() and response.sendRedirect()?',
        back: 'forward() happens server-side in one HTTP request (preserving request attributes), while sendRedirect() sends HTTP 302 so the browser makes a new GET request (PRG pattern).',
        hint: 'One request vs two requests.'
      }
    ]
  },
  {
    deck_id: 6,
    title: 'C Programming & Pointers Mastery',
    description: 'Core C memory concepts: stack vs heap, pointers, malloc/free, and linked lists.',
    is_public: false,
    author_id: 9,
    author_name: 'Prof. Alex Nguyen',
    course_id: 6,
    course_title: 'C Programming',
    chapter_id: 601,
    chapter_title: 'Chapter 1: C Fundamentals, Memory Layout & Pointers',
    class_id: null,
    class_title: '',
    updated_at: '2025-02-03',
    cards: [
      {
        card_id: 6001,
        tag: 'Pointers',
        front: 'What do the & and * operators do in C pointer expressions?',
        back: '& returns the memory address of a variable; * dereferences a pointer to read or modify the value stored at that address.',
        hint: 'Address-of vs dereference.'
      },
      {
        card_id: 6002,
        tag: 'Memory',
        front: 'What is the key difference between malloc() and calloc()?',
        back: 'malloc(bytes) leaves allocated memory uninitialized, whereas calloc(count, size) zero-initializes every allocated byte.',
        hint: 'Zero-initialization.'
      }
    ]
  },
  {
    deck_id: 7,
    title: 'C++ OOP & STL Containers',
    description: 'RAII, virtual polymorphism, and time complexities of vector, map, and unordered_map.',
    is_public: false,
    author_id: 9,
    author_name: 'Prof. Alex Nguyen',
    course_id: 7,
    course_title: 'C++ Programming',
    chapter_id: 701,
    chapter_title: 'Chapter 1: Object-Oriented Programming & RAII in C++',
    class_id: null,
    class_title: '',
    updated_at: '2025-02-04',
    cards: [
      {
        card_id: 7001,
        tag: 'RAII',
        front: 'What does RAII mean in C++?',
        back: 'Resource Acquisition Is Initialization: acquire resources in constructors and release them deterministically in destructors when objects leave scope.',
        hint: 'Ties resource cleanup to object lifetime.'
      },
      {
        card_id: 7002,
        tag: 'STL',
        front: 'Compare std::map vs std::unordered_map.',
        back: 'std::map keeps keys sorted in a Red-Black Tree with O(log n) lookup; std::unordered_map uses a hash table with O(1) average lookup and no key ordering.',
        hint: 'Balanced tree vs hash table.'
      }
    ]
  },
  {
    deck_id: 8,
    title: 'Java Core, Collections & Streams',
    description: 'OOP design, equals/hashCode, Streams pipelines, and Java concurrency.',
    is_public: false,
    author_id: 10,
    author_name: 'David Pham',
    course_id: 8,
    course_title: 'Java Core',
    chapter_id: 801,
    chapter_title: 'Chapter 1: OOP Principles, Interfaces & Collections Framework',
    class_id: null,
    class_title: '',
    updated_at: '2025-02-05',
    cards: [
      {
        card_id: 8001,
        tag: 'Collections',
        front: 'Why does ArrayList have O(1) random access while LinkedList has O(n)?',
        back: 'ArrayList is backed by a contiguous array supporting direct index offsets, whereas LinkedList must traverse node pointers sequentially.',
        hint: 'Contiguous memory vs linked nodes.'
      },
      {
        card_id: 8002,
        tag: 'Streams',
        front: 'Why are intermediate Stream operations like filter() and map() called lazy?',
        back: 'They do not process any elements until a terminal operation (such as collect(), count(), or forEach()) is invoked.',
        hint: 'Executed only on terminal call.'
      }
    ]
  },
  {
    deck_id: 9,
    title: 'Frontend HTML5, CSS Grid & ES6+',
    description: 'Essential layout and modern JavaScript revision cards for Front - End Basics.',
    is_public: false,
    author_id: 9,
    author_name: 'Prof. Alex Nguyen',
    course_id: 9,
    course_title: 'Front - End Basics',
    chapter_id: 901,
    chapter_title: 'Chapter 1: Semantic HTML5, CSS Flexbox & Grid Systems',
    class_id: 3,
    class_title: 'FE-REACT-02 - Modern Frontend Engineering with ReactJS',
    updated_at: '2025-02-06',
    cards: [
      {
        card_id: 9001,
        tag: 'CSS',
        front: 'How do CSS custom properties (variables) make Dark Mode easy to implement?',
        back: 'Defining --bg-card and --text-main on :root and overriding them under body.dark updates the entire UI instantly without duplicating component CSS.',
        hint: 'Theme tokens on :root.'
      },
      {
        card_id: 9002,
        tag: 'JavaScript',
        front: 'What is event delegation in the DOM?',
        back: 'Attaching a single event listener to a parent container and inspecting event.target instead of binding separate listeners to every child element.',
        hint: 'Relies on event bubbling.'
      }
    ]
  },
  {
    deck_id: 10,
    title: 'AI Tools & Prompt Engineering for Developers',
    description: 'High-leverage AI workflows for coding, testing, security audits, and SQL tuning.',
    is_public: false,
    author_id: 11,
    author_name: 'Dr. Minh Tran',
    course_id: 10,
    course_title: 'AI Tools For Developers',
    chapter_id: 1001,
    chapter_title: 'Chapter 1: Prompt Engineering & AI-Assisted Development',
    class_id: 1,
    class_title: 'DS1 - Python for Data Science Intensive Class',
    updated_at: '2025-02-07',
    cards: [
      {
        card_id: 10001,
        tag: 'Prompting',
        front: 'What 3 elements make a coding prompt dramatically more accurate?',
        back: '1) Exact file/framework context, 2) Clear input/output constraints and edge cases, 3) Verification criteria (build, lint, or unit tests).',
        hint: 'Context, constraints, verification.'
      },
      {
        card_id: 10002,
        tag: 'Security',
        front: 'What sensitive data should NEVER be pasted into external AI chat tools?',
        back: 'Production API keys, database passwords, JWT secrets, private certificates, and unredacted customer PII.',
        hint: 'Secrets and PII.'
      }
    ]
  },
  {
    deck_id: 11,
    title: 'Data Structures & Algorithms Interview Deck',
    description: 'High-yield Big-O, Trees, Graphs, and Dynamic Programming flashcards.',
    is_public: false,
    author_id: 7,
    author_name: 'Sarah Le',
    course_id: 11,
    course_title: 'Data Structures and Algorithms',
    chapter_id: 1101,
    chapter_title: 'Chapter 1: Trees, Heaps & Graph Traversal Algorithms',
    class_id: 5,
    class_title: 'DSA-CPP-01 - Algorithms, C++ STL & Interview Bootcamp',
    updated_at: '2025-02-08',
    cards: [
      {
        card_id: 11001,
        tag: 'Graphs',
        front: 'When does Dijkstra shortest path algorithm fail?',
        back: 'When the graph contains negative edge weights (use Bellman-Ford instead).',
        hint: 'Think about edge weight signs.'
      },
      {
        card_id: 11002,
        tag: 'DP',
        front: 'What is the difference between top-down memoization and bottom-up tabulation?',
        back: 'Memoization uses recursion + a cache map to solve subproblems on demand; tabulation fills a DP table iteratively from base cases upward.',
        hint: 'Recursion + cache vs iterative table.'
      }
    ]
  },
  {
    deck_id: 12,
    title: 'Docker, Linux & DevOps Essentials',
    description: 'Core flashcards covering Dockerfiles, Docker Compose, volumes, and GitHub Actions CI/CD.',
    is_public: false,
    author_id: 9,
    author_name: 'Prof. Alex Nguyen',
    course_id: 12,
    course_title: 'Docker & DevOps Fundamentals',
    chapter_id: 1201,
    chapter_title: 'Chapter 1: Linux CLI, Git & Docker Containers',
    class_id: null,
    class_title: '',
    updated_at: '2025-02-09',
    cards: [
      {
        card_id: 12001,
        tag: 'Docker',
        front: 'What is the difference between a Docker Image and a Docker Container?',
        back: 'An Image is an immutable read-only template containing app code and dependencies; a Container is a live runnable instance created from that image.',
        hint: 'Blueprint vs running instance.'
      },
      {
        card_id: 12002,
        tag: 'CI/CD',
        front: 'What is the difference between Continuous Integration (CI) and Continuous Deployment (CD)?',
        back: 'CI automatically builds, lints, and tests code on every commit/PR; CD automatically ships passing builds to staging or production environments.',
        hint: 'Automated verification vs automated release.'
      },
      {
        card_id: 12003,
        tag: 'Networking',
        front: 'Why place Nginx as a reverse proxy in front of a Node.js / NestJS backend?',
        back: 'Nginx handles TLS/HTTPS termination, static asset caching, gzip compression, rate limiting, and clean routing of /api traffic to internal ports.',
        hint: 'TLS, routing, and edge security.'
      }
    ]
  }
];
