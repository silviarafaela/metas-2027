import { NavLink, useLocation } from 'react-router-dom';
import { Sun, Target, Heart, BarChart3, MoreHorizontal, Network, Settings, CalendarRange, Leaf } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Item = { para: string; rotulo: string; Icone: LucideIcon };

export const ABAS: Item[] = [
  { para: '/', rotulo: 'Hoje', Icone: Sun },
  { para: '/metas', rotulo: 'Metas', Icone: Target },
  { para: '/bem-estar', rotulo: 'Bem-estar', Icone: Heart },
  { para: '/progresso', rotulo: 'Progresso', Icone: BarChart3 },
  { para: '/mais', rotulo: 'Mais', Icone: MoreHorizontal },
];

const EXTRAS: Item[] = [
  { para: '/nicotina', rotulo: 'Sem nicotina', Icone: Leaf },
  { para: '/trimestres', rotulo: 'Trimestres', Icone: CalendarRange },
  { para: '/mapa', rotulo: 'Mapa', Icone: Network },
  { para: '/ajustes', rotulo: 'Ajustes', Icone: Settings },
];

/** Barra de abas inferior — aparece no iPhone. */
export function BarraAbas() {
  const { pathname } = useLocation();
  const emMais = ['/mapa', '/ajustes', '/trimestres', '/nicotina'].includes(pathname);
  return (
    <nav className="abas" aria-label="Navegação principal">
      {ABAS.map(({ para, rotulo, Icone }) => (
        <NavLink
          key={para}
          to={para}
          end={para === '/'}
          className={({ isActive }) => `aba ${isActive || (para === '/mais' && emMais) ? 'ativa' : ''}`}
        >
          <span className="icone-aba"><Icone size={22} strokeWidth={1.8} /></span>
          {rotulo}
        </NavLink>
      ))}
    </nav>
  );
}

/** Barra lateral — aparece no iPad (telas largas). Mostra Mapa e Ajustes direto. */
export function BarraLateral() {
  const itens = [...ABAS.filter((a) => a.para !== '/mais'), ...EXTRAS];
  return (
    <nav className="lateral" aria-label="Navegação principal">
      <div className="lateral-marca">Metas 2027</div>
      {itens.map(({ para, rotulo, Icone }) => (
        <NavLink key={para} to={para} end={para === '/'} className={({ isActive }) => `item-lateral ${isActive ? 'ativo' : ''}`}>
          <Icone size={20} strokeWidth={1.8} />
          {rotulo}
        </NavLink>
      ))}
    </nav>
  );
}
