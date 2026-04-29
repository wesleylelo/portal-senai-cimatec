# Configuração do Google Calendar API

Para que o sistema TIA funcione com o Google Calendar, você precisa configurar as credenciais OAuth do Google.

## Passos para Configuração:

### 1. Criar Projeto no Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Crie um novo projeto ou selecione um existente
3. No nome do projeto, use algo como "SENAI CIMATEC TIA"

### 2. Habilitar Google Calendar API

1. No menu lateral, vá em **APIs & Services** > **Library**
2. Busque por "Google Calendar API"
3. Clique em "ENABLE" para habilitar a API

### 3. Configurar Tela de Consentimento OAuth

1. Vá em **APIs & Services** > **OAuth consent screen**
2. Selecione **External** (se for para uso público) ou **Internal** (se for apenas para sua organização)
3. Preencha as informações obrigatórias:
   - **App name**: SENAI CIMATEC TIA
   - **User support email**: seu email
   - **Developer contact information**: seu email
4. Clique em **Save and Continue**
5. Em **Scopes**, adicione o scope:
   - `https://www.googleapis.com/auth/calendar`
6. Continue e finalize

### 4. Criar Credenciais OAuth

1. Vá em **APIs & Services** > **Credentials**
2. Clique em **+ CREATE CREDENTIALS** > **OAuth client ID**
3. Selecione **Web application**
4. Nome: "SENAI CIMATEC TIA Web Client"
5. Em **Authorized redirect URIs**, adicione:
   ```
   https://[SEU_PROJECT_ID].supabase.co/functions/v1/make-server-76b8c4ac/auth/google/callback
   ```
   **IMPORTANTE**: Substitua `[SEU_PROJECT_ID]` pelo ID real do seu projeto Supabase

6. Clique em **CREATE**
7. Você receberá o **Client ID** e **Client Secret**

### 5. Configurar no Figma Make

As credenciais já foram solicitadas automaticamente pelo sistema. Você deve ter recebido prompts para inserir:

- **GOOGLE_CLIENT_ID**: Cole o Client ID que você recebeu
- **GOOGLE_CLIENT_SECRET**: Cole o Client Secret que você recebeu

## Funcionalidades Implementadas:

### TIA - Assistente Virtual com IA

A TIA agora possui processamento de linguagem natural avançado e pode:

✅ **Consultar Compromissos:**
- "Quais são meus compromissos hoje?"
- "O que tenho amanhã?"
- "Mostre minha agenda da semana"
- "Compromissos do mês"
- "Qual é meu próximo compromisso?"

✅ **Agendar Eventos:**
- "Agendar reunião sobre projeto X no dia 20/11 às 14:00"
- "Marcar compromisso amanhã às 10h"
- "Criar evento na sexta às 15:00"

✅ **Conversa Natural:**
- Entende português de forma flexível
- Responde de maneira humanizada
- Reconhece variações de escrita
- Suporta abreviações e gírias

✅ **Informações Detalhadas:**
- Mostra horários completos
- Exibe localização quando disponível
- Apresenta descrições dos eventos
- Agrupa eventos por dia/semana/mês

### Calendário Sincronizado

O calendário agora está totalmente integrado com o Google Calendar:

✅ Visualiza eventos reais do seu Google Calendar
✅ Atualização em tempo real
✅ Organização visual por dia/semana/mês
✅ Detalhes completos de cada compromisso
✅ Sincronização automática

## Credenciais de Login do Sistema:

**E-mail**: docente@cimatec.fieb.org.br  
**Senha**: senai2025

## Observações Importantes:

1. **Primeira vez**: Ao clicar em "Conectar Google Calendar", você será redirecionado para autorizar o acesso
2. **Permissões**: O sistema solicitará acesso apenas para leitura e escrita no seu Google Calendar
3. **Segurança**: Os tokens são armazenados de forma segura no backend
4. **Renovação**: Os tokens são renovados automaticamente quando necessário

## Suporte:

Se você encontrar problemas:
1. Verifique se o Redirect URI está correto no Google Cloud Console
2. Confirme que a Google Calendar API está habilitada
3. Teste as credenciais GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET
4. Verifique os logs do servidor no Supabase

---

**Desenvolvido para SENAI CIMATEC**
