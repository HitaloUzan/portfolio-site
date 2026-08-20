# portfolio-site

**Live: https://hitalouzan.github.io/portfolio-site/**

Site pessoal single-page de Hitalo Uzan (Data Scientist / Applied AI Engineer) —
HTML/CSS/JS puro, sem framework e sem backend. Animações com GSAP (`ScrollTrigger`),
toggle de idioma PT/EN sem reload, e uma grade de projetos que reflete os 5 repositórios
do portfólio técnico.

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

## Como atualizar o status/link de um projeto

Edite `data/projects.json`. Cada projeto tem:

```json
{
  "id": "churn-pipeline",
  "title": { "pt": "...", "en": "..." },
  "description": { "pt": "...", "en": "..." },
  "stack": ["Python", "XGBoost", "..."],
  "status": "concluido",
  "link": "https://github.com/HitaloUzan/churn-pipeline"
}
```

- `status`: `"concluido"` mostra a badge de destaque (cor de acento) e o link fica
  clicável. Qualquer outro valor (ex: `"em-desenvolvimento"`) mostra a badge neutra e
  desabilita o link.
- `link`: `null` desabilita o link mesmo que o status seja `"concluido"`.

Não é necessário editar `index.html` nem `main.js` — os cards são renderizados
dinamicamente a partir desse arquivo.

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
