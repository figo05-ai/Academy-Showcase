'use client';

import { useState } from 'react';
import { useDemo } from '@/context/DemoStore';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import type { Course } from '@/types/domain';

interface Props {
  open: boolean;
  course?: Course;
  onClose: () => void;
}

export function CourseFormModal({ open, course, onClose }: Props) {
  const { dict, createCourse, updateCourse, notify, currentUser } = useDemo();
  const [form, setForm] = useState({
    titleAr: course?.titleAr ?? '',
    titleEn: course?.titleEn ?? '',
    summaryAr: course?.summaryAr ?? '',
    summaryEn: course?.summaryEn ?? '',
    category: course?.category ?? ('design' as Course['category']),
    level: course?.level ?? ('foundation' as Course['level']),
    durationHours: course?.durationHours ?? 24,
    price: course?.price ?? 2400,
    published: course?.published ?? true,
  });
  const [error, setError] = useState('');

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    if (!form.titleAr.trim() || !form.titleEn.trim() || !form.summaryAr.trim() || !form.summaryEn.trim()) {
      setError(dict.common.required);
      return;
    }
    if (form.durationHours <= 0 || form.price < 0) {
      setError(dict.common.error);
      return;
    }
    if (course) {
      updateCourse(course.id, form);
      notify(dict.courses.courseUpdated);
    } else {
      createCourse(form);
      notify(dict.courses.courseCreated);
    }
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={course ? dict.courses.editTitle : dict.courses.createTitle}
      subtitle={course ? dict.courses.editBody : dict.courses.createBody}
      size="lg"
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={dict.courses.titleAr}>
            <Input value={form.titleAr} onChange={(e) => set('titleAr', e.target.value)} required />
          </Field>
          <Field label={dict.courses.titleEn}>
            <Input value={form.titleEn} onChange={(e) => set('titleEn', e.target.value)} required dir="ltr" />
          </Field>
        </div>
        <Field label={dict.courses.summaryAr}>
          <Textarea value={form.summaryAr} onChange={(e) => set('summaryAr', e.target.value)} required />
        </Field>
        <Field label={dict.courses.summaryEn}>
          <Textarea value={form.summaryEn} onChange={(e) => set('summaryEn', e.target.value)} required dir="ltr" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={dict.courses.category}>
            <Select value={form.category} onChange={(e) => set('category', e.target.value as Course['category'])}>
              <option value="design">{dict.courses.design}</option>
              <option value="technical">{dict.courses.technical}</option>
              <option value="software">{dict.courses.software}</option>
              <option value="workshop">{dict.courses.workshop}</option>
            </Select>
          </Field>
          <Field label={dict.courses.level}>
            <Select value={form.level} onChange={(e) => set('level', e.target.value as Course['level'])}>
              <option value="foundation">{dict.courses.foundation}</option>
              <option value="intermediate">{dict.courses.intermediate}</option>
              <option value="advanced">{dict.courses.advanced}</option>
            </Select>
          </Field>
          <Field label={dict.courses.duration}>
            <Input
              type="number"
              min={1}
              value={form.durationHours}
              onChange={(e) => set('durationHours', Number(e.target.value))}
            />
          </Field>
          <Field label={dict.courses.price}>
            <Input
              type="number"
              min={0}
              step={100}
              value={form.price}
              onChange={(e) => set('price', Number(e.target.value))}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-700">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => set('published', e.target.checked)}
            className="h-4 w-4 rounded border-cream-300 accent-forest-900"
          />
          {dict.courses.published}
        </label>
        {currentUser.role === 'courseAdmin' ? (
          <p className="rounded-xl bg-cream-100 px-3 py-2 text-[11px] text-ink-500">{dict.courses.manageHint}</p>
        ) : null}
        {error ? <p role="alert" className="text-xs font-bold text-rose-700">{error}</p> : null}
        <div className="flex justify-end gap-2 border-t border-cream-200 pt-4">
          <Button variant="secondary" onClick={onClose}>{dict.common.cancel}</Button>
          <Button type="submit">{dict.courses.saveCourse}</Button>
        </div>
      </form>
    </Modal>
  );
}
