import { useState } from 'react';
import { Sparkles, Smile } from 'lucide-react';
import { Botao, Cabecalho, EstadoVazio } from '../components/base';
import { FaixaSemana } from '../components/FaixaSemana';
import { dataPorExtenso, formatarData } from '../lib/datas';

export function Hoje() {
  const [dia, setDia] = useState(new Date());
  return (
    <>
      <Cabecalho sobre={dataPorExtenso(new Date())} titulo="Hoje" />
      <FaixaSemana selecionado={dia} aoEscolher={setDia} />
      <p className="aviso">Dia escolhido: {formatarData(dia)}</p>
      <EstadoVazio
        icone={<Sparkles size={28} />}
        titulo="Nenhum hábito ainda"
        texto="Quando você criar suas metas e hábitos, eles aparecem aqui, agrupados por meta, prontos para marcar com um toque."
      />
      <Botao variante="destaque" largo disabled>
        <Smile size={20} /> Registrar emoção
      </Botao>
    </>
  );
}
