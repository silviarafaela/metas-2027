import { Target } from 'lucide-react';
import { Cabecalho, Cartao, EstadoVazio } from '../components/base';
import { CORES_METAS } from '../lib/cores';

export function Metas() {
  return (
    <>
      <Cabecalho sobre="2027" titulo="Metas" />
      <EstadoVazio
        icone={<Target size={28} />}
        titulo="Suas metas grandes de 2027"
        texto="Aqui ficam até 15 metas grandes, cada uma com nome, cor, ícone e a frase do seu motivo."
      />
      <Cartao>
        <h3>Cores disponíveis</h3>
        <div className="paleta">
          {CORES_METAS.map((c) => (
            <div key={c.id} className="paleta-cor">
              <i style={{ background: c.valor }} />
              {c.nome}
            </div>
          ))}
        </div>
      </Cartao>
    </>
  );
}
