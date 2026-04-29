# 🏗️ Arquitetura Completa - Sistema TIA com N8N

## 📐 Diagrama de Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Tailwind)                  │
│  ┌────────────────┐  ┌────────────────┐  ┌─────────────────────┐   │
│  │  Login Page    │  │   Dashboard    │  │   TIA Chat          │   │
│  │                │──▶│                │──▶│                     │   │
│  │  • Auth UI     │  │  • Menu        │  │  • Chat Interface   │   │
│  │  • Supabase    │  │  • TIA/Cal     │  │  • Message History  │   │
│  └────────────────┘  └────────────────┘  │  • OAuth Status     │   │
│                                           └──────────┬──────────┘   │
└──────────────────────────────────────────────────────┼──────────────┘
                                                       │
                                                       │ HTTPS
                                                       │
┌──────────────────────────────────────────────────────▼──────────────┐
│                    SUPABASE EDGE FUNCTIONS                           │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  /make-server-76b8c4ac/ai/chat                               │   │
│  │                                                               │   │
│  │  1. Valida userId e accessToken                              │   │
│  │  2. Busca eventos do Google Calendar                         │   │
│  │  3. Verifica se N8N_WEBHOOK_URL está configurado             │   │
│  │     ├─ SIM: Envia para N8N (processamento IA)               │   │
│  │     └─ NÃO: Processa localmente (regex + regras)            │   │
│  │  4. Retorna resposta para frontend                           │   │
│  └───────────────────┬──────────────────────────────────────────┘   │
│                      │                                               │
│  ┌──────────────────▼──────────────────────────────────────────┐   │
│  │  /make-server-76b8c4ac/auth/google                           │   │
│  │  • Gera URL de autenticação OAuth                            │   │
│  │  • Callback: Troca code por tokens                           │   │
│  │  • Salva tokens no KV Store                                  │   │
│  └───────────────────┬──────────────────────────────────────────┘   │
│                      │                                               │
│  ┌──────────────────▼──────────────────────────────────────────┐   │
│  │  KV STORE (Supabase Postgres)                                │   │
│  │  • google_tokens_{userId}                                    │   │
│  │  • conversation_{userId} (se N8N ativo)                      │   │
│  └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
                      │
                      │ Webhook POST
                      │
┌─────────────────────▼──────────────────────────────────────────────┐
│                           N8N WORKFLOW                              │
│                                                                     │
│  ┌─────────────┐   ┌──────────────┐   ┌────────────────────┐      │
│  │  Webhook    │──▶│ Extrair      │──▶│ Buscar Histórico  │      │
│  │  Receber    │   │ Dados        │   │ (KV Store)        │      │
│  └─────────────┘   └──────────────┘   └─────────┬──────────┘      │
│                                                  │                 │
│                                    ┌─────────────▼──────────────┐  │
│                                    │ Preparar Contexto Completo │  │
│                                    │ • Eventos do calendar      │  │
│                                    │ • Histórico de conversa    │  │
│                                    │ • Metadados do usuário     │  │
│                                    └─────────────┬──────────────┘  │
│                                                  │                 │
│                                    ┌─────────────▼──────────────┐  │
│                                    │ Analisar Intenção         │  │
│                                    │ • Sentimento              │  │
│                                    │ • Urgência                │  │
│                                    │ • Intent (query/create)   │  │
│                                    └─────────────┬──────────────┘  │
│                                                  │                 │
│  ┌──────────────────────────────────────────────▼─────────────┐   │
│  │                    GPT-4 / Claude / Gemini                  │   │
│  │                                                             │   │
│  │  System Prompt:                                            │   │
│  │  • Você é TIA, assistente do CIMATEC                       │   │
│  │  • Personalidade: amigável, profissional                   │   │
│  │  • Contexto: eventos + histórico                           │   │
│  │  • Capacidades: CRUD calendário                            │   │
│  │  • Output: JSON estruturado                                │   │
│  │                                                             │   │
│  │  User Prompt: {{ mensagem do usuário }}                    │   │
│  │                                                             │   │
│  │  Output:                                                    │   │
│  │  {                                                          │   │
│  │    "response": "texto da resposta",                        │   │
│  │    "action": "query|create|update|delete|none",            │   │
│  │    "eventData": { ... }                                    │   │
│  │  }                                                          │   │
│  └──────────────────────────────┬──────────────────────────────┘   │
│                                 │                                  │
│                   ┌─────────────▼──────────────┐                   │
│                   │ Processar Resposta GPT     │                   │
│                   │ • Parse JSON               │                   │
│                   │ • Validar estrutura        │                   │
│                   │ • Atualizar histórico      │                   │
│                   └─────────────┬──────────────┘                   │
│                                 │                                  │
│          ┌──────────────────────┴──────────────────┐               │
│          │                                         │               │
│  ┌───────▼────────┐                    ┌──────────▼─────────┐     │
│  │ Salvar         │                    │ Precisa Executar   │     │
│  │ Histórico      │                    │ Ação no Calendar?  │     │
│  │ (KV Store)     │                    └──────────┬─────────┘     │
│  └────────────────┘                               │               │
│                                         ┌─────────┴──────────┐    │
│                                         │ SIM       │ NÃO    │    │
│                                         │           │        │    │
│                              ┌──────────▼─┐    ┌───▼───┐    │    │
│                              │ Google     │    │Respond│    │    │
│                              │ Calendar   │    │ JSON  │    │    │
│                              │ API        │    └───────┘    │    │
│                              │ • POST     │                 │    │
│                              │ • PUT      │                 │    │
│                              │ • DELETE   │                 │    │
│                              └──────┬─────┘                 │    │
│                                     │                       │    │
│                              ┌──────▼───────────────────────▼┐   │
│                              │   Respond to Webhook         │   │
│                              │   { response, success }      │   │
│                              └──────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
                              │
                              │ JSON Response
                              │
┌─────────────────────────────▼──────────────────────────────────┐
│                    GOOGLE CALENDAR API                          │
│                                                                 │
│  • GET /calendars/primary/events                               │
│  • POST /calendars/primary/events                              │
│  • PUT /calendars/primary/events/{eventId}                     │
│  • DELETE /calendars/primary/events/{eventId}                  │
│                                                                 │
│  Authentication: Bearer {access_token}                         │
│  Auto-refresh com refresh_token                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Fluxo de Mensagem Completo

### Cenário: Usuário pergunta "quais meus compromissos hoje?"

```
┌─────────┐
│  PASSO 1│  Usuário digita e clica "Enviar"
└────┬────┘
     │
     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend: TIAChat.tsx                                   │
│                                                         │
│ • setIsTyping(true)                                     │
│ • Adiciona mensagem do usuário ao estado                │
│ • Chama sendAIMessage(userId, "quais meus...")          │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend: utils/googleCalendar.ts                       │
│                                                         │
│ export async function sendAIMessage(userId, message) {  │
│   const response = await fetch(                         │
│     `${supabaseUrl}/functions/v1/make-server.../ai/chat`,│
│     {                                                   │
│       method: 'POST',                                   │
│       body: JSON.stringify({ userId, message })         │
│     }                                                   │
│   );                                                    │
│   return response.json();                               │
│ }                                                       │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────┐
│  PASSO 2│  Backend Supabase recebe requisição
└────┬────┘
     │
     ▼
┌─────────────────────────────────────────────────────────┐
│ Supabase: /supabase/functions/server/index.tsx         │
│                                                         │
│ app.post('/make-server-76b8c4ac/ai/chat', async (c) => {│
│   const { message, userId } = await c.req.json();      │
│                                                         │
│   // 1. Verificar autenticação Google                  │
│   const accessToken = await getValidAccessToken(userId);│
│                                                         │
│   // 2. Buscar eventos do Google Calendar              │
│   const events = await fetchGoogleEvents(accessToken); │
│                                                         │
│   // 3. Verificar se N8N está configurado              │
│   const n8nUrl = Deno.env.get('N8N_WEBHOOK_URL');      │
│                                                         │
│   if (n8nUrl) {                                         │
│     // CAMINHO A: Processar com N8N                    │
│     return await processWithN8N(...)                   │
│   } else {                                              │
│     // CAMINHO B: Processar localmente                 │
│     return await processUserMessage(...)               │
│   }                                                     │
│ });                                                     │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
                    ┌────┴────┐
                    │ N8N URL │
                    │ exists? │
                    └────┬────┘
                         │
         ┌───────────────┴────────────────┐
         │ SIM                            │ NÃO
         ▼                                ▼
┌─────────┐                      ┌─────────┐
│  PASSO 3│ Processar com N8N    │  PASSO 3│ Processar Local
└────┬────┘                      └────┬────┘
     │                                │
     ▼                                ▼
┌──────────────────────┐    ┌──────────────────────────┐
│ POST para N8N:       │    │ function processUser     │
│                      │    │ Message():               │
│ {                    │    │                          │
│   userId,            │    │ if (msg.match(          │
│   message,           │    │   /hoje.*compromisso/)) {│
│   events: JSON,      │    │   // Filtrar eventos    │
│   accessToken,       │    │   // de hoje            │
│   supabaseUrl        │    │   return formatResponse│
│ }                    │    │ }                        │
└──────┬───────────────┘    └───────┬──────────────────┘
       │                            │
       ▼                            │
┌─────────┐                         │
│  PASSO 4│ N8N processa            │
└────┬────┘                         │
     │                              │
     ▼                              │
┌──────────────────────────────┐   │
│ N8N Workflow:                │   │
│                              │   │
│ 1. Buscar histórico KV       │   │
│ 2. Preparar contexto         │   │
│ 3. Analisar sentimento       │   │
│ 4. Enviar para GPT-4:        │   │
│                              │   │
│    System: "Você é TIA..."   │   │
│    User: "quais meus..."     │   │
│    Context: [eventos...]     │   │
│                              │   │
│ 5. GPT-4 responde:           │   │
│    {                         │   │
│      response: "Olá! Hoje... │   │
│      action: "query"         │   │
│    }                         │   │
│                              │   │
│ 6. Salvar histórico          │   │
│ 7. Retornar JSON             │   │
└──────┬───────────────────────┘   │
       │                           │
       ▼                           │
┌─────────┐                        │
│  PASSO 5│ Resposta retorna       │
└────┬────┘                        │
     │                             │
     └──────────────┬──────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────┐
│ Backend recebe resposta e envia para frontend: │
│                                                 │
│ return c.json({                                 │
│   response: "Olá! Hoje você tem 2..."          │
│ });                                             │
└────────────────────┬────────────────────────────┘
                     │
                     ▼
┌─────────┐
│  PASSO 6│ Frontend exibe resposta
└────┬────┘
     │
     ▼
┌─────────────────────────────────────────────────┐
│ TIAChat.tsx:                                    │
│                                                 │
│ const tiaResponse = {                           │
│   id: Date.now(),                               │
│   text: response, // "Olá! Hoje você tem..."   │
│   sender: 'tia',                                │
│   timestamp: new Date()                         │
│ };                                              │
│                                                 │
│ setMessages(prev => [...prev, tiaResponse]);   │
│ setIsTyping(false);                             │
└─────────────────────────────────────────────────┘
```

**Tempo total estimado:**
- Com N8N + GPT-4: **1.5 - 3 segundos**
- Processamento local: **50 - 200ms**

---

## 🔐 Fluxo de Autenticação OAuth

```
┌──────────┐
│ Usuário  │
│ clica    │
│ "Conectar│
│ Google"  │
└────┬─────┘
     │
     ▼
┌─────────────────────────────────────────────┐
│ Frontend chama getAuthUrl(userId)           │
└────────┬────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────────┐
│ Backend: /auth/google?userId={userId}           │
│                                                  │
│ 1. Gera URL OAuth com:                           │
│    • client_id (do env)                          │
│    • redirect_uri (callback)                     │
│    • scope (calendar)                            │
│    • state (userId para rastreamento)            │
│                                                  │
│ 2. Retorna:                                      │
│    {                                             │
│      authUrl: "https://accounts.google.com/..."  │
│    }                                             │
└────────┬─────────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│ Frontend abre popup com authUrl              │
│ window.open(authUrl, 'Google Auth', ...)     │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│ GOOGLE:                                     │
│ Usuário vê tela de consentimento            │
│ • Ver e gerenciar eventos do calendário     │
│                                             │
│ Usuário clica "Permitir"                    │
└────────┬────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│ Google redireciona para:                            │
│ {supabaseUrl}/functions/v1/make-server.../auth/    │
│ google/callback?code=ABCD1234&state=userId          │
└────────┬────────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────────┐
│ Backend: /auth/google/callback                     │
│                                                    │
│ 1. Extrai code e userId (state)                   │
│                                                    │
│ 2. Troca code por tokens com Google:              │
│    POST https://oauth2.googleapis.com/token       │
│    {                                               │
│      code,                                         │
│      client_id,                                    │
│      client_secret,                                │
│      redirect_uri,                                 │
│      grant_type: 'authorization_code'              │
│    }                                               │
│                                                    │
│ 3. Recebe tokens:                                  │
│    {                                               │
│      access_token: "ya29...",                      │
│      refresh_token: "1//...",                      │
│      expires_in: 3600                              │
│    }                                               │
│                                                    │
│ 4. Salva no KV Store:                              │
│    key: google_tokens_{userId}                     │
│    value: JSON.stringify({                         │
│      access_token,                                 │
│      refresh_token,                                │
│      expires_at: now + expires_in                  │
│    })                                              │
│                                                    │
│ 5. Retorna HTML de sucesso                         │
│    "Autenticação Concluída!"                       │
│    (fecha popup após 3s)                           │
└────────┬───────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────┐
│ Frontend detecta popup fechado         │
│ → Chama checkAuth() novamente          │
│ → Atualiza isAuthenticated = true      │
│ → Mostra badge "✓ Conectado"           │
└────────────────────────────────────────┘
```

---

## 💾 Estrutura de Dados

### KV Store (Supabase Postgres)

```sql
-- Tabela: kv_store_76b8c4ac
CREATE TABLE kv_store_76b8c4ac (
  key VARCHAR(255) PRIMARY KEY,
  value TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Exemplos de dados:

-- 1. Tokens Google OAuth
key: "google_tokens_user123"
value: {
  "access_token": "ya29.a0AfB_byD...",
  "refresh_token": "1//0gHd...",
  "expires_at": 1705766400000
}

-- 2. Histórico de Conversa (se N8N ativo)
key: "conversation_user123"
value: [
  {
    "role": "user",
    "content": "quais meus compromissos hoje?",
    "timestamp": "2026-01-18T10:30:00Z"
  },
  {
    "role": "assistant",
    "content": "Você tem 2 compromissos hoje...",
    "timestamp": "2026-01-18T10:30:02Z"
  }
]

-- 3. Cache de respostas (opcional)
key: "cache_response_hash123"
value: "Você tem 2 compromissos hoje..."

-- 4. Rate limiting
key: "rate_limit_user123"
value: [1705766400000, 1705766401000, ...]
```

---

## 🌐 Variáveis de Ambiente

```bash
# Supabase (já configurado automaticamente)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
SUPABASE_DB_URL=postgresql://...

# Google OAuth (você deve configurar)
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123...

# N8N Integration (você deve configurar)
N8N_WEBHOOK_URL=https://seu-n8n.app.n8n.cloud/webhook/tia-chat

# (Opcional) Se usar workflow avançado com cache
REDIS_URL=redis://...
```

---

## 📊 Métricas e Logs

### Logs do Backend (Console do Supabase)

```
🤖 Processando mensagem via N8N...
   userId: user_abc123
   message: "quais meus compromissos hoje?"
   events: 5 eventos encontrados

✅ Resposta recebida do N8N
   executionTime: 1847ms
   confidence: 0.95
   action: query

---

⚠️ N8N retornou erro: 500
   error: "Timeout waiting for LLM response"

🔄 Fallback para processamento local...

ℹ️ Processamento local concluído
   executionTime: 78ms
   pattern: "hoje.*compromisso"
   matched: true
```

---

## 🎯 Pontos de Decisão na Arquitetura

### 1. **Usar N8N ou Processar Localmente?**

**Decisão automática baseada em:**
- ✅ N8N_WEBHOOK_URL está configurado?
- ✅ N8N responde em < 5s?
- ❌ Erro ao chamar N8N → Fallback local

---

### 2. **Qual modelo de LLM usar?** (no N8N)

**Opções:**
- **GPT-4o**: Melhor qualidade, mais caro (~$0.01/req)
- **GPT-3.5-Turbo**: Rápido e barato (~$0.002/req)
- **Claude 3**: Alternativa, bom com contexto longo
- **Gemini**: Gratuito até certo limite

**Recomendação:**
- Queries simples → GPT-3.5
- Criação de eventos → GPT-4
- Análises complexas → GPT-4 ou Claude

---

### 3. **Quanto de histórico manter?**

**Configuração atual:**
- Últimas **20 mensagens** (10 pares user/assistant)
- Expira após **1 hora** de inatividade
- Armazenado no KV Store do Supabase

**Trade-off:**
- ↑ Mais histórico = Melhor contexto, maior custo LLM
- ↓ Menos histórico = Mais barato, perde contexto

---

## 🚀 Próximos Passos

Agora que você entende a arquitetura completa:

1. ✅ **Ler**: N8N_SETUP_RAPIDO.md
2. ⚙️ **Configurar**: N8N webhook + API Keys
3. 🧪 **Testar**: EXEMPLOS_COMPARACAO.md
4. 📈 **Otimizar**: N8N_OTIMIZACAO_DICAS.md
5. 📚 **Aprofundar**: N8N_INTEGRATION_GUIDE.md

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵

*Última atualização: 18 de janeiro de 2026*
