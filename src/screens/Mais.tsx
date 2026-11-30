import { Link } from 'react-router-dom';
import { CalendarRange, ChevronRight, Leaf, Network, Settings } from 'lucide-react';
import { Cabecalho, Cartao } from '../components/base';

export function Mais() {
  return (
    <>
      <Cabecalho titulo="Mais" />
      <Cartao className="lista">
        <Link to="/nicotina" className="lista-item">
          <span className="lista-icone"><Leaf size={20} /></span>
          <span className="lista-texto">Sem nicotina<span>Registro diário e dias seguidos</span></span>
          <ChevronRight size={20} className="texto-2" />
        </Link>
        <Link to="/trimestres" className="lista-item">
          <span className="lista-icone"><CalendarRange size={20} /></span>
          <span className="lista-texto">Trimestres<span>Metas menores por época do ano</span></span>
          <ChevronRight size={20} className="texto-2" />
        </Link>
        <Link to="/mapa" className="lista-item">
          <span className="lista-icone"><Network size={20} /></span>
          <span className="lista-texto">Mapa<span>Árvore das metas e hábitos</span></span>
          <ChevronRight size={20} className="texto-2" />
        </Link>
        <Link to="/ajustes" className="lista-item">
          <span className="lista-icone"><Settings size={20} /></span>
          <span className="lista-texto">Ajustes<span>Lembrete, emoções, sono, backup</span></span>
          <ChevronRight size={20} className="texto-2" />
        </Link>
      </Cartao>
    </>
  );
}
