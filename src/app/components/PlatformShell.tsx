import { useState, useEffect } from 'react';
import { MobileShell } from './MobileShell';
import { WebShell } from './WebShell';

export function PlatformShell() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (width < 768) return <MobileShell />;
  return <WebShell />;
}
