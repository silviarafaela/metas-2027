import { Bell, Smile, Moon, KeyRound, LogOut, Cloud, Download, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Botao, Cabecalho, Cartao } from '../components/base';
import { exportarBackup, importarBackup } from '../lib/store';
import { chaveDia } from '../lib/datas';
import { supabaseConfigurado } from '../lib/supabase';

function Item({ icone, titulo, texto }: { icone: ReactNode; titulo: string; texto: string }) {
  return (
    <div className="lista-item">
      <span className="lista-icone">{icone}</span>
      <span className="lista-texto">{titulo}<span>{texto}</span></span>
    </div>
  );
}

async function baixar() {
  const texto = exportarBackup();
  const nome = `metas-2027-backup-${chaveDia(new Date())}.json`;
  const arquivo = new File([texto], nome, { type: 'application/json' });
  // No iPhone, abre a folha de compartilhar (dá para salvar em Arquivos).
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: 'Backup Metas 2027' });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(arquivo);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Ajustes() {
  const entrada = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState('');

  async function aoEscolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    if (!confirm('Importar este backup? Os dados atuais do app serão substituídos pelos do arquivo.')) return;
    setAviso(importarBackup(await arq.text()) ? 'Backup importado com sucesso.' : 'Não consegui ler este arquivo. Ele é um backup do Metas 2027?');
  }

  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <Cartao className="lista">
        <Item icone={<Bell size={20} />} titulo="Horário do lembrete" texto="Em breve" />
        <Item icone={<Smile size={20} />} titulo="Lista de emoções" texto="Em breve" />
        <Item icone={<Moon size={20} />} titulo="Meta de horas de sono" texto="Em breve" />
        <Item icone={<KeyRound size={20} />} titulo="Código do atalho do Saúde" texto="Em breve" />
        <Item icone={<LogOut size={20} />} titulo="Sair" texto="Em breve" />
      </Cartao>
      <Cartao>
        <h3>Backup</h3>
        <p className="texto-2 pequeno">Uma cópia de tudo (metas, hábitos e marcações) num arquivo. Guarde no app Arquivos ou no iCloud.</p>
        <Botao largo variante="secundario" onClick={baixar}><Download size={18} /> Exportar backup</Botao>
        <Botao largo variante="fantasma" onClick={() => entrada.current?.click()}><Upload size={18} /> Importar backup</Botao>
        <input ref={entrada} type="file" accept="application/json,.json" hidden onChange={aoEscolherArquivo} />
        {aviso && <p className="aviso">{aviso}</p>}
      </Cartao>
      <Cartao tom={supabaseConfigurado ? 'suave' : 'manteiga'}>
        <div className="linha"><Cloud size={20} /><h3>Conexão com o banco</h3></div>
        <p className="texto-2">
          {supabaseConfigurado
            ? 'Configurada. O app já sabe onde guardar seus dados.'
            : 'Ainda não configurada. Tudo bem por enquanto — faremos isso numa próxima parte.'}
        </p>
      </Cartao>
      <p className="aviso">Metas 2027 · versão {__VERSAO__}</p>
    </>
  );
}
