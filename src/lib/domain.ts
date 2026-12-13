import type {
  Certificate,
  Course,
  DemoState,
  Enrollment,
  Project,
  Round,
  RoundStatus,
  Session,
  User,
} from '@/types/domain';

export function courseSessions(state: DemoState, courseId: string): Session[] {
  return state.sessions
    .filter((session) => session.courseId === courseId)
    .sort((a, b) => a.order - b.order);
}

export function courseById(state: DemoState, courseId: string): Course | undefined {
  return state.courses.find((course) => course.id === courseId);
}

export function roundById(state: DemoState, roundId: string): Round | undefined {
  return state.rounds.find((round) => round.id === roundId);
}

export function userById(state: DemoState, userId: string): User | undefined {
  return state.users.find((user) => user.id === userId);
}

export function activeEnrollmentsForRound(state: DemoState, roundId: string): Enrollment[] {
  return state.enrollments.filter(
    (enrollment) => enrollment.roundId === roundId && enrollment.status === 'active',
  );
}

export function seatsRemaining(state: DemoState, round: Round): number {
  return Math.max(0, round.capacity - activeEnrollmentsForRound(state, round.id).length);
}

export function enrollmentFor(
  state: DemoState,
  roundId: string,
  userId: string,
): Enrollment | undefined {
  return state.enrollments.find(
    (enrollment) =>
      enrollment.roundId === roundId &&
      enrollment.userId === userId &&
      enrollment.status !== 'cancelled',
  );
}

export function canEnroll(
  state: DemoState,
  roundId: string,
  userId: string,
): { ok: boolean; reason?: 'round-unavailable' | 'already-enrolled' | 'full' } {
  const round = roundById(state, roundId);
  if (!round || round.status !== 'active') return { ok: false, reason: 'round-unavailable' };
  if (enrollmentFor(state, roundId, userId)) return { ok: false, reason: 'already-enrolled' };
  if (seatsRemaining(state, round) <= 0) return { ok: false, reason: 'full' };
  return { ok: true };
}

const transitions: Record<RoundStatus, RoundStatus[]> = {
  draft: ['active'],
  active: ['closed'],
  closed: ['active', 'archived'],
  archived: [],
};

export function canTransitionRound(from: RoundStatus, to: RoundStatus): boolean {
  return transitions[from].includes(to);
}

export function roundProgress(state: DemoState, enrollment: Enrollment): number {
  const sessions = courseSessions(
    state,
    roundById(state, enrollment.roundId)?.courseId ?? '',
  );
  if (sessions.length === 0) return 0;
  return Math.round((enrollment.completedSessionIds.length / sessions.length) * 100);
}

export function isEligibleForCertificate(
  state: DemoState,
  userId: string,
  courseId: string,
): boolean {
  const courseRounds = state.rounds
    .filter((round) => round.courseId === courseId)
    .map((round) => round.id);
  const enrollment = state.enrollments.find(
    (item) =>
      item.userId === userId &&
      courseRounds.includes(item.roundId) &&
      (item.status === 'completed' || item.progress >= 100),
  );
  return Boolean(enrollment);
}

export function projectForRound(
  state: DemoState,
  roundId: string,
  userId: string,
): Project | undefined {
  return state.projects.find(
    (project) => project.roundId === roundId && project.userId === userId,
  );
}

export function certificateByCode(state: DemoState, code: string): Certificate | undefined {
  return state.certificates.find(
    (certificate) => certificate.code.toLowerCase() === code.trim().toLowerCase(),
  );
}

export function verifiedCertificate(state: DemoState, code: string):
  | { certificate: Certificate; course: Course; student: User }
  | undefined {
  const certificate = certificateByCode(state, code);
  if (!certificate || !['issued', 'claimed'].includes(certificate.status)) return undefined;
  const course = courseById(state, certificate.courseId);
  const student = userById(state, certificate.userId);
  if (!course || !student) return undefined;
  return { certificate, course, student };
}

export function canManageCourse(user: User | undefined, course: Course): boolean {
  if (!user) return false;
  if (user.role === 'supervisor') return true;
  if (user.role !== 'courseAdmin') return false;
  return course.assignedAdminIds.includes(user.id) || user.assignedCourseIds.includes(course.id);
}

export function visibleCourses(state: DemoState, user: User | undefined): Course[] {
  if (!user || user.role === 'student') return state.courses.filter((course) => course.published);
  if (user.role === 'supervisor') return state.courses;
  return state.courses.filter((course) => canManageCourse(user, course));
}

export function roleLanding(role: User['role']): string {
  return role === 'student' ? '/' : '/admin';
}
