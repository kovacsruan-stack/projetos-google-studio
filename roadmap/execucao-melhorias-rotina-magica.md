# Rotina Mágica — plano de execução de melhorias
Atualizado em: 15/10/2026

## Estado atual
- Pesquisa competitiva e síntese de feedbacks registradas em `research/analise-concorrentes-feedbacks-rotina-magica.md`.
- O repositório ainda não contém o código-fonte do aplicativo; a raiz contém apenas o README padrão do Google AI Studio e o diretório de pesquisa.
- Portanto, nenhuma alteração funcional do app foi aplicada ou validada até o código-fonte estar disponível.

## Regras de execução
1. Inspecionar o projeto atual antes de editar.
2. Preservar funcionalidades e decisões existentes.
3. Não implementar uma função que já existe sem antes avaliar sua qualidade.
4. Fazer mudanças pequenas e agrupadas por etapa, com testes.
5. Registrar claramente o que foi implementado, o que foi testado e o que ficou pendente.
6. Tratar feedbacks de poucas avaliações como hipóteses a validar, não como evidência conclusiva.
7. Priorizar privacidade infantil, segurança, confiabilidade e clareza de cobrança.

## Fase 0 — obter e auditar o código (bloqueadora)
- [ ] Exportar/baixar o código atual do Rotina Mágica no Google AI Studio.
- [ ] Adicionar o código ao repositório sem sobrescrever o histórico ou apagar arquivos existentes.
- [ ] Identificar framework, scripts de execução, arquitetura, persistência de dados, autenticação, planos e testes.
- [ ] Executar a aplicação localmente e registrar erros iniciais antes de mudanças.
- [ ] Criar um inventário das funcionalidades atuais e lacunas reais.

**Critério de saída:** código-fonte presente, aplicação executável e estado inicial documentado.

## Fase 1 — P0: confiabilidade e segurança
- [ ] Testar criar, editar, concluir, repetir e excluir tarefas.
- [ ] Validar horários, fusos, recorrências e mudança de dia.
- [ ] Verificar persistência após recarregar, fechar e reabrir o app.
- [ ] Verificar consistência entre conclusão, estrelas, progresso e recompensa.
- [ ] Separar e proteger ações da área dos responsáveis.
- [ ] Auditar mensagens de erro, estados de carregamento e ações duplicadas.
- [ ] Revisar apresentação dos planos e fluxo de assinatura, caso já esteja implementado.

**Critério de saída:** testes essenciais passando e nenhum bug crítico conhecido nos fluxos cobertos.

## Fase 2 — P1: configuração rápida para os responsáveis
- [ ] Criar ou revisar o onboarding com o menor número de passos possível.
- [ ] Permitir iniciar com uma rotina pronta ou personalizar.
- [ ] Preparar modelos editáveis: manhã, depois da escola, higiene, estudo e sono.
- [ ] Facilitar copiar rotinas entre dias e editar horários.
- [ ] Avaliar aprovação parental de tarefas conforme o modelo de produto existente.

**Critério de saída:** uma pessoa consegue configurar a primeira rotina sem ajuda num teste de usabilidade com famílias.

## Fase 3 — P1: experiência infantil e mascote
- [ ] Inventariar animações, expressões, emoções e interações existentes.
- [ ] Associar reações do mascote a eventos significativos, como concluir missão ou alcançar meta.
- [ ] Melhorar feedback visual e auditivo sem sobrecarregar a interface.
- [ ] Implementar conquistas e progresso compreensíveis para a faixa etária-alvo.
- [ ] Oferecer recompensas escolhidas pelos responsáveis, inclusive atividades fora da tela.
- [ ] Evitar mensagens de culpa ou punições desproporcionais por tarefas não concluídas.

**Critério de saída:** interações principais testadas em dispositivo móvel e sem regressões nos fluxos de rotina.

## Fase 4 — P2: feedback e retenção responsável
- [ ] Adicionar mecanismo simples para enviar sugestões/relatar problemas.
- [ ] Considerar uma pergunta opcional após alguns dias de uso.
- [ ] Medir início/conclusão do onboarding, primeira rotina, primeira tarefa, retorno após 7 dias e erros.
- [ ] Coletar apenas os dados necessários, com atenção especial à privacidade infantil.
- [ ] Planejar testes com pelo menos cinco famílias antes de ampliar escopo.

**Critério de saída:** feedbacks reais e métricas mínimas para priorizar as próximas melhorias.

## Ordem de prioridade
1. Código disponível e auditoria técnica.
2. Confiabilidade e segurança.
3. Onboarding e rotinas prontas.
4. Mascote e gamificação.
5. Feedback de usuários e retenção.

## Relatório por etapa
Para cada fase, registrar:
- arquivos alterados;
- comportamento anterior e novo;
- comandos e testes realmente executados;
- resultados e falhas;
- riscos e trabalho restante;
- percentual calculado por critérios concluídos, não por estimativa subjetiva.
