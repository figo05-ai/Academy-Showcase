'use client';

import { useDemo } from '@/context/DemoStore';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type {
  CertificateStatus,
  EnrollmentStatus,
  ProjectStatus,
  RoundStatus,
} from '@/types/domain';

type StatusKind = 'round' | 'enrollment' | 'project' | 'certificate';

const tones: Record<StatusKind, Record<string, BadgeTone>> = {
  round: { draft: 'neutral', active: 'green', closed: 'gold', archived: 'ink' },
  enrollment: { active: 'green', completed: 'blue', cancelled: 'rose' },
  project: {
    draft: 'neutral',
    submitted: 'blue',
    under_review: 'gold',
    approved: 'green',
    rejected: 'rose',
    published: 'ink',
  },
  certificate: { eligible: 'gold', issued: 'green', claimed: 'blue' },
};

export function StatusBadge({
  kind,
  status,
}: {
  kind: StatusKind;
  status: RoundStatus | EnrollmentStatus | ProjectStatus | CertificateStatus;
}) {
  const { dict } = useDemo();
  const labels: Record<StatusKind, Record<string, string>> = {
    round: {
      draft: dict.common.draft,
      active: dict.common.active,
      closed: dict.common.closed,
      archived: dict.common.archived,
    },
    enrollment: {
      active: dict.common.active,
      completed: dict.common.completed,
      cancelled: dict.common.cancelled,
    },
    project: {
      draft: dict.progress.projectDraft,
      submitted: dict.progress.projectSubmitted,
      under_review: dict.progress.projectUnderReview,
      approved: dict.progress.projectApproved,
      rejected: dict.progress.projectRejected,
      published: dict.progress.projectPublished,
    },
    certificate: {
      eligible: dict.certificates.eligible,
      issued: dict.certificates.issued,
      claimed: dict.certificates.claimed,
    },
  };
  return (
    <Badge tone={tones[kind][status] ?? 'neutral'}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {labels[kind][status] ?? status}
    </Badge>
  );
}
