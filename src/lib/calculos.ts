// As regras de sequência e progresso da especificação.
import type { Habito, MetaGrande, MetaMenor, Registro } from './tipos';
import { chaveDia, deChave, diaDaSemana, inicioDaSemana, somarDias } from './datas';

/** Índice rápido: "habitoId:aaaa-mm-dd" -> valor */
export type Indice = Map<string, number>;

export function indiceRegistros(registros: Registro[]): Indice {
  const m: Indice = new Map();
  for (const r of registros) if (!r.apagado && r.valor > 0) m.set(`${r.habitoId}:${r.dia}`, r.valor);
  return m;
}

export function valorNoDia(h: Habito, idx: Indice, d: Date): number {
  return idx.get(`${h.id}:${chaveDia(d)}`) ?? 0;
}

/** Quanto do dia foi cumprido: 0 a 1 (número com alvo pode ser parcial). */
export function cumprimento(h: Habito, valor: number): number {
  if (h.medida.tipo === 'check') return valor > 0 ? 1 : 0;
  return h.medida.alvo > 0 ? Math.min(valor / h.medida.alvo, 1) : valor > 0 ? 1 : 0;
}

export function feitoNoDia(h: Habito, idx: Indice, d: Date): boolean {
  return cumprimento(h, valorNoDia(h, idx, d)) >= 1;
}

/** O hábito aparece neste dia? (para "X vezes por semana", aparece todo dia) */
export function aparece(h: Habito, d: Date): boolean {
  if (chaveDia(d) < h.inicio) return false;
  const f = h.frequencia;
  if (f.tipo === 'dias') return f.dias.includes(diaDaSemana(d));
  return true;
}

function feitosNaSemana(h: Habito, idx: Indice, segunda: Date, ate: Date): number {
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const d = somarDias(segunda, i);
    if (d > ate) break;
    if (chaveDia(d) >= h.inicio && feitoNoDia(h, idx, d)) n++;
  }
  return n;
}

export function feitosNestaSemana(h: Habito, idx: Indice, dia: Date): number {
  return feitosNaSemana(h, idx, inicioDaSemana(dia), somarDias(inicioDaSemana(dia), 6));
}

export interface Sequencia {
  atual: number;
  unidade: 'dia' | 'semana';
}

/**
 * Sequência atual:
 * - dias programados seguidos cumpridos; dias fora da programação não quebram;
 * - "X vezes por semana": semanas seguidas com a meta batida;
 * - hoje (ou a semana atual) só quebra depois que termina.
 */
export function sequencia(h: Habito, idx: Indice, hojeD: Date): Sequencia {
  const inicio = deChave(h.inicio);
  const f = h.frequencia;
  let n = 0;
  if (f.tipo === 'vezes') {
    let seg = inicioDaSemana(hojeD);
    if (feitosNaSemana(h, idx, seg, hojeD) >= f.vezes) n++;
    seg = somarDias(seg, -7);
    while (somarDias(seg, 6) >= inicio) {
      if (feitosNaSemana(h, idx, seg, somarDias(seg, 6)) >= f.vezes) n++;
      else break;
      seg = somarDias(seg, -7);
    }
    return { atual: n, unidade: 'semana' };
  }
  if (aparece(h, hojeD) && feitoNoDia(h, idx, hojeD)) n++;
  for (let d = somarDias(hojeD, -1); d >= inicio; d = somarDias(d, -1)) {
    if (!aparece(h, d)) continue;
    if (feitoNoDia(h, idx, d)) n++;
    else break;
  }
  return { atual: n, unidade: 'dia' };
}

/** Maior sequência que já existiu (o recorde). */
export function calcularRecorde(h: Habito, idx: Indice, hojeD: Date): number {
  const inicio = deChave(h.inicio);
  const f = h.frequencia;
  let atual = 0;
  let max = 0;
  if (f.tipo === 'vezes') {
    for (let seg = inicioDaSemana(inicio); seg <= hojeD; seg = somarDias(seg, 7)) {
      const fim = somarDias(seg, 6);
      const emAndamento = fim >= hojeD;
      if (feitosNaSemana(h, idx, seg, fim) >= f.vezes) atual++;
      else if (!emAndamento) atual = 0;
      max = Math.max(max, atual);
    }
    return max;
  }
  for (let d = inicio; d <= hojeD; d = somarDias(d, 1)) {
    if (!aparece(h, d)) continue;
    if (feitoNoDia(h, idx, d)) atual++;
    else if (d < hojeD) atual = 0;
    max = Math.max(max, atual);
  }
  return max;
}

// ---------- Progresso ----------

export type TipoPeriodo = 'semana' | 'mes' | 'ano';

export const ANO_DO_APP = 2027;

export function periodo(tipo: TipoPeriodo, hojeD: Date): { ini: Date; fim: Date } {
  if (tipo === 'semana') {
    const ini = inicioDaSemana(hojeD);
    return { ini, fim: somarDias(ini, 6) };
  }
  if (tipo === 'mes') {
    return { ini: new Date(hojeD.getFullYear(), hojeD.getMonth(), 1), fim: new Date(hojeD.getFullYear(), hojeD.getMonth() + 1, 0) };
  }
  return { ini: new Date(ANO_DO_APP, 0, 1), fim: new Date(ANO_DO_APP, 11, 31) };
}

/**
 * Progresso de um hábito no período = feitos / programados até hoje (0 a 1).
 * - Hoje só entra na conta se já tiver algo marcado (o dia ainda não acabou).
 * - Número com alvo vale parcial (ex.: 4 de 8 copos = meio dia).
 * - "X vezes por semana": cada semana vale feitos/X (no máximo 1).
 * Devolve null quando ainda não há nada programado no período.
 */
export function progressoHabito(h: Habito, idx: Indice, ini: Date, fim: Date, hojeD: Date): number | null {
  const inicio = deChave(h.inicio);
  const ate = fim < hojeD ? fim : hojeD;
  const de = ini > inicio ? ini : inicio;
  if (ate < de) return null;
  const f = h.frequencia;

  if (f.tipo === 'vezes') {
    let feitos = 0;
    let esperado = 0;
    for (let seg = inicioDaSemana(de); seg <= ate; seg = somarDias(seg, 7)) {
      feitos += Math.min(feitosNaSemana(h, idx, seg, ate), f.vezes);
      esperado += f.vezes;
    }
    return esperado ? feitos / esperado : null;
  }

  let soma = 0;
  let total = 0;
  for (let d = de; d <= ate; d = somarDias(d, 1)) {
    if (!aparece(h, d)) continue;
    const c = cumprimento(h, valorNoDia(h, idx, d));
    if (d.getTime() === hojeD.getTime() && c === 0) continue;
    soma += c;
    total++;
  }
  return total ? soma / total : null;
}

function media(valores: (number | null)[]): number | null {
  const v = valores.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export interface Contexto {
  habitos: Habito[];
  idx: Indice;
  ini: Date;
  fim: Date;
  hoje: Date;
}

/** Meta menor = valor/alvo se tiver alvo numérico; senão, média dos hábitos ligados. */
export function progressoMenor(m: MetaMenor, c: Contexto): number | null {
  if (m.alvo && m.alvo > 0) return Math.min((m.valorAtual ?? 0) / m.alvo, 1);
  return media(c.habitos.filter((h) => h.metaMenorIds.includes(m.id)).map((h) => progressoHabito(h, c.idx, c.ini, c.fim, c.hoje)));
}

/** Meta grande = média das metas menores. */
export function progressoGrande(g: MetaGrande, menores: MetaMenor[], c: Contexto): number | null {
  return media(menores.filter((m) => m.metaGrandeId === g.id).map((m) => progressoMenor(m, c)));
}

export function porcento(v: number | null): string {
  return v === null ? '—' : `${Math.round(v * 100)}%`;
}

/** Texto do prazo: "até março" ou "1º trimestre". */
export function textoPrazo(m: MetaMenor): string {
  if (m.prazoTipo === 'trimestre') return `${m.prazoValor}º trimestre`;
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `até ${meses[m.prazoValor - 1]}`;
}

// ---------- Trimestres ----------

/** Em qual trimestre de 2027 a meta menor precisa ser cumprida (1 a 4). */
export function trimestreDe(m: MetaMenor): number {
  return m.prazoTipo === 'trimestre' ? m.prazoValor : Math.ceil(m.prazoValor / 3);
}

/** Primeiro e último dia de um trimestre de 2027. */
export function periodoTrimestre(t: number): { ini: Date; fim: Date } {
  return { ini: new Date(ANO_DO_APP, (t - 1) * 3, 1), fim: new Date(ANO_DO_APP, t * 3, 0) };
}

/** Ordem para listar metas menores pelo prazo (mês ou fim do trimestre). */
export function ordemPrazo(m: MetaMenor): number {
  return m.prazoTipo === 'mes' ? m.prazoValor : m.prazoValor * 3 + 0.5;
}
