# Auditoria técnica inicial — Rotina Mágica

Data: 2026-10-15  
Branch: `audit/security-hardening`

## Escopo e limites

Auditoria estática dos arquivos versionados no GitHub. Nesta etapa não foi possível executar `npm install`, `npm test`, `npm run lint`, `npm run build` nem testes HTTP reais dentro do ambiente do repositório. Portanto, nenhum resultado de execução é declarado como aprovado.

Arquivos revisados: `package.json`, `server.ts`, `server/store.ts`, `src/domain/rules.ts`, `src/domain/rules.test.ts`, `src/domain/types.ts`, `db/schema.sql`, `.env.example`, `.gitignore` e `README.md`.

## Correções aplicadas nesta branch

### 1. Bloqueio de recuperação insegura de senha

**Antes:** `POST /api/auth/recover-password` permitia alterar a senha conhecendo apenas o e-mail da conta e escolhendo uma nova senha. Não havia token de recuperação verificado, prazo de validade nem prova de posse do e-mail.

**Agora:** o endpoint responde HTTP 501 e informa que a recuperação segura ainda não está configurada. Isso impede a tomada direta de contas por esse endpoint. O fluxo de recuperação por e-mail continua pendente e a interface deve ser ajustada para deixar a indisponibilidade clara.

### 2. Proteção da sessão de demonstração

**Antes:** o endpoint de demonstração podia escolher a primeira família do banco como fallback se a família demo esperada não existisse. Em produção, isso poderia expor uma conta real. A sessão durava sete dias.

**Agora:** a demonstração é desativada em `NODE_ENV=production`, salvo se `DEMO_MODE=true` for configurado deliberadamente; o fallback para a primeira família foi removido; e a sessão demo dura 24 horas.

**Atenção:** ativar `DEMO_MODE=true` em produção ainda compartilha acesso à família demo. Essa opção só deve ser usada com dados artificiais e isolados.

## Achados que exigem correção antes de produção

### P0 — Credenciais e autenticação

- `hashPassword` usa um salt fixo global (`rotina-magica-salt-v1`) para todas as senhas. Migrar para salt aleatório por conta e formato versionado; preservar compatibilidade de login durante a migração.
- O PIN parental é armazenado como texto simples (`parentPin`) e o valor padrão `1234` é aceito no cadastro. Armazenar hash do PIN, exigir PIN escolhido pelo responsável e adicionar limitação de tentativas/atraso progressivo.
- O endpoint de verificação de PIN responde com mensagem que revela o PIN padrão. Remover essa dica.
- Adicionar limitação de tentativas a login, recuperação de senha e verificação de PIN; revisar expiração e revogação de sessões.
- O fluxo de recuperação de senha está temporariamente desativado nesta branch até existir verificação por token de uso único entregue por canal verificado.

### P0 — Dados e isolamento

- `data/rotina-magica-db.json` está versionado no repositório. Mesmo que hoje contenha dados de demonstração, não se deve usar esse arquivo versionado como banco mutável de produção. Confirmar que não contém dados pessoais reais; mover o armazenamento para volume persistente ou banco gerenciado e retirar o arquivo de dados do controle de versão após preservar uma cópia segura.
- O armazenamento JSON local não substitui uma base transacional gerenciada para produção com múltiplas instâncias. O esquema SQL existe, mas o código revisado usa `dbStore`; a integração efetiva com PostgreSQL/Supabase não foi localizada nos arquivos inspecionados.
- Fazer testes HTTP negativos de isolamento entre famílias para cada leitura e mutação, incluindo IDs de crianças, missões, conclusões, recompensas e resgates.

### P1 — Consistência funcional

- Rever regras de ativação/pausa e limite de recompensas; confirmar que todos os endpoints validam dados no servidor.
- Rever se uma missão de frequência `once` realmente só pode ser concluída uma vez e se os horários/dias são calculados no fuso horário esperado.
- Rever transições de resgate, limite de estoque sob chamadas concorrentes e idempotência de estornos.
- Completar fluxo de recuperação de senha e atualizar a interface para não prometer uma funcionalidade indisponível.
- Adicionar testes de integração para rotas, sessão expirada, exclusão de conta, tentativas concorrentes e webhooks de cobrança.

### P1 — Pagamentos e publicação

- O checkout/webhook Stripe e as credenciais de produção ainda precisam de testes em ambiente Stripe de teste. Nunca considerar uma assinatura ativa só com base em dados enviados pelo cliente.
- Confirmar validação de assinatura do webhook usando o corpo bruto da requisição e idempotência dos eventos antes de conceder Premium.
- Executar auditoria de dependências (`npm audit`), verificar segredos, configurar HTTPS e logs sem dados sensíveis.

## Próximos passos recomendados

1. Corrigir armazenamento de senha e PIN com migração compatível.
2. Criar recuperação segura de senha por token de uso único, expiração e entrega verificada.
3. Remover o banco de dados mutável do versionamento após verificar e preservar os dados necessários.
4. Configurar CI para executar `npm test`, `npm run lint` e `npm run build`.
5. Executar testes de integração e de isolamento multi-família.
6. Implementar e testar a persistência PostgreSQL/Supabase real.
7. Validar Stripe em sandbox e só então planejar publicação.

## Estado desta auditoria

- Auditoria estática inicial: concluída.
- Correções de risco imediato nesta branch: 2 alterações no `server.ts`.
- Testes automatizados: **não executados nesta auditoria**.
- Build e tipagem: **não executados nesta auditoria**.
- Pronto para produção: **não**.
