import { Heart, Moon, Waves } from 'lucide-react';
import { Cabecalho, Cartao, EstadoVazio } from '../components/base';

export function BemEstar() {
  return (
    <>
      <Cabecalho titulo="Bem-estar" />
      <EstadoVazio
        icone={<Heart size={28} />}
        titulo="Como você está?"
        texto="Seus registros de emoção do dia vão aparecer aqui."
      />
      <Cartao tom="suave">
        <div className="linha"><Waves size={20} /><h3>Indicador de estresse</h3></div>
        <p className="texto-2">Em breve: o gráfico de ondas da semana.</p>
      </Cartao>
      <Cartao tom="manteiga">
        <div className="linha"><Moon size={20} /><h3>Sono</h3></div>
        <p className="texto-2">Em breve: horas dormidas e a nota da manhã.</p>
      </Cartao>
    </>
  );
}
