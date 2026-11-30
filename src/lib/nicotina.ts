// Contas do espaço "Sem nicotina".
import type { DiaNicotina } from './tipos';
import { chaveDia, deChave, somarDias } from './datas';

export type MapaNicotina = Map<string, DiaNicotina>;

export function mapaNicotina(lista: DiaNicotina[]): MapaNicotina {
  return new Map(lista.filter((d) => !d.apagado).map((d) => [d.dia, d]));
}

/**
 * Dias seguidos sem fumar, contando para trás a partir de hoje.
 * Hoje ainda sem registro não quebra (o dia não acabou). Um dia passado sem registro quebra.
 */
export function sequenciaLivre(m: MapaNicotina, hoje: Date): number {
  const h = m.get(chaveDia(hoje));
  if (h?.fumou) return 0;
  let n = h ? 1 : 0;
  for (let d = somarDias(hoje, -1); ; d = somarDias(d, -1)) {
    const r = m.get(chaveDia(d));
    if (!r || r.fumou) break;
    n++;
  }
  return n;
}

/** Maior sequência de dias sem fumar que já existiu. */
export function recordeLivre(m: MapaNicotina, hoje: Date): number {
  const dias = [...m.keys()].sort();
  if (!dias.length) return 0;
  let max = 0;
  let atual = 0;
  for (let d = deChave(dias[0]); d <= hoje; d = somarDias(d, 1)) {
    const r = m.get(chaveDia(d));
    if (r && !r.fumou) atual++;
    else if (r || d < hoje) atual = 0;
    max = Math.max(max, atual);
  }
  return max;
}

export function totalLivres(m: MapaNicotina): number {
  let n = 0;
  m.forEach((d) => { if (!d.fumou) n++; });
  return n;
}

/** Dias passados (desde o primeiro registro até ontem) ainda sem registro. */
export function diasSemRegistro(m: MapaNicotina, hoje: Date, limite = 7): string[] {
  const dias = [...m.keys()].sort();
  if (!dias.length) return [];
  const primeiro = deChave(dias[0]);
  const faltando: string[] = [];
  for (let d = somarDias(hoje, -1); d >= primeiro && faltando.length < limite; d = somarDias(d, -1)) {
    if (!m.has(chaveDia(d))) faltando.push(chaveDia(d));
  }
  return faltando;
}

export const CONQUISTAS = [
  { dias: 1, nome: 'Primeiro dia' },
  { dias: 3, nome: '3 dias' },
  { dias: 7, nome: '1 semana' },
  { dias: 14, nome: '2 semanas' },
  { dias: 21, nome: '21 dias' },
  { dias: 30, nome: '1 mês' },
  { dias: 60, nome: '2 meses' },
  { dias: 90, nome: '3 meses' },
  { dias: 180, nome: '6 meses' },
  { dias: 365, nome: '1 ano' },
];

export function proximaConquista(seq: number) {
  return CONQUISTAS.find((c) => c.dias > seq) ?? null;
}
