import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AreaTexto, Campo, Entrada, Voltar } from '../components/campos';
import { Botao, Cabecalho, Cartao } from '../components/base';
import { CORES_METAS, type CorMeta } from '../lib/cores';
import { ICONES } from '../lib/icones';
import { LIMITE_METAS, apagarMetaGrande, ativos, salvarMetaGrande, useDados } from '../lib/store';

export function MetaForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const dados = useDados();
  const metas = ativos(dados.metasGrandes);
  const existente = metas.find((m) => m.id === id);

  const [nome, setNome] = useState(existente?.nome ?? '');
  const [motivo, setMotivo] = useState(existente?.motivo ?? '');
  const [cor, setCor] = useState<CorMeta>(existente?.cor ?? CORES_METAS[metas.length % 8].id);
  const [icone, setIcone] = useState(existente?.icone ?? 'estrela');

  if (!existente && metas.length >= LIMITE_METAS) {
    return (
      <>
        <Voltar para="/metas" />
        <Cartao><p>Você já tem {LIMITE_METAS} metas grandes, que é o máximo. Apague uma para criar outra.</p></Cartao>
      </>
    );
  }

  function guardar() {
    if (!nome.trim()) return;
    const salvo = salvarMetaGrande({
      ...existente,
      id: existente?.id,
      nome: nome.trim(),
      motivo: motivo.trim(),
      cor,
      icone,
      ordem: existente?.ordem ?? metas.length,
    });
    nav(`/metas/${salvo.id}`, { replace: true });
  }

  function excluir() {
    if (existente && confirm(`Apagar a meta "${existente.nome}" e as metas menores dela? Os hábitos continuam existindo.`)) {
      apagarMetaGrande(existente.id);
      nav('/metas', { replace: true });
    }
  }

  return (
    <>
      <Voltar para={existente ? `/metas/${existente.id}` : '/metas'} />
      <Cabecalho titulo={existente ? 'Editar meta' : 'Nova meta grande'} />
      <div className="formulario">
        <Campo rotulo="Nome">
          <Entrada value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Ter mais saúde" maxLength={60} />
        </Campo>
        <Campo rotulo="Por que essa meta importa para mim?" dica="Uma frase curta para lembrar o seu motivo.">
          <AreaTexto value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: Quero ter energia para brincar com meus sobrinhos" maxLength={200} />
        </Campo>
        <Campo rotulo="Cor">
          <div className="paleta">
            {CORES_METAS.map((c) => (
              <button key={c.id} type="button" aria-label={c.nome} className={`escolha-cor ${cor === c.id ? 'ativa' : ''}`} style={{ background: c.valor }} onClick={() => setCor(c.id)} />
            ))}
          </div>
        </Campo>
        <Campo rotulo="Ícone">
          <div className="grade-icones">
            {Object.entries(ICONES).map(([n, Ic]) => (
              <button key={n} type="button" aria-label={`Ícone ${n}`} className={icone === n ? 'ativa' : ''} style={icone === n ? { background: CORES_METAS.find((c) => c.id === cor)?.valor } : undefined} onClick={() => setIcone(n)}>
                <Ic size={22} strokeWidth={1.8} />
              </button>
            ))}
          </div>
        </Campo>
        <div className="acoes-form">
          <Botao largo onClick={guardar} disabled={!nome.trim()}>Salvar</Botao>
          {existente && <Botao largo variante="fantasma" className="perigo" onClick={excluir}>Apagar meta</Botao>}
        </div>
      </div>
    </>
  );
}
