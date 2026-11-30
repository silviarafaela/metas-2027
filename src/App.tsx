import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BarraAbas, BarraLateral } from './components/Navegacao';
import { Hoje } from './screens/Hoje';
import { Metas } from './screens/Metas';
import { BemEstar } from './screens/BemEstar';
import { Progresso } from './screens/Progresso';
import { Mais } from './screens/Mais';
import { Mapa } from './screens/Mapa';
import { Ajustes } from './screens/Ajustes';
import { MetaForm } from './screens/MetaForm';
import { MetaDetalhe } from './screens/MetaDetalhe';
import { MetaMenorForm } from './screens/MetaMenorForm';
import { HabitoForm } from './screens/HabitoForm';
import { Trimestres } from './screens/Trimestres';
import { Nicotina } from './screens/Nicotina';

// HashRouter: os endereços ficam como .../metas-2027/#/metas.
// Assim o GitHub Pages nunca mostra "página não encontrada" ao recarregar.
function AoTrocarDeTela() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

/** Recria a tela quando o endereço muda (ex.: de um hábito para outro). */
function Telas() {
  const local = useLocation();
  return (
    <Routes location={local} key={local.pathname + local.search}>
      <Route path="/" element={<Hoje />} />
      <Route path="/metas" element={<Metas />} />
      <Route path="/metas/nova" element={<MetaForm />} />
      <Route path="/metas/:id" element={<MetaDetalhe />} />
      <Route path="/metas/:id/editar" element={<MetaForm />} />
      <Route path="/metas/menor/nova" element={<MetaMenorForm />} />
      <Route path="/metas/menor/:id" element={<MetaMenorForm />} />
      <Route path="/metas/habito/novo" element={<HabitoForm />} />
      <Route path="/metas/habito/:id" element={<HabitoForm />} />
      <Route path="/bem-estar" element={<BemEstar />} />
      <Route path="/progresso" element={<Progresso />} />
      <Route path="/mais" element={<Mais />} />
      <Route path="/nicotina" element={<Nicotina />} />
      <Route path="/trimestres" element={<Trimestres />} />
      <Route path="/mapa" element={<Mapa />} />
      <Route path="/ajustes" element={<Ajustes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AoTrocarDeTela />
      <div className="app">
        <BarraLateral />
        <main className="conteudo">
          <div className="conteudo-interno">
            <Telas />
          </div>
        </main>
        <BarraAbas />
      </div>
    </HashRouter>
  );
}
