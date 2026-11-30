// Paleta de 8 tons pastel para as metas grandes.
export const CORES_METAS = [
  { id: 'lilas', nome: 'Lilás', valor: '#B9A6E8' },
  { id: 'manteiga', nome: 'Manteiga', valor: '#F7E7A1' },
  { id: 'rosa', nome: 'Rosa', valor: '#F5C2D0' },
  { id: 'menta', nome: 'Menta', valor: '#BFE6D3' },
  { id: 'pessego', nome: 'Pêssego', valor: '#F8CDB0' },
  { id: 'ceu', nome: 'Céu', valor: '#BBDDF3' },
  { id: 'lavanda', nome: 'Lavanda', valor: '#D6CCF2' },
  { id: 'areia', nome: 'Areia', valor: '#E6D8C3' },
] as const;

export type CorMeta = (typeof CORES_METAS)[number]['id'];

export function valorCor(id: string): string {
  return CORES_METAS.find((c) => c.id === id)?.valor ?? CORES_METAS[0].valor;
}
