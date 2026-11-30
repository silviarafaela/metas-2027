import type { CorMeta } from './cores';

/** Campos que todo registro tem. Ajudam na sincronização futura com o Supabase. */
export interface Base {
  id: string;
  criadoEm: string; // data e hora ISO
  atualizadoEm: string;
  apagado?: boolean; // apagar = marcar, para o apagamento também sincronizar
}

export interface MetaGrande extends Base {
  nome: string;
  cor: CorMeta;
  icone: string;
  motivo: string;
  ordem: number;
}

export interface MetaMenor extends Base {
  metaGrandeId: string;
  nome: string;
  prazoTipo: 'mes' | 'trimestre';
  prazoValor: number; // mês 1–12 ou trimestre 1–4 (de 2027)
  alvo?: number; // alvo numérico opcional
  unidade?: string;
  valorAtual?: number;
}

export type Frequencia =
  | { tipo: 'diario' }
  | { tipo: 'dias'; dias: number[] } // 0 = segunda ... 6 = domingo
  | { tipo: 'vezes'; vezes: number }; // X vezes por semana

export type Medida = { tipo: 'check' } | { tipo: 'numero'; alvo: number; unidade: string };

export interface Habito extends Base {
  nome: string;
  metaMenorIds: string[];
  frequencia: Frequencia;
  medida: Medida;
  sono?: { horas: number }; // ligado ao sono: marcado sozinho quando o sono chegar
  inicio: string; // aaaa-mm-dd
  recorde: number;
}

/** Um check-in: quanto foi feito de um hábito num dia. id = "habitoId:aaaa-mm-dd". */
export interface Registro extends Base {
  habitoId: string;
  dia: string;
  valor: number;
}

/** Um dia no espaço "Sem nicotina". id = dia (aaaa-mm-dd). */
export interface DiaNicotina extends Base {
  dia: string;
  fumou: boolean;
  quantidade?: number; // quantos cigarros/vezes, se fumou
  vontade?: number; // vontade de fumar no dia, 0 a 5
  nota?: string;
}

export interface Dados {
  versao: 1;
  nicotina: DiaNicotina[];
  metasGrandes: MetaGrande[];
  metasMenores: MetaMenor[];
  habitos: Habito[];
  registros: Registro[];
}

export type Colecao = 'metasGrandes' | 'metasMenores' | 'habitos' | 'registros' | 'nicotina';
