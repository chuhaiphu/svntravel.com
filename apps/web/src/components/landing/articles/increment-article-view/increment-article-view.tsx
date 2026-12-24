'use client';

import { useEffect } from 'react';

import { registerArticleViewActionPublic } from '@/actions/article-actions';

interface IncrementArticleViewProps {
  articleId: string;
}

export function IncrementArticleView({ articleId }: IncrementArticleViewProps) {
  useEffect(() => {
    registerArticleViewActionPublic(articleId);
  }, [articleId]);

  return null;
}
