import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Send, Bot, User, Link as LinkIcon, CheckCircle2 } from 'lucide-react';
import { checkAuthStatus, getAuthUrl, sendAIMessage } from '../utils/googleCalendar';
import { Alert, AlertDescription } from './ui/alert';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'tia';
  timestamp: Date;
}

interface TIAChatProps {
  userName: string;
  userId: string;
}

export function TIAChat({ userName, userId }: TIAChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Olá, ${userName.split(' ')[0]}! Eu sou a TIA, sua Assistente Virtual do SENAI CIMATEC. 😊\n\nEstou conectada ao seu Google Calendar e posso ajudá-lo a gerenciar seus compromissos de forma natural. Pode me perguntar qualquer coisa sobre sua agenda!`,
      sender: 'tia',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkAuth();
  }, [userId]);

  const checkAuth = async () => {
    setIsCheckingAuth(true);
    try {
      const authenticated = await checkAuthStatus(userId);
      setIsAuthenticated(authenticated);
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setIsCheckingAuth(false);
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

      // Verificar quando a popup fechar
      const checkPopup = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkPopup);
          // Verificar autenticação novamente após alguns segundos
          setTimeout(() => checkAuth(), 2000);
        }
      }, 500);
    } catch (error) {
      console.error('Error connecting to Google:', error);
      alert('Erro ao conectar com Google Calendar. Tente novamente.');
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Adicionar mensagem do usuário
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    try {
      // Enviar mensagem para a API
      const response = await sendAIMessage(userId, currentInput);

      const tiaResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'tia',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, tiaResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.',
        sender: 'tia',
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (isCheckingAuth) {
    return (
      <Card className="h-[calc(100vh-200px)] flex items-center justify-center bg-white shadow-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E31E24] mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando conexão com Google Calendar...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {!isAuthenticated && (
        <Alert className="bg-blue-50 border-blue-200">
          <LinkIcon className="h-4 w-4 text-blue-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-blue-900">
              Conecte sua conta do Google Calendar para que a TIA possa gerenciar seus compromissos.
            </span>
            <Button
              onClick={handleConnectGoogle}
              className="bg-[#E31E24] hover:bg-[#C01A1F] text-white ml-4"
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              Conectar Google Calendar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isAuthenticated && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-900">
            ✓ Conectado ao Google Calendar
          </AlertDescription>
        </Alert>
      )}

      <Card className="h-[calc(100vh-280px)] flex flex-col bg-white shadow-lg">
        {/* Chat Header */}
        <div className="bg-gradient-to-r from-[#E31E24] to-[#003366] text-white p-4 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-full">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl">TIA - Assistente Virtual</h3>
              <p className="text-sm opacity-90">
                {isAuthenticated ? 'Online e conectada ao seu calendário' : 'Aguardando conexão'}
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.sender === 'user'
                    ? 'bg-[#003366]'
                    : 'bg-[#E31E24]'
                }`}
              >
                {message.sender === 'user' ? (
                  <User className="h-5 w-5 text-white" />
                ) : (
                  <Bot className="h-5 w-5 text-white" />
                )}
              </div>
              <div
                className={`flex-1 max-w-[80%] ${
                  message.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-lg p-3 ${
                    message.sender === 'user'
                      ? 'bg-[#003366] text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-line">{message.text}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1 px-1">
                  {message.timestamp.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-[#E31E24]">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="bg-gray-100 rounded-lg p-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4 bg-gray-50 rounded-b-lg">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                isAuthenticated
                  ? 'Digite sua mensagem... (ex: "quais são meus compromissos hoje?")'
                  : 'Conecte ao Google Calendar para começar...'
              }
              className="flex-1"
              disabled={isTyping || !isAuthenticated}
            />
            <Button
              onClick={handleSendMessage}
              className="bg-[#E31E24] hover:bg-[#C01A1F] text-white"
              disabled={isTyping || !inputValue.trim() || !isAuthenticated}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Experimente: "Quais meus compromissos hoje?", "Agendar reunião amanhã às 14h", "Qual meu próximo compromisso?"
          </p>
        </div>
      </Card>
    </div>
  );
}