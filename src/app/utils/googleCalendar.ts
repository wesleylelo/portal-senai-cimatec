import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-76b8c4ac`;

export async function checkAuthStatus(userId: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/calendar/status?userId=${userId}`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    const data = await response.json();
    return data.isAuthenticated;
  } catch (error) {
    console.error('Error checking auth status:', error);
    return false;
  }
}

export async function getAuthUrl(userId: string): Promise<string> {
  try {
    const response = await fetch(`${API_BASE}/auth/google?userId=${userId}`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    const data = await response.json();
    return data.authUrl;
  } catch (error) {
    console.error('Error getting auth URL:', error);
    throw error;
  }
}

export async function getCalendarEvents(
  userId: string,
  timeMin?: string,
  timeMax?: string,
  maxResults?: number
): Promise<any[]> {
  try {
    let url = `${API_BASE}/calendar/events?userId=${userId}`;
    if (timeMin) url += `&timeMin=${encodeURIComponent(timeMin)}`;
    if (timeMax) url += `&timeMax=${encodeURIComponent(timeMax)}`;
    if (maxResults) url += `&maxResults=${maxResults}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch calendar events');
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    throw error;
  }
}

export async function createCalendarEvent(
  userId: string,
  eventData: {
    summary: string;
    start: { dateTime: string; timeZone?: string };
    end: { dateTime: string; timeZone?: string };
    description?: string;
    location?: string;
  }
): Promise<any> {
  try {
    const response = await fetch(`${API_BASE}/calendar/events?userId=${userId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    });

    if (!response.ok) {
      throw new Error('Failed to create calendar event');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }
}

export async function sendAIMessage(userId: string, message: string): Promise<string> {
  try {
    const response = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, message }),
    });

    if (!response.ok) {
      throw new Error('Failed to send AI message');
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error('Error sending AI message:', error);
    throw error;
  }
}
