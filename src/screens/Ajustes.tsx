import { Bell, Smile, Moon, KeyRound, Download, LogOut, Cloud } from 'lucide-react';
import type { ReactNode } from 'react';
import { Cabecalho, Cartao } from '../components/base';
import { supabaseConfigurado } from '../lib/supabase';

function Item({ icone, titulo, texto }: { icone: ReactNode; titulo: string; texto: string }) {
  return (
    <div className="lista-item">
      <span className="lista-icone">{icone}</span>
      <span className="lista-texto">{titulo}<span>{texto}</span></span>
    </div>
  );
}

export function Ajustes() {
  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <Cartao className="lista">
        <Item icone={<Bell size={20} />} titulo="Horário do lembrete" texto="Em breve" />
        <Item icone={<Smile size={20} />} titulo="Lista de emoções" texto="Em breve" />
        <Item icone={<Moon size={20} />} titulo="Meta de horas de sono" texto="Em breve" />
        <Item icone={<KeyRound size={20} />} titulo="Código do atalho do Saúde" texto="Em breve" />
        <Item icone={<Download size={20} />} titulo="Exportar / importar backup" texto="Em breve" />
        <Item icone={<LogOut size={20} />} titulo="Sair" texto="Em breve" />
      </Cartao>
      <Cartao tom={supabaseConfigurado ? 'suave' : 'manteiga'}>
        <div className="linha"><Cloud size={20} /><h3>Conexão com o banco</h3></div>
        <p className="texto-2">
          {supabaseConfigurado
            ? 'Configurada. O app já sabe onde guardar seus dados.'
            : 'Ainda não configurada. Tudo bem por enquanto — faremos isso numa próxima parte.'}
        </p>
      </Cartao>
      <p className="aviso">Metas 2027 · versão {__VERSAO__}</p>
    </>
  );
}
