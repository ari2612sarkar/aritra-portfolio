import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import { loadProjectPage } from '@/pages/lazy';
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

// Someone arriving on a case study gets it in the first render, not a gap and then the page.
if (location.pathname.startsWith(`${basename}/projects/`)) void loadProjectPage().then(render, render);
else render();
