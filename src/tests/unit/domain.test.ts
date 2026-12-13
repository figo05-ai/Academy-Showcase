import { describe, expect, it } from 'vitest';
import { INITIAL_STATE } from '@/data/seed';
import {
  activeEnrollmentsForRound,
  canEnroll,
  canManageCourse,
  canTransitionRound,
  certificateByCode,
  courseById,
  courseSessions,
  enrollmentFor,
  isEligibleForCertificate,
  roleLanding,
  roundById,
  roundProgress,
  seatsRemaining,
  userById,
  verifiedCertificate,
  visibleCourses,
} from '@/lib/domain';
import type { DemoState, Round } from '@/types/domain';

const state = INITIAL_STATE;

describe('synthetic dataset integrity', () => {
  it('ships eight courses and at least twelve students', () => {
    expect(state.courses).toHaveLength(8);
    expect(state.users.filter((user) => user.role === 'student').length).toBeGreaterThanOrEqual(12);
    expect(state.instructors.length).toBeGreaterThanOrEqual(3);
    expect(state.sessions.length).toBeGreaterThan(20);
  });

  it('uses unique identifiers and consistent references', () => {
    const ids = [
      ...state.courses.map((item) => item.id),
      ...state.rounds.map((item) => item.id),
      ...state.users.map((item) => item.id),
      ...state.enrollments.map((item) => item.id),
      ...state.projects.map((item) => item.id),
      ...state.certificates.map((item) => item.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);

    for (const enrollment of state.enrollments) {
      expect(roundById(state, enrollment.roundId)).toBeDefined();
      expect(userById(state, enrollment.userId)).toBeDefined();
    }
    for (const project of state.projects) {
      expect(roundById(state, project.roundId)).toBeDefined();
      expect(userById(state, project.userId)).toBeDefined();
    }
    for (const certificate of state.certificates) {
      expect(courseById(state, certificate.courseId)).toBeDefined();
      expect(roundById(state, certificate.roundId)).toBeDefined();
      expect(userById(state, certificate.userId)).toBeDefined();
    }
    expect(new Set(state.certificates.map((item) => item.code)).size).toBe(state.certificates.length);
  });

  it('contains no production domains or credentials', () => {
    const serialized = JSON.stringify(state);
    expect(serialized).not.toMatch(/the-technical-office/i);
    expect(serialized).not.toMatch(/academy\.com/i);
    expect(serialized).not.toMatch(/password/i);
  });
});

describe('course and session helpers', () => {
  it('returns sessions ordered by curriculum position', () => {
    const sessions = courseSessions(state, 'c1');
    expect(sessions).toHaveLength(6);
    expect(sessions.map((session) => session.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('computes round progress from completed sessions', () => {
    const enrollment = state.enrollments.find((item) => item.id === 'e1');
    expect(enrollment).toBeDefined();
    expect(roundProgress(state, enrollment!)).toBe(67);
  });

  it('resolves roles to their landing route', () => {
    expect(roleLanding('student')).toBe('/');
    expect(roleLanding('courseAdmin')).toBe('/admin');
    expect(roleLanding('supervisor')).toBe('/admin');
  });
});

describe('enrollment rules', () => {
  it('counts only active enrollments against capacity', () => {
    const round = roundById(state, 'r1')!;
    expect(activeEnrollmentsForRound(state, 'r1')).toHaveLength(7);
    expect(seatsRemaining(state, round)).toBe(17);
  });

  it('rejects draft rounds and duplicate enrollments', () => {
    expect(canEnroll(state, 'r4', 'u-student-1')).toEqual({ ok: false, reason: 'round-unavailable' });
    expect(canEnroll(state, 'r1', 'u-student-2')).toEqual({ ok: false, reason: 'already-enrolled' });
    expect(canEnroll(state, 'r2', 'u-student-1')).toEqual({ ok: true });
  });

  it('treats a cancelled enrollment as not enrolled', () => {
    expect(enrollmentFor(state, 'r1', 'u-student-8')).toBeUndefined();
  });

  it('rejects enrollment when the cohort is full', () => {
    const fullRound: Round = { ...roundById(state, 'r2')!, capacity: 5 };
    const fullState: DemoState = {
      ...state,
      rounds: state.rounds.map((round) => (round.id === 'r2' ? fullRound : round)),
    };
    expect(canEnroll(fullState, 'r2', 'u-student-1')).toEqual({ ok: false, reason: 'full' });
  });
});

describe('round lifecycle', () => {
  it('allows only forward-compatible transitions', () => {
    expect(canTransitionRound('draft', 'active')).toBe(true);
    expect(canTransitionRound('draft', 'closed')).toBe(false);
    expect(canTransitionRound('active', 'closed')).toBe(true);
    expect(canTransitionRound('active', 'archived')).toBe(false);
    expect(canTransitionRound('closed', 'active')).toBe(true);
    expect(canTransitionRound('closed', 'archived')).toBe(true);
    expect(canTransitionRound('archived', 'active')).toBe(false);
  });
});

describe('certificate rules', () => {
  it('marks completed enrollments as eligible', () => {
    expect(isEligibleForCertificate(state, 'u-student-7', 'c2')).toBe(true);
    expect(isEligibleForCertificate(state, 'u-student-2', 'c1')).toBe(false);
  });

  it('verifies issued certificates case-insensitively', () => {
    const result = verifiedCertificate(state, ' madar-cert-2026-014 ');
    expect(result?.certificate.id).toBe('cert-1');
    expect(result?.student.id).toBe('u-student-7');
    expect(result?.course.id).toBe('c2');
  });

  it('does not verify eligible-only certificates', () => {
    expect(certificateByCode(state, 'MADAR-CERT-2026-021')).toBeDefined();
    expect(verifiedCertificate(state, 'MADAR-CERT-2026-021')).toBeUndefined();
    expect(verifiedCertificate(state, 'MADAR-CERT-0000-000')).toBeUndefined();
  });
});

describe('role scoping', () => {
  const student = userById(state, 'u-student-1')!;
  const courseAdmin = userById(state, 'u-admin-course')!;
  const supervisor = userById(state, 'u-supervisor')!;

  it('shows published courses to students', () => {
    expect(visibleCourses(state, student)).toHaveLength(8);
  });

  it('limits course admins to assigned courses', () => {
    expect(visibleCourses(state, courseAdmin).map((course) => course.id)).toEqual(['c1', 'c2', 'c3', 'c4']);
  });

  it('shows everything to the supervisor', () => {
    expect(visibleCourses(state, supervisor)).toHaveLength(8);
  });

  it('checks course management permission', () => {
    expect(canManageCourse(supervisor, courseById(state, 'c6')!)).toBe(true);
    expect(canManageCourse(courseAdmin, courseById(state, 'c1')!)).toBe(true);
    expect(canManageCourse(courseAdmin, courseById(state, 'c5')!)).toBe(false);
    expect(canManageCourse(student, courseById(state, 'c1')!)).toBe(false);
  });
});
