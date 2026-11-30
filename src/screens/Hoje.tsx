import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flame, Minus, Moon, Plus, Smile, Sparkles, Trophy } from 'lucide-react';
import { Botao, Cabecalho, EstadoVazio } from '../components/base';
import { FaixaSemana } from '../components/FaixaSemana';
import { CartaoNicotina } from '../components/CartaoNicotina';
import { IconeMeta } from '../components/IconeMeta';
import { dataPorExtenso, chaveDia, formatarData, hoje as hojeF, mesmoDia } from '../lib/datas';
import { aparece, cumprimento, feitosNestaSemana, sequencia, valorNoDia } from '../lib/calculos';
import { marcar } from '../lib/store';
import { valorCor } from '../lib/cores';
import { useBase } from '../lib/useProgresso';
import type { Habito, MetaGrande } from '../lib/tipos';

export function Hoje() {
  const b = useBase();
  const [dia, setDia] = useState(hojeF());
  const ehHoje = mesmoDia(dia, b.hoje);
  const futuro = dia > b.hoje;

  const doDia = b.habitos.filter((h) => aparece(h, dia));

  // Agrupa por meta grande (pela primeira meta menor ligada).
  const grupos = new Map<string, { meta?: MetaGrande; habitos: Habito[] }>();
  for (const h of doDia) {
    const menor = b.menores.find((m) => h.metaMenorIds.includes(m.id));
    const meta = menor ? b.grandes.find((g) => g.id === menor.metaGrandeId) : undefined;
    const chave = meta?.id ?? 'sem';
    if (!grupos.has(chave)) grupos.set(chave, { meta, habitos: [] });
    grupos.get(chave)!.habitos.push(h);
  }
  const ordenados = [...grupos.values()].sort((a, c) => (a.meta?.ordem ?? 99) - (c.meta?.ordem ?? 99));
  const feitos = doDia.filter((h) => cumprimento(h, valorNoDia(h, b.idx, dia)) >= 1).length;

  return (
    <>
      <Cabecalho sobre={dataPorExtenso(b.hoje)} titulo="Hoje" />
      <FaixaSemana selecionado={dia} aoEscolher={setDia} />
      <div className="linha entre">
        <span className="pequeno texto-2">
          {ehHoje ? 'Hoje' : formatarData(dia)}
          {doDia.length > 0 && ` · ${feitos} de ${doDia.length} feitos`}
        </span>
        {!ehHoje && <Botao pequeno variante="fantasma" onClick={() => setDia(hojeF())}>Voltar para hoje</Botao>}
      </div>

      <CartaoNicotina />

      {b.habitos.length === 0 ? (
        <EstadoVazio
          icone={<Sparkles size={28} />}
          titulo="Nenhum hábito ainda"
          texto="Crie uma meta em Metas, depois uma meta menor e os hábitos dela. Eles aparecem aqui para marcar com um toque."
          acao={<Link to="/metas/habito/novo"><Botao variante="secundario"><Plus size={18} /> Criar hábito</Botao></Link>}
        />
      ) : doDia.length === 0 ? (
        <p className="aviso">Nenhum hábito programado para este dia.</p>
      ) : (
        ordenados.map((grupo) => (
          <section key={grupo.meta?.id ?? 'sem'} className="grupo-hoje">
            <div className="linha">
              {grupo.meta && <IconeMeta icone={grupo.meta.icone} cor={grupo.meta.cor} tamanho={28} />}
              <h3>{grupo.meta?.nome ?? 'Sem meta'}</h3>
            </div>
            <div className="cartao lista">
              {grupo.habitos.map((h) => (
                <LinhaHabito key={h.id} h={h} dia={dia} futuro={futuro} cor={grupo.meta ? valorCor(grupo.meta.cor) : undefined} b={b} />
              ))}
            </div>
          </section>
        ))
      )}

      <Botao variante="destaque" largo disabled>
        <Smile size={20} /> Registrar emoção (em breve)
      </Botao>
    </>
  );
}

function LinhaHabito({ h, dia, futuro, cor, b }: { h: Habito; dia: Date; futuro: boolean; cor?: string; b: ReturnType<typeof useBase> }) {
  const valor = valorNoDia(h, b.idx, dia);
  const c = cumprimento(h, valor);
  const feito = c >= 1;
  const seq = sequencia(h, b.idx, b.hoje);
  const chave = chaveDia(dia);

  function tocar() {
    if (futuro) return;
    if (h.medida.tipo === 'check') marcar(h, chave, feito ? 0 : 1);
    else marcar(h, chave, valor + 1);
  }

  let detalhe = '';
  if (h.medida.tipo === 'numero') detalhe = `${valor} de ${h.medida.alvo} ${h.medida.unidade}`;
  if (h.frequencia.tipo === 'vezes') {
    const n = feitosNestaSemana(h, b.idx, dia);
    detalhe = [detalhe, `${n} de ${h.frequencia.vezes} na semana`].filter(Boolean).join(' · ');
  }

  return (
    <div className={`habito ${feito ? 'feito' : ''}`}>
      <button
        className="habito-toque"
        onClick={tocar}
        disabled={futuro}
        aria-label={`${h.nome}: ${feito ? 'feito' : 'não feito'}`}
      >
        <span
          className="marcador"
          style={{
            background: feito ? cor ?? 'var(--lilas)' : c > 0 ? 'var(--manteiga)' : undefined,
            borderColor: feito ? cor ?? 'var(--lilas)' : undefined,
          }}
        >
          {feito ? <Check size={20} strokeWidth={2.6} /> : h.medida.tipo === 'numero' && valor > 0 ? <b>{valor}</b> : null}
        </span>
        <span className="habito-texto">
          <span className="habito-nome">{h.nome}</span>
          <span className="habito-info">
            {detalhe && <span>{detalhe}</span>}
            <span title="Sequência"><Flame size={13} /> {seq.atual} {seq.unidade === 'dia' ? (seq.atual === 1 ? 'dia' : 'dias') : seq.atual === 1 ? 'semana' : 'semanas'}</span>
            {Math.max(h.recorde, seq.atual) > 0 && <span title="Recorde"><Trophy size={13} /> recorde {Math.max(h.recorde, seq.atual)}</span>}
            {h.sono && <span><Moon size={13} /> sono</span>}
          </span>
        </span>
      </button>
      {h.medida.tipo === 'numero' && valor > 0 && !futuro && (
        <button className="menos" onClick={() => marcar(h, chave, valor - 1)} aria-label="Diminuir"><Minus size={16} /></button>
      )}
    </div>
  );
}
