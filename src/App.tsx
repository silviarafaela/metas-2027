import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BarraAbas, BarraLateral } from './components/Navegacao';
import { Hoje } from './screens/Hoje';
import { Metas } from './screens/Metas';
import { BemEstar } from './screens/BemEstar';
import { Progresso } from './screens/Progresso';
import { Mais } from './screens/Mais';
import { Mapa } from './screens/Mapa';
import { Ajustes } from './screens/Ajustes';

// HashRouter: os endereços ficam como .../metas-2027/#/metas.
// Assim o GitHub Pages nunca mostra "página não encontrada" ao recarregar.
export default function App() {
  return (
    <HashRouter>
      <div className="app">
        <BarraLateral />
        <main className="conteudo">
          <div className="conteudo-interno">
            <Routes>
              <Route path="/" element={<Hoje />} />
              <Route path="/metas" element={<Metas />} />
              <Route path="/bem-estar" element={<BemEstar />} />
              <Route path="/progresso" element={<Progresso />} />
              <Route path="/mais" element={<Mais />} />
              <Route path="/mapa" element={<Mapa />} />
              <Route path="/ajustes" element={<Ajustes />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
        <BarraAbas />
      </div>
    </HashRouter>
  );
}
