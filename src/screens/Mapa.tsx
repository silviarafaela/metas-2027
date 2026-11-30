import { Network } from 'lucide-react';
import { Cabecalho, EstadoVazio } from '../components/base';

export function Mapa() {
  return (
    <>
      <Cabecalho titulo="Mapa" />
      <EstadoVazio
        icone={<Network size={28} />}
        titulo="Seu mapa de 2027"
        texto="Uma árvore que abre e fecha: meta grande → metas menores → hábitos."
      />
    </>
  );
}
