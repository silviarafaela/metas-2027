import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Campo, Contador, Entrada, Interruptor, Opcoes, Voltar } from '../components/campos';
import { Botao, Cabecalho, Seletor } from '../components/base';
import { apagarHabito, ativos, salvarHabito, useDados } from '../lib/store';
import { valorCor } from '../lib/cores';
import { NOMES_DIAS, hojeChave } from '../lib/datas';
import type { Frequencia, Medida } from '../lib/tipos';

export function HabitoForm() {
  const { id } = useParams();
  const [busca] = useSearchParams();
  const nav = useNavigate();
  const dados = useDados();
  const existente = ativos(dados.habitos).find((h) => h.id === id);
  const grandes = ativos(dados.metasGrandes).sort((a, b) => a.ordem - b.ordem);
  const menores = ativos(dados.metasMenores);
  const voltarPara = busca.get('voltar') ?? '/';

  const inicial = busca.get('menor');
  const [nome, setNome] = useState(existente?.nome ?? '');
  const [ligadas, setLigadas] = useState<string[]>(existente?.metaMenorIds ?? (inicial ? [inicial] : []));
  const [freqTipo, setFreqTipo] = useState<Frequencia['tipo']>(existente?.frequencia.tipo ?? 'diario');
  const [dias, setDias] = useState<number[]>(existente?.frequencia.tipo === 'dias' ? existente.frequencia.dias : [0, 1, 2, 3, 4]);
  const [vezes, setVezes] = useState(existente?.frequencia.tipo === 'vezes' ? existente.frequencia.vezes : 3);
  const [medidaTipo, setMedidaTipo] = useState<Medida['tipo']>(existente?.medida.tipo ?? 'check');
  const [alvo, setAlvo] = useState(existente?.medida.tipo === 'numero' ? existente.medida.alvo : 8);
  const [unidade, setUnidade] = useState(existente?.medida.tipo === 'numero' ? existente.medida.unidade : 'copos');
  const [sono, setSono] = useState(!!existente?.sono);
  const [horasSono, setHorasSono] = useState(existente?.sono?.horas ?? 7);
  const [inicio, setInicio] = useState(existente?.inicio ?? hojeChave());

  const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);

  const valido = nome.trim() && (freqTipo !== 'dias' || dias.length > 0) && (medidaTipo !== 'numero' || alvo > 0) && inicio;

  function guardar() {
    if (!valido) return;
    const frequencia: Frequencia = freqTipo === 'diario' ? { tipo: 'diario' } : freqTipo === 'dias' ? { tipo: 'dias', dias: [...dias].sort() } : { tipo: 'vezes', vezes };
    const medida: Medida = medidaTipo === 'check' ? { tipo: 'check' } : { tipo: 'numero', alvo, unidade: unidade.trim() };
    salvarHabito({
      ...existente,
      id: existente?.id,
      nome: nome.trim(),
      metaMenorIds: ligadas,
      frequencia,
      medida,
      sono: sono ? { horas: horasSono } : undefined,
      inicio,
      recorde: existente?.recorde ?? 0,
    });
    nav(voltarPara, { replace: true });
  }

  function excluir() {
    if (existente && confirm(`Apagar o hábito "${existente.nome}" e todas as marcações dele?`)) {
      apagarHabito(existente.id);
      nav(voltarPara, { replace: true });
    }
  }

  return (
    <>
      <Voltar para={voltarPara} />
      <Cabecalho titulo={existente ? 'Editar hábito' : 'Novo hábito'} />
      <div className="formulario">
        <Campo rotulo="Nome">
          <Entrada value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Beber água" maxLength={60} />
        </Campo>

        <Campo rotulo="Ajuda em quais metas menores?" dica={menores.length ? 'Pode escolher mais de uma.' : 'Você ainda não tem metas menores. Pode criar o hábito assim mesmo.'}>
          {grandes.map((g) => {
            const dela = menores.filter((m) => m.metaGrandeId === g.id);
            if (!dela.length) return null;
            return (
              <div key={g.id} className="formulario" style={{ gap: 8 }}>
                <span className="grupo-rotulo">{g.nome}</span>
                <Opcoes opcoes={dela.map((m) => ({ valor: m.id, rotulo: m.nome, cor: valorCor(g.cor) }))} selecionadas={ligadas} aoAlternar={(v) => setLigadas(alternar(ligadas, v))} />
              </div>
            );
          })}
        </Campo>

        <Campo rotulo="Com que frequência?">
          <Seletor
            valor={freqTipo}
            aoMudar={setFreqTipo}
            opcoes={[{ valor: 'diario', rotulo: 'Todo dia' }, { valor: 'dias', rotulo: 'Alguns dias' }, { valor: 'vezes', rotulo: 'Por semana' }]}
          />
          {freqTipo === 'dias' && (
            <Opcoes opcoes={NOMES_DIAS.map((d, i) => ({ valor: i, rotulo: d }))} selecionadas={dias} aoAlternar={(v) => setDias(alternar(dias, v))} />
          )}
          {freqTipo === 'vezes' && <Contador valor={vezes} aoMudar={setVezes} min={1} max={7} sufixo={vezes === 1 ? 'vez' : 'vezes'} />}
        </Campo>

        <Campo rotulo="Como marcar?">
          <Seletor valor={medidaTipo} aoMudar={setMedidaTipo} opcoes={[{ valor: 'check', rotulo: 'Feito / não feito' }, { valor: 'numero', rotulo: 'Com número' }]} />
          {medidaTipo === 'numero' && (
            <div className="linha" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <Contador valor={alvo} aoMudar={setAlvo} min={1} />
              <Entrada style={{ flex: 1, minWidth: 120 }} value={unidade} onChange={(e) => setUnidade(e.target.value)} placeholder="unidade (ex.: copos)" maxLength={20} />
            </div>
          )}
        </Campo>

        <Interruptor rotulo="Ligado ao sono (marcar sozinho)" ligado={sono} aoMudar={setSono} />
        {sono && (
          <Campo rotulo="Conta como feito quando eu dormir pelo menos" dica="A marcação automática começa quando o sono do app Saúde estiver conectado.">
            <Contador valor={horasSono} aoMudar={setHorasSono} min={1} max={14} passo={0.5} sufixo="h" />
          </Campo>
        )}

        <Campo rotulo="Começa em" dica="Dias antes desta data não contam.">
          <Entrada type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </Campo>

        <div className="acoes-form">
          <Botao largo onClick={guardar} disabled={!valido}>Salvar</Botao>
          {existente && <Botao largo variante="fantasma" className="perigo" onClick={excluir}>Apagar hábito</Botao>}
        </div>
      </div>
    </>
  );
}
