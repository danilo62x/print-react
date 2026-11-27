# Gráfica / React

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de gráfica online em React 19 + Tailwind: catálogo com opções (tamanho/papel/acabamento) e preço dinâmico, upload de arte mock, orçamento, acompanhamento de produção (timeline), e gestão (pedidos, board de produção, produtos) com dashboard. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Catálogo com opções + preço dinâmico
- Upload de arte (mock) + orçamento
- Board de produção por etapa
- Dashboard: pedidos, faturamento, prazo
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Produto: Opções e preço
- Orçamento: Estimativa
- Produção: Board por etapa
- Dashboard: Pedidos e prazo

## Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Zustand
- React Router 7
- ApexCharts
- Formik

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `grafica@print.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, print, ui
├── data/
├── hooks/
├── i18n/  locales
├── lib/
├── pages/  app, public
├── stores/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- Vue 3: https://github.com/danilo62x/print-vue3
- Angular 19: https://github.com/danilo62x/print-angular
- Laravel 11: https://github.com/danilo62x/print-laravel
- HTML estático: https://github.com/danilo62x/print-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
