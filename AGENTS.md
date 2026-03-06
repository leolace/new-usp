# Projeto New USP

## Ideia do projeto

Um client que consome APIs externas dos sistemas USP e entrega uma interface mais amigavel, intuitiva e com melhor UX. Nao temos acesso direto a documentacao oficial dessas APIs.

## Escopo atual de telas

- Login em `/login`.
- Home autenticada em `/app` (feed de noticias + atalhos).
- Grade horaria em `/app/grade-horaria` (integracao com DWR `text/plain`).

## Tecnologias do projeto

- Requisicoes, cache e server state: React Query (`@tanstack/react-query`).
- Estado global de sessao/UI: Zustand.
- Cliente HTTP: axios.
- Componentes base: shadcn/ui.
- Estilizacao: Tailwind CSS v4 + tokens CSS em `src/app/styles/index.css`.
- Linguagem: TypeScript (strict).
- Framework: React 19.
- Build tool: Vite.
- Lint: ESLint.
- Roteamento SPA: React Router DOM v7 (`createBrowserRouter` + lazy loading).
- Tabela da grade: `@tanstack/react-table`.

## Diretorios e arquivos importantes

### Raiz do repositorio

- `/AGENTS.md`: guia de arquitetura, convencoes e fluxo de integracao.
- `/hars`: HARs de referencia para mapear contratos HTTP da USP.
- `/client`: aplicacao frontend React.

### `client` (raiz da aplicacao)

- `/client/package.json`: scripts e dependencias.
- `/client/.env.example`: variaveis obrigatorias de ambiente.
- `/client/vite.config.ts`: alias `@` e proxy de `/proxy` e `/jupiterweb`.
- `/client/tsconfig.app.json`: strict mode + path alias.
- `/client/eslint.config.js`: regras de lint.
- `/client/components.json`: configuracao do shadcn/ui.
- `/client/index.html`: entrada do app (`/src/app/main.tsx`).

### `client/src/app`

- `/client/src/app/main.tsx`: bootstrap da aplicacao.
- `/client/src/app/providers.tsx`: `QueryClientProvider`.
- `/client/src/app/routes.tsx`: definicao do Data Router.
- `/client/src/app/app.tsx`: outlet raiz.
- `/client/src/app/layout.tsx`: shell autenticado (header + side menu).
- `/client/src/app/styles/index.css`: design tokens e classes de superficie.

### `client/src/features`

- `/client/src/features/auth`: dominio de autenticacao/sessao/noticias.
- `/client/src/features/grade`: dominio da grade horaria (bootstrap + DWR + tabela).

Arquivos-chave de `auth`:
- `/client/src/features/auth/services/index.ts`: login, sessao local, foto e feed.
- `/client/src/features/auth/hooks/index.ts`: store Zustand + hooks React Query.
- `/client/src/features/auth/components/auth-guard/index.tsx`: protecao de rota privada.
- `/client/src/features/auth/pages/login/index.tsx`: tela de login.

Arquivos-chave de `grade`:
- `/client/src/features/grade/services/index.ts`: chamadas DWR, parse e mapeamentos.
- `/client/src/features/grade/hooks/index.ts`: hooks de bootstrap e programa.
- `/client/src/features/grade/pages/grade-horaria/index.tsx`: pagina de grade.

### `client/src/shared`

- `/client/src/shared/services/http/index.ts`: axios client central e interceptors.
- `/client/src/shared/services/http/types.ts`: erro normalizado (`httpClientError`).
- `/client/src/shared/services/cn/index.ts`: utilitario de classe CSS.
- `/client/src/shared/components/ui`: componentes UI reutilizaveis.
- `/client/src/shared/types`: types globais reutilizaveis.

## Arquitetura e responsabilidades

### React Query vs Zustand

- React Query e a fonte de verdade para dados remotos (cache, loading, erro, refetch).
- Zustand guarda apenas estado de sessao/UI local (jwt, usuario, nome, flags).
- Nao duplicar dados remotos no Zustand.

### Camada HTTP (axios)

- Toda chamada HTTP deve passar por `httpClient` (`/client/src/shared/services/http/index.ts`).
- `baseURL`:
  - DEV: `'/'` para usar proxy do Vite.
  - build: `VITE_API_BASE_URL` (fallback `https://portalservicos.usp.br`).
- Interceptors:
  - adiciona `Authorization: Bearer <jwt>` quando houver sessao;
  - adiciona `usp-key` quando houver `ssoSessionid`;
  - normaliza erros para `httpClientError` (`http`, `network`, `timeout`, `config`, `unknown`).

### Fluxo de autenticacao

- Login usa `POST /proxy/wsusuario/api/usuario/autenticar`.
- Requer headers de captcha:
  - `g-recaptcha-provider` (default `turnstile`);
  - `g-recaptcha-token` (`VITE_RECAPTCHA_TOKEN`, obrigatorio).
- Sessao persistida em `localStorage` com chave `new-usp-session`.
- Guard de rota:
  - sem sessao valida: redireciona para `/login`;
  - com sessao valida: libera `/app` e rotas filhas.
- Logout limpa storage + estado e redireciona para login.

### Rotas (Data Router + lazy)

- `/` redireciona para `/app`.
- `/login` pagina publica.
- `/app` rota privada via `auth-guard`.
- `/app` (index) home.
- `/app/grade-horaria` grade horaria.
- `*` redireciona para `/app`.

## Integracao com API externa (HAR)

- HARs de referencia ficam em `/hars`.
- HAR e a base inicial para mapear endpoint, headers e contratos de request/response.
- Contratos podem variar por endpoint; validar cada chamada antes de implementar parser final.

### Como processar request `text/plain` dos HARs (JavaScript)

- Alguns endpoints enviam o payload em `request.postData.text` com `mimeType: text/plain`.
- O conteudo pode ser JSON em string ou pares `chave=valor`.
- Fluxo recomendado:
  - ler `entry.request.postData.text`;
  - tentar parsear como JSON quando o conteudo aparentar JSON;
  - se nao for JSON valido, fazer fallback para parser de pares.

```js
function parseHarRequestBody(entry) {
  const raw = entry?.request?.postData?.text ?? '';
  const mimeType = entry?.request?.postData?.mimeType ?? '';

  if (!raw) return {};

  const trimmed = raw.trim();
  const looksLikeJson = trimmed.startsWith('{') || trimmed.startsWith('[');

  if (mimeType.includes('json') || looksLikeJson) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // fallback abaixo
    }
  }

  const params = new URLSearchParams(trimmed);
  return Object.fromEntries(params.entries());
}
```

### Exemplo real: `gradehoraria` (DWR `text/plain`)

- Arquivo de referencia: `/hars/grade.har`.
- Endpoint: `POST /jupiterweb/dwr/call/plaincall/GradeHorariaControleDWR.obterGradeHoraria.dwr`.
- Body em linhas `chave=valor` (nao JSON).

```js
function parseDwrTextPlain(raw) {
  const data = {};

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const index = trimmed.indexOf('=');
    if (index < 0) continue;

    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    data[key] = decodeURIComponent(value);
  }

  return {
    scriptName: data['c0-scriptName'],
    methodName: data['c0-methodName'],
    numeroUsp: data['c0-param0']?.replace(/^string:/, ''),
    codigoPrograma: data['c0-param1']?.replace(/^string:/, ''),
    batchId: data.batchId,
    page: data.page,
    scriptSessionId: data.scriptSessionId,
    raw: data,
  };
}
```

## Convencoes atualizadas

### Nomenclatura e organizacao

- Padrao oficial para pastas e segmentos de rota: `kebab-case` (ex.: `grade-horaria`, `auth-guard`).
- Arquivos de entrada devem priorizar nomes genericos:
  - `index.tsx` / `index.ts`;
  - `types.ts`.
- Manter estrutura por dominio (`features/<dominio>`) + camada compartilhada (`shared`).
- Se componente/hook crescer, quebrar em subpastas mantendo o contexto local.

### Imports e aliases

- Usar alias `@` para imports internos (mapeado para `/client/src`).
- Evitar cadeias longas de `../../../`.

### Types

- Types globais e reutilizaveis: `/client/src/shared/types`.
- Types especificos de dominio: dentro da propria feature.
- Manter consistencia com o codigo atual (tipos em `types.ts` e nomes em `lowerCamelCase` onde ja adotado).

### Services, hooks e pages

- `services/index.ts`: acesso HTTP, parser e normalizacao de payload.
- `hooks/index.ts`: composicao de React Query/Zustand (sem regra de negocio pesada).
- `pages/**/index.tsx`: composicao de tela e estados de UX.

### UI e estilo

- Reutilizar componentes de `/client/src/shared/components/ui`.
- Tokens visuais centralizados em `/client/src/app/styles/index.css`.
- Classes utilitarias com Tailwind, evitando CSS solto fora do contexto de tokens.

## Variaveis de ambiente

Definidas em `/client/.env.example`:

- `VITE_API_BASE_URL`: base URL para build/producao.
- `VITE_PROXY_TARGET`: alvo do proxy do Vite em desenvolvimento.
- `VITE_RECAPTCHA_TOKEN`: obrigatorio para autenticar.
- `VITE_RECAPTCHA_PROVIDER`: provider do captcha (default `turnstile`).

## Governanca de qualidade

### Scripts obrigatorios (client)

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test` (atualmente apenas placeholder, sem suite automatizada)
- `pnpm preview`

### Commits e PR

- Seguir Conventional Commits (`feat:`, `fix:`, `chore:`, etc.).
- Todo PR deve incluir:
  - resumo objetivo da mudanca;
  - evidencias de execucao (`lint`, `typecheck`, `build` e `test` quando aplicavel);
  - impacto em rotas, autenticacao e contratos HTTP/HAR.

### Estrategia de testes (proxima fase)

- Unitario: utilitarios e parsers (ex.: parser DWR/grade).
- Integracao: fluxo de login + sessao + guard + HTTP client.
- E2E basico: login feliz e acesso a `/app/grade-horaria`.

## Criterios de validacao

- Um novo dev consegue subir o projeto e executar login/home/grade sem decisoes abertas.
- Fica explicito quando usar React Query e quando usar Zustand.
- Fica explicito onde os HARs estao (`/hars`) e como guiam os contratos.
- Convencoes de nomenclatura, rotas e organizacao de arquivos estao claras e aplicaveis.
