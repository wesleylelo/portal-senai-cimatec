# 🎯 COMECE AQUI - Portal TIA SENAI CIMATEC

> **Você acabou de receber o projeto. Por onde começar?**

---

## 📖 O Que é Este Projeto?

Portal web institucional do **SENAI CIMATEC** com:

- 🔐 **Sistema de login** autenticado
- 📅 **Google Calendar** integrado
- 🤖 **TIA** - Assistente virtual de IA conversacional
- 🚀 **N8N** - Automação de workflows com GPT-4

---

## ⚡ Início Rápido (5 minutos)

### 1️⃣ Fazer Login no Portal

```
Email: docente@cimatec.fieb.org.br
Senha: senai2025
```

### 2️⃣ Explorar o Dashboard

- **TIA:** Chat com assistente de IA
- **Calendário:** Visualizar e gerenciar compromissos

### 3️⃣ Testar o TIA

Digite no chat:
```
Olá TIA! Quais são meus compromissos hoje?
```

---

## 🗺️ Estrutura de Documentação

Escolha seu caminho baseado no que você quer fazer:

### 🟢 Usuário Final (Não-Técnico)

**Você quer:** Usar o sistema no dia a dia

📘 **Leia:** [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md)
- Aprenda a usar o TIA com linguagem natural
- Configure N8N (passo a passo visual)
- Solução de problemas comuns

---

### 🟡 Administrador/DevOps

**Você quer:** Configurar e gerenciar o sistema

**Ordem de leitura:**

1. 📘 [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md) - Configure N8N
2. 🔑 [GOOGLE_CALENDAR_SETUP.md](GOOGLE_CALENDAR_SETUP.md) - Configure OAuth
3. 🏗️ [ARQUITETURA_COMPLETA.md](ARQUITETURA_COMPLETA.md) - Entenda a arquitetura
4. 🔧 [N8N_OTIMIZACAO_DICAS.md](N8N_OTIMIZACAO_DICAS.md) - Otimizações avançadas

---

### 🔴 Desenvolvedor

**Você quer:** Entender o código e customizar

**Ordem de leitura:**

1. 🏗️ [ARQUITETURA_COMPLETA.md](ARQUITETURA_COMPLETA.md) - Arquitetura técnica
2. 📘 [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md) - Integração N8N
3. 📊 [EXEMPLOS_COMPARACAO.md](EXEMPLOS_COMPARACAO.md) - Benchmarks
4. 🧪 [TESTE_END_TO_END.md](TESTE_END_TO_END.md) - Testes E2E

**Arquivos de código principais:**

```
/App.tsx                              → Componente principal
/components/TIAChat.tsx               → Interface do chat TIA
/components/CalendarView.tsx          → Visualização do calendário
/supabase/functions/server/index.tsx  → Backend (Edge Function)
/utils/googleCalendar.ts              → Integração Google Calendar
```

---

## 🎯 Casos de Uso Comuns

### 📌 Caso 1: Quero USAR o sistema agora

1. Faça login: `docente@cimatec.fieb.org.br` / `senai2025`
2. Vá para **TIA**
3. Conecte Google Calendar (se solicitado)
4. Comece a conversar!

**Exemplos de comandos:**
```
"Quais meus compromissos amanhã?"
"Agenda reunião sexta às 14h"
"Estou livre na terça?"
```

---

### 📌 Caso 2: Quero CONFIGURAR o N8N

👉 **Siga:** [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md)

**Resumo:**
1. Criar conta no N8N (gratuito)
2. Importar workflow pronto (`/n8n-workflows/tia-basic-workflow.json`)
3. Adicionar API key da OpenAI
4. Copiar URL do webhook
5. Configurar variável `N8N_WEBHOOK_URL` no backend
6. ✅ Pronto!

**Tempo:** 20-30 minutos

---

### 📌 Caso 3: Está dando ERRO

👉 **Consulte:** Seção **"5. Solução de Problemas"** no [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md)

**Erros mais comuns:**

| Erro | Solução Rápida |
|------|----------------|
| "N8N não responde" | Verificar se workflow está ativo |
| "OpenAI API error" | Verificar créditos e API key |
| "Google Calendar 401" | Reconectar conta Google |
| "Fallback local" | Verificar URL do webhook |

---

### 📌 Caso 4: Quero ENTENDER a arquitetura

👉 **Leia:** [ARQUITETURA_COMPLETA.md](ARQUITETURA_COMPLETA.md)

**Resumo da stack:**

```
Frontend (React + TypeScript)
    ↓
Supabase Edge Functions (Hono)
    ↓
┌────────────┬──────────────┐
│   N8N      │   Google     │
│  (GPT-4)   │  Calendar    │
└────────────┴──────────────┘
```

---

### 📌 Caso 5: Quero CUSTOMIZAR o TIA

**Opções:**

1. **Personalizar respostas:**
   - Edite o prompt no workflow N8N
   - Veja [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md) → "Posso personalizar respostas?"

2. **Adicionar integrações:**
   - N8N tem 400+ conectores prontos
   - Gmail, Slack, Notion, etc.

3. **Modificar lógica:**
   - Edite `/supabase/functions/server/index.tsx`
   - Adicione novas rotas e funcionalidades

---

## 📂 Mapa de Arquivos

### 📄 Documentação

| Arquivo | Descrição | Para Quem |
|---------|-----------|-----------|
| **COMECE_AQUI.md** | 👈 Você está aqui | Todos |
| **GUIA_COMPLETO_N8N.md** | Guia didático completo | Usuários + Admins |
| **ARQUITETURA_COMPLETA.md** | Arquitetura técnica | Devs + Admins |
| **GOOGLE_CALENDAR_SETUP.md** | Setup OAuth Google | Admins |
| **EXEMPLOS_COMPARACAO.md** | Benchmarks e comparações | Devs |
| **TESTE_END_TO_END.md** | Testes E2E | Devs |
| **N8N_OTIMIZACAO_DICAS.md** | Otimizações avançadas | Admins + Devs |

### 📁 Workflows Prontos

```
/n8n-workflows/
  ├── tia-basic-workflow.json      → ✅ Comece com este
  └── tia-advanced-workflow.json   → 🚀 Avançado (memória)
```

### 💻 Código Principal

```
/App.tsx                              → Entry point
/components/
  ├── TIAChat.tsx                     → Chat interface
  ├── CalendarView.tsx                → Calendar UI
  ├── Dashboard.tsx                   → Dashboard
  └── LoginPage.tsx                   → Login page
/supabase/functions/server/
  └── index.tsx                       → Backend API
/utils/
  └── googleCalendar.ts               → Google Calendar integration
```

---

## 🚀 Fluxo de Trabalho Recomendado

### Para Novos Usuários:

```
1. Ler este arquivo (COMECE_AQUI.md) ✅
       ↓
2. Fazer login no portal
       ↓
3. Testar o TIA (sem N8N primeiro)
       ↓
4. Ler GUIA_COMPLETO_N8N.md
       ↓
5. Configurar N8N (20-30 min)
       ↓
6. Testar com N8N ativado
       ↓
7. Explorar e personalizar! 🎉
```

---

### Para Desenvolvedores:

```
1. Ler ARQUITETURA_COMPLETA.md
       ↓
2. Explorar código-fonte
       ↓
3. Configurar ambiente local
       ↓
4. Ler GUIA_COMPLETO_N8N.md
       ↓
5. Testar fluxo E2E
       ↓
6. Implementar customizações
```

---

## ❓ Perguntas Rápidas

### "Preciso pagar para usar?"

**Sistema TIA:** ✅ Gratuito (já está configurado)

**N8N + OpenAI (opcional):**
- N8N: Gratuito até 1.000 execuções/mês
- OpenAI: ~R$ 20-50/mês para uso moderado

### "Meus dados são seguros?"

✅ **Sim!**
- OAuth 2.0 com Google
- Criptografia end-to-end
- Conformidade LGPD/GDPR
- Self-hosted disponível

### "Posso usar sem N8N?"

✅ **Sim!** O sistema tem fallback local:
- Funcionalidades básicas mantidas
- Respostas menos naturais
- Ainda consulta/cria eventos no Google Calendar

### "Quanto tempo leva para configurar tudo?"

⏱️ **Tempos estimados:**
- Usar portal (login + testar): **5 minutos**
- Configurar Google Calendar: **15 minutos**
- Configurar N8N completo: **30 minutos**
- **Total:** ~50 minutos para setup completo

---

## 🎯 Checklist de Setup Inicial

Use este checklist para validar que tudo está funcionando:

### ✅ Básico (Obrigatório)

- [ ] Consegue fazer login (`docente@cimatec.fieb.org.br` / `senai2025`)
- [ ] Dashboard carrega com menu TIA e Calendário
- [ ] Google Calendar conectado e listando eventos
- [ ] TIA responde mensagens (mesmo sem N8N)

### ✅ N8N (Opcional, mas Recomendado)

- [ ] Conta N8N criada
- [ ] Workflow importado e ativo
- [ ] OpenAI API key configurada
- [ ] Variável `N8N_WEBHOOK_URL` configurada no backend
- [ ] TIA responde com linguagem natural humanizada

### ✅ Avançado (Para Produção)

- [ ] Leu documentação de segurança
- [ ] Configurou limites de custo OpenAI
- [ ] Testou fallback (desativar N8N temporariamente)
- [ ] Monitoramento de logs configurado
- [ ] Backup de workflows N8N configurado

---

## 📞 Suporte

### Documentação
- **N8N:** https://docs.n8n.io
- **OpenAI:** https://platform.openai.com/docs
- **Supabase:** https://supabase.com/docs
- **Google Calendar API:** https://developers.google.com/calendar

### Comunidade
- **N8N Community:** https://community.n8n.io
- **Supabase Discord:** https://discord.supabase.com

---

## 🎉 Pronto para Começar!

**Escolha seu próximo passo:**

👤 **Sou usuário final** → Faça login e comece a usar!

🔧 **Sou administrador** → Leia [GUIA_COMPLETO_N8N.md](GUIA_COMPLETO_N8N.md)

💻 **Sou desenvolvedor** → Leia [ARQUITETURA_COMPLETA.md](ARQUITETURA_COMPLETA.md)

---

**Desenvolvido para SENAI CIMATEC** 🔴🔵

*Última atualização: 29 de janeiro de 2026*
