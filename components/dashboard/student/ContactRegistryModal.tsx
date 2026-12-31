'use client';

import React, { useState } from 'react';
import { AttachFile, fileProblems } from '@/components/dashboard/student/shared/AttachFile';
import { HELP_EMAIL, openEmail } from '@/lib/live/api';
import { ActionButton, FormDialog, Presence, SelectField, TextArea, TextField } from '@/components/dashboard/student/shared/StudentUI';

interface ContactRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** A real account: the message opens in the person's email app. */
  live?: boolean;
}

const TOPICS = ['Clearance question', 'Document issue', 'Deadline extension', 'Profile correction', 'Other inquiry'];

function RegistryForm({ onClose, onSuccess, live }: Omit<ContactRegistryModalProps, 'isOpen'>) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const ready = subject.trim() !== '' && message.trim() !== '' && (!file || fileProblems(file).length === 0);

  return (
    <FormDialog
      icon="mail"
      title="Contact the Academic Registry"
      subtitle="Replies usually arrive within 1 working day."
      width={560}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="ghost" onClick={onClose}>
            Cancel
          </ActionButton>
          <ActionButton
            disabled={!ready}
            onClick={() => {
              if (live) openEmail(HELP_EMAIL, `${topic}: ${subject.trim()}`, message.trim());
              onSuccess?.();
              onClose();
            }}
          >
            Send message
          </ActionButton>
        </>
      }
    >
      <SelectField label="Topic" value={topic} onChange={setTopic} options={TOPICS} />
      <TextField label="Subject" value={subject} onChange={setSubject} placeholder="Subject of your message" autoFocusField />
      <TextArea label="Message" value={message} onChange={setMessage} height={120} placeholder="Describe what you need help with…" />
      {!live && <AttachFile file={file} onChange={setFile} />}
    </FormDialog>
  );
}

export default function ContactRegistryModal({ isOpen, ...props }: ContactRegistryModalProps) {
  return (
    <Presence show={isOpen}>
      <RegistryForm {...props} />
    </Presence>
  );
}
