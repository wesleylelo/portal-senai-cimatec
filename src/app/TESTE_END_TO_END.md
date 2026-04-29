# 🧪 Teste End-to-End - Integração N8N + TIA

## 📋 Cenário de Teste Completo

Este documento guia você através de um teste completo do sistema, desde o login até interações complexas com o assistente.

---

## 🎯 Objetivo do Teste

Validar que toda a stack funciona corretamente:
- ✅ Autenticação Supabase
- ✅ OAuth Google Calendar
- ✅ Integração N8N + GPT-4
- ✅ Fallback para processamento local
- ✅ CRUD de eventos
- ✅ Memória conversacional

---

## 🚀 Pré-requisitos

Antes de começar o teste:
- [x] Sistema deployado e rodando
- [x] N8N configurado e ativo
- [x] API Key OpenAI válida
- [x] Google OAuth configurado
- [x] Webhook URL adicionada ao backend

---

## 📝 Teste 1: Login e Autenticação

### Passo 1.1: Acessar Portal

1. Abra o navegador em modo anônimo
2. Acesse: `https://seu-app.com`
3. **Resultado esperado:**
   - ✅ Página de login aparece
   - ✅ Logo do CIMATEC visível
   - ✅ Campos email e senha

### Passo 1.2: Fazer Login

1. Digite:
   - Email: `docente@cimatec.fieb.org.br`
   - Senha: `senai2025`
2. Clique em "Entrar"
3. **Resultado esperado:**
   - ✅ Redirecionado para dashboard
   - ✅ Nome do usuário aparece
   - ✅ Menu com "TIA" e "Calendário" visível

**Status:** [ ] Passou [ ] Falhou

**Problemas encontrados:**
```
(descreva aqui se houver)
```

---

## 📝 Teste 2: Conectar Google Calendar

### Passo 2.1: Acessar TIA

1. Clique em "TIA" no menu
2. **Resultado esperado:**
   - ✅ Interface de chat carrega
   - ✅ Mensagem de boas-vindas da TIA
   - ✅ Alerta pedindo conexão com Google Calendar

### Passo 2.2: Iniciar OAuth

1. Clique em "Conectar Google Calendar"
2. **Resultado esperado:**
   - ✅ Popup abre
   - ✅ Tela do Google aparece
   - ✅ Solicitação de permissões visível

### Passo 2.3: Autorizar

1. Selecione sua conta Google
2. Clique em "Permitir"
3. **Resultado esperado:**
   - ✅ Página de sucesso aparece
   - ✅ Popup fecha após 3 segundos
   - ✅ Badge "✓ Conectado ao Google Calendar" aparece
   - ✅ Campo de mensagem fica habilitado

**Status:** [ ] Passou [ ] Falhou

**Logs esperados (Console do Backend):**
```
POST /auth/google?userId=...
→ Retorna authUrl

GET /auth/google/callback?code=...&state=...
→ Troca code por tokens
→ Salva no KV Store
→ Retorna HTML de sucesso
```

---

## 📝 Teste 3: Chat Básico - Consulta

### Passo 3.1: Saudação

1. Digite: `oi`
2. Pressione Enter
3. **Resultado esperado:**
   - ✅ Mensagem aparece no chat (usuário)
   - ✅ Indicador de "digitando..." aparece
   - ✅ TIA responde em 1-3 segundos
   - ✅ Resposta amigável e contextual

**Exemplo de resposta esperada:**
```
Bom dia! 😊 Como posso ajudá-lo hoje? Posso mostrar seus compromissos, 
agendar novas reuniões ou ajudá-lo com outras tarefas relacionadas ao 
seu calendário.
```

**Status:** [ ] Passou [ ] Falhou

**Logs esperados:**
```
🤖 Processando mensagem via N8N...
   userId: user_...
   message: "oi"
   events: X eventos encontrados

✅ Resposta recebida do N8N
   executionTime: ~1500ms
```

---

### Passo 3.2: Consultar Eventos de Hoje

1. Digite: `quais são meus compromissos hoje?`
2. **Resultado esperado:**
   - ✅ TIA lista eventos de hoje
   - ✅ Formato organizado e legível
   - ✅ Inclui horários, títulos e locais
   - ✅ Se não tiver eventos, informa claramente

**Exemplo de resposta esperada (com eventos):**
```
Você tem 2 compromissos para hoje:

1. **Reunião de Equipe**
   ⏰ 09:00 - 10:00
   📍 Sala 301

2. **Apresentação do Projeto**
   ⏰ 14:00 - 15:30
   📍 Auditório Principal
```

**Exemplo de resposta esperada (sem eventos):**
```
Você não tem nenhum compromisso agendado para hoje. Seu dia está livre! 🎉
```

**Status:** [ ] Passou [ ] Falhou

---

### Passo 3.3: Consultar Próxima Semana

1. Digite: `o que tenho essa semana?`
2. **Resultado esperado:**
   - ✅ TIA lista eventos dos próximos 7 dias
   - ✅ Agrupados por dia
   - ✅ Resumo do total de eventos

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 4: Criação de Evento

### Passo 4.1: Comando Completo

1. Digite: `agendar reunião sobre projeto X amanhã às 14h`
2. **Resultado esperado:**
   - ✅ TIA confirma criação do evento
   - ✅ Mostra detalhes (título, data, hora)
   - ✅ Evento aparece no Google Calendar
   - ✅ Mensagem de sucesso

**Exemplo de resposta esperada:**
```
✅ Perfeito! Agendei "Reunião sobre projeto X" para segunda-feira, 
20 de janeiro de 2026 às 14:00.

O evento foi adicionado ao seu Google Calendar!
```

### Passo 4.2: Verificar no Google Calendar

1. Abra Google Calendar no navegador
2. Verifique se evento foi criado
3. **Resultado esperado:**
   - ✅ Evento visível no calendário
   - ✅ Título correto
   - ✅ Data e hora corretos
   - ✅ Duração padrão de 1 hora

**Status:** [ ] Passou [ ] Falhou

**Logs esperados:**
```
🤖 Processando mensagem via N8N...
✅ Resposta recebida do N8N
   action: create
   eventData: { summary: "Reunião sobre projeto X", ... }

→ Google Calendar API: POST /calendars/primary/events
   ✅ Evento criado com sucesso
```

---

### Passo 4.3: Comando Incompleto (Teste de Conversação)

1. Digite: `preciso marcar reunião com Maria`
2. **Resultado esperado:**
   - ✅ TIA pede informações faltantes
   - ✅ Pergunta sobre data/hora
   - ✅ Tom conversacional

**Exemplo de resposta:**
```
Claro! Vou ajudá-lo a agendar a reunião com Maria. 😊

Quando você prefere?
• Amanhã?
• Esta semana?
• Próxima semana?

E que horário funciona melhor?
```

3. Responda: `amanhã de tarde`

4. **Resultado esperado:**
   - ✅ TIA sugere horários disponíveis
   - ✅ Mantém contexto (lembra que é com Maria)

5. Responda: `14h tá bom`

6. **Resultado esperado:**
   - ✅ Evento criado
   - ✅ Confirmação clara

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 5: Linguagem Natural e Erros

### Passo 5.1: Gírias e Informal

1. Digite: `bora ver oq eu tenho hj`
2. **Resultado esperado (com N8N):**
   - ✅ TIA entende apesar da escrita informal
   - ✅ Lista eventos de hoje
   - ✅ Resposta natural

**Resultado esperado (fallback local):**
   - ⚠️ Pode não entender perfeitamente
   - ⚠️ Pode responder com menu de opções

**Status:** [ ] Passou [ ] Falhou

---

### Passo 5.2: Erros de Digitação

1. Digite: `quias sao minhas reuunioess amanha?`
2. **Resultado esperado (com N8N):**
   - ✅ TIA entende apesar dos erros
   - ✅ Lista eventos de amanhã
   - ✅ Não menciona os erros

**Status:** [ ] Passou [ ] Falhou

---

### Passo 5.3: Perguntas Complexas

1. Digite: `tô muito ocupado essa semana?`
2. **Resultado esperado (com N8N):**
   - ✅ TIA analisa a agenda
   - ✅ Dá opinião sobre ocupação
   - ✅ Oferece insights ou sugestões

**Exemplo de resposta:**
```
Olha, sua semana está bem cheia! 😅

Você tem 12 compromissos distribuídos:
• Segunda: 3 reuniões
• Terça: 4 reuniões (dia mais pesado!)
• Quarta: 2 reuniões
• Quinta: 1 reunião (dia mais leve!)
• Sexta: 2 reuniões

Quer que eu ajude a reorganizar algo?
```

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 6: Memória Conversacional

### Passo 6.1: Contexto de Conversa

**Mensagem 1:** `quanto tempo tenho livre amanhã?`

**Resposta esperada:**
```
Amanhã você tem bastante tempo livre! 🎉

Único compromisso:
• 14:00 - 15:00: Reunião Semanal

Horários livres:
• Manhã toda (até 14h)
• Após 15h até o fim do dia

Total: 8 horas livres!
```

**Mensagem 2:** `bora usar das 10 as 12 pra fazer aquele treinamento`

**Resposta esperada (com N8N + memória):**
```
Show! 👍 Vou bloquear das 10h às 12h para o treinamento amanhã.

✅ Agendado:
📌 Treinamento
📅 Amanhã (20/jan)
⏰ 10:00 - 12:00

Pronto! Ainda sobram 6 horas livres.
```

**Mensagem 3:** `na verdade melhor das 9 as 11`

**Resposta esperada (com memória):**
```
Sem problema! Vou ajustar o horário do treinamento. 😊

Mudando de 10h-12h para 09h-11h...

✅ Atualizado:
📌 Treinamento
⏰ NOVO horário: 09:00 - 11:00

Tudo certo! Mais alguma coisa?
```

**Status:** [ ] Passou [ ] Falhou

**Nota:** Se memória não funcionar, TIA vai criar novo evento ao invés de atualizar.

---

## 📝 Teste 7: Fallback para Local

### Passo 7.1: Desativar N8N

1. No N8N, desative o workflow
2. Ou remova a variável `N8N_WEBHOOK_URL`

### Passo 7.2: Testar Consulta

1. Digite: `quais meus compromissos hoje?`
2. **Resultado esperado:**
   - ✅ Sistema usa processamento local
   - ✅ Resposta ainda funciona (menos natural)
   - ✅ Sem erros
   - ✅ Resposta mais rápida (~100ms)

**Logs esperados:**
```
⚠️ N8N retornou erro: Connection refused

🔄 Fallback para processamento local...

ℹ️ Processamento local concluído
   executionTime: 78ms
```

### Passo 7.3: Reativar N8N

1. Reative o workflow
2. Ou adicione a variável de volta
3. Digite: `oi`
4. **Resultado esperado:**
   - ✅ Sistema volta a usar N8N
   - ✅ Logs mostram "🤖 Processando via N8N"

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 8: Performance

### Passo 8.1: Medir Latência

Execute 10 consultas simples e meça o tempo:

| # | Mensagem | Tempo (ms) | Usou N8N? |
|---|----------|------------|-----------|
| 1 | oi       | ___        | ☐ Sim ☐ Não |
| 2 | quais meus compromissos hoje | ___ | ☐ Sim ☐ Não |
| 3 | e amanhã? | ___       | ☐ Sim ☐ Não |
| 4 | próximo compromisso | ___ | ☐ Sim ☐ Não |
| 5 | obrigado | ___        | ☐ Sim ☐ Não |

**Métricas esperadas:**
- Com N8N: 800ms - 3000ms
- Local: 50ms - 200ms

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 9: Logs e Monitoramento

### Passo 9.1: Verificar Logs do Backend

1. Acesse console do Supabase Edge Functions
2. Verifique logs da última hora
3. **Itens para verificar:**
   - ✅ Todas requisições logadas
   - ✅ Emojis indicam status (🤖 ✅ ⚠️ ℹ️)
   - ✅ Erros têm contexto completo
   - ✅ Nenhum token/secret vazado

### Passo 9.2: Verificar Execuções N8N

1. Acesse N8N → Executions
2. Verifique últimas 10 execuções
3. **Itens para verificar:**
   - ✅ Todas com status "Success" (verde)
   - ✅ Tempo de execução razoável (< 5s)
   - ✅ Dados fluem entre nós corretamente
   - ✅ Sem erros de parsing JSON

**Status:** [ ] Passou [ ] Falhou

---

## 📝 Teste 10: Casos Extremos

### Passo 10.1: Mensagem Muito Longa

1. Digite uma mensagem com 500+ caracteres
2. **Resultado esperado:**
   - ✅ Sistema processa sem erro
   - ✅ Resposta relevante
   - ✅ Sem timeout

### Passo 10.2: Caracteres Especiais

1. Digite: `agendar "Reunião #1" às 14:00 (importante!!!)`
2. **Resultado esperado:**
   - ✅ Caracteres especiais preservados
   - ✅ Evento criado com título correto

### Passo 10.3: Spam de Mensagens

1. Envie 10 mensagens em 5 segundos
2. **Resultado esperado:**
   - ✅ Rate limiting ativa (se configurado)
   - ✅ Ou todas processadas corretamente
   - ✅ Sem crash do sistema

**Status:** [ ] Passou [ ] Falhou

---

## 📊 Resumo dos Testes

### Resultados Gerais

| Categoria | Passou | Falhou | N/A |
|-----------|--------|--------|-----|
| Login e Auth | ☐ | ☐ | ☐ |
| Google OAuth | ☐ | ☐ | ☐ |
| Chat Básico | ☐ | ☐ | ☐ |
| Criação Eventos | ☐ | ☐ | ☐ |
| Linguagem Natural | ☐ | ☐ | ☐ |
| Memória Conversacional | ☐ | ☐ | ☐ |
| Fallback Local | ☐ | ☐ | ☐ |
| Performance | ☐ | ☐ | ☐ |
| Logs/Monitoramento | ☐ | ☐ | ☐ |
| Casos Extremos | ☐ | ☐ | ☐ |

### Taxa de Sucesso Geral

**[ ___ ] / 10 testes passaram**

---

## 🐛 Problemas Encontrados

### Problema 1
**Descrição:**
```
(descreva o problema)
```

**Severidade:** [ ] Crítico [ ] Alto [ ] Médio [ ] Baixo

**Como reproduzir:**
```
1. 
2. 
3. 
```

**Solução proposta:**
```
(descreva a solução)
```

---

### Problema 2
(adicione mais conforme necessário)

---

## ✅ Checklist Final

Antes de considerar o teste completo:

- [ ] Todos os testes principais passaram
- [ ] N8N responde consistentemente
- [ ] Fallback funciona quando necessário
- [ ] Logs estão claros e úteis
- [ ] Performance dentro do esperado
- [ ] Nenhum erro crítico encontrado
- [ ] Documentação de problemas completa
- [ ] Próximos passos definidos

---

## 📝 Observações Adicionais

```
(adicione quaisquer observações relevantes)
```

---

## 🎯 Próximos Passos

Com base nos resultados:

**Se todos testes passaram:**
1. ✅ Sistema pronto para produção
2. ✅ Configurar monitoramento contínuo
3. ✅ Treinar usuários finais
4. ✅ Preparar documentação de uso

**Se houver problemas:**
1. 🔧 Corrigir issues críticos primeiro
2. 🔧 Re-executar testes afetados
3. 🔧 Documentar workarounds temporários
4. 🔧 Planejar melhorias futuras

---

**Data do Teste:** ___/___/______

**Testado por:** _________________

**Versão do Sistema:** _________________

**Ambiente:** [ ] Desenvolvimento [ ] Staging [ ] Produção

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵
