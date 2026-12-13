'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type {
  Certificate,
  Course,
  DemoState,
  Enrollment,
  Locale,
  Project,
  Role,
  Round,
  RoundStatus,
  User,
} from '@/types/domain';
import { DEMO_STORAGE_KEY, INITIAL_STATE } from '@/data/seed';
import { copy, type Dictionary } from '@/lib/i18n';
import {
  activeEnrollmentsForRound,
  canEnroll,
  canTransitionRound,
  courseSessions,
  enrollmentFor,
  roundById,
} from '@/lib/domain';

interface CourseInput {
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  category: Course['category'];
  level: Course['level'];
  durationHours: number;
  price: number;
  published: boolean;
}

interface RoundInput {
  courseId: string;
  titleAr: string;
  titleEn: string;
  capacity: number;
  startDate: string;
  endDate: string;
  mode: Round['mode'];
  projectRequired: boolean;
}

interface ProjectInput {
  title: string;
  description: string;
  links: string;
}

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  currentUser: User;
  dict: Dictionary;
  locale: Locale;
  role: Role;
  toast: Toast | null;
  setLocale: (locale: Locale) => void;
  setRole: (role: Role) => void;
  notify: (message: string, tone?: Toast['tone']) => void;
  resetDemo: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  createCourse: (input: CourseInput) => Course;
  updateCourse: (id: string, input: CourseInput) => void;
  createRound: (input: RoundInput) => Round;
  transitionRound: (id: string, status: RoundStatus) => boolean;
  enroll: (roundId: string) => { ok: boolean; reason?: string };
  cancelEnrollment: (id: string) => void;
  reactivateEnrollment: (id: string) => void;
  toggleSession: (courseId: string, sessionId: string) => void;
  saveProjectDraft: (roundId: string, input: ProjectInput) => void;
  submitProject: (roundId: string, input: ProjectInput) => void;
  reviewProject: (projectId: string, status: 'approved' | 'rejected', feedback: string) => void;
  publishProject: (projectId: string, published: boolean) => void;
  issueCertificate: (certificateId: string) => void;
  claimCertificate: (certificateId: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

const roleUsers: Record<Role, string> = {
  student: 'u-student-1',
  courseAdmin: 'u-admin-course',
  supervisor: 'u-supervisor',
};

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const projectSatisfiesRound = (state: DemoState, roundId: string, userId: string) => {
  const round = state.rounds.find((item) => item.id === roundId);
  if (!round?.projectRequired) return true;
  return state.projects.some(
    (project) =>
      project.roundId === roundId &&
      project.userId === userId &&
      (project.status === 'approved' || project.status === 'published'),
  );
};

const ensureEligibleCertificate = (
  state: DemoState,
  userId: string,
  courseId: string,
  roundId: string,
  projectApprovedOverride = false,
): Certificate[] => {
  if (state.certificates.some((certificate) => certificate.userId === userId && certificate.courseId === courseId)) {
    return state.certificates;
  }
  if (!projectApprovedOverride && !projectSatisfiesRound(state, roundId, userId)) {
    return state.certificates;
  }
  return [
    {
      id: uid('cert'),
      code: `MADAR-CERT-${new Date().getFullYear()}-${String(state.certificates.length + 30).padStart(3, '0')}`,
      userId,
      courseId,
      roundId,
      status: 'eligible',
      issuedAt: now(),
      claimedAt: null,
    },
    ...state.certificates,
  ];
};

const normalize = (raw: unknown): DemoState => {
  if (!raw || typeof raw !== 'object') return INITIAL_STATE;
  const candidate = raw as Partial<DemoState>;
  if (candidate.version !== INITIAL_STATE.version) return INITIAL_STATE;
  return {
    ...INITIAL_STATE,
    ...candidate,
    locale: candidate.locale === 'en' ? 'en' : 'ar',
    role: candidate.role === 'courseAdmin' || candidate.role === 'supervisor' ? candidate.role : 'student',
    currentUserId: candidate.currentUserId || INITIAL_STATE.currentUserId,
    courses: Array.isArray(candidate.courses) ? candidate.courses : INITIAL_STATE.courses,
    rounds: Array.isArray(candidate.rounds) ? candidate.rounds : INITIAL_STATE.rounds,
    enrollments: Array.isArray(candidate.enrollments) ? candidate.enrollments : INITIAL_STATE.enrollments,
    projects: Array.isArray(candidate.projects) ? candidate.projects : INITIAL_STATE.projects,
    certificates: Array.isArray(candidate.certificates) ? candidate.certificates : INITIAL_STATE.certificates,
    users: Array.isArray(candidate.users) ? candidate.users : INITIAL_STATE.users,
    activities: Array.isArray(candidate.activities) ? candidate.activities : INITIAL_STATE.activities,
    notifications: Array.isArray(candidate.notifications) ? candidate.notifications : INITIAL_STATE.notifications,
  };
};

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      // Hydrate persisted demo state after mount; the server-rendered tree uses INITIAL_STATE.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState(normalize(JSON.parse(raw)));
    } catch {
      setState(INITIAL_STATE);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Demo remains usable in memory when storage is unavailable.
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.lang = state.locale;
    document.documentElement.dir = state.locale === 'ar' ? 'rtl' : 'ltr';
  }, [state.locale]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === state.currentUserId) ?? state.users[0],
    [state.currentUserId, state.users],
  );
  const dict = copy[state.locale];

  const setLocale = useCallback((locale: Locale) => {
    setState((prev) => ({ ...prev, locale }));
  }, []);

  const setRole = useCallback((role: Role) => {
    setState((prev) => ({ ...prev, role, currentUserId: roleUsers[role] }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(INITIAL_STATE);
    notify(copy.ar.common.demoReset);
  }, [notify]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) =>
        item.userId === prev.currentUserId ? { ...item, read: true } : item,
      ),
    }));
  }, []);

  const createCourse = useCallback(
    (input: CourseInput) => {
      const slugBase = input.titleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'program';
      const id = uid('course');
      const course: Course = {
        ...input,
        id,
        slug: `${slugBase}-${id.slice(-4)}`,
        descriptionAr: input.summaryAr,
        descriptionEn: input.summaryEn,
        instructorId: 'ins-1',
        assignedAdminIds: currentUser.role === 'courseAdmin' ? [currentUser.id] : [],
        featured: false,
        accent: '#2f6f4e',
        code: `MDR-${String(state.courses.length + 1).padStart(2, '0')}`,
        createdAt: now(),
      };
      setState((prev) => ({
        ...prev,
        courses: [course, ...prev.courses],
        activities: [
          {
            id: uid('a'),
            actorId: currentUser.id,
            actionAr: 'أنشأ برنامجاً',
            actionEn: 'created a program',
            targetAr: input.titleAr,
            targetEn: input.titleEn,
            at: now(),
            tone: 'green',
          },
          ...prev.activities,
        ],
      }));
      return course;
    },
    [currentUser, state.courses.length],
  );

  const updateCourse = useCallback((id: string, input: CourseInput) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) =>
        course.id === id
          ? {
              ...course,
              ...input,
              descriptionAr: input.summaryAr,
              descriptionEn: input.summaryEn,
            }
          : course,
      ),
    }));
  }, []);

  const createRound = useCallback(
    (input: RoundInput) => {
      const id = uid('round');
      const round: Round = {
        ...input,
        id,
        code: `R-${String(110 + state.rounds.length).padStart(3, '0')}`,
        status: 'draft',
        invitationCode: `MADAR-${String(state.rounds.length + 1).padStart(2, '0')}-${String(input.capacity).padStart(2, '0')}`,
      };
      setState((prev) => ({
        ...prev,
        rounds: [round, ...prev.rounds],
        activities: [
          {
            id: uid('a'),
            actorId: currentUser.id,
            actionAr: 'أنشأ دفعة جديدة',
            actionEn: 'created a new cohort',
            targetAr: input.titleAr,
            targetEn: input.titleEn,
            at: now(),
            tone: 'green',
          },
          ...prev.activities,
        ],
      }));
      return round;
    },
    [currentUser, state.rounds.length],
  );

  const transitionRound = useCallback((id: string, status: RoundStatus) => {
    const round = state.rounds.find((item) => item.id === id);
    if (!round || !canTransitionRound(round.status, status)) return false;
    setState((prev) => ({
      ...prev,
      rounds: prev.rounds.map((item) => (item.id === id ? { ...item, status } : item)),
      activities: [
        {
          id: uid('a'),
          actorId: currentUser.id,
          actionAr: `غيّر حالة الدفعة إلى ${status}`,
          actionEn: `changed cohort status to ${status}`,
          targetAr: round.titleAr,
          targetEn: round.titleEn,
          at: now(),
          tone: 'gold',
        },
        ...prev.activities,
      ],
    }));
    return true;
  }, [currentUser, state.rounds]);

  const enroll = useCallback(
    (roundId: string) => {
      const check = canEnroll(state, roundId, currentUser.id);
      if (!check.ok) return check;
      const round = roundById(state, roundId);
      if (!round) return { ok: false, reason: 'round-unavailable' };
      const enrollment: Enrollment = {
        id: uid('e'),
        roundId,
        userId: currentUser.id,
        status: 'active',
        progress: 0,
        completedSessionIds: [],
        enrolledAt: now(),
      };
      setState((prev) => ({
        ...prev,
        enrollments: [enrollment, ...prev.enrollments],
        activities: [
          {
            id: uid('a'),
            actorId: currentUser.id,
            actionAr: 'انضم إلى دفعة',
            actionEn: 'joined a cohort',
            targetAr: round.titleAr,
            targetEn: round.titleEn,
            at: now(),
            tone: 'blue',
          },
          ...prev.activities,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state],
  );

  const cancelEnrollment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((item) =>
        item.id === id ? { ...item, status: 'cancelled' } : item,
      ),
    }));
  }, []);

  const reactivateEnrollment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((item) =>
        item.id === id ? { ...item, status: 'active' } : item,
      ),
    }));
  }, []);

  const toggleSession = useCallback(
    (courseId: string, sessionId: string) => {
      setState((prev) => {
        const roundIds = prev.rounds.filter((round) => round.courseId === courseId).map((round) => round.id);
        const enrollment = prev.enrollments.find(
          (item) =>
            item.userId === prev.currentUserId &&
            roundIds.includes(item.roundId) &&
            item.status !== 'cancelled',
        );
        if (!enrollment) return prev;
        const sessions = courseSessions(prev, courseId);
        const done = enrollment.completedSessionIds.includes(sessionId)
          ? enrollment.completedSessionIds.filter((id) => id !== sessionId)
          : [...enrollment.completedSessionIds, sessionId];
        const progress = sessions.length ? Math.round((done.length / sessions.length) * 100) : 0;
        const certificates =
          progress === 100
            ? ensureEligibleCertificate(prev, prev.currentUserId, courseId, enrollment.roundId)
            : prev.certificates;
        return {
          ...prev,
          certificates,
          enrollments: prev.enrollments.map((item) =>
            item.id === enrollment.id
              ? {
                  ...item,
                  completedSessionIds: done,
                  progress,
                  status: progress === 100 ? 'completed' : 'active',
                }
              : item,
          ),
        };
      });
    },
    [],
  );

  const saveProjectDraft = useCallback(
    (roundId: string, input: ProjectInput) => {
      setState((prev) => {
        const existing = prev.projects.find(
          (project) => project.roundId === roundId && project.userId === prev.currentUserId,
        );
        if (existing) {
          return {
            ...prev,
            projects: prev.projects.map((project) =>
              project.id === existing.id ? { ...project, ...input } : project,
            ),
          };
        }
        return {
          ...prev,
          projects: [
            {
              id: uid('project'),
              roundId,
              userId: prev.currentUserId,
              ...input,
              status: 'draft',
              revision: 0,
              submittedAt: null,
              feedback: '',
              published: false,
            },
            ...prev.projects,
          ],
        };
      });
    },
    [],
  );

  const submitProject = useCallback(
    (roundId: string, input: ProjectInput) => {
      setState((prev) => {
        const existing = prev.projects.find(
          (project) => project.roundId === roundId && project.userId === prev.currentUserId,
        );
        const project: Project = existing
          ? {
              ...existing,
              ...input,
              status: 'submitted',
              revision: existing.revision + 1,
              submittedAt: now(),
              feedback: '',
            }
          : {
              id: uid('project'),
              roundId,
              userId: prev.currentUserId,
              ...input,
              status: 'submitted',
              revision: 1,
              submittedAt: now(),
              feedback: '',
              published: false,
            };
        return {
          ...prev,
          projects: existing
            ? prev.projects.map((item) => (item.id === existing.id ? project : item))
            : [project, ...prev.projects],
          activities: [
            {
              id: uid('a'),
              actorId: prev.currentUserId,
              actionAr: 'سلّم مشروع تخرج',
              actionEn: 'submitted a graduation project',
              targetAr: input.title,
              targetEn: input.title,
              at: now(),
              tone: 'blue',
            },
            ...prev.activities,
          ],
          notifications: [
            {
              id: uid('n'),
              userId: 'u-admin-course',
              titleAr: 'مشروع جديد بانتظار المراجعة',
              titleEn: 'New project awaiting review',
              bodyAr: `${input.title} تم تسليمه للمراجعة.`,
              bodyEn: `${input.title} was submitted for review.`,
              at: now(),
              read: false,
              href: '/admin',
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [],
  );

  const reviewProject = useCallback(
    (projectId: string, status: 'approved' | 'rejected', feedback: string) => {
      setState((prev) => {
        const project = prev.projects.find((item) => item.id === projectId);
        if (!project) return prev;
        let certificates = prev.certificates;
        if (status === 'approved') {
          const round = prev.rounds.find((item) => item.id === project.roundId);
          const enrollment = prev.enrollments.find(
            (item) => item.roundId === project.roundId && item.userId === project.userId,
          );
          if (round && enrollment && enrollment.progress >= 100) {
            certificates = ensureEligibleCertificate(
              prev,
              project.userId,
              round.courseId,
              project.roundId,
              true,
            );
          }
        }
        return {
          ...prev,
          certificates,
          projects: prev.projects.map((item) =>
            item.id === projectId ? { ...item, status, feedback } : item,
          ),
          activities: [
            {
              id: uid('a'),
              actorId: prev.currentUserId,
              actionAr: status === 'approved' ? 'اعتمد مشروعاً' : 'طلب تعديل مشروع',
              actionEn: status === 'approved' ? 'approved a project' : 'requested project changes',
              targetAr: project.title,
              targetEn: project.title,
              at: now(),
              tone: status === 'approved' ? 'green' : 'rose',
            },
            ...prev.activities,
          ],
          notifications: [
            {
              id: uid('n'),
              userId: project.userId,
              titleAr: 'قرار على مشروعك',
              titleEn: 'Project decision',
              bodyAr: feedback,
              bodyEn: feedback,
              at: now(),
              read: false,
              href: '/progress',
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [],
  );

  const publishProject = useCallback((projectId: string, published: boolean) => {
    setState((prev) => {
      const project = prev.projects.find((item) => item.id === projectId);
      if (!project) return prev;
      if (published && project.status !== 'approved' && project.status !== 'published') return prev;
      return {
        ...prev,
        projects: prev.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                published,
                status: published ? 'published' : 'approved',
              }
            : item,
        ),
      };
    });
  }, []);

  const issueCertificate = useCallback((certificateId: string) => {
    setState((prev) => {
      const certificate = prev.certificates.find((item) => item.id === certificateId);
      if (!certificate || certificate.status !== 'eligible') return prev;
      return {
        ...prev,
        certificates: prev.certificates.map((item) =>
          item.id === certificateId ? { ...item, status: 'issued', issuedAt: now() } : item,
        ),
        activities: [
          {
            id: uid('a'),
            actorId: prev.currentUserId,
            actionAr: 'أصدر شهادة',
            actionEn: 'issued a certificate',
            targetAr: certificate.code,
            targetEn: certificate.code,
            at: now(),
            tone: 'gold',
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: uid('n'),
            userId: certificate.userId,
            titleAr: 'شهادتك جاهزة',
            titleEn: 'Your certificate is ready',
            bodyAr: 'تم إصدار شهادتك ويمكنك استلامها الآن.',
            bodyEn: 'Your certificate has been issued and is ready to claim.',
            at: now(),
            read: false,
            href: '/certificates',
          },
          ...prev.notifications,
        ],
      };
    });
  }, []);

  const claimCertificate = useCallback((certificateId: string) => {
    setState((prev) => {
      const certificate = prev.certificates.find((item) => item.id === certificateId);
      if (!certificate || certificate.status !== 'issued') return prev;
      return {
        ...prev,
        certificates: prev.certificates.map((item) =>
          item.id === certificateId
            ? { ...item, status: 'claimed', claimedAt: now() }
            : item,
        ),
      };
    });
  }, []);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      hydrated,
      currentUser,
      dict,
      locale: state.locale,
      role: state.role,
      toast,
      setLocale,
      setRole,
      notify,
      resetDemo,
      markNotificationRead,
      markAllNotificationsRead,
      createCourse,
      updateCourse,
      createRound,
      transitionRound,
      enroll,
      cancelEnrollment,
      reactivateEnrollment,
      toggleSession,
      saveProjectDraft,
      submitProject,
      reviewProject,
      publishProject,
      issueCertificate,
      claimCertificate,
    }),
    [
      state,
      hydrated,
      currentUser,
      dict,
      toast,
      setLocale,
      setRole,
      notify,
      resetDemo,
      markNotificationRead,
      markAllNotificationsRead,
      createCourse,
      updateCourse,
      createRound,
      transitionRound,
      enroll,
      cancelEnrollment,
      reactivateEnrollment,
      toggleSession,
      saveProjectDraft,
      submitProject,
      reviewProject,
      publishProject,
      issueCertificate,
      claimCertificate,
    ],
  );

  return (
    <DemoContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-5 z-[80] flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-xl ${
            toast.tone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          } ${state.locale === 'ar' ? 'left-5' : 'right-5'}`}
        >
          {toast.tone === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.message}</span>
        </div>
      ) : null}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemo must be used inside DemoProvider');
  return context;
}
