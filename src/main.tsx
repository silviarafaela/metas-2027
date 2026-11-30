import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './styles/fontes.css';
import './styles/global.css';
import './styles/app.css';
import './styles/componentes.css';
import './styles/formularios.css';
import './styles/telas.css';
import App from './App';

// Guarda o app no aparelho para abrir sem internet e se atualiza sozinho.
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
