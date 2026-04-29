# Guia de Integração N8N - TIA (Assistente Virtual)

## 📋 Visão Geral

Este guia explica como configurar um workflow N8N para processar as mensagens do TIA de forma mais humana e eficiente, utilizando modelos de linguagem avançados (GPT-4, Claude, etc.) para criar um agente conversacional inteligente.

## 🏗️ Arquitetura da Integração

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────┐      ┌────────────────┐
│  Frontend   │─────▶│  Supabase Edge   │─────▶│     N8N     │─────▶│  LLM (GPT-4/   │
│  (TIAChat)  │      │    Functions     │      │  Workflow   │      │  Claude/etc)   │
└─────────────┘      └──────────────────┘      └─────────────┘      └────────────────┘
                              │                       │
                              │                       ▼
                              │              ┌─────────────────┐
                              └─────────────▶│ Google Calendar │
                                             │      API        │
                                             └─────────────────┘
```

## 🚀 Passo 1: Criar Workflow no N8N

### 1.1 Configurar Webhook

1. Crie um novo workflow no N8N
2. Adicione o nó **Webhook**
3. Configure:
   - **HTTP Method**: POST
   - **Path**: `/tia-chat` (ou escolha outro)
   - **Authentication**: None (ou Bearer Token se quiser mais segurança)
   - **Respond**: Using 'Respond to Webhook' Node

### 1.2 Processar Entrada

Adicione um nó **Set** para processar os dados recebidos:

```json
{
  "userId": "={{ $json.body.userId }}",
  "message": "={{ $json.body.message }}",
  "events": "={{ $json.body.events }}",
  "accessToken": "={{ $json.body.accessToken }}"
}
```

### 1.3 Configurar LLM (GPT-4 / Claude / etc.)

Adicione um nó **OpenAI** ou **Anthropic** com a seguinte configuração:

#### Para OpenAI (GPT-4):

**Configuração do Nó:**
- **Resource**: Chat
- **Operation**: Message a Model
- **Model**: gpt-4-turbo ou gpt-4o
- **Messages**: System Message + User Message

**System Message:**
```
Você é a TIA (Tecnologia Inteligente de Assistência), assistente virtual do SENAI CIMATEC.

PERSONALIDADE:
- Profissional, mas amigável e calorosa
- Proativa e prestativa
- Use emojis com moderação (1-2 por mensagem)
- Comunique-se de forma clara e objetiva
- Mantenha tom positivo e encorajador

CAPACIDADES:
Você tem acesso ao Google Calendar do usuário e pode:
1. Consultar compromissos (hoje, amanhã, semana, mês)
2. Criar novos eventos e reuniões
3. Atualizar eventos existentes
4. Cancelar compromissos
5. Buscar eventos específicos

CONTEXTO ATUAL:
O usuário possui os seguintes eventos futuros:
{{ $json.events }}

INSTRUÇÕES:
1. Analise a mensagem do usuário e determine a intenção
2. Se for uma consulta: formate os eventos de forma clara e amigável
3. Se for agendamento: extraia data, hora, título e outros detalhes
4. Responda de forma natural, como se fosse uma conversa humana
5. Sempre confirme ações importantes (criar, editar, deletar eventos)

FORMATO DE RESPOSTA:
Retorne um objeto JSON com:
{
  "response": "sua resposta em texto",
  "action": "query|create|update|delete|none",
  "eventData": { ... } // apenas se action != "none"
}
```

**User Message:**
```
{{ $json.message }}
```

**Options:**
- **Temperature**: 0.7 (para respostas mais naturais)
- **Max Tokens**: 500
- **Response Format**: JSON Object

### 1.4 Processar Resposta do LLM

Adicione um nó **Code** para processar a resposta:

```javascript
// Parsear resposta do LLM
const llmResponse = JSON.parse($input.first().json.message.content);

// Verificar se precisa executar ação no calendário
if (llmResponse.action === 'create') {
  return {
    json: {
      needsCalendarAction: true,
      action: 'create',
      eventData: llmResponse.eventData,
      response: llmResponse.response,
      userId: $('Set').first().json.userId,
      accessToken: $('Set').first().json.accessToken
    }
  };
} else if (llmResponse.action === 'delete') {
  return {
    json: {
      needsCalendarAction: true,
      action: 'delete',
      eventId: llmResponse.eventData.eventId,
      response: llmResponse.response,
      userId: $('Set').first().json.userId,
      accessToken: $('Set').first().json.accessToken
    }
  };
} else {
  // Apenas resposta de consulta
  return {
    json: {
      needsCalendarAction: false,
      response: llmResponse.response
    }
  };
}
```

### 1.5 Executar Ações no Google Calendar (Condicional)

Adicione um nó **IF** para verificar se precisa executar ação:
- **Condition**: `{{ $json.needsCalendarAction }}` equals `true`

#### Branch TRUE - Criar Evento:

Adicione outro **IF** para verificar tipo de ação:
- **Condition**: `{{ $json.action }}` equals `create`

**Se TRUE**: Adicione nó **HTTP Request**:
- **Method**: POST
- **URL**: `{{ $json.eventData.apiUrl }}` (passado pelo backend)
- **Authentication**: Generic Credential Type
  - **Header**: `Authorization`
  - **Value**: `Bearer {{ $json.accessToken }}`
- **Body**: JSON
  ```json
  {
    "summary": "={{ $json.eventData.summary }}",
    "start": {
      "dateTime": "={{ $json.eventData.start.dateTime }}",
      "timeZone": "America/Sao_Paulo"
    },
    "end": {
      "dateTime": "={{ $json.eventData.end.dateTime }}",
      "timeZone": "America/Sao_Paulo"
    },
    "description": "={{ $json.eventData.description }}",
    "location": "={{ $json.eventData.location }}"
  }
  ```

### 1.6 Responder ao Webhook

Adicione um nó **Respond to Webhook**:
- **Respond With**: JSON
- **Response Body**:
  ```json
  {
    "response": "={{ $json.response }}",
    "success": true
  }
  ```

## 🔧 Passo 2: Configurar Backend Supabase

O backend já está configurado para enviar requisições ao N8N. Você só precisa:

1. **Adicionar a URL do webhook N8N** como variável de ambiente:
   - Nome: `N8N_WEBHOOK_URL`
   - Valor: `https://seu-n8n.com/webhook/tia-chat`

2. O backend automaticamente:
   - Detecta se N8N está configurado
   - Envia mensagens para N8N para processamento
   - Usa fallback local se N8N estiver indisponível

## 📊 Passo 3: Workflow N8N Completo (Exemplo JSON)

Para importar diretamente no N8N, use este template:

```json
{
  "name": "TIA - Assistente Virtual CIMATEC",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "tia-chat",
        "responseMode": "responseNode",
        "options": {}
      },
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "position": [240, 300]
    },
    {
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "userId",
              "value": "={{ $json.body.userId }}",
              "type": "string"
            },
            {
              "name": "message",
              "value": "={{ $json.body.message }}",
              "type": "string"
            },
            {
              "name": "events",
              "value": "={{ $json.body.events }}",
              "type": "string"
            },
            {
              "name": "accessToken",
              "value": "={{ $json.body.accessToken }}",
              "type": "string"
            }
          ]
        }
      },
      "name": "Processar Entrada",
      "type": "n8n-nodes-base.set",
      "position": [460, 300]
    },
    {
      "parameters": {
        "model": "gpt-4o",
        "messages": {
          "messageValues": [
            {
              "role": "system",
              "message": "=Você é a TIA, assistente virtual do SENAI CIMATEC.\n\nCONTEXTO: O usuário possui os seguintes eventos:\n{{ $json.events }}\n\nResponda de forma natural e humanizada. Analise a mensagem e retorne JSON com:\n{\n  \"response\": \"resposta em texto\",\n  \"action\": \"query|create|update|delete|none\",\n  \"eventData\": { ... }\n}"
            },
            {
              "role": "user",
              "message": "={{ $json.message }}"
            }
          ]
        },
        "options": {
          "temperature": 0.7,
          "maxTokens": 500
        },
        "responseFormat": "json_object"
      },
      "name": "OpenAI GPT-4",
      "type": "@n8n/n8n-nodes-langchain.openAi",
      "credentials": {
        "openAiApi": {
          "name": "OpenAI API"
        }
      },
      "position": [680, 300]
    },
    {
      "parameters": {
        "jsCode": "const llmOutput = $input.first().json;\nconst response = JSON.parse(llmOutput.message?.content || llmOutput.choices?.[0]?.message?.content || '{}');\n\nreturn {\n  json: {\n    response: response.response || 'Desculpe, não consegui processar sua mensagem.',\n    needsCalendarAction: response.action !== 'none',\n    action: response.action,\n    eventData: response.eventData,\n    userId: $('Processar Entrada').first().json.userId,\n    accessToken: $('Processar Entrada').first().json.accessToken\n  }\n};"
      },
      "name": "Processar Resposta",
      "type": "n8n-nodes-base.code",
      "position": [900, 300]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ { \"response\": $json.response, \"success\": true } }}"
      },
      "name": "Responder",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [1120, 300]
    }
  ],
  "connections": {
    "Webhook": {
      "main": [[{ "node": "Processar Entrada", "type": "main", "index": 0 }]]
    },
    "Processar Entrada": {
      "main": [[{ "node": "OpenAI GPT-4", "type": "main", "index": 0 }]]
    },
    "OpenAI GPT-4": {
      "main": [[{ "node": "Processar Resposta", "type": "main", "index": 0 }]]
    },
    "Processar Resposta": {
      "main": [[{ "node": "Responder", "type": "main", "index": 0 }]]
    }
  }
}
```

## 🎯 Recursos Avançados

### 1. Adicionar Memória Conversacional

Use um nó **Redis** ou **Supabase** para armazenar histórico:

```javascript
// Salvar contexto
await $redis.set(`tia_conversation_${userId}`, JSON.stringify({
  messages: previousMessages.concat([
    { role: 'user', content: userMessage },
    { role: 'assistant', content: assistantResponse }
  ]),
  timestamp: Date.now()
}), 'EX', 3600); // Expira em 1 hora
```

### 2. Adicionar Análise de Sentimento

Adicione nó para detectar urgência ou emoções:

```javascript
if (message.includes('urgente') || message.includes('importante')) {
  // Priorizar resposta
  priority = 'high';
}
```

### 3. Integrar Outros Serviços

- **Slack**: Notificar equipe sobre reuniões importantes
- **Email**: Enviar confirmações de agendamento
- **SMS**: Lembretes de compromissos
- **Teams/Zoom**: Criar links de videoconferência automaticamente

## 🔍 Monitoramento e Logs

O N8N oferece logs detalhados de cada execução. Monitore:
- Taxa de sucesso das requisições
- Tempo de resposta
- Erros de integração com Google Calendar
- Qualidade das respostas do LLM

## 🛡️ Segurança

1. **Use autenticação no webhook** (Bearer Token)
2. **Limite rate limiting** no N8N
3. **Não exponha tokens** nos logs
4. **Valide entrada do usuário** antes de processar

## 📝 Exemplo de Uso

**Usuário**: "Quero agendar uma reunião com a equipe de projetos na próxima terça às 14h sobre o novo sistema"

**TIA (processado pelo N8N + GPT-4)**: 
```
Perfeito! 😊 Vou agendar essa reunião para você.

✅ Reunião criada com sucesso:
📌 Título: Reunião - Equipe de Projetos
📅 Data: Terça-feira, 21 de janeiro de 2026
⏰ Horário: 14:00 - 15:00
📝 Assunto: Novo sistema

A reunião foi adicionada ao seu Google Calendar e todos os participantes podem visualizá-la!

Gostaria que eu enviasse um lembrete antes da reunião?
```

## 🎨 Personalizações Sugeridas

1. **Adicionar detecção de idioma** para suportar inglês/espanhol
2. **Criar atalhos de voz** para comandos frequentes
3. **Integrar com sistema acadêmico** do CIMATEC
4. **Adicionar sugestões inteligentes** baseadas em padrões
5. **Implementar cancelamento de reuniões** com notificação automática

## 📞 Suporte

Para dúvidas ou problemas:
- Documentação N8N: https://docs.n8n.io
- OpenAI API: https://platform.openai.com/docs
- Google Calendar API: https://developers.google.com/calendar

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵
