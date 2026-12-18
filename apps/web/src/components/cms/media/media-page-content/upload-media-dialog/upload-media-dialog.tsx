'use client';

import { useState, type ReactElement } from 'react';
import { LuUpload } from 'react-icons/lu';

import { MediaUpload } from '@/components/cms/_shared/media-upload/media-upload';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';

interface UploadMediaDialogProps {
  renderTrigger: () => ReactElement;
}

export function UploadMediaDialog({ renderTrigger }: UploadMediaDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
      renderHeader={() => <DialogHeader icon={LuUpload} title="Upload images" />}
      renderTrigger={renderTrigger}
      size="lg"
      renderFooter={() => <Button onClick={() => setIsOpen(false)}>Close</Button>}
    >
      <MediaUpload />
    </Dialog>
  );
}
