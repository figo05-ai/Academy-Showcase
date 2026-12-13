'use client';

import { useState } from 'react';
import { useDemo } from '@/context/DemoStore';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import type { Round } from '@/types/domain';

export function RoundFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dict, state, role, currentUser, locale, createRound, notify } = useDemo();
  const manageable = state.courses.filter(
    (course) =>
      role === 'supervisor' ||
      course.assignedAdminIds.includes(currentUser.id) ||
      currentUser.assignedCourseIds.includes(course.id),
  );
  const [form, setForm] = useState({
    courseId: manageable[0]?.id ?? state.courses[0]?.id ?? '',
    titleAr: '',
    titleEn: '',
    capacity: 18,
    startDate: '2027-02-01',
    endDate: '2027-03-15',
    mode: 'online' as Round['mode'],
    projectRequired: true,
  });
  const [error, setError] = useState('');

  const submit = () => {
    if (!form.courseId || !form.titleAr.trim() || !form.titleEn.trim()) {
      setError(dict.common.required);
      return;
    }
    if (form.capacity < 1 || new Date(form.endDate) <= new Date(form.startDate)) {
      setError(dict.common.error);
      return;
    }
    createRound({
      ...form,
      startDate: `${form.startDate}T09:00:00.000Z`,
      endDate: `${form.endDate}T09:00:00.000Z`,
    });
    notify(dict.rounds.roundCreated);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={dict.rounds.createTitle} subtitle={dict.rounds.createBody} size="lg">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Field label={dict.rounds.course}>
          <Select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
            {manageable.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} — {locale === 'ar' ? course.titleAr : course.titleEn}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={dict.courses.titleAr}>
            <Input value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} required />
          </Field>
          <Field label={dict.courses.titleEn}>
            <Input value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} required dir="ltr" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={dict.rounds.capacityLabel}>
            <Input
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
            />
          </Field>
          <Field label={dict.rounds.start}>
            <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </Field>
          <Field label={dict.rounds.end}>
            <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </Field>
          <Field label={dict.rounds.mode}>
            <Select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as Round['mode'] })}>
              <option value="online">{dict.common.online}</option>
              <option value="hybrid">{dict.common.hybrid}</option>
            </Select>
          </Field>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-700">
          <input
            type="checkbox"
            checked={form.projectRequired}
            onChange={(e) => setForm({ ...form, projectRequired: e.target.checked })}
            className="h-4 w-4 rounded border-cream-300 accent-forest-900"
          />
          {dict.rounds.projectRequired}
        </label>
        {error ? <p role="alert" className="text-xs font-bold text-rose-700">{error}</p> : null}
        <div className="flex justify-end gap-2 border-t border-cream-200 pt-4">
          <Button variant="secondary" onClick={onClose}>{dict.common.cancel}</Button>
          <Button type="submit">{dict.rounds.saveRound}</Button>
        </div>
      </form>
    </Modal>
  );
}
