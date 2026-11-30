import { Link } from 'react-router-dom';
import { CalendarRange, Plus, Target } from 'lucide-react';
import { BarraProgresso, Botao, Cabecalho, EstadoVazio } from '../components/base';
import { IconeMeta } from '../components/IconeMeta';
import { LIMITE_METAS } from '../lib/store';
import { ANO_DO_APP, porcento, progressoGrande } from '../lib/calculos';
import { valorCor } from '../lib/cores';
import { contexto, useBase } from '../lib/useProgresso';

export function Metas() {
  const b = useBase();
  const cAno = contexto(b, 'ano');
  const cSemana = contexto(b, 'semana');
  const antesDoAno = b.hoje < new Date(ANO_DO_APP, 0, 1);

  return (
    <>
      <Cabecalho sobre={`${b.grandes.length} de ${LIMITE_METAS} metas`} titulo="Metas" />
      {b.grandes.length === 0 && (
        <EstadoVazio
          icone={<Target size={28} />}
          titulo="Suas metas grandes de 2027"
          texto="Comece pelo que você mais quer viver em 2027. Depois você divide cada meta em metas menores e hábitos."
        />
      )}
      {b.grandes.map((g) => {
        const ano = progressoGrande(g, b.menores, cAno);
        const semana = progressoGrande(g, b.menores, cSemana);
        const qtd = b.menores.filter((m) => m.metaGrandeId === g.id).length;
        return (
          <Link key={g.id} to={`/metas/${g.id}`} className="cartao cartao-meta">
            <div className="linha">
              <IconeMeta icone={g.icone} cor={g.cor} tamanho={56} />
              <div className="cartao-meta-texto">
                <h2>{g.nome}</h2>
                {g.motivo && <p className="texto-2 pequeno">{g.motivo}</p>}
              </div>
            </div>
            <BarraProgresso valor={(ano ?? 0) * 100} cor={valorCor(g.cor)} />
            <div className="linha entre pequeno texto-2">
              <span>{qtd} {qtd === 1 ? 'meta menor' : 'metas menores'}</span>
              <span>
                {antesDoAno ? `Esta semana: ${porcento(semana)}` : `2027: ${porcento(ano)}`}
              </span>
            </div>
          </Link>
        );
      })}
      {antesDoAno && b.grandes.length > 0 && (
        <p className="aviso">A barra do ano começa a encher em 01/01/{ANO_DO_APP}. Até lá, mostro o progresso da semana.</p>
      )}
      {b.menores.length > 0 && (
        <Link to="/trimestres" style={{ display: 'contents' }}>
          <Botao largo variante="destaque"><CalendarRange size={20} /> Ver por trimestre</Botao>
        </Link>
      )}
      {b.grandes.length < LIMITE_METAS && (
        <Link to="/metas/nova" style={{ display: 'contents' }}>
          <Botao largo variante={b.grandes.length ? 'secundario' : 'principal'}><Plus size={20} /> Nova meta grande</Botao>
        </Link>
      )}
    </>
  );
}
