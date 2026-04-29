# 🚀 Configuração Rápida - Integração N8N + TIA

## ⏱️ Tempo estimado: 15 minutos

---

## 📋 Pré-requisitos

- [ ] Conta no N8N (https://n8n.io/) - pode usar a versão cloud ou self-hosted
- [ ] API Key da OpenAI (https://platform.openai.com/api-keys) - para GPT-4
- [ ] Sistema TIA já funcionando com Google Calendar conectado

---

## 🔧 Passo 1: Configurar N8N (5 min)

### 1.1 Importar o Workflow

1. Entre no seu N8N
2. Clique em **"Workflows"** → **"Add Workflow"** → **"Import from File"**
3. Selecione o arquivo: `/n8n-workflows/tia-basic-workflow.json`
4. Clique em **"Import"**

### 1.2 Configurar Credenciais OpenAI

1. No workflow importado, clique no nó **"GPT-4 Processar"**
2. Em **Credentials**, clique em **"Create New"**
3. Adicione sua API Key da OpenAI
4. Salve as credenciais

### 1.3 Ativar o Webhook

1. Clique no nó **"Webhook - Receber Mensagem"**
2. Copie a **Production URL** (algo como: `https://seu-n8n.app.n8n.cloud/webhook/tia-chat`)
3. Salve essa URL - você vai precisar dela!

### 1.4 Ativar o Workflow

1. No canto superior direito, mude de **"Inactive"** para **"Active"**
2. Pronto! Seu workflow está rodando 🎉

---

## 🔑 Passo 2: Configurar Backend Supabase (5 min)

### 2.1 Adicionar URL do N8N

1. Vá para o projeto no Figma Make
2. Na barra lateral, procure por **"Secrets"** ou **"Environment Variables"**
3. Você verá um modal para adicionar a variável `N8N_WEBHOOK_URL`
4. Cole a URL do webhook que você copiou no passo 1.3
5. Salve

**Exemplo:**
```
Nome: N8N_WEBHOOK_URL
Valor: https://seu-n8n.app.n8n.cloud/webhook/tia-chat
```

---

## ✅ Passo 3: Testar a Integração (5 min)

### 3.1 Fazer Login no Portal

1. Acesse o portal do SENAI CIMATEC
2. Faça login com:
   - Email: `docente@cimatec.fieb.org.br`
   - Senha: `senai2025`

### 3.2 Testar o TIA

1. Vá para a seção **"TIA"** no dashboard
2. Se ainda não conectou o Google Calendar, clique em **"Conectar Google Calendar"**
3. Autorize o acesso

### 3.3 Enviar Mensagens de Teste

**Teste 1 - Consulta Simples:**
```
Olá! Quais são meus compromissos de hoje?
```

**Resposta esperada:** TIA deve listar seus compromissos de forma natural e amigável.

**Teste 2 - Criar Evento:**
```
Agendar reunião sobre o novo sistema amanhã às 14h
```

**Resposta esperada:** TIA deve confirmar a criação do evento e adicionar ao Google Calendar.

**Teste 3 - Conversa Natural:**
```
Estou muito ocupado essa semana?
```

**Resposta esperada:** TIA deve analisar sua agenda e responder de forma humanizada.

---

## 🎯 Como Saber se Está Funcionando

### ✅ Indicadores de Sucesso:

1. **No Console do Backend (Logs do Supabase):**
   - Você verá: `🤖 Processando mensagem via N8N...`
   - Depois: `✅ Resposta recebida do N8N`

2. **No N8N (Executions):**
   - Cada mensagem gera uma nova execução
   - Status: **Success** (verde)
   - Você pode ver os dados fluindo entre os nós

3. **No Chat:**
   - Respostas mais naturais e humanizadas
   - Melhor compreensão de comandos vagos
   - Capacidade de criar eventos com comandos flexíveis

### ⚠️ Se Não Funcionar:

O sistema tem **fallback automático**:
- Se N8N estiver offline/com erro, o TIA usa processamento local
- Você verá nos logs: `🔄 Fallback para processamento local...`
- O sistema continua funcionando normalmente

---

## 🔍 Monitoramento e Debug

### Verificar Logs do N8N:

1. Vá em **"Executions"** no N8N
2. Veja as execuções recentes
3. Clique em uma execução para ver detalhes
4. Verifique se todos os nós estão verdes

### Verificar Logs do Backend:

1. No Supabase, vá em **Edge Functions** → **Logs**
2. Procure por mensagens com emoji:
   - 🤖 = Enviando para N8N
   - ✅ = Resposta recebida
   - ⚠️ = Erro ou fallback
   - ℹ️ = N8N não configurado

---

## 🎨 Personalizações Opcionais

### Ajustar Temperatura do GPT-4

No nó **"GPT-4 Processar"**, em **Options**:
- **Temperature**: 
  - `0.3` = Mais preciso e consistente
  - `0.7` = Balanceado (padrão)
  - `1.0` = Mais criativo e variado

### Adicionar Memória Conversacional

Adicione um nó **Redis** ou use o KV Store do Supabase para lembrar conversas anteriores.

### Integrar com Outros Serviços

Adicione nós do N8N para:
- **Slack**: Notificar equipe sobre reuniões
- **Email**: Enviar confirmações
- **Google Meet**: Criar links automaticamente
- **Notion**: Sincronizar agenda

---

## 🆘 Problemas Comuns

### Problema 1: "N8N não configurado"
**Solução:** Verifique se a variável `N8N_WEBHOOK_URL` foi adicionada corretamente.

### Problema 2: Erro 401 no Google Calendar
**Solução:** Reconecte sua conta do Google Calendar no portal.

### Problema 3: GPT-4 retorna erro
**Solução:** 
- Verifique se sua API Key da OpenAI está válida
- Verifique se tem créditos na conta OpenAI
- Tente usar GPT-3.5 temporariamente

### Problema 4: Workflow não ativa
**Solução:**
- Verifique se todas as credenciais estão configuradas
- Teste o webhook manualmente com Postman/Insomnia

---

## 📊 Exemplo de Teste Completo

### Cenário: Agendar múltiplas reuniões

**Você:** 
```
Preciso agendar 3 reuniões essa semana. Pode me ajudar?
```

**TIA (com N8N + GPT-4):**
```
Claro! 😊 Vou ajudá-lo a organizar suas reuniões.

Para cada reunião, preciso saber:
1. Com quem será a reunião?
2. Qual o assunto principal?
3. Que dia e horário prefere?
4. Quanto tempo vai durar?

Vamos começar pela primeira reunião. Pode me dar essas informações?
```

**Você:**
```
1. Reunião com equipe de TI sobre infraestrutura, terça às 10h, 1 hora
```

**TIA:**
```
Perfeito! ✅

📌 Reunião agendada com sucesso:
• Título: Reunião com Equipe de TI - Infraestrutura
• Data: Terça-feira, 21 de janeiro de 2026
• Horário: 10:00 - 11:00
• Local: (adicione um local se desejar)

O evento foi adicionado ao seu Google Calendar!

Agora vamos para a segunda reunião. Quais são os detalhes?
```

---

## 🎓 Próximos Passos

Após configurar a integração básica, você pode:

1. ✅ Explorar o guia completo: `/N8N_INTEGRATION_GUIDE.md`
2. 🔧 Criar workflows customizados para seu caso de uso
3. 📈 Adicionar analytics e métricas
4. 🤖 Experimentar com Claude, Gemini ou outros LLMs
5. 🔗 Integrar com sistemas internos do CIMATEC

---

## 📞 Suporte

- **Documentação N8N**: https://docs.n8n.io
- **OpenAI API Docs**: https://platform.openai.com/docs
- **Community N8N**: https://community.n8n.io

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵

*Última atualização: 18 de janeiro de 2026*
