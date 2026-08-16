export const MOCK_STUDENT = {
  id: "STD-2026-8942",
  fullName: "Abhinav Sharma",
  email: "abhinav.sharma@university.edu",
  studentId: "21BCE0482",
  department: "Computer Science & Engineering",
  semester: "6th Semester",
  academicYear: "2025 - 2026",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
};

export const MOCK_DOCUMENTS = [
  {
    id: "doc-1",
    title: "Academic Regulations & Ordinance 2025-26",
    category: "Regulations",
    description: "Official institutional rules regarding course credits, grading scale, CGPA calculation, probation, and degree award criteria.",
    updatedDate: "Aug 02, 2025",
    fileSize: "2.4 MB",
    totalPages: 48,
    fileFormat: "PDF",
    author: "Academic Council",
    excerpt: "Students must maintain a minimum CGPA of 5.0 to remain in good standing. Courses failed must be cleared in subsequent supplementary examinations.",
  },
  {
    id: "doc-2",
    title: "Examination & Evaluation Guidelines",
    category: "Examination",
    description: "Comprehensive guide on end-semester examinations, hall ticket issuance, evaluation scheme, revaluation, and backlog clearance rules.",
    updatedDate: "Jul 18, 2025",
    fileSize: "1.8 MB",
    totalPages: 32,
    fileFormat: "PDF",
    author: "Controller of Examinations",
    excerpt: "End-semester examinations carry 60% weightage while continuous internal assessment accounts for 40%. Passing score is 40% aggregate.",
  },
  {
    id: "doc-3",
    title: "Student Attendance & Condonation Rules",
    category: "Attendance",
    description: "Mandatory 75% attendance policy details, medical leave condonation process, duty leave approvals, and debarment consequences.",
    updatedDate: "Aug 10, 2025",
    fileSize: "1.1 MB",
    totalPages: 16,
    fileFormat: "PDF",
    author: "Dean of Student Affairs",
    excerpt: "Minimum 75% aggregate attendance is compulsory. Condonation up to 10% may be granted by Dean on medical grounds with valid hospital certificates.",
  },
  {
    id: "doc-4",
    title: "Merit & Means Scholarship Scheme 2025",
    category: "Scholarships",
    description: "Eligibility criteria, family income ceiling limit, required documents, application deadlines, and disbursement schedule for institutional scholarships.",
    updatedDate: "Jun 25, 2025",
    fileSize: "3.1 MB",
    totalPages: 24,
    fileFormat: "PDF",
    author: "Scholarship Committee",
    excerpt: "Scholarships cover up to 50% tuition fee waiver for students with SGPA above 8.5 and annual household income under INR 6.0 Lakhs.",
  },
  {
    id: "doc-5",
    title: "Tuition & Hostel Fee Structure 2025-26",
    category: "Fees",
    description: "Semester-wise tuition fee breakdown, hostel charges, mess fees, late payment penalty schedule, and refund terms.",
    updatedDate: "May 30, 2025",
    fileSize: "1.5 MB",
    totalPages: 20,
    fileFormat: "PDF",
    author: "Finance & Accounts Office",
    excerpt: "Semester fee payment deadline is the 15th of the first month. A late fee penalty of $50/week applies after the due date.",
  },
  {
    id: "doc-6",
    title: "B.Tech Computer Science Syllabus 2024-28",
    category: "Academic",
    description: "Complete course structure, subject codes, weekly lecture-tutorial-practical hours, syllabus breakdown, and recommended reference textbooks.",
    updatedDate: "Jul 05, 2025",
    fileSize: "5.2 MB",
    totalPages: 112,
    fileFormat: "PDF",
    author: "Board of Studies (CSE)",
    excerpt: "Includes core courses: Data Structures, Algorithms, Operating Systems, Machine Learning, Computer Networks, and Capstone Project.",
  },
];

export const MOCK_NOTICES = [
  {
    id: "notice-1",
    title: "Mid-Semester Examination Schedule Announced (Autumn 2025)",
    category: "Examination",
    date: "Aug 11, 2026",
    isImportant: true,
    description: "The official timetable for Mid-Semester examinations has been published. Exams commence on September 15th, 2026. Hall tickets will be issued online starting September 5th.",
    fullContent: "All undergraduate and postgraduate students are hereby notified that the Autumn 2025 Mid-Semester examinations will be held from September 15 to September 22, 2026. Attendance in mid-sem exams is mandatory. Students with fee dues must clear them before September 3 to download hall tickets.",
    issuedBy: "Office of Controller of Examinations",
  },
  {
    id: "notice-2",
    title: "Applications Open for Institutional Merit Scholarship 2025-26",
    category: "Scholarships",
    date: "Aug 08, 2026",
    isImportant: true,
    description: "Eligible students with CGPA >= 8.5 can submit online applications for the Merit Scholarship Scheme before August 31st.",
    fullContent: "The Scholarship Committee invites applications for the Merit Scholarship 2025-26. Eligible candidates should upload official transcripts, income certificate, and bank details on the student portal. Deadline: August 31, 2026 at 5:00 PM.",
    issuedBy: "Dean of Student Affairs",
  },
  {
    id: "notice-3",
    title: "Strict Compliance of 75% Minimum Attendance Requirement",
    category: "Attendance",
    date: "Aug 02, 2026",
    isImportant: false,
    description: "A reminder that students falling below 75% aggregate attendance will not be permitted to appear in the end-semester examinations.",
    fullContent: "Faculty members have submitted preliminary attendance logs. Students can check their current attendance status on the portal. Condonation applications for genuine medical reasons must be submitted within 7 days of illness recovery.",
    issuedBy: "Academic Registrar",
  },
  {
    id: "notice-4",
    title: "Guest Lecture Series on Generative AI & Cloud Architecture",
    category: "Academic",
    date: "Jul 28, 2026",
    isImportant: false,
    description: "Department of CSE is hosting a industry guest lecture by Senior AI Engineers on August 20 in Auditorium 2.",
    fullContent: "All 3rd and 4th year CSE & IT students are invited to a technical session on Large Language Models, RAG Architecture, and Cloud Engineering. Certificate of participation will be provided.",
    issuedBy: "Dept. of Computer Science & Engineering",
  },
];

export const MOCK_CHAT_HISTORIES = [
  {
    id: "session-1",
    title: "Minimum attendance requirements for end-sem exams",
    lastMessage: "Minimum required attendance is 75% aggregate across all courses.",
    updatedAt: "Today, 02:45 PM",
    group: "Today",
    messagesCount: 4,
  },
  {
    id: "session-2",
    title: "CGPA threshold for merit scholarship eligibility",
    lastMessage: "Students must maintain a minimum CGPA of 8.5 with no backlogs.",
    updatedAt: "Today, 10:15 AM",
    group: "Today",
    messagesCount: 6,
  },
  {
    id: "session-3",
    title: "End-semester examination weightage breakdown",
    lastMessage: "Continuous assessment accounts for 40% and end-sem exam is 60%.",
    updatedAt: "Yesterday, 04:30 PM",
    group: "Yesterday",
    messagesCount: 3,
  },
  {
    id: "session-4",
    title: "Late fee penalty guidelines for tuition payment",
    lastMessage: "A penalty of $50 per week is applied after the due date.",
    updatedAt: "Aug 09, 2026",
    group: "Previous 7 days",
    messagesCount: 5,
  },
  {
    id: "session-5",
    title: "Elective course registration process for 6th semester",
    lastMessage: "Online elective allocation opens on August 25th on the portal.",
    updatedAt: "Aug 06, 2026",
    group: "Previous 7 days",
    messagesCount: 8,
  },
];

export const MOCK_RAG_RESPONSES = [
  {
    keywords: ["attendance", "minimum attendance", "present", "absent", "medical leave"],
    answer: "According to the **Student Attendance & Condonation Rules**, all undergraduate and postgraduate students are required to maintain a **minimum of 75% aggregate attendance** across all enrolled courses to be eligible for end-semester examinations.\n\nKey rules regarding attendance:\n- **Medical Condonation**: A condonation of up to **10%** (reducing minimum requirement to 65%) may be granted by the Dean of Student Affairs for genuine medical reasons, provided valid hospital documents are submitted within 7 days.\n- **Duty Leave**: Authorized participation in university sports or technical events is credited as duty attendance upon prior approval.\n- **Debarment**: Students with less than 65% aggregate attendance will be strictly debarred from sitting in the final examination for that course.",
    sources: [
      { docTitle: "Student Attendance & Condonation Rules.pdf", page: 4, category: "Attendance", matchScore: "96% relevance" },
      { docTitle: "Academic Regulations & Ordinance 2025-26.pdf", page: 18, category: "Regulations", matchScore: "88% relevance" }
    ]
  },
  {
    keywords: ["scholarship", "merit", "financial aid", "fee waiver", "income limit"],
    answer: "Based on the **Merit & Means Scholarship Scheme 2025** guidelines, eligible students can receive up to a **50% tuition fee waiver** under the following criteria:\n\n1. **Academic Requirement**: Minimum CGPA of **8.5 / 10.0** in preceding semesters with no active backlog/fail grades.\n2. **Financial Eligibility**: Annual gross household income must be below **INR 6.0 Lakhs** (or equivalent institutional threshold).\n3. **Application Deadline**: Applications must be submitted through the official portal before **August 31st** each academic year along with verified income certificates and bank details.",
    sources: [
      { docTitle: "Merit & Means Scholarship Scheme 2025.pdf", page: 2, category: "Scholarships", matchScore: "94% relevance" },
      { docTitle: "Tuition & Hostel Fee Structure 2025-26.pdf", page: 9, category: "Fees", matchScore: "81% relevance" }
    ]
  },
  {
    keywords: ["exam", "examination", "schedule", "weightage", "grading", "revaluation"],
    answer: "According to the **Examination & Evaluation Guidelines**, academic assessment follows a continuous evaluation model:\n\n- **Weightage Distribution**: Continuous Internal Assessment (Quizzes, Mid-Sem, Assignments) accounts for **40%**, while the End-Semester Examination accounts for **60%**.\n- **Passing Criteria**: A student must score a minimum of **40% marks** in the end-semester exam individually AND an aggregate of **40% overall** in the course.\n- **Revaluation**: Students may apply for answer script revaluation within **14 days** of result publication by paying the prescribed fee per paper.",
    sources: [
      { docTitle: "Examination & Evaluation Guidelines.pdf", page: 7, category: "Examination", matchScore: "97% relevance" },
      { docTitle: "Academic Regulations & Ordinance 2025-26.pdf", page: 12, category: "Regulations", matchScore: "91% relevance" }
    ]
  },
  {
    keywords: ["syllabus", "courses", "computer science", "curriculum", "credits"],
    answer: "According to the **B.Tech Computer Science Syllabus 2024-28**, the program consists of **160 total credits** distributed across 8 semesters.\n\nCore subjects in 5th & 6th Semesters include:\n- **Design & Analysis of Algorithms** (4 Credits)\n- **Database Management Systems & Lab** (4 Credits)\n- **Operating Systems** (4 Credits)\n- **Software Engineering & Agile Methodologies** (3 Credits)\n- **Machine Learning & Artificial Intelligence** (4 Credits)",
    sources: [
      { docTitle: "B.Tech Computer Science Syllabus 2024-28.pdf", page: 24, category: "Academic", matchScore: "95% relevance" }
    ]
  },
  {
    keywords: ["regulations", "cgpa", "probation", "grading scale", "fail"],
    answer: "According to the **Academic Regulations & Ordinance 2025-26**, the university operates on a 10-point Letter Grade Scale:\n\n- **O (Outstanding)**: 10 points (90-100%)\n- **A+ (Excellent)**: 9 points (80-89%)\n- **A (Very Good)**: 8 points (70-79%)\n- **F (Fail)**: 0 points (< 40%)\n\n**Academic Probation**: A student whose cumulative grade point average (CGPA) falls below **5.0** at the end of any academic year will be placed on Academic Probation and advised to register for backlog clearing subjects.",
    sources: [
      { docTitle: "Academic Regulations & Ordinance 2025-26.pdf", page: 15, category: "Regulations", matchScore: "98% relevance" }
    ]
  }
];

export const MOCK_OUT_OF_DOMAIN_RESPONSE = {
  answer: "I apologize, but I could not find information regarding your query in the official institutional documents currently available in our knowledge base.\n\nEduAssist AI is strictly grounded in uploaded university documents (such as Academic Regulations, Examination Guidelines, Attendance Rules, and Syllabi). Please reach out directly to the **Student Support Services Office** or check with your department coordinator.",
  sources: [],
  isFallback: true,
};
