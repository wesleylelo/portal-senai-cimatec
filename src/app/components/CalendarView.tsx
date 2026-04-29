import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Clock, MapPin, Link as LinkIcon, CheckCircle2, RefreshCw } from 'lucide-react';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { checkAuthStatus, getAuthUrl, getCalendarEvents } from '../utils/googleCalendar';

interface CalendarEvent {
  id: string;
  summary: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  description?: string;
  location?: string;
}

interface CalendarViewProps {
  userId: string;
}

export function CalendarView({ userId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  useEffect(() => {
    checkAuth();
  }, [userId]);

  useEffect(() => {
    if (isAuthenticated) {
      loadEvents();
    }
  }, [isAuthenticated, currentDate]);

  const checkAuth = async () => {
    setIsLoading(true);
    try {
      const authenticated = await checkAuthStatus(userId);
      setIsAuthenticated(authenticated);
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const fetchedEvents = await getCalendarEvents(
        userId,
        startOfMonth.toISOString(),
        endOfMonth.toISOString(),
        100
      );
      
      setEvents(fetchedEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const authUrl = await getAuthUrl(userId);
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        authUrl,
        'Google Calendar Auth',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      const checkPopup = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkPopup);
          setTimeout(() => checkAuth(), 2000);
        }
      }, 500);
    } catch (error) {
      console.error('Error connecting to Google:', error);
      alert('Erro ao conectar com Google Calendar. Tente novamente.');
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (number | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getAppointmentsForDate = (day: number): CalendarEvent[] => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => {
      const eventDateStr = (e.start.dateTime || e.start.date || '').split('T')[0];
      return eventDateStr === dateStr;
    });
  };

  const getSelectedDateAppointments = (): CalendarEvent[] => {
    if (!selectedDate) return [];
    return events.filter(e => {
      const eventDateStr = (e.start.dateTime || e.start.date || '').split('T')[0];
      return eventDateStr === selectedDate;
    });
  };

  const formatSelectedDate = () => {
    if (!selectedDate) return '';
    const [year, month, day] = selectedDate.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (isLoading) {
    return (
      <Card className="p-6 bg-white shadow-lg flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E31E24] mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando calendário...</p>
        </div>
      </Card>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card className="p-6 bg-white shadow-lg">
        <Alert className="bg-blue-50 border-blue-200">
          <LinkIcon className="h-4 w-4 text-blue-600" />
          <AlertDescription className="flex flex-col gap-4">
            <span className="text-blue-900">
              Para visualizar seus compromissos no calendário, conecte sua conta do Google Calendar.
            </span>
            <Button
              onClick={handleConnectGoogle}
              className="bg-[#E31E24] hover:bg-[#C01A1F] text-white w-fit"
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              Conectar Google Calendar
            </Button>
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  const days = getDaysInMonth(currentDate);
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      <Alert className="bg-green-50 border-green-200">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="flex items-center justify-between">
          <span className="text-green-900">✓ Conectado ao Google Calendar</span>
          <Button
            onClick={loadEvents}
            variant="outline"
            size="sm"
            className="ml-4"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </AlertDescription>
      </Alert>

      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        {/* Calendar */}
        <Card className="p-6 bg-white shadow-lg">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousMonth}
                className="hover:bg-gray-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextMonth}
                className="hover:bg-gray-100"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {daysOfWeek.map((day) => (
              <div key={day} className="text-center py-2 text-gray-600">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {days.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const appointments = getAppointmentsForDate(day);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`aspect-square p-2 rounded-lg border transition-all hover:border-[#E31E24] hover:shadow-md ${
                    isToday ? 'bg-[#E31E24] text-white border-[#E31E24]' : 'border-gray-200'
                  } ${
                    isSelected && !isToday ? 'border-[#003366] border-2' : ''
                  }`}
                >
                  <div className="flex flex-col h-full">
                    <span className={`text-sm ${isToday ? 'font-bold' : ''}`}>{day}</span>
                    {appointments.length > 0 && (
                      <div className="flex-1 flex items-center justify-center mt-1">
                        <div className={`flex gap-1 flex-wrap justify-center`}>
                          {appointments.slice(0, 3).map((apt) => (
                            <div
                              key={apt.id}
                              className={`w-1.5 h-1.5 rounded-full ${
                                isToday ? 'bg-white' : 'bg-[#E31E24]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#E31E24]" />
                <span>Possui compromissos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#E31E24]" />
                <span>Hoje</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Appointments List */}
        <Card className="p-6 bg-white shadow-lg">
          <h3 className="text-xl mb-4">
            {selectedDate ? formatSelectedDate() : 'Selecione uma data'}
          </h3>

          <div className="space-y-4">
            {selectedDate ? (
              getSelectedDateAppointments().length > 0 ? (
                getSelectedDateAppointments().map((apt) => {
                  const start = apt.start.dateTime ? new Date(apt.start.dateTime) : null;
                  const end = apt.end.dateTime ? new Date(apt.end.dateTime) : null;
                  
                  return (
                    <div
                      key={apt.id}
                      className="border-l-4 border-[#E31E24] bg-gray-50 p-4 rounded-r-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{apt.summary}</h4>
                      </div>
                      {start && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                          <Clock className="h-4 w-4" />
                          <span>
                            {start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            {end && ` - ${end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`}
                          </span>
                        </div>
                      )}
                      {apt.location && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                          <MapPin className="h-4 w-4" />
                          <span>{apt.location}</span>
                        </div>
                      )}
                      {apt.description && (
                        <p className="text-sm text-gray-700 mt-2">{apt.description}</p>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhum compromisso nesta data</p>
                </div>
              )
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Clique em uma data no calendário para ver os compromissos</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}