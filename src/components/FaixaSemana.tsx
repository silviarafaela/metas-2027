import { ChevronLeft, ChevronRight } from 'lucide-react';
import { diasDaSemana, mesmoDia, nomeDiaCurto, somarDias } from '../lib/datas';

export function FaixaSemana({ selecionado, aoEscolher }: { selecionado: Date; aoEscolher: (d: Date) => void }) {
  const hoje = new Date();
  return (
    <div className="faixa">
      <button className="seta" onClick={() => aoEscolher(somarDias(selecionado, -7))} aria-label="Semana anterior"><ChevronLeft size={20} /></button>
      <div className="semana">
        {diasDaSemana(selecionado).map((d) => {
          const ehHoje = mesmoDia(d, hoje);
          const sel = mesmoDia(d, selecionado);
          return (
            <button
              key={d.toISOString()}
              className={`dia ${ehHoje ? 'hoje' : ''} ${sel ? 'selecionado' : ''}`}
              onClick={() => aoEscolher(d)}
              aria-pressed={sel}
            >
              <span className="dia-nome">{nomeDiaCurto(d)}</span>
              <span className="dia-num">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
      <button className="seta" onClick={() => aoEscolher(somarDias(selecionado, 7))} aria-label="Próxima semana"><ChevronRight size={20} /></button>
    </div>
  );
}
