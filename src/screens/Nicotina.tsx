import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Cloud, Flame, Leaf, Lock, Trophy, Undo2 } from 'lucide-react';
import { BarraProgresso, Botao, Cabecalho, Cartao } from '../components/base';
import { AreaTexto, Campo, Contador } from '../components/campos';
import { limparNicotina, registrarNicotina, useDados } from '../lib/store';
import { chaveDia, dataPorExtenso, deChave, diaDaSemana, diasNoMes, formatarData, hoje as hojeF, mesmoDia, NOMES_DIAS, NOMES_MESES } from '../lib/datas';
import { CONQUISTAS, diasSemRegistro, mapaNicotina, proximaConquista, recordeLivre, sequenciaLivre, totalLivres } from '../lib/nicotina';

const VONTADES = ['nenhuma', 'pouca', 'alguma', 'média', 'forte', 'muito forte'];

export function Nicotina() {
  const dados = useDados();
  const hoje = hojeF();
  const m = useMemo(() => mapaNicotina(dados.nicotina ?? []), [dados.nicotina]);
  const [dia, setDia] = useState(hoje);
  const [mes, setMes] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));

  const seq = sequenciaLivre(m, hoje);
  const recorde = recordeLivre(m, hoje);
  const total = totalLivres(m);
  const prox = proximaConquista(seq);
  const anterior = [...CONQUISTAS].reverse().find((c) => c.dias <= seq)?.dias ?? 0;
  const faltando = diasSemRegistro(m, hoje);
  const primeiro = [...m.keys()].sort()[0];

  const chave = chaveDia(dia);
  const reg = m.get(chave);
  const ehHoje = mesmoDia(dia, hoje);

  // Campos opcionais do dia escolhido
  const [quantidade, setQuantidade] = useState(reg?.quantidade ?? 1);
  const [vontade, setVontade] = useState<number | undefined>(reg?.vontade);
  const [nota, setNota] = useState(reg?.nota ?? '');
  useEffect(() => {
    setQuantidade(reg?.quantidade ?? 1);
    setVontade(reg?.vontade);
    setNota(reg?.nota ?? '');
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps

  function registrar(fumou: boolean, extra: { quantidade?: number; vontade?: number; nota?: string } = {}) {
    registrarNicotina({
      dia: chave,
      fumou,
      quantidade: fumou ? (extra.quantidade ?? quantidade) : undefined,
      vontade: 'vontade' in extra ? extra.vontade : vontade,
      nota: ('nota' in extra ? extra.nota : nota)?.trim() || undefined,
    });
  }

  function escolherDia(d: Date) {
    if (d > hoje) return;
    setDia(d);
  }

  return (
    <>
      <Cabecalho sobre="Nicotine free" titulo="Sem nicotina" />

      {/* Placar */}
      <Cartao tom="suave" className="placar">
        <div className="placar-numero">
          <Flame size={28} />
          <span>{seq}</span>
        </div>
        <p className="placar-texto">{seq === 1 ? 'dia seguido sem fumar' : 'dias seguidos sem fumar'}</p>
        {prox && (
          <div className="placar-prox">
            <BarraProgresso valor={((seq - anterior) / (prox.dias - anterior)) * 100} />
            <span className="pequeno texto-2">
              {prox.dias - seq === 1 ? "Falta 1 dia" : `Faltam ${prox.dias - seq} dias`} para “{prox.nome}”
            </span>
          </div>
        )}
        <div className="placar-extras">
          <span><Trophy size={16} /> Recorde: <b>{recorde}</b></span>
          <span><Leaf size={16} /> Total livres: <b>{total}</b></span>
        </div>
      </Cartao>

      {faltando.length > 0 && (
        <Cartao tom="manteiga">
          <p className="pequeno">
            Faltou registrar {faltando.length === 1 ? 'um dia' : `${faltando.length}${faltando.length === 7 ? '+' : ''} dias`}. Dias sem registro quebram a sequência.
          </p>
          <div className="opcoes">
            {faltando.slice(0, 4).map((k) => (
              <button key={k} className="opcao" onClick={() => { const d = deChave(k); setDia(d); setMes(new Date(d.getFullYear(), d.getMonth(), 1)); }}>
                {formatarData(deChave(k)).slice(0, 5)}
              </button>
            ))}
          </div>
        </Cartao>
      )}

      {/* Registro do dia */}
      <Cartao>
        <div className="linha entre">
          <h3>{ehHoje ? 'Hoje' : dataPorExtenso(dia)}</h3>
          {!ehHoje && <Botao pequeno variante="fantasma" onClick={() => { setDia(hoje); setMes(new Date(hoje.getFullYear(), hoje.getMonth(), 1)); }}>Ir para hoje</Botao>}
        </div>
        <div className="nicotina-botoes">
          <button className={`nicotina-opcao livre ${reg && !reg.fumou ? 'ativa' : ''}`} onClick={() => registrar(false)}>
            <Leaf size={26} />
            Não fumei
          </button>
          <button className={`nicotina-opcao fumei ${reg?.fumou ? 'ativa' : ''}`} onClick={() => registrar(true)}>
            <Cloud size={26} />
            Fumei
          </button>
        </div>

        {reg && (
          <div className="formulario" style={{ gap: 16 }}>
            {reg.fumou && (
              <Campo rotulo="Quantas vezes?">
                <Contador valor={quantidade} min={1} max={99} aoMudar={(v) => { setQuantidade(v); registrar(true, { quantidade: v }); }} />
              </Campo>
            )}
            <Campo rotulo="Vontade de fumar hoje">
              <div className="opcoes">
                {VONTADES.map((v, i) => (
                  <button key={v} type="button" className={`opcao ${vontade === i ? 'ativa' : ''}`} onClick={() => { const nv = vontade === i ? undefined : i; setVontade(nv); registrar(reg.fumou, { vontade: nv }); }}>
                    {v}
                  </button>
                ))}
              </div>
            </Campo>
            <Campo rotulo="Anotação (opcional)" dica="Ex.: o que ajudou, o que deu vontade.">
              <AreaTexto value={nota} onChange={(e) => setNota(e.target.value)} onBlur={() => registrar(reg.fumou, { nota })} maxLength={300} />
            </Campo>
            <Botao pequeno variante="fantasma" onClick={() => limparNicotina(chave)}><Undo2 size={16} /> Apagar registro deste dia</Botao>
          </div>
        )}
        {reg?.fumou && (
          <p className="pequeno texto-2">Tudo bem. Um dia não apaga o caminho que você já fez. Amanhã a contagem recomeça. 💜</p>
        )}
      </Cartao>

      {/* Calendário */}
      <Cartao>
        <div className="linha entre">
          <button className="seta" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft size={20} /></button>
          <h3 style={{ textTransform: 'capitalize' }}>{NOMES_MESES[mes.getMonth()]} {mes.getFullYear()}</h3>
          <button className="seta" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight size={20} /></button>
        </div>
        <div className="calendario">
          {NOMES_DIAS.map((n) => <span key={n} className="cal-cab">{n}</span>)}
          {Array.from({ length: diaDaSemana(mes) }, (_, i) => <span key={`v${i}`} />)}
          {Array.from({ length: diasNoMes(mes.getFullYear(), mes.getMonth()) }, (_, i) => {
            const d = new Date(mes.getFullYear(), mes.getMonth(), i + 1);
            const r = m.get(chaveDia(d));
            const futuro = d > hoje;
            const antes = !primeiro || chaveDia(d) < primeiro;
            const cls = r ? (r.fumou ? 'fumei' : 'livre') : futuro ? 'futuro' : antes ? 'antes' : 'vazio';
            return (
              <button key={i} className={`cal-dia ${cls} ${mesmoDia(d, dia) ? 'sel' : ''} ${mesmoDia(d, hoje) ? 'hoje' : ''}`} disabled={futuro} onClick={() => escolherDia(d)}>
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="legenda">
          <span><i style={{ background: 'var(--lilas)' }} /> não fumei</span>
          <span><i style={{ background: 'var(--meta-pessego)' }} /> fumei</span>
          <span><i style={{ background: 'var(--cinza-claro)' }} /> sem registro</span>
        </div>
        <p className="pequeno texto-2">Toque num dia para registrar ou mudar.</p>
      </Cartao>

      {/* Conquistas */}
      <Cartao>
        <h3>Conquistas</h3>
        <div className="conquistas">
          {CONQUISTAS.map((c) => {
            const ok = recorde >= c.dias;
            return (
              <div key={c.dias} className={`conquista ${ok ? 'ok' : ''}`}>
                <span className="conquista-icone">{ok ? <Trophy size={18} /> : <Lock size={16} />}</span>
                <span>{c.nome}</span>
              </div>
            );
          })}
        </div>
      </Cartao>
    </>
  );
}
