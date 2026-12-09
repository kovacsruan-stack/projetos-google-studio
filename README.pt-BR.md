# Rotina Mágica — protótipo Google AI Studio

Repositório de uma implementação/protótipo do Rotina Mágica, uma aplicação de rotinas infantis com missões, estrelas, recompensas e acompanhamento parental.

## Escopo documentado

- Interface React 19 e TypeScript com Tailwind CSS v4.
- Servidor Express integrado ao Vite.
- Autenticação de responsáveis e isolamento de dados por família descritos na documentação.
- Hash de senhas e PIN parental com scrypt.
- Tokens de recuperação de uso único com expiração e armazenamento de hash.
- Persistência local em JSON e esquema PostgreSQL/Supabase documentado.
- Fluxos de checkout e webhook Stripe descritos no código/documentação.

## Execução e validação

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

Confirme os scripts disponíveis em `package.json` antes de executar comandos. Não configure pagamentos reais sem credenciais server-side, testes de webhook, homologação e autorização explícita.

## Relação com outros repositórios

Este repositório parece representar uma versão ou etapa de desenvolvimento relacionada a [Rotina Mágica](https://github.com/kovacsruan-stack/rotina-magica). Os dois devem ser comparados por histórico, conteúdo e finalidade antes de qualquer consolidação ou arquivamento.

## Segurança e privacidade

Por envolver dados infantis, mantenha este projeto privado até concluir auditoria de dados, autenticação parental, isolamento por família, retenção e histórico Git. Não publique dados de teste reais ou credenciais.

## Status

Protótipo/versão de desenvolvimento. Não presumir equivalência funcional com o repositório Rotina Mágica principal nem prontidão para produção.

## Desenvolvimento assistido por IA (Vibecoding)

Este projeto é desenvolvido com Vibecoding, uma abordagem de desenvolvimento assistido por inteligência artificial. Ferramentas de IA apoiam exploração de soluções, implementação, refatoração, documentação e testes. Requisitos, decisões de arquitetura, revisão do código, validação técnica e responsabilidade pelo resultado permanecem sob condução humana. O uso de IA não substitui testes, revisão de segurança ou validação funcional.

## Idiomas

- [English](README.en.md)
- [Português (Brasil)](README.pt-BR.md)

## Índice da documentação

Consulte o [índice em português](docs/README.md) ou o [índice em inglês](docs/README.en.md) para navegar pela estrutura, segurança de banco, validação, privacidade e relação com o repositório principal Rotina Mágica.
