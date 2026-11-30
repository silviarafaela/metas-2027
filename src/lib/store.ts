// Onde os dados ficam guardados: no próprio aparelho (abre rápido e funciona sem internet).
// Mais tarde, isto também vai sincronizar com o Supabase.
import { useSyncExternalStore } from 'react';
import type { Base, Colecao, Dados, DiaNicotina, Habito, MetaGrande, MetaMenor, Registro } from './tipos';
import { calcularRecorde, indiceRegistros } from './calculos';
import { hoje } from './datas';

const CHAVE = 'metas2027:dados:v1';

const VAZIO: Dados = { versao: 1, metasGrandes: [], metasMenores: [], habitos: [], registros: [], nicotina: [] };

function carregar(): Dados {
  try {
    const t = localStorage.getItem(CHAVE);
    if (t) return { ...VAZIO, ...JSON.parse(t) };
  } catch {
    /* sem dados ainda */
  }
  return VAZIO;
}

let dados: Dados = carregar();
const ouvintes = new Set<() => void>();

function atualizar(novo: Dados) {
  dados = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
  ouvintes.forEach((f) => f());
}

export function useDados(): Dados {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => dados,
  );
}

export function obterDados(): Dados {
  return dados;
}

/** Só os itens que não foram apagados. */
export function ativos<T extends Base>(lista: T[]): T[] {
  return lista.filter((x) => !x.apagado);
}

export function novoId(): string {
  return crypto.randomUUID();
}

type SemBase<T> = Omit<T, keyof Base> & { id?: string };

function salvar<T extends Base>(col: Colecao, item: SemBase<T>): T {
  const agora = new Date().toISOString();
  const lista = dados[col] as unknown as T[];
  const existente = item.id ? lista.find((x) => x.id === item.id) : undefined;
  const salvo = {
    ...existente,
    ...item,
    id: item.id ?? novoId(),
    criadoEm: existente?.criadoEm ?? agora,
    atualizadoEm: agora,
    apagado: false,
  } as unknown as T;
  const nova = existente ? lista.map((x) => (x.id === salvo.id ? salvo : x)) : [...lista, salvo];
  atualizar({ ...dados, [col]: nova });
  return salvo;
}

function apagar(col: Colecao, ids: string[]) {
  if (!ids.length) return;
  const agora = new Date().toISOString();
  const lista = dados[col] as unknown as Base[];
  atualizar({
    ...dados,
    [col]: lista.map((x) => (ids.includes(x.id) ? { ...x, apagado: true, atualizadoEm: agora } : x)),
  });
}

// ---------- Metas grandes ----------
export const LIMITE_METAS = 25;

export function salvarMetaGrande(m: SemBase<MetaGrande>) {
  return salvar<MetaGrande>('metasGrandes', m);
}

export function apagarMetaGrande(id: string) {
  const menores = ativos(dados.metasMenores).filter((m) => m.metaGrandeId === id).map((m) => m.id);
  menores.forEach((mid) => apagarMetaMenor(mid));
  apagar('metasGrandes', [id]);
}

// ---------- Metas menores ----------
export function salvarMetaMenor(m: SemBase<MetaMenor>) {
  return salvar<MetaMenor>('metasMenores', m);
}

export function apagarMetaMenor(id: string) {
  // Os hábitos continuam existindo, só deixam de estar ligados a esta meta menor.
  ativos(dados.habitos)
    .filter((h) => h.metaMenorIds.includes(id))
    .forEach((h) => salvarHabito({ ...h, metaMenorIds: h.metaMenorIds.filter((x) => x !== id) }));
  apagar('metasMenores', [id]);
}

// ---------- Hábitos ----------
export function salvarHabito(h: SemBase<Habito>) {
  return salvar<Habito>('habitos', h);
}

export function apagarHabito(id: string) {
  apagar('habitos', [id]);
}

// ---------- Check-ins ----------
export function marcar(habito: Habito, dia: string, valor: number) {
  salvar<Registro>('registros', { id: `${habito.id}:${dia}`, habitoId: habito.id, dia, valor: Math.max(0, valor) });
  // Guarda o recorde de sequência
  const r = calcularRecorde(habito, indiceRegistros(dados.registros), hoje());
  if (r > (habito.recorde ?? 0)) salvarHabito({ ...habito, recorde: r });
}

// ---------- Sem nicotina ----------
export function registrarNicotina(d: Omit<DiaNicotina, keyof Base>) {
  return salvar<DiaNicotina>('nicotina', { ...d, id: d.dia });
}

export function limparNicotina(dia: string) {
  apagar('nicotina', [dia]);
}

// ---------- Backup ----------
export function exportarBackup(): string {
  return JSON.stringify({ app: 'metas-2027', exportadoEm: new Date().toISOString(), dados }, null, 2);
}

export function importarBackup(texto: string): boolean {
  try {
    const obj = JSON.parse(texto);
    const d = obj?.dados ?? obj;
    if (!Array.isArray(d?.metasGrandes) || !Array.isArray(d?.habitos)) return false;
    atualizar({ ...VAZIO, ...d, versao: 1 });
    return true;
  } catch {
    return false;
  }
}
