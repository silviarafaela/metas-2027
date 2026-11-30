import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarraProgresso, Cabecalho, Cartao, EstadoVazio, Seletor } from '../components/base';
import { Opcoes } from '../components/campos';
import { IconeMeta } from '../components/IconeMeta';
import { ANO_DO_APP, aparece, cumprimento, porcento, progressoGrande, progressoMenor, valorNoDia, type TipoPeriodo } from '../lib/calculos';
import { valorCor } from '../lib/cores';
import { diasNoMes } from '../lib/datas';
import { contexto, useBase } from '../lib/useProgresso';
import type { Habito } from '../lib/tipos';

const LETRAS_MESES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export function Progresso() {
  const b = useBase();
  const [tipo, setTipo] = useState<TipoPeriodo>('semana');
  const [habitoId, setHabitoId] = useState<string | undefined>(undefined);
  const c = contexto(b, tipo);
  const habito = b.habitos.find((h) => h.id === habitoId) ?? b.habitos[0];
  const antesDoAno = b.hoje.getFullYear() < ANO_DO_APP;
  const anoGrade = antesDoAno ? b.hoje.getFullYear() : ANO_DO_APP;

  return (
    <>
      <Cabecalho titulo="Progresso" />
      <Seletor valor={tipo} aoMudar={setTipo} opcoes={[{ valor: 'semana', rotulo: 'Semana' }, { valor: 'mes', rotulo: 'Mês' }, { valor: 'ano', rotulo: 'Ano' }]} />

      {b.grandes.length === 0 && (
        <EstadoVazio icone={<BarChart3 size={28} />} titulo="Nada para medir ainda" texto="Crie metas e hábitos e marque alguns dias. A porcentagem de cada meta aparece aqui." />
      )}
      {tipo === 'ano' && antesDoAno && b.grandes.length > 0 && (
        <p className="aviso">O ano de {ANO_DO_APP} ainda não começou, então as porcentagens do ano aparecem como “—”.</p>
      )}

      {b.grandes.map((g) => {
        const p = progressoGrande(g, b.menores, c);
        const menores = b.menores.filter((m) => m.metaGrandeId === g.id);
        return (
          <Cartao key={g.id}>
            <div className="linha">
              <IconeMeta icone={g.icone} cor={g.cor} tamanho={40} />
              <h3 style={{ flex: 1 }}>{g.nome}</h3>
              <span className="numero-grande">{porcento(p)}</span>
            </div>
            <BarraProgresso valor={(p ?? 0) * 100} cor={valorCor(g.cor)} />
            {menores.map((m) => (
              <div key={m.id} className="linha entre pequeno">
                <span>{m.nome}</span>
                <span className="texto-2">{porcento(progressoMenor(m, c))}</span>
              </div>
            ))}
          </Cartao>
        );
      })}

      {b.habitos.length > 0 && habito && (
        <Cartao>
          <h3>Grade do ano {anoGrade}</h3>
          {antesDoAno && <p className="pequeno texto-2">Prévia com {anoGrade}. Em 01/01/{ANO_DO_APP} a grade passa a mostrar {ANO_DO_APP}.</p>}
          <Opcoes opcoes={b.habitos.map((h) => ({ valor: h.id, rotulo: h.nome }))} selecionadas={[habito.id]} aoAlternar={setHabitoId} />
          <GradeAno h={habito} ano={anoGrade} b={b} />
          <div className="legenda">
            <span><i style={{ background: 'var(--lilas)' }} /> cumprido</span>
            <span><i style={{ background: 'var(--manteiga)' }} /> parcial</span>
            <span><i style={{ background: 'var(--cinza-claro)' }} /> não</span>
          </div>
        </Cartao>
      )}
    </>
  );
}

function GradeAno({ h, ano, b }: { h: Habito; ano: number; b: ReturnType<typeof useBase> }) {
  const celulas = [];
  celulas.push(<span key="v" />);
  LETRAS_MESES.forEach((l, i) => celulas.push(<span key={`m${i}`} className="grade-rotulo">{l}</span>));
  for (let dia = 1; dia <= 31; dia++) {
    celulas.push(<span key={`d${dia}`} className="grade-rotulo">{dia % 5 === 0 || dia === 1 ? dia : ''}</span>);
    for (let mes = 0; mes < 12; mes++) {
      if (dia > diasNoMes(ano, mes)) { celulas.push(<span key={`${mes}-${dia}`} />); continue; }
      const d = new Date(ano, mes, dia);
      let classe = 'fora';
      if (d <= b.hoje && aparece(h, d)) {
        const c = cumprimento(h, valorNoDia(h, b.idx, d));
        classe = c >= 1 ? 'cumprido' : c > 0 ? 'parcial' : h.frequencia.tipo === 'vezes' ? 'fora' : 'nao';
      }
      celulas.push(<span key={`${mes}-${dia}`} className={`grade-cel ${classe}`} title={`${dia}/${mes + 1}`} />);
    }
  }
  return <div className="grade-ano">{celulas}</div>;
}
