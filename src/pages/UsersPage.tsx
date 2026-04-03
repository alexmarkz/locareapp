import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { roleLabel, formatDate } from '../utils/format';
import { Users, Plus, Check, X, Shield } from 'lucide-react';
import type { Role } from '../types';

export default function UsersPage() {
  const { currentUser, users, addUser } = useApp();
  const tid = currentUser!.tenantId;
  const role = currentUser!.role;

  const myUsers = users.filter(u => u.tenantId === tid);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '123456', cpfCnpj: '', phone: '',
    role: 'tenant' as Role,
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.cpfCnpj) return;
    addUser({ ...form, tenantId: tid });
    setShowForm(false);
    setForm({ name: '', email: '', password: '123456', cpfCnpj: '', phone: '', role: 'tenant' });
  };

  const roleColors: Record<string, string> = {
    owner: 'bg-purple-100 text-purple-700',
    admin: 'bg-sky-100 text-sky-700',
    tenant: 'bg-green-100 text-green-700',
  };

  const roleIcons: Record<string, string> = {
    owner: '👑', admin: '🏢', tenant: '🏠',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Usuários</h2>
          <p className="text-sm text-gray-500">{myUsers.length} usuário(s) neste espaço</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
          <Plus size={16} /> Adicionar Usuário
        </button>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
        <Shield size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <strong>Multi-Tenant:</strong> Cada proprietário tem seu próprio espaço isolado.
          Usuários desta lista só acessam os imóveis e dados deste proprietário.
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Adicionar Usuário</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                <input value={form.name} onChange={set('name')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={form.email} onChange={set('email')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senha inicial</label>
                <input value={form.password} onChange={set('password')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF/CNPJ *</label>
                <input value={form.cpfCnpj} onChange={set('cpfCnpj')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input value={form.phone} onChange={set('phone')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Perfil *</label>
                <select value={form.role} onChange={set('role')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="admin">Administrador</option>
                  <option value="tenant">Inquilino</option>
                  {role === 'owner' && <option value="owner">Proprietário</option>}
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Adicionar
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {myUsers.map(user => (
          <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-bold text-lg">
                {user.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-800 text-sm truncate">{user.name}</div>
                <div className="text-xs text-gray-500 truncate">{user.email}</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Perfil</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${roleColors[user.role]}`}>
                  {roleIcons[user.role]} {roleLabel(user.role)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">CPF/CNPJ</span>
                <span className="text-xs font-medium text-gray-700">{user.cpfCnpj}</span>
              </div>
              {user.phone && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Telefone</span>
                  <span className="text-xs font-medium text-gray-700">{user.phone}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Desde</span>
                <span className="text-xs font-medium text-gray-700">{formatDate(user.createdAt)}</span>
              </div>
              {user.id === currentUser!.id && (
                <div className="mt-2 text-center">
                  <span className="text-xs bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full font-medium border border-sky-200">Você</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
