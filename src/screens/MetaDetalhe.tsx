import { Link, useParams } from 'react-router-dom';
import { Pencil, Plus, Repeat } from 'lucide-react';
import { BarraProgresso, Botao, Cabecalho, Cartao, Etiqueta } from '../components/base';
import { Contador, Voltar } from '../components/campos';
import { IconeMeta } from '../components/IconeMeta';
import { porcento, progressoGrande, progressoMenor, textoPrazo } from '../lib/calculos';
import { valorCor } from '../lib/cores';
import { salvarMetaMenor } from '../lib/store';
import { contexto, useBase } from '../lib/useProgresso';
import { descreverFrequencia } from './textos';

export function MetaDetalhe() {
  const { id } = useParams();
  const b = useBase();
  const g = b.grandes.find((x) => x.id === id);
  if (!g) return (<><Voltar para="/metas" /><Cartao><p>Meta não encontrada.</p></Cartao></>);

  const cAno = contexto(b, 'ano');
  const cSemana = contexto(b, 'semana');
  const menores = b.menores
    .filter((m) => m.metaGrandeId === g.id)
    .sort((a, b2) => (a.prazoTipo === 'mes' ? a.prazoValor : a.prazoValor * 3) - (b2.prazoTipo === 'mes' ? b2.prazoValor : b2.prazoValor * 3));
  const cor = valorCor(g.cor);
  const aqui = `/metas/${g.id}`;

  return (
    <>
      <div className="linha entre">
        <Voltar para="/metas" rotulo="Metas" />
        <Link to={`/metas/${g.id}/editar`} className="voltar"><Pencil size={16} /> Editar</Link>
      </div>
      <div className="linha" style={{ gap: 16 }}>
        <IconeMeta icone={g.icone} cor={g.cor} tamanho={64} />
        <Cabecalho titulo={g.nome} />
      </div>
      {g.motivo && <Cartao tom="manteiga"><p className="motivo">“{g.motivo}”</p></Cartao>}

      <Cartao>
        <div className="linha entre"><h3>Progresso</h3></div>
        <div className="linha entre pequeno texto-2"><span>Esta semana</span><span>{porcento(progressoGrande(g, b.menores, cSemana))}</span></div>
        <BarraProgresso valor={(progressoGrande(g, b.menores, cSemana) ?? 0) * 100} cor={cor} />
        <div className="linha entre pequeno texto-2"><span>2027</span><span>{porcento(progressoGrande(g, b.menores, cAno))}</span></div>
        <BarraProgresso valor={(progressoGrande(g, b.menores, cAno) ?? 0) * 100} cor={cor} />
      </Cartao>

      <h2>Metas menores</h2>
      {menores.length === 0 && <p className="texto-2">Divida esta meta em passos menores, com prazo de um mês ou de um trimestre de 2027.</p>}
      {menores.map((m) => {
        const habitos = b.habitos.filter((h) => h.metaMenorIds.includes(m.id));
        const p = progressoMenor(m, m.alvo ? cAno : cSemana);
        return (
          <Cartao key={m.id}>
            <div className="linha entre" style={{ alignItems: 'flex-start' }}>
              <div>
                <h3>{m.nome}</h3>
                <span className="pequeno texto-2">{textoPrazo(m)}{m.alvo ? ` · alvo ${m.alvo.toLocaleString('pt-BR')} ${m.unidade ?? ''}` : ''}</span>
              </div>
              <Link to={`/metas/menor/${m.id}`} className="voltar" aria-label="Editar meta menor"><Pencil size={16} /></Link>
            </div>
            <div className="linha entre pequeno texto-2">
              <span>{m.alvo ? 'Feito até agora' : 'Hábitos nesta semana'}</span>
              <span>{porcento(p)}</span>
            </div>
            <BarraProgresso valor={(p ?? 0) * 100} cor={cor} />
            {m.alvo ? (
              <Contador valor={m.valorAtual ?? 0} aoMudar={(v) => salvarMetaMenor({ ...m, valorAtual: v })} sufixo={m.unidade} />
            ) : null}
            {habitos.length > 0 && (
              <div className="opcoes">
                {habitos.map((h) => (
                  <Link key={h.id} to={`/metas/habito/${h.id}?voltar=${encodeURIComponent(aqui)}`}>
                    <Etiqueta><Repeat size={14} /> {h.nome} · {descreverFrequencia(h)}</Etiqueta>
                  </Link>
                ))}
              </div>
            )}
            <Link to={`/metas/habito/novo?menor=${m.id}&voltar=${encodeURIComponent(aqui)}`} style={{ display: 'contents' }}>
              <Botao pequeno variante="secundario"><Plus size={16} /> Hábito</Botao>
            </Link>
          </Cartao>
        );
      })}
      <Link to={`/metas/menor/nova?meta=${g.id}`} style={{ display: 'contents' }}>
        <Botao largo variante="principal"><Plus size={20} /> Nova meta menor</Botao>
      </Link>
    </>
  );
}
