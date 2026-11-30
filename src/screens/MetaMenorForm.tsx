import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Campo, Contador, Entrada, Interruptor, Opcoes, Voltar } from '../components/campos';
import { Botao, Cabecalho, Cartao, Seletor } from '../components/base';
import { apagarMetaMenor, ativos, salvarMetaMenor, useDados } from '../lib/store';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function MetaMenorForm() {
  const { id } = useParams();
  const [busca] = useSearchParams();
  const nav = useNavigate();
  const dados = useDados();
  const existente = ativos(dados.metasMenores).find((m) => m.id === id);
  const metaGrandeId = existente?.metaGrandeId ?? busca.get('meta') ?? '';
  const grande = ativos(dados.metasGrandes).find((g) => g.id === metaGrandeId);

  const [nome, setNome] = useState(existente?.nome ?? '');
  const [prazoTipo, setPrazoTipo] = useState<'mes' | 'trimestre'>(existente?.prazoTipo ?? 'mes');
  const [prazoValor, setPrazoValor] = useState(existente?.prazoValor ?? 1);
  const [temAlvo, setTemAlvo] = useState(!!existente?.alvo);
  const [alvo, setAlvo] = useState(existente?.alvo ?? 10);
  const [unidade, setUnidade] = useState(existente?.unidade ?? '');
  const [valorAtual, setValorAtual] = useState(existente?.valorAtual ?? 0);

  if (!grande) {
    return (<><Voltar para="/metas" /><Cartao><p>Meta grande não encontrada.</p></Cartao></>);
  }

  function guardar() {
    if (!nome.trim() || !grande) return;
    salvarMetaMenor({
      ...existente,
      id: existente?.id,
      metaGrandeId: grande.id,
      nome: nome.trim(),
      prazoTipo,
      prazoValor,
      alvo: temAlvo ? alvo : undefined,
      unidade: temAlvo ? unidade.trim() : undefined,
      valorAtual: temAlvo ? valorAtual : undefined,
    });
    nav(`/metas/${grande.id}`, { replace: true });
  }

  function excluir() {
    if (existente && grande && confirm(`Apagar a meta menor "${existente.nome}"? Os hábitos ligados continuam existindo.`)) {
      apagarMetaMenor(existente.id);
      nav(`/metas/${grande.id}`, { replace: true });
    }
  }

  return (
    <>
      <Voltar para={`/metas/${grande.id}`} rotulo={grande.nome} />
      <Cabecalho titulo={existente ? 'Editar meta menor' : 'Nova meta menor'} />
      <div className="formulario">
        <Campo rotulo="Nome">
          <Entrada value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Correr 5 km" maxLength={60} />
        </Campo>
        <Campo rotulo="Prazo em 2027">
          <Seletor
            valor={prazoTipo}
            aoMudar={(v) => { setPrazoTipo(v); setPrazoValor(1); }}
            opcoes={[{ valor: 'mes', rotulo: 'Por mês' }, { valor: 'trimestre', rotulo: 'Por trimestre' }]}
          />
          {prazoTipo === 'mes' ? (
            <Opcoes opcoes={MESES.map((m, i) => ({ valor: i + 1, rotulo: m }))} selecionadas={[prazoValor]} aoAlternar={setPrazoValor} />
          ) : (
            <Opcoes opcoes={[1, 2, 3, 4].map((t) => ({ valor: t, rotulo: `${t}º trimestre` }))} selecionadas={[prazoValor]} aoAlternar={setPrazoValor} />
          )}
        </Campo>
        <Interruptor rotulo="Tem um número como alvo?" ligado={temAlvo} aoMudar={setTemAlvo} />
        {temAlvo && (
          <>
            <Campo rotulo="Alvo">
              <Entrada type="number" inputMode="decimal" value={alvo} min={1} onChange={(e) => setAlvo(Number(e.target.value) || 0)} />
            </Campo>
            <Campo rotulo="Unidade" dica="Ex.: livros, km, reais">
              <Entrada value={unidade} onChange={(e) => setUnidade(e.target.value)} maxLength={20} />
            </Campo>
            <Campo rotulo="Quanto já fiz">
              <Contador valor={valorAtual} aoMudar={setValorAtual} sufixo={unidade} />
            </Campo>
          </>
        )}
        <div className="acoes-form">
          <Botao largo onClick={guardar} disabled={!nome.trim()}>Salvar</Botao>
          {existente && <Botao largo variante="fantasma" className="perigo" onClick={excluir}>Apagar meta menor</Botao>}
        </div>
      </div>
    </>
  );
}
