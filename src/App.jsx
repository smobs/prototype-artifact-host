import { HashRouter, NavLink, Route, Routes, useParams } from 'react-router-dom';
import { projects } from './projects.js';
import ProjectFrame from './ProjectFrame.jsx';

function Sidebar() {
  return (
    <aside className="sidebar">
      <h1 className="sidebar__title">opus playground</h1>
      <nav>
        <ul className="sidebar__list">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'is-active' : ''}>
              Home
            </NavLink>
          </li>
          {projects.map(p => (
            <li key={p.slug}>
              <NavLink
                to={`/${p.slug}`}
                className={({ isActive }) => isActive ? 'is-active' : ''}
              >
                {p.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <footer className="sidebar__footer">
        Drop a <code>.jsx</code> file into <code>projects/</code>.
      </footer>
    </aside>
  );
}

function Landing() {
  return (
    <div className="landing">
      <h1>opus playground</h1>
      <p>
        A host for small JSX experiments. Each project is a single file in{' '}
        <code>projects/</code> that default-exports a React component.
      </p>
      {projects.length === 0 ? (
        <p className="landing__empty">No projects yet — add one to <code>projects/</code>.</p>
      ) : (
        <ul className="landing__grid">
          {projects.map(p => (
            <li key={p.slug}>
              <a href={`#/${p.slug}`}>{p.label}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectRoute() {
  const { slug } = useParams();
  const project = projects.find(p => p.slug === slug);
  if (!project) {
    return (
      <div className="not-found">
        <h2>Unknown project</h2>
        <p>No project named <code>{slug}</code>.</p>
      </div>
    );
  }
  return <ProjectFrame key={project.slug} project={project} />;
}

export default function App() {
  return (
    <HashRouter>
      <div className="layout">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/:slug" element={<ProjectRoute />} />
            <Route
              path="*"
              element={
                <div className="not-found">
                  <h2>Not found</h2>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}
