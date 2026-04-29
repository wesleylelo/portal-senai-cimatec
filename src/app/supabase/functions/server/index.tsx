import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// ==================== GOOGLE CALENDAR OAUTH ====================

// Rota para iniciar o fluxo OAuth do Google
app.get('/make-server-76b8c4ac/auth/google', async (c) => {
  const userId = c.req.query('userId');
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const redirectUri = `${Deno.env.get('SUPABASE_URL')}/functions/v1/make-server-76b8c4ac/auth/google/callback`;
  const clientId = Deno.env.get('GOOGLE_CLIENT_ID');
  
  if (!clientId) {
    return c.json({ error: 'Google OAuth not configured. Please set GOOGLE_CLIENT_ID environment variable.' }, 500);
  }

  const scope = 'https://www.googleapis.com/auth/calendar';
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${clientId}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `response_type=code&` +
    `scope=${encodeURIComponent(scope)}&` +
    `access_type=offline&` +
    `state=${userId}&` +
    `prompt=consent`;

  return c.json({ authUrl });
});

// Callback do OAuth do Google
app.get('/make-server-76b8c4ac/auth/google/callback', async (c) => {
  const code = c.req.query('code');
  const userId = c.req.query('state');

  if (!code || !userId) {
    return c.text('Error: Missing authorization code or user ID', 400);
  }

  try {
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID');
    const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET');
    const redirectUri = `${Deno.env.get('SUPABASE_URL')}/functions/v1/make-server-76b8c4ac/auth/google/callback`;

    // Trocar o código por tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId!,
        client_secret: clientSecret!,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokens = await tokenResponse.json();

    if (tokens.error) {
      console.error('Error getting tokens from Google:', tokens);
      return c.text('Error authenticating with Google', 500);
    }

    // Armazenar tokens no KV store
    await kv.set(`google_tokens_${userId}`, JSON.stringify(tokens));

    return c.html(`
      <html>
        <body style="font-family: Arial, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: linear-gradient(135deg, #E31E24, #003366);">
          <div style="background: white; padding: 40px; border-radius: 10px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h1 style="color: #E31E24; margin-bottom: 20px;">✓ Autenticação Concluída!</h1>
            <p style="color: #666; margin-bottom: 20px;">Sua conta Google Calendar foi conectada com sucesso.</p>
            <p style="color: #666;">Você pode fechar esta janela e voltar ao portal.</p>
            <script>
              setTimeout(() => window.close(), 3000);
            </script>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error in OAuth callback:', error);
    return c.text('Error processing authentication', 500);
  }
});

// Função auxiliar para obter token válido (renova se necessário)
async function getValidAccessToken(userId: string): Promise<string | null> {
  const tokensStr = await kv.get(`google_tokens_${userId}`);
  if (!tokensStr) return null;

  const tokens = JSON.parse(tokensStr);
  
  // Se o token ainda é válido, retornar
  if (tokens.expires_at && tokens.expires_at > Date.now()) {
    return tokens.access_token;
  }

  // Se temos refresh token, renovar
  if (tokens.refresh_token) {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: Deno.env.get('GOOGLE_CLIENT_ID')!,
          client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!,
          refresh_token: tokens.refresh_token,
          grant_type: 'refresh_token',
        }),
      });

      const newTokens = await response.json();
      
      if (newTokens.error) {
        console.error('Error refreshing token:', newTokens);
        return null;
      }

      // Atualizar tokens
      const updatedTokens = {
        access_token: newTokens.access_token,
        refresh_token: tokens.refresh_token, // Manter o refresh token original
        expires_at: Date.now() + (newTokens.expires_in * 1000),
      };

      await kv.set(`google_tokens_${userId}`, JSON.stringify(updatedTokens));
      return updatedTokens.access_token;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return null;
    }
  }

  return null;
}

// ==================== CALENDAR API ====================

// Verificar status da autenticação
app.get('/make-server-76b8c4ac/calendar/status', async (c) => {
  const userId = c.req.query('userId');
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const tokensStr = await kv.get(`google_tokens_${userId}`);
  const isAuthenticated = !!tokensStr;

  return c.json({ isAuthenticated });
});

// Listar eventos do calendário
app.get('/make-server-76b8c4ac/calendar/events', async (c) => {
  const userId = c.req.query('userId');
  const timeMin = c.req.query('timeMin') || new Date().toISOString();
  const timeMax = c.req.query('timeMax');
  const maxResults = c.req.query('maxResults') || '100';

  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const accessToken = await getValidAccessToken(userId);
  
  if (!accessToken) {
    return c.json({ error: 'Not authenticated with Google Calendar' }, 401);
  }

  try {
    let url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${encodeURIComponent(timeMin)}&` +
      `maxResults=${maxResults}&` +
      `singleEvents=true&` +
      `orderBy=startTime`;
    
    if (timeMax) {
      url += `&timeMax=${encodeURIComponent(timeMax)}`;
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Error fetching calendar events:', error);
      return c.json({ error: 'Failed to fetch calendar events' }, response.status);
    }

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    console.error('Error in calendar/events:', error);
    return c.json({ error: 'Internal server error while fetching events' }, 500);
  }
});

// Criar novo evento
app.post('/make-server-76b8c4ac/calendar/events', async (c) => {
  const userId = c.req.query('userId');
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const accessToken = await getValidAccessToken(userId);
  
  if (!accessToken) {
    return c.json({ error: 'Not authenticated with Google Calendar' }, 401);
  }

  try {
    const eventData = await c.req.json();

    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Error creating calendar event:', error);
      return c.json({ error: 'Failed to create calendar event' }, response.status);
    }

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    console.error('Error in calendar/events POST:', error);
    return c.json({ error: 'Internal server error while creating event' }, 500);
  }
});

// Atualizar evento existente
app.put('/make-server-76b8c4ac/calendar/events/:eventId', async (c) => {
  const userId = c.req.query('userId');
  const eventId = c.req.param('eventId');
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const accessToken = await getValidAccessToken(userId);
  
  if (!accessToken) {
    return c.json({ error: 'Not authenticated with Google Calendar' }, 401);
  }

  try {
    const eventData = await c.req.json();

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Error updating calendar event:', error);
      return c.json({ error: 'Failed to update calendar event' }, response.status);
    }

    const data = await response.json();
    return c.json(data);
  } catch (error) {
    console.error('Error in calendar/events PUT:', error);
    return c.json({ error: 'Internal server error while updating event' }, 500);
  }
});

// Deletar evento
app.delete('/make-server-76b8c4ac/calendar/events/:eventId', async (c) => {
  const userId = c.req.query('userId');
  const eventId = c.req.param('eventId');
  
  if (!userId) {
    return c.json({ error: 'User ID is required' }, 400);
  }

  const accessToken = await getValidAccessToken(userId);
  
  if (!accessToken) {
    return c.json({ error: 'Not authenticated with Google Calendar' }, 401);
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Error deleting calendar event:', error);
      return c.json({ error: 'Failed to delete calendar event' }, response.status);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Error in calendar/events DELETE:', error);
    return c.json({ error: 'Internal server error while deleting event' }, 500);
  }
});

// ==================== AI AGENT ====================

// Processar mensagem do usuário com IA
app.post('/make-server-76b8c4ac/ai/chat', async (c) => {
  const { message, userId } = await c.req.json();
  
  if (!userId || !message) {
    return c.json({ error: 'User ID and message are required' }, 400);
  }

  try {
    // Verificar se tem acesso ao calendário
    const accessToken = await getValidAccessToken(userId);
    
    if (!accessToken) {
      return c.json({
        response: 'Para que eu possa ajudá-lo com seus compromissos, primeiro preciso que você conecte sua conta do Google Calendar. Por favor, clique no botão "Conectar Google Calendar" acima.',
        requiresAuth: true
      });
    }

    // Buscar eventos para contexto
    const now = new Date();
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 1);

    const eventsResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${encodeURIComponent(now.toISOString())}&` +
      `timeMax=${encodeURIComponent(futureDate.toISOString())}&` +
      `maxResults=50&` +
      `singleEvents=true&` +
      `orderBy=startTime`,
      {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      }
    );

    const eventsData = await eventsResponse.json();
    const events = eventsData.items || [];

    // Verificar se N8N está configurado
    const n8nWebhookUrl = Deno.env.get('N8N_WEBHOOK_URL');
    
    if (n8nWebhookUrl) {
      console.log('🤖 Processando mensagem via N8N...');
      
      try {
        // Enviar para N8N para processamento com LLM
        const n8nResponse = await fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message,
            userId,
            events: JSON.stringify(events),
            accessToken,
            supabaseUrl: Deno.env.get('SUPABASE_URL'),
            timestamp: new Date().toISOString(),
          }),
        });

        if (n8nResponse.ok) {
          const n8nData = await n8nResponse.json();
          console.log('✅ Resposta recebida do N8N');
          return c.json({ response: n8nData.response || n8nData.message });
        } else {
          console.error('⚠️ N8N retornou erro:', n8nResponse.status, await n8nResponse.text());
          console.log('🔄 Fallback para processamento local...');
          // Continua para processamento local
        }
      } catch (n8nError) {
        console.error('⚠️ Erro ao comunicar com N8N:', n8nError);
        console.log('🔄 Fallback para processamento local...');
        // Continua para processamento local
      }
    } else {
      console.log('ℹ️ N8N não configurado, usando processamento local');
    }

    // Processamento local (fallback ou quando N8N não está configurado)
    const response = await processUserMessage(message, events, userId, accessToken);
    
    return c.json({ response });
  } catch (error) {
    console.error('Error in AI chat:', error);
    return c.json({ 
      error: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.',
      details: error.message 
    }, 500);
  }
});

// Função de processamento de linguagem natural
async function processUserMessage(
  message: string,
  events: any[],
  userId: string,
  accessToken: string
): Promise<string> {
  const messageLower = message.toLowerCase().trim();
  
  // ===== SAUDAÇÕES =====
  const greetings = ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'hey', 'e aí', 'e ai', 'opa'];
  if (greetings.some(g => messageLower === g || messageLower.startsWith(g + ' ') || messageLower.startsWith(g + ','))) {
    const hour = new Date().getHours();
    let greeting = 'Olá';
    if (hour < 12) greeting = 'Bom dia';
    else if (hour < 18) greeting = 'Boa tarde';
    else greeting = 'Boa noite';
    
    return `${greeting}! Como posso ajudá-lo hoje? Posso mostrar seus compromissos, agendar novas reuniões ou ajudá-lo com outras tarefas relacionadas ao seu calendário. 😊`;
  }

  // ===== AGRADECIMENTOS =====
  if (messageLower.match(/\b(obrigad[oa]|valeu|vlw|thanks|brigad[oa])\b/)) {
    return 'Por nada! Estou aqui para ajudar sempre que precisar. Há mais alguma coisa que posso fazer por você?';
  }

  // ===== CONSULTAR EVENTOS - HOJE =====
  if (messageLower.match(/\b(hoje|agora|dia de hoje)\b/) && 
      messageLower.match(/\b(compromisso|reunião|reunioes|evento|agenda|tenho|tem)\b/)) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayEvents = events.filter(e => {
      const eventDate = new Date(e.start.dateTime || e.start.date);
      return eventDate >= today && eventDate < tomorrow;
    });

    if (todayEvents.length === 0) {
      return 'Você não tem nenhum compromisso agendado para hoje. Seu dia está livre! 🎉';
    }

    let response = `Você tem ${todayEvents.length} compromisso${todayEvents.length > 1 ? 's' : ''} para hoje:\n\n`;
    todayEvents.forEach((event, idx) => {
      const start = new Date(event.start.dateTime || event.start.date);
      const end = event.end.dateTime ? new Date(event.end.dateTime) : null;
      const timeStr = event.start.dateTime 
        ? `${start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${end ? ` - ${end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}`
        : 'Dia inteiro';
      
      response += `${idx + 1}. **${event.summary}**\n`;
      response += `   ⏰ ${timeStr}\n`;
      if (event.location) response += `   📍 ${event.location}\n`;
      if (event.description) response += `   📝 ${event.description}\n`;
      response += '\n';
    });

    return response;
  }

  // ===== CONSULTAR EVENTOS - AMANHÃ =====
  if (messageLower.match(/\b(amanhã|amanha|próximo dia|proximo dia)\b/) && 
      messageLower.match(/\b(compromisso|reunião|reunioes|evento|agenda|tenho|tem)\b/)) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);
    
    const tomorrowEvents = events.filter(e => {
      const eventDate = new Date(e.start.dateTime || e.start.date);
      return eventDate >= tomorrow && eventDate < dayAfter;
    });

    if (tomorrowEvents.length === 0) {
      return 'Você não tem nenhum compromisso agendado para amanhã. 📅';
    }

    let response = `Para amanhã você tem ${tomorrowEvents.length} compromisso${tomorrowEvents.length > 1 ? 's' : ''}:\n\n`;
    tomorrowEvents.forEach((event, idx) => {
      const start = new Date(event.start.dateTime || event.start.date);
      const end = event.end.dateTime ? new Date(event.end.dateTime) : null;
      const timeStr = event.start.dateTime 
        ? `${start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${end ? ` - ${end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}`
        : 'Dia inteiro';
      
      response += `${idx + 1}. **${event.summary}**\n`;
      response += `   ⏰ ${timeStr}\n`;
      if (event.location) response += `   📍 ${event.location}\n`;
      response += '\n';
    });

    return response;
  }

  // ===== CONSULTAR EVENTOS - SEMANA =====
  if (messageLower.match(/\b(semana|semanal|essa semana|esta semana|próximos dias|proximos dias)\b/)) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const weekEvents = events.filter(e => {
      const eventDate = new Date(e.start.dateTime || e.start.date);
      return eventDate >= today && eventDate < nextWeek;
    });

    if (weekEvents.length === 0) {
      return 'Você não tem compromissos agendados para os próximos 7 dias.';
    }

    let response = `Aqui estão seus compromissos para os próximos 7 dias (${weekEvents.length} no total):\n\n`;
    
    // Agrupar por dia
    const eventsByDay: { [key: string]: any[] } = {};
    weekEvents.forEach(event => {
      const eventDate = new Date(event.start.dateTime || event.start.date);
      const dayKey = eventDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
      if (!eventsByDay[dayKey]) eventsByDay[dayKey] = [];
      eventsByDay[dayKey].push(event);
    });

    Object.keys(eventsByDay).forEach(day => {
      response += `**${day}**\n`;
      eventsByDay[day].forEach(event => {
        const start = new Date(event.start.dateTime || event.start.date);
        const timeStr = event.start.dateTime 
          ? start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          : 'Dia inteiro';
        response += `  • ${timeStr} - ${event.summary}\n`;
      });
      response += '\n';
    });

    return response;
  }

  // ===== CONSULTAR EVENTOS - MÊS =====
  if (messageLower.match(/\b(mês|mes|mensal|esse mês|este mês|próximo mês|proximo mês)\b/)) {
    if (events.length === 0) {
      return 'Você não tem compromissos agendados para este mês.';
    }

    let response = `Você tem ${events.length} compromisso${events.length > 1 ? 's' : ''} agendado${events.length > 1 ? 's' : ''} para o próximo mês:\n\n`;
    
    // Mostrar os próximos 10
    events.slice(0, 10).forEach((event, idx) => {
      const start = new Date(event.start.dateTime || event.start.date);
      const dateStr = start.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', weekday: 'short' });
      const timeStr = event.start.dateTime 
        ? start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : 'Dia inteiro';
      
      response += `${idx + 1}. **${event.summary}**\n`;
      response += `   📅 ${dateStr} às ${timeStr}\n\n`;
    });

    if (events.length > 10) {
      response += `... e mais ${events.length - 10} compromisso(s).`;
    }

    return response;
  }

  // ===== PRÓXIMO COMPROMISSO =====
  if (messageLower.match(/\b(próximo|proximo|próxima|proxima)\b/) && 
      messageLower.match(/\b(compromisso|reunião|reuniao|evento)\b/)) {
    if (events.length === 0) {
      return 'Você não tem próximos compromissos agendados.';
    }

    const nextEvent = events[0];
    const start = new Date(nextEvent.start.dateTime || nextEvent.start.date);
    const end = nextEvent.end.dateTime ? new Date(nextEvent.end.dateTime) : null;
    
    const dateStr = start.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      day: '2-digit', 
      month: 'long',
      year: 'numeric'
    });
    
    const timeStr = nextEvent.start.dateTime 
      ? `${start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}${end ? ` até ${end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}`
      : 'Dia inteiro';

    let response = `Seu próximo compromisso é:\n\n`;
    response += `📌 **${nextEvent.summary}**\n`;
    response += `📅 ${dateStr}\n`;
    response += `⏰ ${timeStr}\n`;
    if (nextEvent.location) response += `📍 ${nextEvent.location}\n`;
    if (nextEvent.description) response += `\n${nextEvent.description}`;

    return response;
  }

  // ===== AGENDAR REUNIÃO/EVENTO =====
  if (messageLower.match(/\b(agendar|marcar|criar|adicionar|cadastrar)\b/) &&
      messageLower.match(/\b(reunião|reuniao|compromisso|evento|meeting)\b/)) {
    
    // Tentar extrair informações da mensagem
    const dateMatch = messageLower.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    const timeMatch = messageLower.match(/(\d{1,2}):(\d{2})|(\d{1,2})h(\d{2})?/);
    
    // Se encontrou data e hora na mensagem, tentar criar
    if (dateMatch && timeMatch) {
      try {
        const day = parseInt(dateMatch[1]);
        const month = parseInt(dateMatch[2]) - 1;
        const year = dateMatch[3] ? parseInt(dateMatch[3]) : new Date().getFullYear();
        
        let hour, minute;
        if (timeMatch[1]) {
          hour = parseInt(timeMatch[1]);
          minute = parseInt(timeMatch[2]);
        } else {
          hour = parseInt(timeMatch[3]);
          minute = timeMatch[4] ? parseInt(timeMatch[4]) : 0;
        }

        // Extrair título (palavras entre aspas ou depois de "sobre"/"para")
        let title = 'Reunião';
        const titleMatch = message.match(/"([^"]+)"|'([^']+)'|sobre\s+([^\d,\.]+)|para\s+([^\d,\.]+)/i);
        if (titleMatch) {
          title = (titleMatch[1] || titleMatch[2] || titleMatch[3] || titleMatch[4]).trim();
        }

        const startDate = new Date(year, month, day, hour, minute);
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 1); // 1 hora de duração padrão

        const eventData = {
          summary: title,
          start: {
            dateTime: startDate.toISOString(),
            timeZone: 'America/Sao_Paulo',
          },
          end: {
            dateTime: endDate.toISOString(),
            timeZone: 'America/Sao_Paulo',
          },
        };

        // Criar evento
        const response = await fetch(
          'https://www.googleapis.com/calendar/v3/calendars/primary/events',
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData),
          }
        );

        if (response.ok) {
          const createdEvent = await response.json();
          return `✅ Perfeito! Agendei "${title}" para ${startDate.toLocaleDateString('pt-BR', { 
            day: '2-digit', 
            month: 'long',
            weekday: 'long'
          })} às ${startDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.\n\nO evento foi adicionado ao seu Google Calendar!`;
        }
      } catch (error) {
        console.error('Error creating event:', error);
      }
    }
    
    // Se não conseguiu extrair informações ou criar, pedir detalhes
    return `Claro! Vou ajudá-lo a agendar um novo compromisso. Por favor, me forneça as seguintes informações:\n\n` +
           `📌 Título: O que será a reunião/evento?\n` +
           `📅 Data: Qual dia? (formato DD/MM/AAAA ou DD/MM)\n` +
           `⏰ Horário: Que horas? (formato HH:MM)\n` +
           `⏱️ Duração: Quanto tempo vai durar? (opcional)\n` +
           `📍 Local: Onde será? (opcional)\n\n` +
           `Exemplo: "Agendar reunião sobre projeto X no dia 20/11 às 14:00"`;
  }

  // ===== CANCELAR/DELETAR EVENTO =====
  if (messageLower.match(/\b(cancelar|remover|excluir|deletar|desmarcar)\b/) &&
      messageLower.match(/\b(reunião|reuniao|compromisso|evento)\b/)) {
    
    if (events.length === 0) {
      return 'Você não tem compromissos agendados para cancelar.';
    }

    // Listar próximos eventos para o usuário escolher
    let response = `Qual compromisso você gostaria de cancelar? Aqui estão seus próximos eventos:\n\n`;
    events.slice(0, 5).forEach((event, idx) => {
      const start = new Date(event.start.dateTime || event.start.date);
      const dateStr = start.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      const timeStr = event.start.dateTime 
        ? start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : 'Dia inteiro';
      response += `${idx + 1}. ${event.summary} - ${dateStr} às ${timeStr}\n`;
    });
    
    response += '\nPor favor, me diga o número ou o nome do compromisso que deseja cancelar.';
    return response;
  }

  // ===== PESQUISAR EVENTO ESPECÍFICO =====
  if (messageLower.match(/\b(quando|que dia|que hora|horário|horario)\b/)) {
    // Tentar encontrar evento mencionado
    const words = message.split(' ').filter(w => w.length > 3);
    const matchedEvents = events.filter(e => 
      words.some(word => e.summary.toLowerCase().includes(word.toLowerCase()))
    );

    if (matchedEvents.length > 0) {
      const event = matchedEvents[0];
      const start = new Date(event.start.dateTime || event.start.date);
      const dateStr = start.toLocaleDateString('pt-BR', { 
        weekday: 'long', 
        day: '2-digit', 
        month: 'long' 
      });
      const timeStr = event.start.dateTime 
        ? start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : 'dia inteiro';
      
      return `O evento "${event.summary}" está agendado para ${dateStr} às ${timeStr}.`;
    }
  }

  // ===== RESPOSTA PADRÃO =====
  return `Entendi. Posso ajudá-lo com várias coisas:\n\n` +
         `📅 Ver seus compromissos (hoje, amanhã, semana, mês)\n` +
         `➕ Agendar novos eventos e reuniões\n` +
         `❌ Cancelar ou remarcar compromissos\n` +
         `🔍 Buscar eventos específicos\n` +
         `📊 Ver resumo da sua agenda\n\n` +
         `O que você gostaria de fazer?`;
}

Deno.serve(app.fetch);