import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Building2, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import type { Role } from '../types';

export default function LoginPage() {
  const { login, register } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '', email: '', password: '', cpfCnpj: '', phone: '',
    role: 'tenant' as Role,
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const u = login(form.email, form.password);
    if (!u) setError('Email ou senha incorretos.');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password || !form.cpfCnpj) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }
    // Owner creates their own tenant ID
    const tenantId = form.role === 'owner' ? `tenant-${Date.now()}` : 'tenant-carlos';
    register({ ...form, tenantId });
  };

  const demoUsers = [
    { label: 'Proprietário', email: 'carlos@locare.com', password: '123456' },
    { label: 'Administrador', email: 'ana@locare.com', password: '123456' },
    { label: 'Inquilino', email: 'joao@locare.com', password: '123456' },
    { label: 'Proprietária 2', email: 'maria@locare.com', password: '123456' },
  ];

  const quickLogin = (email: string, password: string) => {
    setForm(f => ({ ...f, email, password }));
    login(email, password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-900 via-sky-800 to-sky-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-xl mb-4">
            <Building2 className="text-sky-600" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white">Locare</h1>
          <p className="text-sky-300 mt-1">Gestão de Locação Inteligente</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${mode === 'login' ? 'bg-white shadow text-sky-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Entrar
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${mode === 'register' ? 'bg-white shadow text-sky-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Cadastrar
            </button>
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                  <input value={form.name} onChange={set('name')} placeholder="Seu nome"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CPF/CNPJ *</label>
                    <input value={form.cpfCnpj} onChange={set('cpfCnpj')} placeholder="000.000.000-00"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                    <input value={form.phone} onChange={set('phone')} placeholder="(11) 99999-9999"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Conta</label>
                  <select value={form.role} onChange={set('role')}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                    <option value="owner">Proprietário</option>
                    <option value="admin">Administrador</option>
                    <option value="tenant">Inquilino</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="seu@email.com"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={set('password')} placeholder="••••••"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 pr-12"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button type="submit"
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
              {mode === 'login' ? <><LogIn size={18} /> Entrar</> : <><UserPlus size={18} /> Criar Conta</>}
            </button>
          </form>

          {/* Demo */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center mb-3 font-medium">ACESSO RÁPIDO (DEMO)</p>
            <div className="grid grid-cols-2 gap-2">
              {demoUsers.map(u => (
                <button key={u.email} onClick={() => quickLogin(u.email, u.password)}
                  className="text-xs bg-gray-50 hover:bg-sky-50 hover:text-sky-700 text-gray-600 border border-gray-200 hover:border-sky-200 rounded-lg px-3 py-2 font-medium transition-all">
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-sky-400 text-xs mt-4">
          Sistema multi-tenant · Dados isolados por proprietário
        </p>
      </div>
    </div>
  );
}
