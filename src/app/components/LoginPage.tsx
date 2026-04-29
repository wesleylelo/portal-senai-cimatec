import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import logo from 'figma:asset/70409dc86832fb756850dee522df2e08fdbc5826.png';

interface LoginPageProps {
  onLogin: (email: string, password: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Credenciais padrão para demonstração
    if (email === 'docente@cimatec.fieb.org.br' && password === 'senai2025') {
      onLogin(email, password);
    } else {
      setError('E-mail ou senha incorretos. Use as credenciais de demonstração.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#E31E24] to-[#003366] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="flex justify-center mb-2">
            <img src={logo} alt="SENAI CIMATEC Universidade" className="h-20" />
          </div>
          <CardTitle className="text-2xl">Portal do Colaborador</CardTitle>
          <CardDescription>
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu.email@fieb.org.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}
            
            <Button 
              type="submit" 
              className="w-full bg-[#E31E24] hover:bg-[#C01A1F] text-white"
            >
              Entrar
            </Button>
          </form>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded text-sm">
            <p className="font-medium text-blue-900 mb-2">Credenciais de Demonstração:</p>
            <p className="text-blue-700">E-mail: <span className="font-mono">docente@cimatec.fieb.org.br</span></p>
            <p className="text-blue-700">Senha: <span className="font-mono">senai2025</span></p>
          </div>
          
          <div className="mt-4 text-center">
            <a href="#" className="text-sm text-[#003366] hover:underline">
              Esqueceu sua senha?
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}