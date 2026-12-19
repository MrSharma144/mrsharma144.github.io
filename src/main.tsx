import '@fontsource-variable/familjen-grotesk';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Home, NotFound } from './App';
import './index.css';

const root = document.getElementById('root')!;
const page = ['/', '/index.html'].includes(window.location.pathname) ? <Home /> : <NotFound />;

// The build fills in the page's HTML ahead of time (see prerender.mjs); the dev server doesn't
if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);
