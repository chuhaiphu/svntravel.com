'use client';

import Script from 'next/script';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';

import styles from './turnstile-widget.module.css';

const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileRenderOptions {
  sitekey: string;
  action: string;
  language: string;
  theme: 'light';
  size: 'flexible';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
}

interface TurnstileWidgetProps {
  ref: Ref<TurnstileWidgetHandle>;
  siteKey: string;
  action: string;
  onTokenChange: (token: string | null) => void;
}

export function TurnstileWidget({ ref, siteKey, action, onTokenChange }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !window.turnstile || !isScriptLoaded) return;

    const widgetId = window.turnstile.render(container, {
      sitekey: siteKey,
      action,
      language: 'en',
      theme: 'light',
      size: 'flexible',
      callback: (token) => onTokenChange(token),
      'expired-callback': () => onTokenChange(null),
      'error-callback': () => onTokenChange(null),
    });
    widgetIdRef.current = widgetId;

    return () => {
      if (widgetId) window.turnstile?.remove(widgetId);
      widgetIdRef.current = undefined;
    };
  }, [siteKey, action, onTokenChange, isScriptLoaded]);

  return (
    <>
      <Script src={TURNSTILE_SCRIPT_URL} onReady={() => setIsScriptLoaded(true)} />
      <div ref={containerRef} className={styles.widget} />
    </>
  );
}
