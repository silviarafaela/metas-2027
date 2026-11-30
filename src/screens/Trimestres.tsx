import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarRange } from 'lucide-react';
import { BarraProgresso, Cabecalho, Cartao, EstadoVazio } from '../components/base';
import { Opcoes } from '../components/campos';
import { IconeMeta } from '../components/IconeMeta';
import { ANO_DO_APP, ordemPrazo, periodoTrimestre, porcento, progressoMenor, textoPrazo, trimestreDe } from '../lib/calculos';
import { valorCor } from '../lib/cores';
import { useBase } from '../lib/useProgresso';

const MESES_TRIMESTRE = ['janeiro a março', 'abril a junho', 'julho a setembro', 'outubro a dezembro'];

export function Trimestres() {
  const b = useBase();
  const [filtro, setFiltro] = useState('todas');

  const menores = b.menores
    .filter((m) => b.grandes.some((g) => g.id === m.metaGrandeId))
    .filter((m) => filtro === 'todas' || m.metaGrandeId === filtro);

  // Trimestre de agora (ou o 1º, se 2027 ainda não começou)
  const ano = b.hoje.getFullYear();
  const atual = ano < ANO_DO_APP ? 0 : ano > ANO_DO_APP ? 5 : Math.ceil((b.hoje.getMonth() + 1) / 3);

  if (b.menores.length === 0) {
    return (
      <>
        <Cabecalho sobre={String(ANO_DO_APP)} titulo="Trimestres" />
        <EstadoVazio
          icone={<CalendarRange size={28} />}
          titulo="Seu ano em 4 partes"
          texto="Quando você criar metas menores, elas aparecem aqui separadas pelo trimestre em que precisam ser cumpridas."
          acao={<Link to="/metas" className="botao secundario">Ir para Metas</Link>}
        />
      </>
    );
  }

  return (
    <>
      <Cabecalho sobre={String(ANO_DO_APP)} titulo="Trimestres" />
      <p className="texto-2">Suas metas menores organizadas pelo trimestre em que precisam ser cumpridas.</p>

      {b.grandes.length > 1 && (
        <Opcoes
          opcoes={[{ valor: 'todas', rotulo: 'Todas' }, ...b.grandes.map((g) => ({ valor: g.id, rotulo: g.nome, cor: valorCor(g.cor) }))]}
          selecionadas={[filtro]}
          aoAlternar={setFiltro}
        />
      )}

      {[1, 2, 3, 4].map((t) => {
        const { ini, fim } = periodoTrimestre(t);
        const c = { habitos: b.habitos, idx: b.idx, ini, fim, hoje: b.hoje };
        const doTri = menores.filter((m) => trimestreDe(m) === t).sort((x, y) => ordemPrazo(x) - ordemPrazo(y));
        const progressos = doTri.map((m) => progressoMenor(m, c)).filter((v): v is number => v !== null);
        const media = progressos.length ? progressos.reduce((s, v) => s + v, 0) / progressos.length : null;
        const status = t === atual ? 'Agora' : atual === 0 && t === 1 ? 'Próximo' : t < atual ? 'Encerrado' : '';

        return (
          <Cartao key={t} className={`trimestre ${t === atual || (atual === 0 && t === 1) ? 'trimestre-atual' : ''}`}>
            <div className="linha entre" style={{ alignItems: 'flex-start' }}>
              <div>
                <h2>{t}º trimestre</h2>
                <span className="pequeno texto-2">{MESES_TRIMESTRE[t - 1]}</span>
              </div>
              <div className="trimestre-lado">
                {status && <span className="etiqueta trimestre-status">{status}</span>}
                {doTri.length > 0 && <span className="numero-grande">{porcento(media)}</span>}
              </div>
            </div>

            {doTri.length === 0 ? (
              <p className="pequeno texto-2">Nenhuma meta menor neste trimestre.</p>
            ) : (
              <div className="lista-trimestre">
                {doTri.map((m) => {
                  const g = b.grandes.find((x) => x.id === m.metaGrandeId)!;
                  const p = progressoMenor(m, c);
                  return (
                    <Link key={m.id} to={`/metas/${g.id}`} className="item-trimestre">
                      <IconeMeta icone={g.icone} cor={g.cor} tamanho={36} />
                      <span className="item-trimestre-texto">
                        <span className="item-trimestre-nome">{m.nome}</span>
                        <span className="pequeno texto-2">
                          {g.nome} · {m.prazoTipo === 'mes' ? textoPrazo(m) : 'o trimestre todo'}
                        </span>
                        <BarraProgresso valor={(p ?? 0) * 100} cor={valorCor(g.cor)} />
                      </span>
                      <span className="pequeno texto-2 item-trimestre-pct">{porcento(p)}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </Cartao>
        );
      })}
    </>
  );
}
