import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './sill/sill.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
