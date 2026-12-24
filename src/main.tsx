import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { knitTile } from './compose/papers';

for (const [name, color] of [['wine', '#7E1620'], ['green', '#1D4334'], ['cream', '#F6ECD9']]) {
  document.documentElement.style.setProperty(`--knit-${name}`, `url(${knitTile(color)})`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
