// Utilidades de data: padrão brasileiro (dd/mm/aaaa) e semana começando na segunda.

const NOMES_DIAS_CURTOS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

/** Formata como dd/mm/aaaa. */
export function formatarData(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** Chave do dia no formato aaaa-mm-dd (usada para guardar dados), no fuso local. */
export function chaveDia(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** 0 = segunda ... 6 = domingo. */
export function diaDaSemana(d: Date): number {
  return (d.getDay() + 6) % 7;
}

export function nomeDiaCurto(d: Date): string {
  return NOMES_DIAS_CURTOS[diaDaSemana(d)];
}

export function inicioDaSemana(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() - diaDaSemana(r));
  return r;
}

/** Os 7 dias (segunda a domingo) da semana que contém a data. */
export function diasDaSemana(d: Date): Date[] {
  const ini = inicioDaSemana(d);
  return Array.from({ length: 7 }, (_, i) => new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i));
}

export function mesmoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Ex.: "segunda-feira, 30 de novembro" */
export function dataPorExtenso(d: Date): string {
  const t = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export const NOMES_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const NOMES_DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

/** Converte "aaaa-mm-dd" em data (fuso local). */
export function deChave(k: string): Date {
  const [a, m, d] = k.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function somarDias(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function hoje(): Date {
  const a = new Date();
  return new Date(a.getFullYear(), a.getMonth(), a.getDate());
}

export function hojeChave(): string {
  return chaveDia(new Date());
}

export function diasNoMes(ano: number, mes: number): number {
  return new Date(ano, mes + 1, 0).getDate();
}
