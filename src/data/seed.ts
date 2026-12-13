import type {
  Activity,
  Certificate,
  Course,
  DemoState,
  Enrollment,
  Instructor,
  Notification,
  Project,
  Round,
  Session,
  User,
} from '@/types/domain';

const iso = (date: string) => `${date}T09:00:00.000Z`;

const instructors: Instructor[] = [
  {
    id: 'ins-1',
    nameAr: 'نور الدين الشامي',
    nameEn: 'Nour El-Din El-Shamy',
    titleAr: 'معماري لاندسكيب ومحاضر أول',
    titleEn: 'Landscape Architect & Lead Instructor',
    bioAr: 'خبرة 14 عاماً في تنسيق المواقع والمخططات التنفيذية للمشروعات السكنية والمجتمعية.',
    bioEn: '14 years designing landscapes and construction documentation for residential and community projects.',
    initials: 'NS',
  },
  {
    id: 'ins-2',
    nameAr: 'سلمى فاروق',
    nameEn: 'Salma Farouk',
    titleAr: 'مهندسة شبكات ري',
    titleEn: 'Irrigation Systems Engineer',
    bioAr: 'متخصصة في تصميم شبكات الري الذكي وحسابات الضغوط والتصرفات.',
    bioEn: 'Specialist in smart irrigation design, pressure calculations, and flow analysis.',
    initials: 'SF',
  },
  {
    id: 'ins-3',
    nameAr: 'يوسف عادل',
    nameEn: 'Youssef Adel',
    titleAr: 'مدير إضاءة ورندر',
    titleEn: 'Visualization & Lighting Lead',
    bioAr: 'يقود إنتاج المشاهد الواقعية واللقطات المعمارية باستخدام 3ds Max وCorona وLumion.',
    bioEn: 'Leads photoreal visualization and architectural imagery with 3ds Max, Corona, and Lumion.',
    initials: 'YA',
  },
];

const session = (
  courseId: string,
  order: number,
  titleAr: string,
  titleEn: string,
  type: Session['type'],
  durationMinutes: number,
): Session => ({
  id: `s-${courseId}-${order}`,
  courseId,
  order,
  titleAr,
  titleEn,
  type,
  durationMinutes,
});

const sessions: Session[] = [
  session('c1', 1, 'قراءة الموقع وتحليل الطبقات', 'Site reading & layer analysis', 'live', 90),
  session('c1', 2, 'تخطيط المسارات والمناطق الوظيفية', 'Circulation & functional zoning', 'studio', 120),
  session('c1', 3, 'اختيار النباتات والنسيج الأخضر', 'Planting palette & green texture', 'studio', 120),
  session('c1', 4, 'التفاصيل التنفيذية والقطاعات', 'Construction details & sections', 'workshop', 150),
  session('c1', 5, 'الإضاءة والمواد الخارجية', 'Exterior lighting & materials', 'live', 90),
  session('c1', 6, 'مراجعة المشروع النهائي', 'Final project review', 'workshop', 150),

  session('c2', 1, 'أساسيات هيدروليكا الري', 'Irrigation hydraulics fundamentals', 'live', 90),
  session('c2', 2, 'توزيع الرشاشات والتنقيط', 'Sprinkler & drip layout', 'studio', 120),
  session('c2', 3, 'حسابات التصرف والضغط', 'Flow & pressure calculations', 'workshop', 150),
  session('c2', 4, 'غرف المضخات والتحكم', 'Pump rooms & controls', 'live', 90),
  session('c2', 5, 'مشروع شبكة متكاملة', 'Integrated network project', 'workshop', 180),

  session('c3', 1, 'دور المكتب الفني في المشروع', 'The technical office role', 'live', 90),
  session('c3', 2, 'حصر الكميات وجداول التشطيبات', 'Quantity takeoff & finish schedules', 'studio', 120),
  session('c3', 3, 'المخططات التنفيذية المتكاملة', 'Integrated construction drawings', 'studio', 150),
  session('c3', 4, 'تنسيق التخصصات وRFI', 'Discipline coordination & RFIs', 'workshop', 120),
  session('c3', 5, 'مواصفات المواد والعقود', 'Material specs & contracts', 'live', 90),
  session('c3', 6, 'إدارة الإصدارات والمراجعات', 'Revision & issue management', 'workshop', 120),
  session('c3', 7, 'تسليم حزمة المشروع', 'Project package handover', 'workshop', 180),

  session('c4', 1, 'واجهة SketchUp وإدارة المجموعات', 'SketchUp interface & groups', 'live', 90),
  session('c4', 2, 'النمذجة المعمارية الدقيقة', 'Precise architectural modeling', 'studio', 120),
  session('c4', 3, 'المواد والظلال والمشاهد', 'Materials, shadows & scenes', 'studio', 120),
  session('c4', 4, 'التصدير إلى Lumion وD5', 'Export to Lumion & D5', 'workshop', 90),
  session('c4', 5, 'مشروع نمذجة متكامل', 'Integrated modeling project', 'workshop', 150),

  session('c5', 1, 'إعداد ملف الرسم والطبقات', 'Drawing setup & layers', 'live', 90),
  session('c5', 2, 'الرسم التنفيذي الدقيق', 'Precise construction drawing', 'studio', 120),
  session('c5', 3, 'البلوكات والجداول', 'Blocks & schedules', 'studio', 90),
  session('c5', 4, 'التفاصيل والقطاعات', 'Details & sections', 'workshop', 150),
  session('c5', 5, 'إعداد ملفات الطباعة', 'Plot files & standards', 'live', 90),
  session('c5', 6, 'مراجعة مشروع AutoCAD', 'AutoCAD project review', 'workshop', 120),

  session('c6', 1, 'إعداد المشهد والكاميرا', 'Scene & camera setup', 'live', 120),
  session('c6', 2, 'نمذجة البيئة المحيطة', 'Context modeling', 'studio', 150),
  session('c6', 3, 'مواد Corona الواقعية', 'Photoreal Corona materials', 'studio', 150),
  session('c6', 4, 'إضاءة النهار والليل', 'Day & night lighting', 'workshop', 180),
  session('c6', 5, 'الرندر متعدد الطبقات', 'Multi-pass rendering', 'workshop', 180),
  session('c6', 6, 'ما بعد الإنتاج', 'Post-production', 'studio', 120),
  session('c6', 7, 'مراجعة اللقطات النهائية', 'Final shot review', 'workshop', 150),
  session('c6', 8, 'تسليم المشروع', 'Project delivery', 'workshop', 120),

  session('c7', 1, 'واجهة Lumion وإدارة المشاهد', 'Lumion interface & scenes', 'live', 90),
  session('c7', 2, 'المواد والبيئة', 'Materials & environment', 'studio', 120),
  session('c7', 3, 'الحركة والكاميرا', 'Animation & camera', 'studio', 120),
  session('c7', 4, 'الرندر النهائي', 'Final rendering', 'workshop', 120),

  session('c8', 1, 'إعداد D5 والمشهد', 'D5 setup & scene', 'live', 90),
  session('c8', 2, 'الإضاءة والمواد', 'Lighting & materials', 'studio', 120),
  session('c8', 3, 'الرندر والتحسين', 'Rendering & refinement', 'studio', 120),
  session('c8', 4, 'اللقطات النهائية', 'Final shots', 'workshop', 120),
];

const course = (
  id: string,
  slug: string,
  titleAr: string,
  titleEn: string,
  summaryAr: string,
  summaryEn: string,
  category: Course['category'],
  level: Course['level'],
  durationHours: number,
  price: number,
  instructorId: string,
  accent: string,
  code: string,
  featured = false,
): Course => ({
  id,
  slug,
  titleAr,
  titleEn,
  summaryAr,
  summaryEn,
  descriptionAr: `${summaryAr} برنامج تطبيقي يجمع المحاضرات المباشرة والورش العملية ومراجعة المشروعات، مع متابعة فردية من فريق الأكاديمية.`,
  descriptionEn: `${summaryEn} A practice-led program combining live sessions, studio work, and project reviews with individual mentor feedback.`,
  category,
  level,
  durationHours,
  price,
  instructorId,
  assignedAdminIds: ['c1', 'c2', 'c3', 'c4'].includes(id) ? ['u-admin-course'] : [],
  published: true,
  featured,
  accent,
  code,
  createdAt: iso('2026-09-01'),
});

const courses: Course[] = [
  course('c1', 'landscape-design', 'تصميم وتنسيق المواقع', 'Landscape Design Studio', 'من قراءة الموقع إلى حزمة تنفيذية كاملة لمشروع لاندسكيب متكامل.', 'From site reading to a complete landscape construction package.', 'design', 'advanced', 36, 3200, 'ins-1', '#2f6f4e', 'MDR-LS-01', true),
  course('c2', 'irrigation-design', 'تصميم شبكات الري', 'Irrigation Systems Design', 'حسابات هيدروليكية وتوزيع شبكات وري ذكي بمشروع تطبيقي.', 'Hydraulic calculations, network layout, and smart irrigation in a applied project.', 'technical', 'intermediate', 28, 2800, 'ins-2', '#3f7f77', 'MDR-IR-02', true),
  course('c3', 'technical-office', 'المكتب الفني التنفيذي', 'Technical Office Professional', 'حصر كميات ومخططات تنفيذية وتنسيق تخصصات وإدارة إصدارات.', 'Quantity takeoff, construction drawings, coordination, and issue control.', 'technical', 'advanced', 42, 3800, 'ins-1', '#7a6546', 'MDR-TO-03', true),
  course('c4', 'sketchup-modeling', 'SketchUp للنمذجة', 'SketchUp Modeling', 'نمذجة معمارية دقيقة ومشاهد جاهزة للرندر.', 'Precise architectural modeling and render-ready scenes.', 'software', 'foundation', 20, 2200, 'ins-3', '#4d6d8c', 'MDR-SU-04'),
  course('c5', 'autocad-detailing', 'AutoCAD للتنفيذ', 'AutoCAD for Detailing', 'رسم تنفيذي منظم وطبقات وتفاصيل وملفات طباعة.', 'Structured construction drawing, layers, details, and plot files.', 'software', 'foundation', 24, 2400, 'ins-1', '#8a5a4a', 'MDR-AC-05'),
  course('c6', '3ds-max-corona', '3ds Max + Corona', '3ds Max + Corona', 'نمذجة وإضاءة ورندر واقعي ولقطات معمارية متعددة.', 'Modeling, lighting, photoreal rendering, and architectural shots.', 'software', 'advanced', 44, 4200, 'ins-3', '#6d5b8f', 'MDR-3D-06', true),
  course('c7', 'lumion-visualization', 'Lumion للرندر', 'Lumion Visualization', 'مشاهد حية وحركة كاميرا ورندر سريع للمشروعات.', 'Live scenes, camera motion, and fast project rendering.', 'software', 'intermediate', 16, 1900, 'ins-3', '#5d7a52', 'MDR-LU-07'),
  course('c8', 'd5-render', 'D5 Render الاحترافي', 'D5 Render Professional', 'إضاءة ومواد وواقعية عالية في وقت إنتاج أقصر.', 'Lighting, materials, and high realism with faster production.', 'software', 'intermediate', 16, 2000, 'ins-3', '#4b7086', 'MDR-D5-08'),
];

const rounds: Round[] = [
  { id: 'r1', courseId: 'c1', code: 'R-101', titleAr: 'الدفعة الشتوية — القاهرة', titleEn: 'Winter cohort — Cairo', status: 'active', capacity: 24, startDate: iso('2026-11-15'), endDate: iso('2026-12-20'), mode: 'hybrid', projectRequired: true, invitationCode: 'MADAR-LAND-24' },
  { id: 'r2', courseId: 'c3', code: 'R-102', titleAr: 'الدفعة التنفيذية — أونلاين', titleEn: 'Technical office cohort — online', status: 'active', capacity: 18, startDate: iso('2026-11-20'), endDate: iso('2027-01-10'), mode: 'online', projectRequired: true, invitationCode: 'MADAR-TECH-18' },
  { id: 'r3', courseId: 'c2', code: 'R-098', titleAr: 'دفعة الري — خريف 2026', titleEn: 'Irrigation cohort — autumn 2026', status: 'closed', capacity: 20, startDate: iso('2026-09-01'), endDate: iso('2026-10-15'), mode: 'hybrid', projectRequired: true, invitationCode: 'MADAR-IRR-20' },
  { id: 'r4', courseId: 'c4', code: 'R-110', titleAr: 'دفعة SketchUp — يناير 2027', titleEn: 'SketchUp cohort — January 2027', status: 'draft', capacity: 16, startDate: iso('2027-01-15'), endDate: iso('2027-02-20'), mode: 'online', projectRequired: false, invitationCode: 'MADAR-SKETCH-16' },
];

const students = [
  ['u-student-1', 'نور السيد', 'Nour El-Sayed', 'NS', 'مصممة لاندسكيب', 'Landscape designer'],
  ['u-student-2', 'كريم حسن', 'Karim Hassan', 'KH', 'مهندس مدني', 'Civil engineer'],
  ['u-student-3', 'سلمى منصور', 'Salma Mansour', 'SM', 'معمارية', 'Architect'],
  ['u-student-4', 'أحمد فتحي', 'Ahmed Fathy', 'AF', 'رسام معماري', 'Architectural drafter'],
  ['u-student-5', 'مريم عاطف', 'Mariam Atef', 'MA', 'مصممة داخلية', 'Interior designer'],
  ['u-student-6', 'يوسف نبيل', 'Youssef Nabil', 'YN', 'مهندس ري', 'Irrigation engineer'],
  ['u-student-7', 'هنا خالد', 'Hana Khaled', 'HK', 'مهندسة تنسيق مواقع', 'Landscape engineer'],
  ['u-student-8', 'عمر سمير', 'Omar Samir', 'OS', 'طالب هندسة', 'Engineering student'],
  ['u-student-9', 'ليلى محمود', 'Layla Mahmoud', 'LM', 'مصممة 3D', '3D designer'],
  ['u-student-10', 'زياد رامي', 'Ziad Rami', 'ZR', 'مهندس تنفيذ', 'Site engineer'],
  ['u-student-11', 'دنيا عادل', 'Donia Adel', 'DA', 'معمارية لاندسكيب', 'Landscape architect'],
  ['u-student-12', 'مازن طارق', 'Mazen Tarek', 'MT', 'رسام CAD', 'CAD drafter'],
  ['u-student-13', 'ريم هشام', 'Reem Hesham', 'RH', 'مصممة جرافيك', 'Visual designer'],
  ['u-student-14', 'طه إبراهيم', 'Taha Ibrahim', 'TI', 'مهندس زراعي', 'Agricultural engineer'],
] as const;

const users: User[] = [
  { id: 'u-supervisor', nameAr: 'عمر خالد', nameEn: 'Omar Khaled', email: 'omar@madar.demo', role: 'supervisor', titleAr: 'المشرف العام', titleEn: 'Global supervisor', initials: 'OK', active: true, assignedCourseIds: [] },
  { id: 'u-admin-course', nameAr: 'مريم عادل', nameEn: 'Mariam Adel', email: 'mariam@madar.demo', role: 'courseAdmin', titleAr: 'مديرة كورسات', titleEn: 'Course administrator', initials: 'MA', active: true, assignedCourseIds: ['c1', 'c2', 'c3', 'c4'] },
  ...students.map(([id, nameAr, nameEn, initials, titleAr, titleEn]) => ({
    id,
    nameAr,
    nameEn,
    email: `${id.replace('u-student-', 'student')}@madar.demo`,
    role: 'student' as const,
    titleAr,
    titleEn,
    initials,
    active: true,
    assignedCourseIds: [],
  })),
];

const enrollment = (
  id: string,
  roundId: string,
  userId: string,
  status: Enrollment['status'],
  completed: string[],
  progress: number,
  enrolledAt = '2026-11-10',
): Enrollment => ({ id, roundId, userId, status, progress, completedSessionIds: completed, enrolledAt: iso(enrolledAt) });

const c1Sessions = sessions.filter((s) => s.courseId === 'c1').map((s) => s.id);
const c2Sessions = sessions.filter((s) => s.courseId === 'c2').map((s) => s.id);
const c3Sessions = sessions.filter((s) => s.courseId === 'c3').map((s) => s.id);

const enrollments: Enrollment[] = [
  enrollment('e1', 'r1', 'u-student-1', 'active', c1Sessions.slice(0, 4), 67),
  enrollment('e2', 'r1', 'u-student-2', 'active', c1Sessions.slice(0, 2), 33),
  enrollment('e3', 'r1', 'u-student-3', 'active', c1Sessions, 100),
  enrollment('e4', 'r1', 'u-student-5', 'active', c1Sessions.slice(0, 1), 17),
  enrollment('e5', 'r1', 'u-student-9', 'active', [], 0),
  enrollment('e6', 'r1', 'u-student-12', 'active', c1Sessions.slice(0, 3), 50),
  enrollment('e7', 'r1', 'u-student-14', 'active', c1Sessions.slice(0, 5), 83),
  enrollment('e8', 'r1', 'u-student-8', 'cancelled', [], 0),
  enrollment('e9', 'r2', 'u-student-2', 'active', c3Sessions.slice(0, 1), 14),
  enrollment('e10', 'r2', 'u-student-4', 'active', c3Sessions.slice(0, 3), 43),
  enrollment('e11', 'r2', 'u-student-6', 'active', c3Sessions.slice(0, 5), 71),
  enrollment('e12', 'r2', 'u-student-10', 'active', c3Sessions.slice(0, 2), 29),
  enrollment('e13', 'r2', 'u-student-13', 'active', [], 0),
  enrollment('e14', 'r3', 'u-student-1', 'completed', c2Sessions, 100, '2026-08-20'),
  enrollment('e15', 'r3', 'u-student-7', 'completed', c2Sessions, 100, '2026-08-20'),
  enrollment('e16', 'r3', 'u-student-11', 'completed', c2Sessions, 100, '2026-08-22'),
];

const projects: Project[] = [
  { id: 'p1', roundId: 'r1', userId: 'u-student-1', title: 'فناء فيلا الظل — مشروع تخرج', description: 'إعادة تصور الفناء الداخلي كمساحة معيشة خارجية متعددة المستويات مع مسار مظلل ونباتات محلية.', links: 'https://example.com/nour-courtyard', status: 'draft', revision: 0, submittedAt: null, feedback: '', published: false },
  { id: 'p2', roundId: 'r1', userId: 'u-student-3', title: 'Riverside Promenade', description: 'A public promenade concept linking the river edge to a shaded community market.', links: 'https://example.com/salma-riverside', status: 'published', revision: 2, submittedAt: iso('2026-12-01'), feedback: 'Strong spatial narrative. Resolve the drainage transition at the lower terrace.', published: true },
  { id: 'p3', roundId: 'r2', userId: 'u-student-6', title: 'Smart Irrigation Hub', description: 'A compact irrigation control hub with pressure zoning and remote monitoring.', links: 'https://example.com/youssef-irrigation', status: 'submitted', revision: 1, submittedAt: iso('2026-12-08'), feedback: '', published: false },
  { id: 'p4', roundId: 'r3', userId: 'u-student-7', title: 'Desert Courtyard Water Loop', description: 'Closed-loop water strategy for a low-water courtyard in a hot climate.', links: 'https://example.com/hana-water-loop', status: 'published', revision: 3, submittedAt: iso('2026-10-10'), feedback: 'Approved for the public gallery.', published: true },
  { id: 'p5', roundId: 'r1', userId: 'u-student-14', title: 'Productive Edge', description: 'An edible landscape edge for a compact residential block.', links: 'https://example.com/taha-productive-edge', status: 'rejected', revision: 1, submittedAt: iso('2026-12-05'), feedback: 'Please add a clearer maintenance plan and revise the planting schedule.', published: false },
];

const certificates: Certificate[] = [
  { id: 'cert-1', code: 'MADAR-CERT-2026-014', userId: 'u-student-7', courseId: 'c2', roundId: 'r3', status: 'issued', issuedAt: iso('2026-10-20'), claimedAt: null },
  { id: 'cert-2', code: 'MADAR-CERT-2026-021', userId: 'u-student-3', courseId: 'c1', roundId: 'r1', status: 'eligible', issuedAt: iso('2026-12-10'), claimedAt: null },
  { id: 'cert-3', code: 'MADAR-CERT-2026-008', userId: 'u-student-1', courseId: 'c2', roundId: 'r3', status: 'issued', issuedAt: iso('2026-10-18'), claimedAt: null },
];

const activities: Activity[] = [
  { id: 'a1', actorId: 'u-admin-course', actionAr: 'أنشأت جولة جديدة', actionEn: 'created a new round', targetAr: 'دفعة SketchUp — يناير 2027', targetEn: 'SketchUp cohort — January 2027', at: iso('2026-12-09'), tone: 'green' },
  { id: 'a2', actorId: 'u-student-6', actionAr: 'سلّم مشروع تخرج', actionEn: 'submitted a graduation project', targetAr: 'Smart Irrigation Hub', targetEn: 'Smart Irrigation Hub', at: iso('2026-12-08'), tone: 'blue' },
  { id: 'a3', actorId: 'u-supervisor', actionAr: 'اعتمد شهادة', actionEn: 'approved a certificate', targetAr: 'MADAR-CERT-2026-014', targetEn: 'MADAR-CERT-2026-014', at: iso('2026-12-07'), tone: 'gold' },
  { id: 'a4', actorId: 'u-student-1', actionAr: 'أكملت محاضرة', actionEn: 'completed a session', targetAr: 'التفاصيل التنفيذية والقطاعات', targetEn: 'Construction details & sections', at: iso('2026-12-06'), tone: 'green' },
  { id: 'a5', actorId: 'u-admin-course', actionAr: 'راجعت مشروعاً', actionEn: 'reviewed a project', targetAr: 'Productive Edge', targetEn: 'Productive Edge', at: iso('2026-12-05'), tone: 'rose' },
  { id: 'a6', actorId: 'u-student-2', actionAr: 'انضم إلى دفعة', actionEn: 'joined a cohort', targetAr: 'الدفعة التنفيذية — أونلاين', targetEn: 'Technical office cohort — online', at: iso('2026-12-04'), tone: 'blue' },
  { id: 'a7', actorId: 'u-supervisor', actionAr: 'حدّث صلاحيات مستخدم', actionEn: 'updated a user role', targetAr: 'مريم عادل', targetEn: 'Mariam Adel', at: iso('2026-12-03'), tone: 'gold' },
];

const notifications: Notification[] = [
  { id: 'n1', userId: 'u-student-1', titleAr: 'شهادتك جاهزة', titleEn: 'Your certificate is ready', bodyAr: 'تم إصدار شهادة تصميم شبكات الري. يمكنك مراجعتها وتحميلها.', bodyEn: 'Your Irrigation Systems Design certificate has been issued. Review and download it.', at: iso('2026-12-10'), read: false, href: '/certificates' },
  { id: 'n2', userId: 'u-student-1', titleAr: 'ملاحظات على المشروع', titleEn: 'Project feedback', bodyAr: 'أضاف المشرف ملاحظات جديدة على مسودة مشروعك.', bodyEn: 'A supervisor added feedback to your project draft.', at: iso('2026-12-08'), read: false, href: '/progress' },
  { id: 'n3', userId: 'u-admin-course', titleAr: 'مشروع بانتظار المراجعة', titleEn: 'Project awaiting review', bodyAr: 'هناك مشروع تخرج جديد في دفعة المكتب الفني.', bodyEn: 'A new graduation project is waiting in the Technical Office cohort.', at: iso('2026-12-08'), read: false, href: '/admin' },
  { id: 'n4', userId: 'u-supervisor', titleAr: 'طلب شهادة جديد', titleEn: 'New certificate request', bodyAr: 'هناك طلب استحقاق شهادة جديد يحتاج اعتماداً.', bodyEn: 'A new certificate eligibility request needs approval.', at: iso('2026-12-10'), read: false, href: '/admin' },
  { id: 'n5', userId: 'u-student-1', titleAr: 'الدفعة تبدأ قريباً', titleEn: 'Cohort starts soon', bodyAr: 'تبدأ دفعة تصميم المواقع الشتوية خلال أسبوع.', bodyEn: 'The winter Landscape Design cohort starts in one week.', at: iso('2026-12-07'), read: true, href: '/rounds' },
];

export const INITIAL_STATE: DemoState = {
  version: 1,
  locale: 'ar',
  role: 'student',
  currentUserId: 'u-student-1',
  instructors,
  courses,
  sessions,
  rounds,
  enrollments,
  projects,
  certificates,
  users,
  activities,
  notifications,
};

export const DEMO_STORAGE_KEY = 'madar_academy_showcase_v1';
