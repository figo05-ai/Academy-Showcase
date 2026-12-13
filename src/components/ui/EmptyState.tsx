import { CircleDashed } from 'lucide-react';

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-12 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-cream-100 text-ink-500">
        <CircleDashed size={22} />
      </span>
      <h3 className="text-sm font-extrabold text-forest-900">{title}</h3>
      {body ? <p className="mt-1 max-w-md text-xs leading-6 text-ink-500">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
