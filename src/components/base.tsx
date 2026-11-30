import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Cabecalho({ titulo, sobre }: { titulo: string; sobre?: string }) {
  return (
    <header className="cabecalho">
      {sobre && <span className="sobre">{sobre}</span>}
      <h1>{titulo}</h1>
    </header>
  );
}

type Tom = 'branco' | 'suave' | 'manteiga';
export function Cartao({ children, tom = 'branco', className = '' }: { children: ReactNode; tom?: Tom; className?: string }) {
  const cls = tom === 'branco' ? '' : tom;
  return <section className={`cartao ${cls} ${className}`}>{children}</section>;
}

type Variante = 'principal' | 'secundario' | 'destaque' | 'fantasma';
export function Botao({
  variante = 'principal',
  pequeno,
  largo,
  className = '',
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; pequeno?: boolean; largo?: boolean }) {
  return (
    <button
      className={`botao ${variante} ${pequeno ? 'pequeno' : ''} ${largo ? 'largo' : ''} ${className}`}
      {...resto}
    />
  );
}

export function Seletor<T extends string>({
  opcoes,
  valor,
  aoMudar,
}: {
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (v: T) => void;
}) {
  return (
    <div className="seletor" role="tablist">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          role="tab"
          aria-selected={o.valor === valor}
          className={o.valor === valor ? 'ativo' : ''}
          onClick={() => aoMudar(o.valor)}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Etiqueta({ children, cor }: { children: ReactNode; cor?: string }) {
  return (
    <span className="etiqueta" style={cor ? { background: cor } : undefined}>
      {children}
    </span>
  );
}

export function BarraProgresso({ valor, cor }: { valor: number; cor?: string }) {
  const v = Math.max(0, Math.min(100, valor));
  return (
    <div className="progresso" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${v}%`, background: cor }} />
    </div>
  );
}

export function EstadoVazio({ icone, titulo, texto, acao }: { icone: ReactNode; titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <Cartao className="vazio">
      <div className="vazio-icone">{icone}</div>
      <h3>{titulo}</h3>
      <p>{texto}</p>
      {acao}
    </Cartao>
  );
}
