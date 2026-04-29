import { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';

export interface User {
  id: string;
  name: string;
  email: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (email: string, password: string) => {
    // Mock authentication - em produção, isso seria uma chamada real de autenticação
    if (email === 'docente@cimatec.fieb.org.br' && password === 'senai2025') {
      setUser({
        id: email.replace(/[^a-zA-Z0-9]/g, '_'), // ID simples baseado no email
        name: 'Dr. João Silva Santos',
        email: email
      });
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {!user ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}
