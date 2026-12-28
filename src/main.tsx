import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import { NotFoundPage, ProjectPage } from '@/pages/lazy';
import '@/styles/index.css';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter basename={basename || undefined}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );

// Someone arriving on a page other than home gets it in the first render, not a gap and then the page.
const path = location.pathname.slice(basename.length);
if (path === '/' || path === '') render();
else void (path.startsWith('/projects/') ? ProjectPage : NotFoundPage).load().then(render, render);
