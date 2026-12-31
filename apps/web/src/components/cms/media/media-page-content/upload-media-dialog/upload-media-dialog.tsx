'use client';

import { useTransition } from 'react';
import { LuUpload } from 'react-icons/lu';

import { MediaUpload } from '@/components/cms/_shared/media-upload/media-upload';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';

interface UploadMediaDialogProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function UploadMediaDialog({ open, onOpenChange }: UploadMediaDialogProps) {
  const [isUploading, startUploadTransition] = useTransition();

  return (
    <Dialog
      open={open}
      isLocked={isUploading}
      onOpenChange={onOpenChange}
      renderHeader={() => <DialogHeader icon={LuUpload} title="Upload images" />}
      size="lg"
      renderFooter={() => (
        <Button onClick={() => onOpenChange(false)} disabled={isUploading}>
          Close
        </Button>
      )}
    >
      <MediaUpload startUploadTransition={startUploadTransition} />
    </Dialog>
  );
}
