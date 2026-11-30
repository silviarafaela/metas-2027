import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Minus, Plus } from 'lucide-react';

export function Campo({ rotulo, dica, children }: { rotulo: string; dica?: string; children: ReactNode }) {
  return (
    <div className="campo" role="group" aria-label={rotulo}>
      <span className="campo-rotulo">{rotulo}</span>
      {children}
      {dica && <span className="campo-dica">{dica}</span>}
    </div>
  );
}

export function Entrada(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="entrada" {...props} />;
}

export function AreaTexto(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="entrada area" rows={3} {...props} />;
}

/** Botões em pílula para escolher uma ou várias opções. */
export function Opcoes<T extends string | number>({
  opcoes,
  selecionadas,
  aoAlternar,
}: {
  opcoes: { valor: T; rotulo: ReactNode; cor?: string }[];
  selecionadas: T[];
  aoAlternar: (v: T) => void;
}) {
  return (
    <div className="opcoes">
      {opcoes.map((o) => {
        const ativa = selecionadas.includes(o.valor);
        return (
          <button
            type="button"
            key={String(o.valor)}
            className={`opcao ${ativa ? 'ativa' : ''}`}
            style={ativa && o.cor ? { background: o.cor, borderColor: o.cor } : undefined}
            onClick={() => aoAlternar(o.valor)}
            aria-pressed={ativa}
          >
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}

/** Número com botões − e +. */
export function Contador({ valor, aoMudar, min = 0, max = 9999, passo = 1, sufixo }: {
  valor: number; aoMudar: (v: number) => void; min?: number; max?: number; passo?: number; sufixo?: string;
}) {
  const ajustar = (v: number) => aoMudar(Math.min(max, Math.max(min, Math.round(v * 100) / 100)));
  return (
    <div className="contador">
      <button type="button" onClick={() => ajustar(valor - passo)} aria-label="Diminuir"><Minus size={18} /></button>
      <span>{valor.toLocaleString('pt-BR')}{sufixo ? ` ${sufixo}` : ''}</span>
      <button type="button" onClick={() => ajustar(valor + passo)} aria-label="Aumentar"><Plus size={18} /></button>
    </div>
  );
}

export function Interruptor({ ligado, aoMudar, rotulo }: { ligado: boolean; aoMudar: (v: boolean) => void; rotulo: string }) {
  return (
    <button type="button" className="interruptor-linha" onClick={() => aoMudar(!ligado)} aria-pressed={ligado}>
      <span>{rotulo}</span>
      <span className={`interruptor ${ligado ? 'ligado' : ''}`}><i /></span>
    </button>
  );
}

export function Voltar({ para, rotulo = 'Voltar' }: { para: string; rotulo?: string }) {
  return (
    <Link to={para} className="voltar">
      <ChevronLeft size={20} /> {rotulo}
    </Link>
  );
}
