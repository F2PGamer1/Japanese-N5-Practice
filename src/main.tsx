import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import '../css/studio.css';
import '../css/firefly-field.css';
import '../css/study-lab.css';

type BootState = 'loading' | 'ready' | 'error';

function AppBootstrap() {
  const [status, setStatus] = useState<BootState>('loading');
  const [message, setMessage] = useState('শেখার পরিবেশ প্রস্তুত হচ্ছে…');

  useEffect(() => {
    let active = true;
    const start = async () => {
      try {
        // Phase 1 migration: React/TypeScript owns the application entry point;
        // the proven learning engine remains mounted until each feature is migrated.
        await import('../assets/data.js');
        await import('../js/firefly-field.js');
        await import('../js/app.js');
        await import('../js/study-lab.js');
        await import('../js/studio-motion.js');
        if (active) setStatus('ready');
      } catch (error) {
        console.error('Nihongo Studio bootstrap failed:', error);
        if (active) {
          setMessage('অ্যাপটি চালু করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করো।');
          setStatus('error');
        }
      }
    };
    void start();
    return () => { active = false; };
  }, []);

  return (
    <div id="app" aria-live="polite" data-bootstrap={status}>
      {status !== 'ready' && (
        <div className="app-bootstrap" role={status === 'error' ? 'alert' : 'status'}>
          <span className="app-bootstrap-mark">言</span>
          <strong>NIHONGO × বাংলা</strong>
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root application element');
createRoot(root).render(<AppBootstrap />);
