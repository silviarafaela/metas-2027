import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, Leaf } from 'lucide-react';
import { Botao } from './base';
import { registrarNicotina, useDados } from '../lib/store';
import { mapaNicotina, sequenciaLivre } from '../lib/nicotina';
import { chaveDia, hoje as hojeF } from '../lib/datas';

/** Cartão curto na tela Hoje: sequência + registro rápido. */
export function CartaoNicotina() {
  const dados = useDados();
  const m = useMemo(() => mapaNicotina(dados.nicotina ?? []), [dados.nicotina]);
  const hoje = hojeF();
  const reg = m.get(chaveDia(hoje));
  const seq = sequenciaLivre(m, hoje);

  return (
    <div className="cartao cartao-nicotina">
      <Link to="/nicotina" className="linha" style={{ flex: 1, minWidth: 0 }}>
        <span className="icone-meta" style={{ width: 44, height: 44 }}><Leaf size={22} /></span>
        <span className="cartao-nicotina-texto">
          <strong>Sem nicotina · {seq} {seq === 1 ? 'dia' : 'dias'}</strong>
          <span className="pequeno texto-2">
            {!reg ? 'Hoje ainda sem registro' : reg.fumou ? 'Hoje: fumei — amanhã recomeça' : 'Hoje: não fumei 🌿'}
          </span>
        </span>
      </Link>
      {!reg ? (
        <Botao pequeno onClick={() => registrarNicotina({ dia: chaveDia(hoje), fumou: false })}>Não fumei</Botao>
      ) : (
        !reg.fumou && <Check size={22} className="texto-2" />
      )}
    </div>
  );
}
