'use client';

import { catchError } from 'next/error';
import type { ReactNode } from 'react';

interface LikeErrorFallbackProps {
  fallback: ReactNode;
}

function LikeErrorFallback({ fallback }: LikeErrorFallbackProps) {
  return fallback;
}

export const LikeErrorBoundary = catchError(LikeErrorFallback);
