import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, propertyTypeLabel } from '../utils/format';
import { Plus, Building2, MapPin, BedDouble, Bath, Square, Edit2, Check, X } from 'lucide-react';
import type { Property } from '../types';

export default function PropertiesPage() {
  const { currentUser, properties, addProperty, updateProperty, users } = useApp();
  const tid = currentUser!.tenantId;
  const myProps = properties.filter(p => p.tenantId === tid);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());

  function emptyForm() {
    return {
      name: '', address: '', city: '', state: 'SP', zipCode: '',
      type: 'apartment' as Property['type'], bedrooms: 2, bathrooms: 1,
      area: 60, rentValue: 0, status: 'available' as Property['status'], description: '',
    };
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));

  const openEdit = (p: Property) => {
    setForm({
      name: p.name, address: p.address, city: p.city, state: p.state, zipCode: p.zipCode,
      type: p.type, bedrooms: p.bedrooms || 0, bathrooms: p.bathrooms || 0,
      area: p.area || 0, rentValue: p.rentValue, status: p.status, description: p.description || '',
    });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      updateProperty(editId, form);
    } else {
      addProperty({ ...form, tenantId: tid, ownerId: currentUser!.id });
    }
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm());
  };

  const statusColors: Record<string, string> = {
    available: 'bg-green-100 text-green-700',
    rented: 'bg-blue-100 text-blue-700',
    maintenance: 'bg-yellow-100 text-yellow-700',
  };
  const statusLabels: Record<string, string> = {
    available: 'Disponível', rented: 'Alugado', maintenance: 'Manutenção',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Imóveis</h2>
          <p className="text-sm text-gray-500">{myProps.length} imóvel(is) cadastrado(s)</p>
        </div>
        {currentUser!.role === 'owner' && (
          <button onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm()); }}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
            <Plus size={16} /> Novo Imóvel
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">{editId ? 'Editar Imóvel' : 'Novo Imóvel'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Imóvel *</label>
                <input value={form.name} onChange={set('name')} required placeholder="Ex: Apto 401 - Centro"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 focus:border-transparent outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Endereço *</label>
                <input value={form.address} onChange={set('address')} required placeholder="Rua, número"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cidade *</label>
                <input value={form.city} onChange={set('city')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                <input value={form.zipCode} onChange={set('zipCode')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select value={form.type} onChange={set('type')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none bg-white">
                  <option value="apartment">Apartamento</option>
                  <option value="house">Casa</option>
                  <option value="commercial">Comercial</option>
                  <option value="land">Terreno</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={set('status')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none bg-white">
                  <option value="available">Disponível</option>
                  <option value="rented">Alugado</option>
                  <option value="maintenance">Manutenção</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quartos</label>
                <input type="number" min="0" value={form.bedrooms} onChange={set('bedrooms')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Banheiros</label>
                <input type="number" min="0" value={form.bathrooms} onChange={set('bathrooms')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Área (m²)</label>
                <input type="number" min="0" value={form.area} onChange={set('area')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Aluguel (R$) *</label>
                <input type="number" min="0" value={form.rentValue} onChange={set('rentValue')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea value={form.description} onChange={set('description')} rows={2}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-400 outline-none resize-none" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit"
                className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors">
                <Check size={16} /> {editId ? 'Salvar' : 'Criar'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {myProps.map(p => (
          <div key={p.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-sky-500 to-sky-400 p-4 flex items-center justify-between">
              <Building2 className="text-white" size={24} />
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[p.status]}`}>
                {statusLabels[p.status]}
              </span>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-gray-800 text-base">{p.name}</h4>
              <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-1">
                <MapPin size={13} />
                <span className="truncate">{p.address}, {p.city}/{p.state}</span>
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{propertyTypeLabel(p.type)}</div>

              <div className="flex items-center gap-4 mt-3 text-gray-600 text-sm">
                {p.bedrooms != null && <span className="flex items-center gap-1"><BedDouble size={14} />{p.bedrooms}</span>}
                {p.bathrooms != null && <span className="flex items-center gap-1"><Bath size={14} />{p.bathrooms}</span>}
                {p.area != null && <span className="flex items-center gap-1"><Square size={14} />{p.area}m²</span>}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                <div>
                  <div className="text-lg font-bold text-sky-700">{formatCurrency(p.rentValue)}</div>
                  <div className="text-xs text-gray-400">por mês</div>
                </div>
                {currentUser!.role === 'owner' && (
                  <button onClick={() => openEdit(p)}
                    className="flex items-center gap-1.5 text-xs bg-gray-50 hover:bg-sky-50 text-gray-600 hover:text-sky-700 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-sky-200 transition-all">
                    <Edit2 size={12} /> Editar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {myProps.length === 0 && (
          <div className="sm:col-span-2 xl:col-span-3 py-16 text-center text-gray-400">
            <Building2 size={40} className="mx-auto mb-3 opacity-30" />
            <p>Nenhum imóvel cadastrado</p>
          </div>
        )}
      </div>
    </div>
  );
}
