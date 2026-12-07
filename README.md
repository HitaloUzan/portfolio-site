# portfolio-site

**Live: https://hitalouzan.github.io/portfolio-site/**

Site pessoal single-page de Hitalo Uzan (Data Scientist / Applied AI Engineer) —
HTML/CSS/JS puro, sem framework e sem backend. Animações com GSAP (`ScrollTrigger`),
toggle de idioma PT/EN sem reload, e uma grade de 12 projetos, cada um com uma página de estudo de caso.

## Stack

- **HTML/CSS/JS puro** — sem build step, sem dependências de tooling. Deploy é servir os
  arquivos estáticos como estão.
- **GSAP 3 (core + ScrollTrigger)**, via CDN — timeline de entrada no hero e reveals no
  scroll para as demais seções.
- **i18n via JSON** — `js/i18n/pt.json` e `js/i18n/en.json`, aplicados a elementos
  `data-i18n="chave.aninhada"` por `js/main.js`. Preferência de idioma persiste em
  `localStorage`.
- **Dados dos projetos em `data/projects.json`** — título, descrição, stack, status e
  link em PT/EN, separado do HTML para facilitar edição.

## Como rodar localmente

O site usa `fetch()` para carregar os JSONs (`data/projects.json`,
`js/i18n/*.json`), então precisa ser servido por HTTP — abrir `index.html` direto
pelo `file://` não funciona (CORS bloqueia `fetch` de arquivo local).

```bash
# qualquer servidor estático simples funciona, por exemplo:
python -m http.server 8080
# ou
npx serve .
```

Depois abra `http://localhost:8080/`.

## Estrutura

- `index.html`: home (hero, sobre, grade de projetos com filtros, skills, contato).
- `projeto.html?id=<id>`: estudo de caso de cada projeto (problema, solução, como funciona,
  resultados, decisões técnicas, imagens, limitações), com link próprio e navegação entre projetos.
- `js/common.js` (idioma, cabeçalho, lightbox), `js/main.js` (home), `js/project.js` (estudo de caso).

## Como adicionar ou editar um projeto

Os dados ficam em dois lugares:

1. **`data/projects.json`**: o que não depende de idioma.

```json
{
  "id": "churn-pipeline",
  "category": "ml",
  "status": "done",
  "links": { "github": "https://github.com/...", "live": null, "private": false },
  "stack": ["Python", "XGBoost"],
  "images": [{ "src": "assets/screenshots/churn-pipeline/shap_summary.png" }]
}
```

- `category`: `product`, `ai`, `ml` ou `data` (são os filtros da home).
- `status`: `live` mostra a badge verde "No ar"; `done` mostra "Concluído".
- `links.private: true` mostra "Repositório privado" no lugar do link do GitHub.

2. **`data/content/pt.json` e `data/content/en.json`**: o texto do estudo de caso, com a
   mesma chave `id`: `title`, `kind`, `tagline`, `role`, `highlights` (3 números com rótulo),
   `problem`, `solution`, `flow` (etapas), `results`, `decisions`, `limitations` e `captions`
   (uma legenda por imagem, na mesma ordem). `**negrito**` funciona dentro dos textos.

A ordem em `projects.json` é a ordem dos cards e da navegação anterior/próximo.

## Como editar textos (i18n)

Textos estáticos (hero, sobre, skills, contato, footer) vivem em `js/i18n/pt.json` e
`js/i18n/en.json`, com a mesma estrutura de chaves nos dois arquivos. Qualquer elemento
no HTML com `data-i18n="secao.chave"` é atualizado automaticamente ao trocar de idioma —
não é necessário duplicar HTML por idioma.

## Testado

Verificado manualmente em Chrome real (via Playwright): as 4 seções renderizam com
conteúdo real, o toggle PT/EN traduz o site inteiro (incluindo os cards de projeto)
sem reload, o grid de projetos vira uma coluna em mobile (< 860px), a navegação some
em telas muito estreitas (< 640px, as seções continuam acessíveis por scroll), e
`prefers-reduced-motion` desativa corretamente todas as animações GSAP sem esconder
conteúdo.

## Deploy

Publicado no GitHub Pages (`Settings > Pages`, deploy a partir da branch `main`, raiz
`/`), servindo os arquivos estáticos diretamente sem build step. `.nojekyll` na raiz
evita que o Pages processe o site como Jekyll.
