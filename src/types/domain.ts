export type Locale = 'ar' | 'en';
export type Role = 'student' | 'courseAdmin' | 'supervisor';
export type RoundStatus = 'draft' | 'active' | 'closed' | 'archived';
export type EnrollmentStatus = 'active' | 'completed' | 'cancelled';
export type ProjectStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'published';
export type CertificateStatus = 'eligible' | 'issued' | 'claimed';
export type SessionType = 'live' | 'studio' | 'workshop';

export interface Instructor {
  id: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  bioAr: string;
  bioEn: string;
  initials: string;
}

export interface Course {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  category: 'design' | 'technical' | 'software' | 'workshop';
  level: 'foundation' | 'intermediate' | 'advanced';
  durationHours: number;
  price: number;
  instructorId: string;
  assignedAdminIds: string[];
  published: boolean;
  featured: boolean;
  accent: string;
  code: string;
  createdAt: string;
}

export interface Session {
  id: string;
  courseId: string;
  order: number;
  titleAr: string;
  titleEn: string;
  type: SessionType;
  durationMinutes: number;
}

export interface Round {
  id: string;
  courseId: string;
  code: string;
  titleAr: string;
  titleEn: string;
  status: RoundStatus;
  capacity: number;
  startDate: string;
  endDate: string;
  mode: 'online' | 'hybrid';
  projectRequired: boolean;
  invitationCode: string;
}

export interface Enrollment {
  id: string;
  roundId: string;
  userId: string;
  status: EnrollmentStatus;
  progress: number;
  completedSessionIds: string[];
  enrolledAt: string;
}

export interface Project {
  id: string;
  roundId: string;
  userId: string;
  title: string;
  description: string;
  links: string;
  status: ProjectStatus;
  revision: number;
  submittedAt: string | null;
  feedback: string;
  published: boolean;
}

export interface Certificate {
  id: string;
  code: string;
  userId: string;
  courseId: string;
  roundId: string;
  status: CertificateStatus;
  issuedAt: string;
  claimedAt: string | null;
}

export interface User {
  id: string;
  nameAr: string;
  nameEn: string;
  email: string;
  role: Role;
  titleAr: string;
  titleEn: string;
  initials: string;
  active: boolean;
  assignedCourseIds: string[];
}

export interface Activity {
  id: string;
  actorId: string;
  actionAr: string;
  actionEn: string;
  targetAr: string;
  targetEn: string;
  at: string;
  tone: 'green' | 'gold' | 'blue' | 'rose';
}

export interface Notification {
  id: string;
  userId: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  at: string;
  read: boolean;
  href: string;
}

export interface DemoState {
  version: number;
  locale: Locale;
  role: Role;
  currentUserId: string;
  instructors: Instructor[];
  courses: Course[];
  sessions: Session[];
  rounds: Round[];
  enrollments: Enrollment[];
  projects: Project[];
  certificates: Certificate[];
  users: User[];
  activities: Activity[];
  notifications: Notification[];
}
