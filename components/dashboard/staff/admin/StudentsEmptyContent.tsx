import React from 'react';
import { Users30Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, PageBody, PageHeader } from '@/components/dashboard/staff/shared/StaffUI';

interface StudentsEmptyContentProps {
  eyebrow: string;
  subtitle: string;
  actions: React.ReactNode;
  onAddStudent: () => void;
  onUploadList: () => void;
}

/** Shown until the school has its first student. */
export default function StudentsEmptyContent({ eyebrow, subtitle, actions, onAddStudent, onUploadList }: StudentsEmptyContentProps) {
  return (
    <PageBody inset="wide" className="gap-6">
      <PageHeader tallEyebrow eyebrow={eyebrow} title="Students" subtitle={subtitle} actions={actions} />
      <Card className="flex flex-col items-center gap-3.5 px-5 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F0FDF4]">
          <Users30Icon />
        </span>
        <h2 className="font-jakarta text-[26px] font-extrabold leading-8 tracking-[-0.13px] text-[#13241A]">No students yet</h2>
        <p className="max-w-[480px] text-[15px] leading-[22px] text-[#5E7165]">
          Upload your list of graduating students, or add them one at a time. Students can also register themselves with their school email.
        </p>
        <div className="flex flex-wrap items-start justify-center gap-3">
          <Button variant="outline" onClick={onAddStudent}>
            Add one student
          </Button>
          <Button onClick={onUploadList}>Upload student list</Button>
        </div>
      </Card>
    </PageBody>
  );
}
