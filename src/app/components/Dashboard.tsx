import { useState } from 'react';
import { Button } from './ui/button';
import { MessageSquare, Calendar, LogOut, Menu } from 'lucide-react';
import { TIAChat } from './TIAChat';
import { CalendarView } from './CalendarView';
import logo from 'figma:asset/70409dc86832fb756850dee522df2e08fdbc5826.png';

interface DashboardProps {
  user: { id: string; name: string; email: string };
  onLogout: () => void;
}

type ActiveView = 'home' | 'tia' | 'calendar';

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#E31E24] to-[#003366] text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="h-6 w-6" />
              </button>
              <div className="flex items-center gap-3">
                <img src={logo} alt="SENAI CIMATEC" className="h-10" />
                <div className="hidden sm:block">
                  <p className="text-sm opacity-90">Portal do Colaborador</p>
                </div>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm opacity-90">Bem-vindo,</p>
                <p>{user.name}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="bg-white/10 hover:bg-white/20 text-white border-white/30"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile User Info */}
      <div className="md:hidden bg-white border-b px-4 py-3">
        <p className="text-sm text-gray-600">Bem-vindo,</p>
        <p>{user.name}</p>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid md:grid-cols-[240px_1fr] gap-6">
          {/* Sidebar */}
          <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block`}>
            <nav className="bg-white rounded-lg shadow-md p-4 space-y-2">
              <Button
                variant={activeView === 'home' ? 'default' : 'ghost'}
                className={`w-full justify-start ${
                  activeView === 'home'
                    ? 'bg-[#E31E24] hover:bg-[#C01A1F] text-white'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => {
                  setActiveView('home');
                  setMobileMenuOpen(false);
                }}
              >
                Início
              </Button>
              <Button
                variant={activeView === 'tia' ? 'default' : 'ghost'}
                className={`w-full justify-start ${
                  activeView === 'tia'
                    ? 'bg-[#E31E24] hover:bg-[#C01A1F] text-white'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => {
                  setActiveView('tia');
                  setMobileMenuOpen(false);
                }}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                TIA
              </Button>
              <Button
                variant={activeView === 'calendar' ? 'default' : 'ghost'}
                className={`w-full justify-start ${
                  activeView === 'calendar'
                    ? 'bg-[#E31E24] hover:bg-[#C01A1F] text-white'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => {
                  setActiveView('calendar');
                  setMobileMenuOpen(false);
                }}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Calendário
              </Button>
              
              <div className="pt-4 border-t md:hidden">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:bg-red-50"
                  onClick={onLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </Button>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main>
            {activeView === 'home' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-2xl mb-4">Bem-vindo ao Portal, {user.name.split(' ')[0]}!</h2>
                  <p className="text-gray-600 mb-6">
                    Gerencie seus compromissos e converse com a TIA, sua assistente virtual.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <button
                      onClick={() => setActiveView('tia')}
                      className="bg-gradient-to-br from-[#E31E24] to-[#C01A1F] text-white p-6 rounded-lg hover:shadow-lg transition-all"
                    >
                      <MessageSquare className="h-12 w-12 mb-3" />
                      <h3 className="text-xl mb-2">TIA - Assistente Virtual</h3>
                      <p className="text-sm opacity-90">
                        Converse com a TIA para gerenciar seus compromissos e reuniões
                      </p>
                    </button>
                    
                    <button
                      onClick={() => setActiveView('calendar')}
                      className="bg-gradient-to-br from-[#003366] to-[#002244] text-white p-6 rounded-lg hover:shadow-lg transition-all"
                    >
                      <Calendar className="h-12 w-12 mb-3" />
                      <h3 className="text-xl mb-2">Calendário</h3>
                      <p className="text-sm opacity-90">
                        Visualize todos os seus compromissos organizados em calendário
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activeView === 'tia' && <TIAChat userName={user.name} userId={user.id} />}
            {activeView === 'calendar' && <CalendarView userId={user.id} />}
          </main>
        </div>
      </div>
    </div>
  );
}