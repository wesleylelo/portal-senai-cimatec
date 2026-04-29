# 📘 Guia Completo N8N - Portal SENAI CIMATEC TIA

> **Use este guia único para configurar e usar o N8N de forma didática**  
> ⏱️ Tempo total: 20-30 minutos  
> 📅 Atualizado: Janeiro de 2026

---

## 📑 ÍNDICE

1. [O Que é N8N e Por Que Usar?](#1-o-que-é-n8n-e-por-que-usar)
2. [Pré-requisitos - O Que Você Vai Precisar](#2-pré-requisitos)
3. [Passo a Passo Completo](#3-passo-a-passo-completo)
4. [Como Usar o TIA com N8N](#4-como-usar-o-tia-com-n8n)
5. [Solução de Problemas](#5-solução-de-problemas)
6. [Perguntas Frequentes](#6-perguntas-frequentes)

---

## 1. O Que é N8N e Por Que Usar?

### 🤖 O Que é N8N?

N8N é uma ferramenta de **automação de workflows** (fluxos de trabalho). Pense nela como um "cérebro extra" para o TIA que:

- 🧠 Usa inteligência artificial avançada (GPT-4 da OpenAI)
- 🔗 Conecta diferentes serviços (Google Calendar, email, Slack, etc.)
- ⚡ Processa mensagens de forma mais natural e humanizada
- 🎯 Entende comandos vagos e informais

### 🎯 Por Que Usar com o TIA?

| **SEM N8N** | **COM N8N** |
|-------------|-------------|
| "Agende reunião dia 15/01 às 14h" | "Me marca uma reunião semana que vem sobre o projeto" |
| Respostas técnicas e diretas | Respostas naturais e conversacionais |
| Entende apenas comandos específicos | Entende contexto e linguagem informal |

**Exemplo prático:**

📝 **Você escreve:** "Tô muito ocupado essa semana?"

- ❌ **Sem N8N:** "Comando não reconhecido"
- ✅ **Com N8N:** "Você tem 7 compromissos esta semana. Terça-feira é seu dia mais cheio com 3 reuniões. Quer que eu ajude a reorganizar algo?"

---

## 2. Pré-requisitos

### ✅ O Que Você PRECISA Ter:

1. **Conta no N8N** (grátis ou paga)
   - 🌐 Crie em: https://n8n.io/
   - ☁️ Use N8N Cloud (mais fácil) ou self-hosted (mais controle)

2. **Chave da API da OpenAI**
   - 🔑 Obtenha em: https://platform.openai.com/api-keys
   - 💳 Precisa ter créditos na conta (aprox. R$ 20-50 para começar)

3. **Portal TIA Funcionando**
   - ✅ Já deve estar rodando
   - ✅ Login funcionando com `docente@cimatec.fieb.org.br` / `senai2025`
   - ✅ Google Calendar já configurado (se não, veja [GOOGLE_CALENDAR_SETUP.md](GOOGLE_CALENDAR_SETUP.md))

---

## 3. Passo a Passo Completo

### 📍 ETAPA 1: Criar Conta e Instalar N8N (10 min)

#### Opção A: N8N Cloud (Recomendado - Mais Fácil)

1. Acesse https://n8n.io/
2. Clique em **"Start Free"** ou **"Sign Up"**
3. Crie sua conta (pode usar Google, GitHub, ou email)
4. Após login, você verá o dashboard do N8N
5. ✅ Pronto! Pule para [ETAPA 2](#etapa-2)

#### Opção B: N8N Self-Hosted (Avançado)

Se você tem servidor próprio:

```bash
# Com Docker (mais fácil)
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n

# Acesse: http://localhost:5678
```

---

### 📍 ETAPA 2: Importar o Workflow Pronto (5 min)

O sistema já vem com 2 workflows prontos para usar:

| Arquivo | Descrição | Para Quem |
|---------|-----------|-----------|
| `tia-basic-workflow.json` | ✅ **Recomendado para começar** - Simples e direto | Iniciantes |
| `tia-advanced-workflow.json` | 🚀 Avançado com memória e contexto | Usuários experientes |

#### Importar Workflow Básico:

1. **No N8N**, clique em **"Workflows"** (menu lateral esquerdo)

2. Clique no botão **"+"** → **"Import from File"**

3. **Selecione o arquivo:**
   - 📂 Vá até a pasta do projeto
   - 📂 Entre em `/n8n-workflows/`
   - 📄 Selecione `tia-basic-workflow.json`

4. Clique em **"Import"**

5. ✅ Você verá algo assim:

```
┌─────────────────────┐
│  Webhook - Receber  │ 📥 Recebe mensagem do TIA
│     Mensagem        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  GPT-4 Processar    │ 🧠 Entende e responde
│    Mensagem         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Responder ao TIA   │ 💬 Envia resposta
└─────────────────────┘
```

---

### 📍 ETAPA 3: Configurar OpenAI (5 min)

1. **No workflow importado**, clique no nó central chamado **"GPT-4 Processar"** (ou similar)

2. Você verá um painel lateral com configurações

3. Procure por **"Credentials"** ou **"Authentication"**

4. Clique em **"+ Create New Credential"**

5. **Preencha:**
   - **Name:** "OpenAI - TIA CIMATEC"
   - **API Key:** Cole sua chave da OpenAI (começa com `sk-...`)

6. Clique em **"Save"**

7. Feche o painel lateral

8. ✅ Você verá que o nó ficou com uma marca verde/checkmark

---

### 📍 ETAPA 4: Ativar e Copiar URL do Webhook (5 min)

#### 4.1 Ativar o Workflow

1. No canto **superior direito**, você verá um toggle **"Inactive"**

2. Clique para mudar para **"Active"**

3. ✅ O workflow está rodando agora!

#### 4.2 Copiar URL do Webhook

1. Clique no primeiro nó **"Webhook - Receber Mensagem"** (ou "Webhook Trigger")

2. No painel lateral, procure por **"Webhook URLs"**

3. Você verá duas URLs:
   - **Test URL:** `https://...webhook-test/...` (para testar)
   - **Production URL:** `https://...webhook/...` ⭐ **ESTA É A IMPORTANTE**

4. Clique em **"Copy"** ao lado da **Production URL**

5. ✅ Cole essa URL em um bloco de notas temporariamente

**Exemplo de URL:**
```
https://seu-n8n.app.n8n.cloud/webhook/tia-chat-1234567890
```

---

### 📍 ETAPA 5: Configurar URL no Portal CIMATEC (5 min)

#### 5.1 Adicionar Secret no Projeto

> **⚠️ IMPORTANTE:** Esta variável já foi configurada anteriormente com o nome `N8N_WEBHOOK_URL`.  
> Você só precisa **atualizar o valor** se estiver mudando a URL.

**Como verificar/atualizar:**

1. No painel do Supabase, vá em **"Settings"** → **"Edge Functions"** → **"Secrets"**

2. Procure pela variável **`N8N_WEBHOOK_URL`**

3. Se ela existe, clique em **"Edit"** e atualize com sua nova URL

4. Se não existe, clique em **"Add Secret"**:
   - **Name:** `N8N_WEBHOOK_URL`
   - **Value:** Cole a Production URL que você copiou

5. Clique em **"Save"** ou **"Update"**

#### 5.2 Verificar se Está Configurado

O backend do TIA automaticamente detecta a variável. Para confirmar:

1. Acesse o portal CIMATEC
2. Faça login
3. Vá para **TIA**
4. Abra o **Console do navegador** (F12)
5. Envie uma mensagem qualquer
6. Veja os logs do backend - deve aparecer: `🤖 Processando mensagem via N8N...`

---

### 📍 ETAPA 6: Testar Tudo (5 min)

#### Teste 1: Mensagem Simples

1. Faça login no portal:
   - Email: `docente@cimatec.fieb.org.br`
   - Senha: `senai2025`

2. Vá para **TIA**

3. Digite:
   ```
   Olá TIA! Você está funcionando?
   ```

4. ✅ **Resposta esperada (humanizada):**
   ```
   Olá! Sim, estou funcionando perfeitamente! 😊 
   Sou a TIA, sua assistente virtual do SENAI CIMATEC. 
   Como posso ajudá-lo hoje?
   ```

#### Teste 2: Consultar Agenda

```
Quais são meus compromissos hoje?
```

✅ **Resposta esperada:**
```
Deixe me verificar sua agenda... 📅

Hoje você tem 2 compromissos:

1. 🕐 10:00 - 11:00: Reunião de Planejamento
   Local: Sala de Conferências

2. 🕒 15:30 - 16:30: Apresentação do Projeto
   Local: Auditório Principal

Precisa de mais alguma informação ou quer reagendar algo?
```

#### Teste 3: Criar Evento (Linguagem Natural)

```
Marca uma reunião sobre o sistema novo segunda que vem de tarde
```

✅ **Resposta esperada:**
```
Perfeito! Vou agendar para você. 

📌 Para confirmar, preciso de alguns detalhes:
• Segunda-feira, 27 de janeiro de 2026
• Você mencionou "de tarde" - prefere 14h00 ou outro horário?
• Quanto tempo deve durar a reunião? (sugiro 1 hora)

Pode confirmar ou ajustar?
```

---

## 4. Como Usar o TIA com N8N

### 🗣️ Comandos que Funcionam

Agora o TIA entende linguagem natural! Experimente:

#### ✅ Consultar Agenda

```
• "Tenho algo marcado amanhã?"
• "Tô livre na sexta?"
• "Qual meu próximo compromisso?"
• "Mostra minha agenda da semana"
• "Quantas reuniões tenho hoje?"
```

#### ✅ Criar Eventos

```
• "Agenda reunião com João segunda às 10h"
• "Marca um almoço com a equipe sexta meio-dia"
• "Preciso bloquear minha agenda amanhã de tarde"
• "Cria um evento de 2 horas terça às 14h sobre revisão do projeto"
```

#### ✅ Conversa Natural

```
• "Estou muito ocupado essa semana?"
• "Que horas posso sair hoje?"
• "Tenho tempo livre amanhã para um café rápido?"
• "Qual o melhor dia para marcar uma reunião longa?"
```

---

### 📊 Diferença Prática

**ANTES (sem N8N):**

```
👤 Você: "Tá livre amanhã?"
🤖 TIA: "Comando não reconhecido. Use: listar, criar, atualizar, deletar"
```

**DEPOIS (com N8N + GPT-4):**

```
👤 Você: "Tá livre amanhã?"
🤖 TIA: "Deixe-me verificar... 📅
        Amanhã (sexta-feira, 24 de janeiro) você tem:
        
        🕐 10:00-11:00: Reunião Mensal
        🕒 15:00-16:30: Workshop de IA
        
        Você tem a manhã livre até às 10h e o período entre 
        11h-15h disponível. Perfeito para um almoço ou reunião 
        de médio prazo! Quer que eu agende algo?"
```

---

## 5. Solução de Problemas

### ❌ Problema 1: "N8N não está respondendo"

**Sintomas:**
- Mensagens demoram muito
- TIA responde com mensagens genéricas
- Logs mostram: `⚠️ Erro ao comunicar com N8N`

**Solução:**

1. **Verificar se workflow está ativo:**
   - Abra N8N → Workflows
   - Veja se o toggle está **"Active"** (verde)
   - Se estiver "Inactive", clique para ativar

2. **Verificar execuções:**
   - N8N → Executions (menu lateral)
   - Veja se há execuções recentes
   - Se há erros (vermelho), clique para ver detalhes

3. **Testar webhook manualmente:**
   - Use Postman ou Insomnia
   - Envie POST para a URL do webhook:
   ```json
   {
     "message": "teste",
     "userId": "123"
   }
   ```
   - Deve retornar uma resposta

---

### ❌ Problema 2: "Erro da OpenAI API"

**Sintomas:**
- Workflow executa mas falha no nó GPT-4
- Erro: "Invalid API key" ou "Insufficient quota"

**Solução:**

1. **Verificar API Key:**
   - OpenAI Dashboard → API Keys
   - Veja se a chave está ativa
   - Se necessário, crie uma nova chave

2. **Verificar créditos:**
   - OpenAI Dashboard → Usage
   - Veja se tem saldo/créditos disponíveis
   - Adicione créditos se necessário (~R$ 20-50)

3. **Atualizar credencial no N8N:**
   - N8N → Credentials (menu lateral)
   - Encontre "OpenAI - TIA CIMATEC"
   - Clique em "Edit"
   - Atualize a API key
   - Salve

---

### ❌ Problema 3: "Fallback para processamento local"

**Sintomas:**
- Logs mostram: `🔄 Fallback para processamento local...`
- TIA funciona, mas respostas são menos naturais

**Isso NÃO é um erro!** É um recurso de segurança:

- ✅ Sistema continua funcionando
- ⚠️ Mas perde os benefícios do GPT-4
- 🔧 Significa que N8N não está acessível

**Para voltar ao N8N:**

1. Verifique se URL do webhook está correta
2. Verifique se workflow está ativo
3. Teste a URL do webhook manualmente

---

### ❌ Problema 4: "Google Calendar não autorizado"

**Sintomas:**
- Erro 401 ao tentar listar/criar eventos
- Mensagem: "Não autorizado"

**Solução:**

1. No portal TIA, clique em **"Reconectar Google Calendar"**
2. Faça login novamente com sua conta Google
3. Autorize todas as permissões solicitadas
4. Tente novamente

**Se persistir:**

- Veja o guia completo: [GOOGLE_CALENDAR_SETUP.md](GOOGLE_CALENDAR_SETUP.md)
- Verifique se o projeto Google Cloud está ativo
- Verifique se as APIs estão habilitadas

---

### ❌ Problema 5: "Workflow não importa"

**Sintomas:**
- Erro ao importar arquivo JSON
- "Invalid workflow format"

**Solução:**

1. **Verificar versão do N8N:**
   - N8N → Settings → About
   - Versão recomendada: 1.0.0+
   - Se antiga, atualize

2. **Tentar importar manualmente:**
   - Copie o conteúdo do arquivo JSON
   - N8N → Create Workflow (blank)
   - Clique em `...` → "Import from URL/JSON"
   - Cole o JSON
   - Salve

3. **Usar workflow básico primeiro:**
   - Importe `tia-basic-workflow.json`
   - É mais simples e compatível

---

## 6. Perguntas Frequentes

### ❓ Quanto custa usar N8N + OpenAI?

**N8N Cloud:**
- ✅ Plano gratuito: 1.000 execuções/mês (suficiente para testes)
- 💰 Plano Starter: ~$20/mês (20.000 execuções)
- 💰 Plano Pro: ~$50/mês (100.000 execuções)

**OpenAI API (GPT-4):**
- 💰 ~$0,01 por mensagem (pode variar)
- 💰 R$ 50 = ~5.000 mensagens
- 💰 Recomendado: Começar com R$ 20-50

**Total estimado:** R$ 50-150/mês para uso moderado

---

### ❓ Posso usar GPT-3.5 em vez de GPT-4?

✅ **Sim!** É mais barato e ainda funciona bem.

**Como mudar:**

1. No workflow, clique no nó "GPT-4 Processar"
2. Em "Model", mude de `gpt-4` para `gpt-3.5-turbo`
3. Salve

**Diferenças:**

| Característica | GPT-4 | GPT-3.5 |
|----------------|-------|---------|
| Custo | ~$0.01/msg | ~$0.002/msg |
| Qualidade | Excelente | Boa |
| Velocidade | Média | Rápida |
| Entendimento | Superior | Bom |

**Recomendação:** Comece com GPT-3.5 para economizar, migre para GPT-4 se precisar de mais qualidade.

---

### ❓ O que acontece se N8N sair do ar?

✅ **O sistema tem fallback automático!**

- TIA continua funcionando
- Usa processamento local (sem GPT)
- Funcionalidades básicas mantidas:
  - ✅ Listar eventos
  - ✅ Criar eventos (com sintaxe específica)
  - ✅ Deletar eventos
  - ⚠️ Menos flexível na linguagem

**Quando N8N voltar:**
- Sistema detecta automaticamente
- Volta a usar N8N
- Nada precisa ser feito

---

### ❓ Posso personalizar as respostas do TIA?

✅ **Sim!** No workflow do N8N:

1. Clique no nó "GPT-4 Processar"
2. Em **"System Message"** ou **"Prompt"**, edite o texto:

```
Você é a TIA, assistente virtual do SENAI CIMATEC.
Personalidade: [EDITE AQUI]
- Profissional mas amigável
- Use emojis moderadamente
- Sempre em português do Brasil
- Seja prestativa e proativa

Contexto: Você ajuda professores e alunos a gerenciar 
calendários e compromissos acadêmicos.

[ADICIONE MAIS INSTRUÇÕES AQUI]
```

3. Salve e teste!

---

### ❓ Posso integrar com outros serviços além do Google Calendar?

✅ **Sim!** N8N tem 400+ integrações prontas:

**Sugestões para CIMATEC:**

1. **📧 Gmail:** Enviar confirmações de reunião por email
2. **📊 Google Sheets:** Exportar relatórios de agenda
3. **💬 Slack:** Notificar equipe sobre eventos
4. **📹 Google Meet:** Criar links de videoconferência automaticamente
5. **📝 Notion:** Sincronizar agenda com notas
6. **🔔 WhatsApp Business API:** Enviar lembretes

**Como adicionar:**

1. No workflow, clique em **"+"** entre nós
2. Procure pelo serviço (ex: "Gmail")
3. Configure credenciais
4. Configure ação (ex: "Enviar email")
5. Conecte ao fluxo

---

### ❓ Posso ter múltiplos workflows?

✅ **Sim!** Você pode ter:

- **Workflow 1:** TIA Básico (consultas e agendamentos)
- **Workflow 2:** Lembretes automáticos (envia antes de reuniões)
- **Workflow 3:** Relatórios semanais (resumo da semana)
- **Workflow 4:** Integração com sistemas internos do CIMATEC

**Cada workflow tem sua própria URL de webhook.**

---

### ❓ Os dados são seguros?

✅ **Sim, muito seguros!**

**Segurança em camadas:**

1. **N8N Cloud:**
   - ✅ Dados criptografados em repouso e em trânsito
   - ✅ Conformidade com GDPR/LGPD
   - ✅ Backups automáticos

2. **OpenAI:**
   - ✅ Não treina modelos com seus dados (API commercial)
   - ✅ Dados retidos por apenas 30 dias
   - ✅ Conformidade com LGPD

3. **Google Calendar:**
   - ✅ OAuth 2.0 (padrão de segurança)
   - ✅ Tokens com permissões específicas
   - ✅ Revogável a qualquer momento

4. **Supabase (backend):**
   - ✅ SSL/TLS em todas conexões
   - ✅ Row Level Security (RLS)
   - ✅ Credenciais não expostas ao frontend

**Para instituições sensíveis:**
- Use N8N **self-hosted** em servidor próprio do CIMATEC
- Todos os dados ficam na infraestrutura da instituição

---

### ❓ Como monitorar o uso e custos?

#### **N8N:**

1. N8N → Settings → Usage
2. Veja execuções do mês
3. Configure alertas se estiver perto do limite

#### **OpenAI:**

1. OpenAI Dashboard → Usage
2. Veja gastos em tempo real
3. Configure limites de gastos:
   - Settings → Billing → Usage limits
   - Ex: Máximo de $50/mês

#### **Google Calendar:**

- API do Google Calendar é **gratuita**
- Limite: 1.000.000 requisições/dia (mais que suficiente)

---

## 🎯 Resumo Final

### ✅ Checklist de Sucesso

Use este checklist para garantir que tudo está funcionando:

- [ ] **N8N configurado**
  - [ ] Conta criada
  - [ ] Workflow importado
  - [ ] Workflow ativo (toggle verde)

- [ ] **OpenAI configurado**
  - [ ] API key adicionada ao N8N
  - [ ] Créditos suficientes na conta
  - [ ] Nó GPT-4 sem erros

- [ ] **Backend TIA configurado**
  - [ ] Variável `N8N_WEBHOOK_URL` configurada
  - [ ] URL do webhook correta
  - [ ] Logs mostram: `🤖 Processando via N8N`

- [ ] **Testes realizados**
  - [ ] Mensagem simples → resposta humanizada
  - [ ] Consultar agenda → lista eventos
  - [ ] Criar evento → adiciona ao Google Calendar

---

### 🎓 Próximos Passos

Depois de tudo funcionando:

1. **Semana 1:** Use o TIA diariamente, teste diferentes comandos
2. **Semana 2:** Personalize respostas e ajuste temperatura do GPT
3. **Semana 3:** Adicione integrações extras (Gmail, Slack, etc.)
4. **Semana 4:** Crie workflows customizados para necessidades específicas do CIMATEC

---

### 📚 Documentação Adicional

- **Guia Completo de Arquitetura:** [ARQUITETURA_COMPLETA.md](ARQUITETURA_COMPLETA.md)
- **Setup Google Calendar:** [GOOGLE_CALENDAR_SETUP.md](GOOGLE_CALENDAR_SETUP.md)
- **Comparações e Benchmarks:** [EXEMPLOS_COMPARACAO.md](EXEMPLOS_COMPARACAO.md)
- **Otimizações Avançadas:** [N8N_OTIMIZACAO_DICAS.md](N8N_OTIMIZACAO_DICAS.md)

---

### 📞 Suporte e Comunidade

- **N8N Docs:** https://docs.n8n.io
- **N8N Community:** https://community.n8n.io
- **OpenAI Docs:** https://platform.openai.com/docs
- **Supabase Docs:** https://supabase.com/docs

---

## 🎉 Parabéns!

Você configurou com sucesso a integração N8N + TIA!

O sistema agora tem:
- ✅ Inteligência artificial avançada (GPT-4)
- ✅ Compreensão de linguagem natural
- ✅ Respostas humanizadas e contextuais
- ✅ Integração completa com Google Calendar
- ✅ Fallback automático para alta disponibilidade

**Desenvolvido para SENAI CIMATEC** 🔴🔵

---

*Última atualização: 29 de janeiro de 2026*
