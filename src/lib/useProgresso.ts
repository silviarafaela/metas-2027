import { useMemo } from 'react';
import { ativos, useDados } from './store';
import { indiceRegistros, periodo, type Contexto, type TipoPeriodo } from './calculos';
import { hoje } from './datas';

/** Junta tudo o que as contas de progresso precisam. */
export function useBase() {
  const dados = useDados();
  return useMemo(() => {
    const h = hoje();
    return {
      dados,
      hoje: h,
      grandes: ativos(dados.metasGrandes).sort((a, b) => a.ordem - b.ordem),
      menores: ativos(dados.metasMenores),
      habitos: ativos(dados.habitos),
      idx: indiceRegistros(dados.registros),
    };
  }, [dados]);
}

export function contexto(b: ReturnType<typeof useBase>, tipo: TipoPeriodo): Contexto {
  const { ini, fim } = periodo(tipo, b.hoje);
  return { habitos: b.habitos, idx: b.idx, ini, fim, hoje: b.hoje };
}
