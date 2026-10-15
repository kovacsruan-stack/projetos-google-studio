# Rotina Mágica

Aplicação web completa para organização lúdica e positiva de rotinas infantis com missões, estrelas auditáveis, catálogo de recompensas e acompanhamento pelos responsáveis.

---

## 1. Arquitetura Técnica e Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Lucide Icons.
- **Backend / API**: Node.js + Express (`server.ts`) servindo rotas protegidas `/api/*` e integrado ao Vite.
- **Regras de Domínio Desacopladas**: `src/domain/types.ts` e `src/domain/rules.ts` compartilhados entre cliente e servidor.
- **Persistência**:
  - Desenvolvimento / Container Local: Store transacional atômico em `server/store.ts` com persistência em arquivo (`data/rotina-magica-db.json`) e fila de exclusão mútua contra condições de corrida.
  - Produção Relacional (PostgreSQL / Supabase): Esquema DDL completo e constraints de unicidade disponíveis em `db/schema.sql`.
- **Testes Automatizados**: `node:test` nativo (`src/domain/rules.test.ts`).

---

## 2. Funcionalidades Implementadas

1. **Cadastro, Autenticação e Isolamento Multi-Tenant**:
   - Criação de conta familiar, login, logout, recuperação de senha e sessões protegidas por token Bearer.
   - Isolamento estrito por `familyId` em todas as leituras e mutações no servidor.
2. **Perfis Infantis e Privacidade (LGPD)**:
   - Cadastro, edição e arquivamento de perfis com coleta mínima de dados (apelido, data de nascimento opcional e mascote).
   - Fluxo de exclusão definitiva da conta e de todos os dados vinculados (`DELETE /api/family/account`).
3. **Rotinas e Missões**:
   - Categorias completas (Higiene, Organização, Escola e estudos, Alimentação, Atividade física, Sono, Responsabilidades em casa, Personalizadas).
   - Configuração de estrelas, dias da semana, horário opcional e opção de exigir aprovação dos responsáveis.
4. **Sistema Auditável de Estrelas**:
   - Saldo calculado a partir do razão (`star_transactions`).
   - Proteção atômica contra estrelas duplicadas na mesma data (`hasDuplicateCompletionForDate`) e contra saldo negativo.
5. **Catálogo de Recompensas e Resgates**:
   - Solicitação pela criança com reserva imediata das estrelas.
   - Aprovação, entrega, recusa ou cancelamento pelos responsáveis, com estorno automático caso recusado ou cancelado.
6. **Planos e Monetização (Gratuito vs. Premium)**:
   - Limites centralizados em `PLAN_CONFIGS` e validados no backend: Plano Gratuito permite até **1 perfil infantil ativo** e até **10 missões ativas**.
   - Estrutura de checkout e webhook Stripe preparada em `/api/billing/checkout-session` e `/api/billing/webhook` sem simular pagamentos falsos quando as chaves do provedor não estão configuradas.

---

## 3. Como Executar Localmente e em Produção

### Pré-requisitos
- Node.js 22+

### Instalação e Desenvolvimento
```bash
npm install
cp .env.example .env
npm run dev
```
O servidor iniciará em `http://localhost:3000`.

### Executar Testes Unitários e Verificação de Tipos
```bash
npm test
npm run lint
npm run build
```
