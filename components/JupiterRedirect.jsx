'use client';
import { useEffect } from 'react';

/** Waits a beat so the analytics page view is sent, then forwards. */
export default function JupiterRedirect({ url }) {
  useEffect(() => {
    const t = setTimeout(() => window.location.replace(url), 700);
    return () => clearTimeout(t);
  }, [url]);
  return null;
}
