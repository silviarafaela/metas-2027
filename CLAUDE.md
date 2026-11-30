# Metas 2027 — instruções para o Claude

## Regra principal
**Sempre responder em português simples. A usuária não programa.**
Explique o que foi feito sem jargão (ou explique o jargão quando for inevitável) e, ao final de cada parte, diga exatamente o que ela deve testar, passo a passo.

## Como o projeto está organizado
- React + Vite + TypeScript, PWA (vite-plugin-pwa). Publicado em `/metas-2027/` no GitHub Pages.
- Rotas com `HashRouter` (endereços `#/metas`), para o GitHub Pages não dar erro ao recarregar.
- `src/styles/tokens.css`: todas as cores, fontes, raios e espaços. Use sempre esses tokens.
- `src/components/base.tsx`: componentes base (Cabecalho, Cartao, Botao, Seletor, Etiqueta, BarraProgresso, EstadoVazio).
- `src/components/Navegacao.tsx`: barra de abas (iPhone) e barra lateral (iPad, a partir de 768 px).
- `src/screens/`: uma tela por arquivo.
- `src/lib/datas.ts`: datas dd/mm/aaaa, semana começando na segunda.
- `src/lib/supabase.ts`: conexão com o Supabase (fica `null` se as variáveis não existirem).
- `src/lib/tipos.ts`: formato dos dados (MetaGrande, MetaMenor, Habito, Registro). Todo item tem `id`, `criadoEm`, `atualizadoEm` e `apagado` (apagar = marcar), pensando na sincronização.
- `src/lib/store.ts`: dados guardados no aparelho (localStorage, chave `metas2027:dados:v1`), funções de salvar/apagar/marcar e backup.
- `src/lib/calculos.ts`: regras de sequência, recorde e progresso. Hoje só conta no progresso se já tiver algo marcado; número com alvo vale parcial; "X por semana" vale feitos/X por semana.
- `src/screens/Trimestres.tsx` (rota `/trimestres`, em Mais e na barra lateral): metas menores agrupadas pelo trimestre de 2027 em que precisam ser cumpridas (prazo por mês entra no trimestre do mês), com filtro por meta grande e progresso de cada trimestre.
- `src/screens/Nicotina.tsx` (rota `/nicotina`, em Mais e na barra lateral) + `src/lib/nicotina.ts` + `src/components/CartaoNicotina.tsx` (cartão na tela Hoje): registro diário "não fumei / fumei" (coleção `nicotina`, id = dia), com vontade 0–5, quantidade e anotação opcionais. Sequência = dias seguidos sem fumar; hoje sem registro não quebra; dia passado sem registro quebra (o app avisa quais faltam). Recorde, total e conquistas (1, 3, 7, 14, 21, 30, 60, 90, 180, 365 dias).
- `src/lib/useProgresso.ts`: junta dados e índice de marcações para as telas.
- Rotas de formulário ficam sob `/metas/...` (`/metas/nova`, `/metas/:id`, `/metas/menor/...`, `/metas/habito/...`, com `?voltar=` para saber para onde voltar).
- `.github/workflows/deploy.yml`: publica a cada push na `main`, usando as variáveis do repositório `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (`vars.*`).
- Fontes Fraunces e Nunito ficam dentro do app (`src/styles/fontes.css`) para funcionar offline.
- Estado das partes: Parte 1 (estrutura, visual, PWA, publicação) e Parte 2 (metas, metas menores, hábitos, check-in, sequência, progresso, grade do ano, mapa, backup) prontas, mais as páginas Trimestres e Sem nicotina. Faltam: bem-estar (emoções, estresse, sono), Supabase (login e sincronização), atalho do Saúde, lembretes, padrões.
- Comandos: `npm run dev` (testar), `npm run build` (gerar versão final).

---

# ESPECIFICAÇÃO

## Visão
App gratuito, só para mim, no Safari do iPhone e iPad instalado na tela inicial. Português do Brasil, datas dd/mm/aaaa, semana começa na segunda. Só tema claro.

## Estrutura
Meta grande de 2027 (até 15; nome, cor, ícone, frase de motivo) → Metas menores (prazo por mês OU por trimestre, escolhido na criação; alvo numérico opcional) → Hábitos (ligados a uma ou mais metas menores).

## Hábitos
Frequência todo dia, dias da semana escolhidos, ou X vezes por semana. Tipo "feito/não feito" ou número com alvo diário (ex.: 8 copos). Check-in com um toque; dá para marcar dias anteriores. Um hábito pode ser ligado ao sono (ex.: "Dormir 7 h") e ser marcado sozinho.

## Sequência
Dias programados seguidos cumpridos (dias fora da programação não quebram); para X vezes por semana, semanas seguidas. Hoje só quebra depois que o dia termina. Guardar recorde.

## Progresso (semana atual, mês atual, ano 2027)
- Hábito = feitos / programados até hoje.
- Meta menor = média dos hábitos ligados, ou valor/alvo se tiver alvo numérico.
- Meta grande = média das metas menores.

## Bem-estar
- Vários registros de emoção por dia (horário, uma ou mais emoções, nota opcional).
- Lista editável: feliz, calma, grata, animada, motivada, cansada, fadigada, estressada, ansiosa, triste, chorei, irritada, sobrecarregada, sozinha, doente; cada uma com cor pastel.
- Nota de estresse do dia 1 a 5.
- Indicador de estresse 0–100 (Baixo/Médio/Alto) = 50% nota de estresse + 30% emoções difíceis + 20% sono abaixo da meta; com dados do Apple Watch, incluir variabilidade cardíaca (opcional).
- Sono vem do app Saúde via Atalho do iPhone (hora de deitar, acordar, total; fases se houver Apple Watch) + nota de qualidade 1 a 5 de manhã.
- Cartão de padrões entre hábitos, sono e emoções.

## Telas
Barra de abas Hoje, Metas, Bem-estar, Progresso, Mais (Mapa e Ajustes); no iPad, barra lateral.
- **Hoje:** hábitos do dia agrupados por meta, toque para marcar, sequência de cada um, faixa de dias da semana no topo, atalho para registrar emoção.
- **Metas:** cartões grandes com ícone, cor e progresso do ano; abrir mostra as metas menores.
- **Bem-estar:** emoções, indicador de estresse (gráfico de ondas da semana), sono com nota, grade do ano de humor.
- **Progresso:** seletor em pílula Semana/Mês/Ano, porcentagem por meta, grade do ano por hábito (12 colunas de meses × 31 linhas de dias; lilás = cumprido, manteiga = parcial, cinza claro = não).
- **Trimestres** (pedido extra): metas menores organizadas pelo trimestre de 2027 em que devem ser cumpridas.
- **Sem nicotina** (pedido extra): registro de todos os dias (não fumei / fumei), placar de dias seguidos, recorde, calendário e conquistas; cartão rápido na tela Hoje.
- **Mapa:** árvore recolhível meta grande → metas menores → hábitos.
- **Ajustes:** horário do lembrete, lista de emoções, meta de horas de sono, código do atalho do Saúde, exportar/importar backup, sair.

## Visual
Delicado. Fundo creme #FBF8F1, cartões brancos #FFFFFF, principal lilás #B9A6E8, lilás claro #ECE5FA, destaque manteiga #F7E7A1, manteiga claro #FDF6D8, texto #3D3550, texto secundário #8A829C. Fontes Google: Fraunces (títulos) e Nunito (texto). Cantos ~20 px, botões em pílula, sombras quase invisíveis, muito espaço. Paleta de 8 tons pastel para as metas: lilás, manteiga, rosa, menta, pêssego, céu, lavanda, areia. Respeitar a área segura do iPhone (notch e barra inferior).

## Tecnologia
React + Vite + TypeScript, PWA, GitHub Pages via Actions, Supabase (login por código de 6 dígitos enviado por e-mail, dados com RLS), cópia local para abrir rápido e funcionar offline, sincroniza quando voltar a internet. Sono chega por uma função no banco (RPC) chamada pelo Atalho com um código pessoal. Tudo gratuito.
