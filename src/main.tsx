import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';
import '../css/studio.css';
import '../css/firefly-field.css';
import '../css/study-lab.css';
import '../css/live.css';
import './bootstrap.css';

type BootState = 'loading' | 'ready' | 'error';

function AppBootstrap() {
  const [status, setStatus] = useState<BootState>('loading');

  useEffect(() => {
    let active = true;
    const start = async () => {
      try {
        // Phase 1: React/TypeScript owns the entry point while the existing
        // learning engine stays intact. Features can now migrate incrementally.
        await import('../assets/data.js');
        await import('../js/firefly-field.js');
        await import('../js/live.js');
        await import('../js/app.js');
        await import('../js/study-lab.js');
        await import('../js/studio-motion.js');
        if (active) setStatus('ready');
      } catch (error) {
        console.error('Nihongo Studio bootstrap failed:', error);
        if (active) setStatus('error');
      }
    };
    void start();
    return () => { active = false; };
  }, []);

  return (
    <>
      <div id="app" />
      {status !== 'ready' && (
        <div className="app-bootstrap" role={status === 'error' ? 'alert' : 'status'}>
          <span className="app-bootstrap-mark">言</span>
          <strong>NIHONGO × বাংলা</strong>
          <span>{status === 'error' ? 'অ্যাপটি চালু করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করো।' : 'শেখার পরিবেশ প্রস্তুত হচ্ছে…'}</span>
        </div>
      )}
    </>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root application element');
createRoot(root).render(<AppBootstrap />);
