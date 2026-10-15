# Rotina Mágica — análise de concorrentes e feedbacks
Data da pesquisa: 15/10/2026

## Objetivo
Identificar padrões nas propostas e feedbacks públicos de apps de rotina infantil para transformar em melhorias priorizadas para o Rotina Mágica.

## Limites da pesquisa
As avaliações públicas disponíveis para vários apps são poucas. Tratar os comentários como sinais qualitativos, não como prova estatística. Antes de implementar grandes mudanças, validar com famílias reais e testar o comportamento no produto.

## Concorrentes observados

### GoKids — tarefas e recompensas
- Recursos anunciados: tarefas diárias/semanais, estrelas, metas, recompensas configuráveis, modo criança, histórico, lembretes e múltiplos perfis Premium.
- Sinal de feedback/manutenção: a nota de versão exibida informa correção de “add task time”, indicando que o fluxo de adicionar horário já exigiu correção.
- Implicação: criação/edição de tarefas e horários precisa ser simples, confiável e testada com diferentes recorrências.
- Fontes: https://play.google.com/store/apps/details?id=com.magik.gokids ; https://apps.apple.com/br/app/gokids/id6751785408

### Rotina Kids
- Recursos anunciados: tarefas diárias, pontos, barra de progresso, meta diária, recompensa de jogo, histórico semanal, sequência de dias, avatar animado e modo offline.
- Feedback público suficiente para conclusões amplas: não localizado nesta pesquisa; a listagem indica base de downloads pequena.
- Implicação: progresso visual, funcionamento resiliente e recompensas claras são diferenciais que vale testar.
- Fonte: https://play.google.com/store/apps/details?id=com.rotinakids.app

### Troke Kids
- Recursos anunciados: aprovação de tarefa pelo responsável antes de liberar pontos, área dos pais protegida por PIN, modo sem anúncios, múltiplos responsáveis e recompensas.
- Feedbacks positivos encontrados: responsáveis elogiam a ideia de recompensas, a simplicidade, o incentivo à autonomia e a aprovação dos pais.
- Notas de versão mostram investimento em onboarding, desempenho/estabilidade, clareza do plano Free vs Premium, PIN, notificações e correções de bugs.
- Implicação: priorizar onboarding curto, controle parental, regras transparentes de assinatura e canal simples para relatar problemas.
- Fontes: https://apps.apple.com/br/app/troke-kids-tarefas-e-mesada/id6759528076

### Rotininha
- Recursos anunciados: rotinas personalizadas, pontos/moedas, níveis, conquistas, hábitos e recompensas.
- Feedbacks positivos encontrados: um responsável relata maior participação/proatividade da criança; outro destaca simplicidade e apoio à autonomia.
- Implicação: progressão visual pode motivar, mas a configuração deve continuar simples.
- Fonte: https://apps.apple.com/br/app/rotininha/id6761617877

### Rotina Infantil
- Recursos anunciados: modelos de rotina prontos por objetivo e faixa etária, linha do tempo visual, indicação de “agora” e “a seguir”, prêmios, calendário e área parental.
- Feedback público: avaliações insuficientes para uma visão geral na App Store.
- Implicação: modelos prontos por idade/contexto podem reduzir o esforço inicial; linha do tempo pode ajudar a criança a entender a sequência.
- Fonte: https://apps.apple.com/br/app/rotina-infantil/id6807030141

### Daily Kids
- Recursos anunciados: rotina por etapas, personagens, conquistas, mini-jogos, brincadeiras presenciais sem tela, recompensas e múltiplos perfis.
- Implicação: considerar recompensas que incentivem interação real com a família, não apenas mais tempo de tela.
- Fonte: https://apps.apple.com/br/app/daily-kids-rotina-infantil/id6763836223

## Síntese dos feedbacks
### Sinais positivos recorrentes
1. Simplicidade e facilidade para entender o que fazer.
2. Recompensas personalizadas e progresso visível para a criança.
3. Participação dos responsáveis na aprovação e definição de combinados.
4. Maior previsibilidade da rotina e apoio à autonomia.
5. Personagens, animações e conquistas podem tornar o processo mais envolvente.

### Riscos/fricções a prevenir
1. Configuração inicial longa ou começar com uma tela em branco.
2. Falhas ao adicionar tarefas/horários, sincronizar ou ativar assinatura.
3. Regras pouco claras sobre o que é gratuito e o que é pago.
4. Criança acessar configurações de responsáveis.
5. Recompensas dependerem exclusivamente de tela ou dinheiro.
6. Notificações excessivas ou pouco oportunas.

## Backlog recomendado para o Rotina Mágica
Prioridade P0 — confiabilidade e confiança
- Testar criar, editar, excluir e repetir tarefas em dias/horários diferentes.
- Garantir que conclusão, estrelas, progresso e recompensa sejam consistentes após recarregar/reabrir o app.
- Proteger ações de responsáveis e evitar que a criança altere rotinas/recompensas sem autorização.
- Exibir preços, limites e regras do plano antes de confirmar assinatura; garantir estados claros de carregamento, sucesso e erro.

Prioridade P1 — reduzir esforço dos pais
- Onboarding curto com opção “usar rotina pronta” e “personalizar”.
- Modelos editáveis: manhã, depois da escola, higiene, estudo e hora de dormir.
- Opção de copiar uma rotina para outros dias e editar horários com poucos toques.
- Permitir ao responsável aprovar ou corrigir tarefas, se esse fluxo estiver alinhado ao conceito atual do produto.

Prioridade P1 — motivação infantil
- Mascote com estados visuais/emocionais e feedback breve ao concluir tarefas.
- Progresso diário fácil de entender, metas e conquistas por consistência.
- Recompensas personalizadas definidas pela família, incluindo atividades fora da tela.
- Evitar punições excessivas; enfatizar esforço, consistência e incentivo positivo.

Prioridade P2 — retenção e melhoria contínua
- Notificações configuráveis e sem excesso.
- Visão semanal simples para responsáveis.
- Canal “Enviar feedback/relatar problema” dentro do app.
- Pergunta opcional após alguns dias de uso: “O que ficou difícil?” e “O que ajudou mais?”
- Instrumentar eventos de produto com respeito à privacidade: início do onboarding, primeira rotina criada, primeira tarefa concluída, retorno semanal, falhas e cancelamento.

## Critérios de validação antes de declarar melhoria
- Testar em celular e desktop, se ambos forem suportados.
- Verificar estados vazios, carregamento, erro, offline e retomada de sessão.
- Testar com pelo menos 5 famílias; observar se conseguem criar a primeira rotina sem ajuda.
- Medir: conclusão do onboarding, tempo até primeira tarefa, tarefas concluídas por semana, retorno após 7 dias e erros reportados.
- Não tratar correlação ou feedback de poucas avaliações como prova de impacto.

## Próxima etapa técnica
O repositório `kovacsruan-stack/projetos-google-studio` está acessível, mas no momento contém apenas um README de apresentação do AI Studio; o código-fonte do Rotina Mágica não está nele. Este documento registra a pesquisa, mas não altera o aplicativo. Para implementar e testar as melhorias no produto, primeiro é necessário sincronizar/exportar o código atual do Rotina Mágica para este repositório ou disponibilizar o projeto/fonte do Google AI Studio.
