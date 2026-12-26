'use client';

import { useState, useTransition, type ReactElement } from 'react';
import { LuUpload } from 'react-icons/lu';

import { MediaUpload } from '@/components/cms/_shared/media-upload/media-upload';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';

interface UploadMediaDialogProps {
  renderTrigger: () => ReactElement;
}

export function UploadMediaDialog({ renderTrigger }: UploadMediaDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, startUploadTransition] = useTransition();

  return (
    <Dialog
      open={isOpen}
      isLocked={isUploading}
      onOpenChange={setIsOpen}
      renderHeader={() => <DialogHeader icon={LuUpload} title="Upload images" />}
      renderTrigger={renderTrigger}
      size="lg"
      renderFooter={() => (
        <Button onClick={() => setIsOpen(false)} disabled={isUploading}>
          Close
        </Button>
      )}
    >
      <MediaUpload isUploading={isUploading} startUploadTransition={startUploadTransition} />
    </Dialog>
  );
}
