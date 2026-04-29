# 📸 Tutorial Visual N8N - Com Prints e Exemplos

> **Guia com imagens e descrições visuais para facilitar a configuração**

---

## 🎯 O Que Você Vai Ver

Este guia complementa o [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md) com **descrições visuais detalhadas** de cada tela que você verá durante a configuração.

---

## 1️⃣ Tela Inicial do N8N

### O Que Você Vai Ver:

```
┌─────────────────────────────────────────────────────────┐
│  N8N                                    [Sua Foto] ▼    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  📂 Workflows                                            │
│  ⚡ Executions                                           │
│  🔑 Credentials                                          │
│  ⚙️  Settings                                            │
│                                                          │
│                  ┌───────────────────┐                   │
│                  │  + New Workflow   │                   │
│                  └───────────────────┘                   │
│                                                          │
│  Recent Workflows:                                       │
│  (nenhum ainda)                                          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

1. ✅ Localize o menu lateral esquerdo (📂 Workflows, ⚡ Executions, etc.)
2. ✅ Clique em **"Workflows"** (ícone de pasta)
3. ✅ Você verá o botão **"+ New Workflow"** no centro

---

## 2️⃣ Importar Workflow

### Tela: Menu de Criação

```
┌─────────────────────────────────────────────────────────┐
│  📂 Workflows                                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  [+ New Workflow ▼]                                      │
│    │                                                     │
│    ├─ ✨ Create New (blank)                             │
│    ├─ 📋 Create from Template                           │
│    └─ 📥 Import from File ◄── CLIQUE AQUI!              │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

1. ✅ Clique em **"+ New Workflow"**
2. ✅ No dropdown, clique em **"Import from File"**
3. ✅ Navegue até a pasta `/n8n-workflows/`
4. ✅ Selecione **`tia-basic-workflow.json`**

### Tela: Após Importar

```
┌─────────────────────────────────────────────────────────┐
│  [TIA Chat Workflow]           [Inactive ▼] [Test ▶]    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│     ┌─────────────────────┐                             │
│     │  📥 Webhook          │                             │
│     │  Receber Mensagem    │                             │
│     │  [⚠️ Configure]      │ ◄── Você verá este ícone    │
│     └──────────┬──────────┘                             │
│                │                                         │
│                ▼                                         │
│     ┌─────────────────────┐                             │
│     │  🤖 OpenAI           │                             │
│     │  GPT-4 Processar     │                             │
│     │  [⚠️ Configure]      │ ◄── E este também           │
│     └──────────┬──────────┘                             │
│                │                                         │
│                ▼                                         │
│     ┌─────────────────────┐                             │
│     │  💬 Respond          │                             │
│     │  Responder ao TIA    │                             │
│     └─────────────────────┘                             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 3️⃣ Configurar Webhook

### Tela: Painel do Webhook

```
┌─────────────────────────────────────────────────────────┐
│  📥 Webhook - Receber Mensagem                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  HTTP Method: POST ▼                                     │
│                                                          │
│  Path: tia-chat                                          │
│                                                          │
│  📍 Webhook URLs:                                        │
│                                                          │
│  Test URL:                                               │
│  https://your-n8n.app/webhook-test/tia-chat              │
│  [📋 Copy]                                               │
│                                                          │
│  Production URL: ◄──────────── IMPORTANTE!               │
│  https://your-n8n.app/webhook/tia-chat                   │
│  [📋 Copy] ◄───────────────── CLIQUE AQUI!               │
│                                                          │
│  ⚠️ Ative o workflow para usar Production URL            │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

1. ✅ Clique no nó **"Webhook"** (primeiro nó)
2. ✅ Procure por **"Production URL"** no painel lateral
3. ✅ Clique em **"Copy"** (📋)
4. ✅ Cole em um bloco de notas temporariamente

**❗ IMPORTANTE:** Você só verá a Production URL depois de **ativar** o workflow!

---

## 4️⃣ Configurar OpenAI

### Tela: Nó OpenAI SEM Credencial

```
┌─────────────────────────────────────────────────────────┐
│  🤖 OpenAI - GPT-4 Processar                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ⚠️ Credentials Required                                │
│                                                          │
│  Credential to connect with: [Select...] ▼              │
│                                                          │
│  [+ Create New Credential] ◄── CLIQUE AQUI!             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Tela: Adicionar Credencial OpenAI

```
┌─────────────────────────────────────────────────────────┐
│  Create New Credential: OpenAI                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Credential Name:                                        │
│  [OpenAI - TIA CIMATEC    ]                             │
│                                                          │
│  API Key: *                                              │
│  [sk-proj-XXXXXXXXXXXXXXX ] ◄── COLE SUA API KEY        │
│                                                          │
│  Organization ID: (optional)                             │
│  [                         ]                             │
│                                                          │
│                            [Cancel]  [Save] ◄── CLIQUE   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

1. ✅ Clique no nó **"GPT-4 Processar"** (nó do meio)
2. ✅ Clique em **"+ Create New Credential"**
3. ✅ Dê um nome: "OpenAI - TIA CIMATEC"
4. ✅ Cole sua API key da OpenAI (começa com `sk-`)
5. ✅ Clique em **"Save"**

### Tela: Após Configurar

```
┌─────────────────────────────────────────────────────────┐
│  🤖 OpenAI - GPT-4 Processar                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ✅ Credential: OpenAI - TIA CIMATEC                    │
│                                                          │
│  Resource: Chat                                          │
│                                                          │
│  Operation: Message a Model                              │
│                                                          │
│  Model: gpt-4 ▼                                          │
│                                                          │
│  Messages:                                               │
│  • System: "Você é a TIA, assistente..."                │
│  • User: {{ $json.message }}                            │
│                                                          │
│  Options:                                                │
│  Temperature: 0.7                                        │
│  Max Tokens: 500                                         │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 5️⃣ Ativar Workflow

### Tela: Toggle Inactive

```
┌─────────────────────────────────────────────────────────┐
│  [TIA Chat Workflow]      [Inactive ▼] ◄─── CLIQUE      │
│                                │                         │
│                                ▼                         │
│                          ┌─────────┐                     │
│                          │ Activate│                     │
│                          └─────────┘                     │
└─────────────────────────────────────────────────────────┘
```

### Após Ativar:

```
┌─────────────────────────────────────────────────────────┐
│  [TIA Chat Workflow]      [Active ✅] ◄─── VERDE!        │
│                                                          │
│  ✅ Workflow is now active and listening for webhooks    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

1. ✅ No canto superior direito, clique no toggle **"Inactive"**
2. ✅ Selecione **"Activate"**
3. ✅ O toggle mudará para **"Active"** (verde/azul)
4. ✅ Agora você pode copiar a **Production URL**!

---

## 6️⃣ Configurar Backend (Supabase)

### O Que Você DEVE Ver no Supabase:

```
┌─────────────────────────────────────────────────────────┐
│  Supabase Dashboard                                      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Project: [Seu Projeto]                                 │
│                                                          │
│  🏠 Home                                                 │
│  📊 Table Editor                                         │
│  🔑 Authentication                                       │
│  📦 Storage                                              │
│  ⚡ Edge Functions  ◄────── CLIQUE AQUI                 │
│  ⚙️  Settings                                            │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Tela: Edge Functions → Secrets

```
┌─────────────────────────────────────────────────────────┐
│  Edge Functions > make-server-76b8c4ac > Secrets         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Environment Variables:                                  │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Name                    │ Value (hidden)        │    │
│  ├─────────────────────────┼───────────────────────┤    │
│  │ SUPABASE_URL            │ ••••••••••••••••••••  │    │
│  │ SUPABASE_ANON_KEY       │ ••••••••••••••••••••  │    │
│  │ SUPABASE_SERVICE_KEY    │ ••••••••••••••••••••  │    │
│  │ N8N_WEBHOOK_URL         │ ••••••••••••••••••••  │◄─  │
│  └─────────────────────────┴───────────────────────┘    │
│                                                          │
│  [+ Add Secret] ◄── Use isto se N8N_WEBHOOK_URL          │
│                      não existir                         │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### O Que Fazer:

**Se a variável JÁ EXISTE:**
1. ✅ Clique no ícone **✏️ (editar)** ao lado de `N8N_WEBHOOK_URL`
2. ✅ Cole a Production URL copiada do N8N
3. ✅ Clique em **"Update"**

**Se a variável NÃO EXISTE:**
1. ✅ Clique em **"+ Add Secret"**
2. ✅ Name: `N8N_WEBHOOK_URL`
3. ✅ Value: Cole a Production URL
4. ✅ Clique em **"Add"**

---

## 7️⃣ Testar no Portal TIA

### Tela: Login

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│           🔴 SENAI CIMATEC 🔵                            │
│                                                          │
│              Portal TIA                                  │
│                                                          │
│   Email:                                                 │
│   [docente@cimatec.fieb.org.br]                          │
│                                                          │
│   Senha:                                                 │
│   [••••••••]                                             │
│                                                          │
│              [Entrar]                                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Credenciais:**
- Email: `docente@cimatec.fieb.org.br`
- Senha: `senai2025`

---

### Tela: Dashboard

```
┌─────────────────────────────────────────────────────────┐
│  🔴 SENAI CIMATEC       [docente@...] [Sair] │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │                  │  │                  │            │
│  │   🤖 TIA         │  │   📅 Calendário  │            │
│  │                  │  │                  │            │
│  │  Chat com IA     │  │  Seus Eventos    │            │
│  │                  │  │                  │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

### Tela: Chat TIA (ANTES de Conectar Google Calendar)

```
┌─────────────────────────────────────────────────────────┐
│  🤖 TIA - Assistente Virtual                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ⚠️ Google Calendar não conectado                       │
│                                                          │
│  Para usar as funcionalidades completas, conecte        │
│  sua conta do Google Calendar.                          │
│                                                          │
│  [🔗 Conectar Google Calendar]                           │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Se você ver isso:**
1. ✅ Clique em **"Conectar Google Calendar"**
2. ✅ Faça login com sua conta Google
3. ✅ Autorize as permissões solicitadas

---

### Tela: Chat TIA (FUNCIONANDO)

```
┌─────────────────────────────────────────────────────────┐
│  🤖 TIA - Assistente Virtual          [🗓️ Conectado ✅] │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  💬 Conversa:                                            │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Você: Olá TIA!                                  │    │
│  │                                                 │    │
│  │ TIA: Olá! Bem-vindo ao Portal SENAI CIMATEC! 😊│    │
│  │      Sou a TIA, sua assistente virtual.        │    │
│  │      Como posso ajudá-lo hoje?                 │    │
│  │                                                 │    │
│  │ Você: Quais meus compromissos hoje?            │    │
│  │                                                 │    │
│  │ TIA: Deixe-me verificar sua agenda... 📅       │    │
│  │                                                 │    │
│  │      Hoje você tem 2 compromissos:             │    │
│  │      • 10:00 - Reunião de Equipe               │    │
│  │      • 15:30 - Apresentação do Projeto         │    │
│  │                                                 │    │
│  │      Precisa de mais alguma informação?        │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  [Digite sua mensagem...]                [Enviar]       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 8️⃣ Verificar se N8N Está Funcionando

### Console do Navegador (F12)

Abra o console (F12 no navegador) e envie uma mensagem. Você deve ver:

```
🤖 Processando mensagem via N8N...
✅ Resposta recebida do N8N
```

**Se você ver isso, está PERFEITO! ✅**

---

### Se Ver Fallback:

```
ℹ️ N8N não configurado, usando processamento local...
```

**Isso significa:**
- ⚠️ N8N não está acessível
- ✅ Sistema funciona, mas sem GPT-4
- 🔧 Verifique se workflow está ativo
- 🔧 Verifique se URL está correta

---

## 9️⃣ Painel de Execuções do N8N

### Como Acessar:

1. No N8N, clique em **"Executions"** (menu lateral)
2. Você verá todas as execuções recentes

### O Que Você Verá:

```
┌─────────────────────────────────────────────────────────┐
│  ⚡ Executions                                           │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  All Executions:                                         │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │ ✅ Success │ TIA Chat │ 2026-01-29 14:35:22    │    │
│  ├────────────┼──────────┼─────────────────────────┤    │
│  │ ✅ Success │ TIA Chat │ 2026-01-29 14:32:10    │    │
│  ├────────────┼──────────┼─────────────────────────┤    │
│  │ ❌ Error   │ TIA Chat │ 2026-01-29 14:30:05    │◄── │
│  └────────────┴──────────┴─────────────────────────┘    │
│                                                          │
│  Clique em uma execução para ver detalhes               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Detalhes de uma Execução de Sucesso:

```
┌─────────────────────────────────────────────────────────┐
│  Execution: #12345 - Success ✅                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────┐                                    │
│  │ ✅ Webhook       │  Input:                            │
│  │                 │  { message: "Olá TIA!" }           │
│  │ Duration: 50ms  │                                    │
│  └────────┬────────┘                                    │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────┐                                    │
│  │ ✅ OpenAI GPT-4  │  Prompt: "Você é a TIA..."        │
│  │                 │  Response: "Olá! Bem-vindo..."    │
│  │ Duration: 2.3s  │                                    │
│  └────────┬────────┘                                    │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────┐                                    │
│  │ ✅ Respond       │  Output sent to TIA                │
│  │                 │                                    │
│  │ Duration: 10ms  │                                    │
│  └─────────────────┘                                    │
│                                                          │
│  Total Duration: 2.36s                                  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🎯 Checklist Visual

Use esta lista para verificar visualmente se está tudo certo:

### No N8N:

- [ ] ✅ Workflow importado (vejo 3 nós conectados)
- [ ] ✅ Nó Webhook sem ⚠️ (sem alerta)
- [ ] ✅ Nó OpenAI sem ⚠️ (credencial configurada)
- [ ] ✅ Toggle "Active" verde/azul no topo
- [ ] ✅ Production URL copiada

### No Supabase:

- [ ] ✅ Variável `N8N_WEBHOOK_URL` existe
- [ ] ✅ Valor é a Production URL correta
- [ ] ✅ Sem erros nos logs da Edge Function

### No Portal TIA:

- [ ] ✅ Login funciona
- [ ] ✅ Dashboard carrega
- [ ] ✅ Google Calendar conectado (badge verde)
- [ ] ✅ Mensagens são respondidas
- [ ] ✅ Console mostra "Processando via N8N"

### No N8N (Executions):

- [ ] ✅ Vejo execuções quando envio mensagens
- [ ] ✅ Status = Success (verde)
- [ ] ✅ Todos os nós verdes nos detalhes

---

## 📊 Comparação Visual: Com vs Sem N8N

### SEM N8N (Fallback Local):

```
Você: "tá livre amanhã?"
     ↓
TIA: "Comando não reconhecido. 
      Use: listar, criar, atualizar, deletar"
```

**Visual:** Resposta técnica, sem entendimento contextual

---

### COM N8N + GPT-4:

```
Você: "tá livre amanhã?"
     ↓ [enviado para N8N]
     ↓ [GPT-4 processa]
     ↓ [resposta humanizada]
TIA: "Deixe-me verificar sua agenda... 📅
     
     Amanhã (sexta, 30 de janeiro) você tem:
     • 10:00-11:00: Reunião Mensal
     • 15:00-16:30: Workshop de IA
     
     Você está livre:
     • Manhã até 10h
     • Entre 11h e 15h (4 horas)
     • Após 16:30
     
     Perfeito para um almoço ou reunião média!
     Quer que eu agende algo? 😊"
```

**Visual:** Resposta natural, contextual e amigável

---

## 🆘 Troubleshooting Visual

### Problema: Não Vejo Production URL

**O Que Você Vê:**

```
┌─────────────────────────────────────┐
│ Webhook URLs:                       │
│                                     │
│ Test URL:                           │
│ https://...webhook-test/...         │
│ [📋 Copy]                           │
│                                     │
│ Production URL:                     │
│ ⚠️ Activate workflow to see         │
└─────────────────────────────────────┘
```

**Solução:**
1. ✅ Clique no toggle "Inactive" → "Active" no topo
2. ✅ Aguarde 2-3 segundos
3. ✅ Clique novamente no nó Webhook
4. ✅ Production URL aparecerá!

---

### Problema: Nó com ⚠️ Vermelho

**O Que Você Vê:**

```
┌─────────────────┐
│ 🤖 OpenAI       │
│ ⚠️ Configure    │ ◄── VERMELHO/LARANJA
└─────────────────┘
```

**Solução:**
1. ✅ Clique no nó
2. ✅ Procure por "Credentials"
3. ✅ Clique em "+ Create New"
4. ✅ Adicione sua API key
5. ✅ Salve

**Após configurar:**

```
┌─────────────────┐
│ 🤖 OpenAI       │
│ ✅ Configured   │ ◄── VERDE!
└─────────────────┘
```

---

### Problema: Execution Falhou (Vermelho)

**O Que Você Vê:**

```
┌─────────────────────────────────────┐
│ ❌ Error │ TIA Chat │ 14:30:05      │ ◄── CLIQUE AQUI
└─────────────────────────────────────┘
```

**Ao Clicar:**

```
┌─────────────────┐
│ ✅ Webhook       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ ❌ OpenAI GPT-4  │ ◄── ERRO AQUI!
│ Error: Invalid  │
│ API key         │
└─────────────────┘
```

**Solução:** Verifique a credencial OpenAI (ver seção anterior)

---

## 🎉 Conclusão

Se você conseguir ver:

✅ **No N8N:** Workflow ativo, execuções verdes  
✅ **No Console:** "Processando via N8N"  
✅ **No Chat:** Respostas naturais e humanizadas  

**PARABÉNS! Tudo está funcionando perfeitamente! 🎉**

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵

*Última atualização: 29 de janeiro de 2026*
