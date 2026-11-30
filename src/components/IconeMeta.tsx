import { iconePorNome } from '../lib/icones';
import { valorCor } from '../lib/cores';

export function IconeMeta({ icone, cor, tamanho = 48 }: { icone: string; cor: string; tamanho?: number }) {
  const Ic = iconePorNome(icone);
  return (
    <span className="icone-meta" style={{ background: valorCor(cor), width: tamanho, height: tamanho }}>
      <Ic size={Math.round(tamanho * 0.48)} strokeWidth={1.8} />
    </span>
  );
}
