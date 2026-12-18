'use client';

import type { ContactSubmissionResponse } from '@svntravel/contract';
import type { ReactElement } from 'react';
import { LuEye, LuTrash2 } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import {
  DescriptionList,
  type DescriptionListItem,
} from '@/components/primitive/description-list/description-list';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { formatDate } from '@/utils/formatter/format-date';

import styles from './contact-detail-dialog.module.css';

interface ContactDetailDialogProps {
  contactSubmission: ContactSubmissionResponse;
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDelete?: () => void;
}

export function ContactDetailDialog({
  contactSubmission,
  renderTrigger,
  open,
  onOpenChange,
  onDelete,
}: ContactDetailDialogProps) {
  const itemList: DescriptionListItem[] = [
    { term: 'Name', description: contactSubmission.name },
    { term: 'Email', description: contactSubmission.email },
    { term: 'Phone', description: contactSubmission.phone },
    { term: 'Message', description: contactSubmission.message, emptyMessage: 'No message' },
    { term: 'Created At', description: formatDate(contactSubmission.createdAt) },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      renderHeader={() => <DialogHeader icon={LuEye} title="Contact details" />}
      renderTrigger={renderTrigger}
      size="md"
      renderFooter={() => (
        <>
          {onDelete && (
            <Button
              onClick={onDelete}
              tone="danger"
              variant="solid"
              leftSection={<LuTrash2 aria-hidden />}
            >
              Delete
            </Button>
          )}
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </>
      )}
    >
      <DescriptionList
        itemList={itemList}
        classNames={{ item: styles.row, term: styles.label, description: styles.value }}
      />
    </Dialog>
  );
}
