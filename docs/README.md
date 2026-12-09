# Documentação — Projetos Google AI Studio

Índice da implementação/protótipo do Rotina Mágica originada no Google AI Studio. Este repositório deve ser tratado como uma etapa/protótipo relacionado ao projeto principal, não como uma cópia automaticamente equivalente.

## Comece por aqui

| Objetivo | Documento |
|---|---|
| Entender o escopo e a arquitetura descrita | [README principal](../README.md) |
| Consultar estado e limitações | [Status do projeto](../PROJECT_STATUS.md) |
| Consultar próximos passos | [Roadmap](../ROADMAP.md) |
| Revisar segurança geral | [Política de segurança](../SECURITY.md) |
| Entender segurança de banco e RLS | [Arquitetura de segurança RLS](../db/RLS_SECURITY_ARCHITECTURE.md) |
| Consultar schema | [Schema SQL](../db/schema.sql) |
| Revisar migração de PIN parental | [Migração 0002](../db/migrations/0002_parent_pin_security_migration.sql) |

## Estrutura do projeto

### Aplicação
- `src/App.tsx` e `src/main.tsx` — entrada e composição da aplicação.
- `src/components/` — experiência infantil, mascote, missões, autenticação e painel parental.
- `src/domain/` — regras de negócio, segurança, tipos e testes.
- `src/index.css` — estilos globais.
- `index.html` — documento web e metadados.

### Backend e persistência
- `server.ts` — servidor Express e API.
- `server/store.ts` — persistência local.
- `db/schema.sql` — schema de referência.
- `db/migrations/` — scripts SQL versionados.
- `data/` — diretório de dados local; não versionar dados pessoais ou de famílias.

### Configuração e automação
- `package.json`, `tsconfig.json`, `vite.config.ts` — scripts e configuração.
- `.env.example` — nomes de variáveis sem segredos.
- `.github/workflows/` — auditorias e workflows de segurança/histórico.

## Validação

Consulte os scripts efetivamente disponíveis em `package.json`:

```bash
npm test
npm run lint
npm run build
```

Não presuma que os comandos ou os resultados de testes de outro repositório Rotina Mágica se aplicam a esta implementação.

## Relação com o repositório principal

O projeto [Rotina Mágica](https://github.com/kovacsruan-stack/rotina-magica) é um repositório separado, com estrutura e evolução próprias. Antes de consolidar, arquivar ou sincronizar código:
1. compare os históricos Git e a origem de cada implementação;
2. compare regras de negócio, autenticação e modelo de dados;
3. identifique diferenças de schema, migrations, APIs e variáveis de ambiente;
4. execute testes e homologação na versão resultante;
5. preserve evidências e referências de cada origem.

## Segurança e privacidade

- O produto envolve dados de crianças e responsáveis; mantenha o repositório privado até auditoria de dados, fixtures, logs, imagens e histórico Git.
- A existência de schema e migrations SQL não comprova que o servidor utiliza PostgreSQL/Supabase como persistência ativa.
- Valide autenticação parental, isolamento por família, autorização server-side, retenção, exclusão e backup antes de qualquer uso real.
- Não publique segredos, tokens, dados reais, exports ou arquivos de banco.
- Workflows de auditoria/reescrita do histórico são processos separados; não os execute sem backup validado, revisão do alvo e autorização explícita.

## Convenções de manutenção

1. Atualize este índice ao adicionar documentação.
2. Preserve caminhos usados por imports, scripts, CI, schema e migrations.
3. Não reordene ou reescreva migrations aplicadas sem estratégia de compatibilidade.
4. Diferencie protótipo, implementação, teste local, homologação e produção.
5. Mantenha Vibecoding transparente; revisão, decisões, testes e responsabilidade técnica permanecem humanas.

## Instruções para agentes e colaboradores

Antes de alterar código, documentação ou infraestrutura, leia as [instruções do repositório](../AGENTS.md). Elas definem comandos de referência, limites de segurança, regras para arquivos gerados, critérios de validação e cuidados para mudanças estruturais.

## Estrutura do repositório

- [Mapa de diretórios](REPOSITORY_MAP.md) — responsabilidade das pastas, pontos de entrada e cuidados para reorganização.


## Configuração da raiz

- [Catálogo dos arquivos da raiz](ROOT_FILE_CATALOG.md) — finalidade dos manifests, servidor, build e configurações de segurança.
