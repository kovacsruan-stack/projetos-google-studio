# Mapa de diretórios — Protótipo Google AI Studio

## Papel do repositório
Protótipo/implementação independente relacionado ao Rotina Mágica, com histórico e estrutura próprios. Não deve ser tratado como cópia idêntica sem comparação técnica.

## Estrutura observada na branch main

| Caminho | Responsabilidade |
|---|---|
| `src/` | Aplicação frontend |
| `server/` | Serviços de backend |
| `server.ts` | Entrada adicional do servidor |
| `db/` | Schema, scripts e recursos de persistência |
| `data/` | Dados auxiliares; manter somente conteúdo sintético e seguro |
| `docs/` | Documentação e índices |
| `.aistudio/` | Metadados e contexto da ferramenta Google AI Studio |
| `.github/workflows/` | CI e workflows manuais de auditoria/rewrite de histórico |

## Pontos de entrada

- [README principal](../README.md)
- [Instruções para agentes](../AGENTS.md)
- [Índice documental](README.md)
- [Status do projeto](../PROJECT_STATUS.md)
- [Roadmap](../ROADMAP.md)
- [Segurança](../SECURITY.md)

## Cuidados para reorganização

1. Compare este repositório com `rotina-magica` por comportamento, endpoints, schemas, migrations, autenticação, dados e deploy.
2. Não sobrescreva nem consolide bancos ou migrations sem plano de compatibilidade e backup validado.
3. `.aistudio/` contém contexto de autoria; não remover como se fosse cache genérico sem verificar conteúdo.
4. Os workflows de reescrita de histórico são manuais e permanecem sem execução; não disparar sem pedido explícito e backup verificado.
5. Não versionar dados reais de crianças, segredos, exports ou fixtures com identificadores reais.

## Regra de manutenção
Mudanças de arquitetura, schema ou comportamento devem atualizar o status, roadmap, índices e documentação de segurança.