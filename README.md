# Host MFE (Shell)

Este projeto e o shell principal do ecossistema de microfrontends.

## Como funciona em producao

1. O host e publicado em um projeto Vercel.
2. Cada remote (mfe-onboard e mfe-acesso) e publicado em projetos Vercel separados.
3. O host aponta para os remotes por URL completa do remoteEntry.js.
4. A navegacao do host e por rotas (ex: /onboard e /acesso).

## Rotas do host

- /onboard
- /acesso

O arquivo [vercel.json](vercel.json) ja inclui rewrite para SPA e evita 404 ao atualizar uma rota direto no navegador.

## Variaveis de ambiente do host

Copie [.env.example](.env.example) para .env localmente.

Variaveis usadas no host:

- VITE_REMOTE_ONBOARD_URL
- VITE_REMOTE_ACESSO_URL

O host aceita dois formatos para cada variavel:

- URL base do remote (exemplo: https://mfe-onboard.seu-dominio.com)
- URL completa do arquivo (exemplo: https://mfe-onboard.seu-dominio.com/assets/remoteEntry.js)

Se vier URL base, o host completa automaticamente para /assets/remoteEntry.js.

Exemplo:

VITE_REMOTE_ONBOARD_URL=https://mfe-onboard.seu-dominio.com/assets/remoteEntry.js
VITE_REMOTE_ACESSO_URL=https://mfe-acesso.seu-dominio.com/assets/remoteEntry.js

## Deploy em repositorios diferentes (recomendado)

1. Crie 3 repos:

- host-shell
- mfe-onboard
- mfe-acesso

2. Em cada repo, crie 1 projeto Vercel separado.

3. Configure build de cada projeto:

- Install: npm install
- Build: npm run build
- Output: dist

4. Publique primeiro os remotes (mfe-onboard e mfe-acesso).

5. Pegue as URLs finais dos remotes e configure no projeto do host:

- VITE_REMOTE_ONBOARD_URL=https://<url-onboard>/assets/remoteEntry.js
- VITE_REMOTE_ACESSO_URL=https://<url-acesso>/assets/remoteEntry.js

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
