import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import { applyKit, applyTheme, savedKit, savedTheme } from './lib/theme';
import './styles.css';

applyTheme(savedTheme(), false);
applyKit(savedKit(), false);

const root = document.getElementById('root');
if (!root) throw new Error('No #root element');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
