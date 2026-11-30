import type { Habito } from '../lib/tipos';
import { NOMES_DIAS } from '../lib/datas';

export function descreverFrequencia(h: Habito): string {
  const f = h.frequencia;
  if (f.tipo === 'diario') return 'todo dia';
  if (f.tipo === 'vezes') return `${f.vezes}x por semana`;
  if (f.dias.length === 7) return 'todo dia';
  return f.dias.map((d) => NOMES_DIAS[d]).join(', ');
}
