import { useState, useEffect } from 'react';
import { MobileShell } from './MobileShell';
import { WebShell } from './WebShell';

export function PlatformShell() {
  const getWidth = () => (typeof window === 'undefined' ? 1024 : window.innerWidth);
  const [width, setWidth] = useState(getWidth);

  useEffect(() => {
    const onResize = () => setWidth(getWidth());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (width < 768) return <MobileShell />;
  return <WebShell />;
}
