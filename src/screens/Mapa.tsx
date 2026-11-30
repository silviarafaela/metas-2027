import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Network, Repeat } from 'lucide-react';
import { Cabecalho, Cartao, EstadoVazio } from '../components/base';
import { IconeMeta } from '../components/IconeMeta';
import { textoPrazo } from '../lib/calculos';
import { useBase } from '../lib/useProgresso';
import { descreverFrequencia } from './textos';

export function Mapa() {
  const b = useBase();
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const alternar = (id: string) => setAbertos((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const semMeta = b.habitos.filter((h) => !h.metaMenorIds.some((id) => b.menores.some((m) => m.id === id)));

  if (b.grandes.length === 0 && b.habitos.length === 0) {
    return (<><Cabecalho titulo="Mapa" /><EstadoVazio icone={<Network size={28} />} titulo="Seu mapa de 2027" texto="Quando você criar metas, aqui aparece a árvore: meta grande → metas menores → hábitos." /></>);
  }

  const Seta = ({ aberto }: { aberto: boolean }) => (aberto ? <ChevronDown size={18} /> : <ChevronRight size={18} />);

  return (
    <>
      <Cabecalho titulo="Mapa" />
      <div className="linha" style={{ gap: 8 }}>
        <button className="botao pequeno secundario" onClick={() => setAbertos(new Set([...b.grandes.map((g) => g.id), ...b.menores.map((m) => m.id)]))}>Abrir tudo</button>
        <button className="botao pequeno fantasma" onClick={() => setAbertos(new Set())}>Fechar tudo</button>
      </div>
      {b.grandes.map((g) => {
        const menores = b.menores.filter((m) => m.metaGrandeId === g.id);
        const aberto = abertos.has(g.id);
        return (
          <Cartao key={g.id} className="arvore">
            <button className="no" onClick={() => alternar(g.id)} aria-expanded={aberto}>
              <Seta aberto={aberto} />
              <IconeMeta icone={g.icone} cor={g.cor} tamanho={32} />
              <strong>{g.nome}</strong>
              <span className="texto-2 pequeno">{menores.length}</span>
            </button>
            {aberto && (
              <div className="galhos">
                {menores.length === 0 && <Link to={`/metas/${g.id}`} className="pequeno texto-2 folha">Nenhuma meta menor — toque para criar</Link>}
                {menores.map((m) => {
                  const habitos = b.habitos.filter((h) => h.metaMenorIds.includes(m.id));
                  const am = abertos.has(m.id);
                  return (
                    <div key={m.id}>
                      <button className="no" onClick={() => alternar(m.id)} aria-expanded={am}>
                        <Seta aberto={am} />
                        <span>{m.nome}</span>
                        <span className="texto-2 pequeno">{textoPrazo(m)}</span>
                      </button>
                      {am && (
                        <div className="galhos">
                          {habitos.length === 0 && <span className="pequeno texto-2 folha">Sem hábitos</span>}
                          {habitos.map((h) => (
                            <Link key={h.id} to={`/metas/habito/${h.id}?voltar=%2Fmapa`} className="folha">
                              <Repeat size={14} /> {h.nome} <span className="texto-2 pequeno">· {descreverFrequencia(h)}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Cartao>
        );
      })}
      {semMeta.length > 0 && (
        <Cartao className="arvore">
          <strong>Hábitos sem meta</strong>
          <div className="galhos">
            {semMeta.map((h) => (
              <Link key={h.id} to={`/metas/habito/${h.id}?voltar=%2Fmapa`} className="folha"><Repeat size={14} /> {h.nome}</Link>
            ))}
          </div>
        </Cartao>
      )}
    </>
  );
}
