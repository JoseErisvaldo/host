# Host MFE (Shell)

Este projeto e o shell principal do ecossistema de microfrontends.

## Como funciona em producao

1. O host e publicado em um projeto Vercel.
2. Cada remote (mfe-onboard, mfe-acesso, mfe-financeiro, etc.) e publicado em projetos Vercel separados.
3. O host aponta para os remotes por URL completa do remoteEntry.js.
4. A navegacao do host e por rotas (ex: /onboard, /acesso e /financeiro).

## Rotas do host

- /onboard
- /acesso
- /financeiro

O arquivo [vercel.json](vercel.json) ja inclui rewrite para SPA e evita 404 ao atualizar uma rota direto no navegador.

## Variaveis de ambiente do host

Copie [.env.example](.env.example) para .env localmente.

Variaveis usadas no host:

- VITE_REMOTE_ONBOARD_URL
- VITE_REMOTE_ACESSO_URL
- VITE_REMOTE_FINANCEIRO_URL

O host aceita dois formatos para cada variavel:

- URL base do remote (exemplo: https://mfe-onboard.seu-dominio.com)
- URL completa do arquivo (exemplo: https://mfe-onboard.seu-dominio.com/assets/remoteEntry.js)

Se vier URL base, o host completa automaticamente para /assets/remoteEntry.js.

Exemplo:

VITE_REMOTE_ONBOARD_URL=https://mfe-onboard.seu-dominio.com/assets/remoteEntry.js
VITE_REMOTE_ACESSO_URL=https://mfe-acesso.seu-dominio.com/assets/remoteEntry.js
VITE_REMOTE_FINANCEIRO_URL=https://mfe-financeiro.seu-dominio.com/assets/remoteEntry.js

## Deploy em repositorios diferentes (recomendado)

1. Crie 3+ repos:

- host-shell
- mfe-onboard
- mfe-acesso
- mfe-financeiro

2. Em cada repo, crie 1 projeto Vercel separado.

3. Configure build de cada projeto:

- Install: npm install
- Build: npm run build
- Output: dist

4. Publique primeiro os remotes (mfe-onboard, mfe-acesso, mfe-financeiro...).

5. Pegue as URLs finais dos remotes e configure no projeto do host:

- VITE_REMOTE_ONBOARD_URL=https://<url-onboard>/assets/remoteEntry.js
- VITE_REMOTE_ACESSO_URL=https://<url-acesso>/assets/remoteEntry.js
- VITE_REMOTE_FINANCEIRO_URL=https://<url-financeiro>/assets/remoteEntry.js

6. Redeploy do host.

## Ordem correta de rollout

1. Deploy dos remotes.
2. Atualizacao das variaveis do host.
3. Deploy do host.

## Acoplar novos sistemas no host

Para adicionar outro MFE depois:

1. Criar novo remote (ex: mfe-financeiro).
2. Expor modulo no remote via federation (ex: ./App).
3. Deploy do remote.
4. Adicionar nova env no host com URL do novo remoteEntry.
5. Registrar o remote no [vite.config.js](vite.config.js).
6. Criar lazy import e rota/aba no host.

Assim voce adiciona sistemas sem reestruturar os MFEs existentes.

## Observacao importante para producao (Vercel)

No deploy da Vercel, as envs dos remotes sao obrigatorias. Se faltar alguma, o build do host falha com mensagem explicando quais chaves faltam.

## Troubleshooting rapido

Se um novo sistema nao aparecer no host:

1. Confirme que o host foi redeployado apos alterar [src/remotes.js](src/remotes.js) e [src/App.jsx](src/App.jsx).
2. Confirme que a env do novo remote existe no mesmo ambiente da Vercel (Preview ou Production).
3. Abra no navegador a URL `https://<url-do-remote>/assets/remoteEntry.js` e valide retorno 200 com JavaScript.
4. Faca hard refresh no host para limpar cache do bundle antigo.
