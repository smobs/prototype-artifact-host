import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './ErrorBoundary.jsx';
import tailwindCss from './tailwind.css?inline';

export default function ProjectFrame({ project }) {
  const hostRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let root = null;
    let shadow = null;

    async function mount() {
      const host = hostRef.current;
      if (!host) return;

      shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
      while (shadow.firstChild) shadow.removeChild(shadow.firstChild);

      try {
        const [mod, css] = await Promise.all([
          project.loader(),
          project.styleLoader ? project.styleLoader() : Promise.resolve(null),
        ]);

        if (cancelled) return;

        const tailwindStyle = document.createElement('style');
        tailwindStyle.setAttribute('data-tailwind', '');
        tailwindStyle.textContent = tailwindCss;
        shadow.appendChild(tailwindStyle);

        if (css) {
          const style = document.createElement('style');
          style.textContent = css;
          shadow.appendChild(style);
        }

        const mountPoint = document.createElement('div');
        mountPoint.className = 'playground-root';
        shadow.appendChild(mountPoint);

        const Component = mod.default;
        if (typeof Component !== 'function') {
          throw new Error(
            `projects/${project.slug}.jsx must default-export a React component function.`
          );
        }

        root = createRoot(mountPoint);
        root.render(
          <ErrorBoundary>
            <Component />
          </ErrorBoundary>
        );
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to load playground', project.slug, err);
        setError(err);
        setStatus('error');
      }
    }

    mount();

    return () => {
      cancelled = true;
      if (root) root.unmount();
      if (shadow) {
        while (shadow.firstChild) shadow.removeChild(shadow.firstChild);
      }
    };
  }, [project]);

  return (
    <div className="project-frame">
      <header className="project-frame__header">
        <h1>{project.label}</h1>
      </header>
      {status === 'loading' && <div className="project-frame__status">Loading…</div>}
      {status === 'error' && (
        <div className="playground-error">
          <h2>Failed to load playground.</h2>
          <pre>{String(error?.message ?? error)}</pre>
        </div>
      )}
      <div ref={hostRef} className="project-frame__host" />
    </div>
  );
}
