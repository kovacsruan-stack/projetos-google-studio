# Catálogo de arquivos da raiz

## Português (Brasil)

| Arquivo | Finalidade |
|---|---|
| `.env.example` | Modelo de variáveis de ambiente, sem credenciais reais. |
| `.gitignore` | Arquivos locais e gerados excluídos do Git. |
| `AGENTS.md` | Instruções e limites de engenharia para agentes e colaboradores. |
| `PROJECT_STATUS.md` | Estado conhecido do projeto; verificar data e evidências antes de reutilizar. |
| `README.md`, `README.pt-BR.md`, `README.en.md` | Apresentação e instruções em português/inglês. |
| `ROADMAP.md` | Capacidades planejadas e andamento declarado. |
| `SECURITY.md` | Política de segurança e reporte de vulnerabilidades. |
| `index.html` | Documento HTML de entrada do frontend. |
| `metadata.json` | Metadados auxiliares do projeto. |
| `package.json` | Scripts e dependências Node. |
| `server.ts` | Ponto de entrada do servidor TypeScript. |
| `tsconfig.json` | Configuração do compilador TypeScript. |
| `vite.config.ts` | Configuração do servidor de desenvolvimento e build Vite. |

## English

| File | Purpose |
|---|---|
| `.env.example` | Environment-variable template without real credentials. |
| `.gitignore` | Local and generated files excluded from Git. |
| `AGENTS.md` | Engineering instructions and boundaries for agents and contributors. |
| `PROJECT_STATUS.md` | Known project status; verify date and evidence before reuse. |
| `README.md`, `README.pt-BR.md`, `README.en.md` | Project introduction and instructions in Portuguese/English. |
| `ROADMAP.md` | Planned capabilities and declared progress. |
| `SECURITY.md` | Security policy and vulnerability reporting. |
| `index.html` | Frontend HTML entry document. |
| `metadata.json` | Auxiliary project metadata. |
| `package.json` | Node scripts and dependencies. |
| `server.ts` | TypeScript server entry point. |
| `tsconfig.json` | TypeScript compiler configuration. |
| `vite.config.ts` | Vite development-server and build configuration. |

## Cuidados / Safety

Mantenha valores reais fora de `.env.example`. Dados de banco pertencem ao schema e migrations em `db/`; segredos devem permanecer em configuração protegida do ambiente. Keep real values out of `.env.example`. Database structure belongs under `db/`; secrets belong in protected environment configuration.
