import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { Cabecalho, EstadoVazio, Seletor } from '../components/base';

type Periodo = 'semana' | 'mes' | 'ano';

const TEXTOS: Record<Periodo, string> = {
  semana: 'da semana atual',
  mes: 'do mês atual',
  ano: 'de 2027',
};

export function Progresso() {
  const [periodo, setPeriodo] = useState<Periodo>('semana');
  return (
    <>
      <Cabecalho titulo="Progresso" />
      <Seletor
        valor={periodo}
        aoMudar={setPeriodo}
        opcoes={[
          { valor: 'semana', rotulo: 'Semana' },
          { valor: 'mes', rotulo: 'Mês' },
          { valor: 'ano', rotulo: 'Ano' },
        ]}
      />
      <EstadoVazio
        icone={<BarChart3 size={28} />}
        titulo="Nada para medir ainda"
        texto={`Aqui vai aparecer a porcentagem de cada meta ${TEXTOS[periodo]} e a grade do ano de cada hábito.`}
      />
    </>
  );
}
