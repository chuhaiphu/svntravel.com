'use client';

import { useEffect } from 'react';

import { registerTourViewActionPublic } from '@/actions/tour-actions';

interface IncrementTourViewProps {
  tourId: string;
}

export function IncrementTourView({ tourId }: IncrementTourViewProps) {
  useEffect(() => {
    registerTourViewActionPublic(tourId);
  }, [tourId]);

  return null;
}
