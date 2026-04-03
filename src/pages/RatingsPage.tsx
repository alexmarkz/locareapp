import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate } from '../utils/format';
import { Star, Plus, X, Check, Shield } from 'lucide-react';

export default function RatingsPage() {
  const { currentUser, ratings, addRating, users, leases, properties } = useApp();
  const uid = currentUser!.id;
  const role = currentUser!.role;
  const tid = currentUser!.tenantId;

  // Ratings are GLOBAL (visible to all) — that's the point
  const allRatings = [...ratings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const myLeases = leases.filter(l => l.tenantId === tid && l.status === 'active');
  const tenantUsers = users.filter(u => u.role === 'tenant');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tenantUserId: '', rating: 5 as 1|2|3|4|5, reason: '', comment: '', propertyId: '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: k === 'rating' ? Number(e.target.value) as any : e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.tenantUserId || !form.reason) return;
    const prop = properties.find(p => p.id === form.propertyId);
    addRating({
      ...form,
      ratedBy: uid,
      ratedByName: currentUser!.name,
      propertyName: prop?.name || 'Imóvel',
      isPublic: true,
    });
    setShowForm(false);
    setForm({ tenantUserId: '', rating: 5, reason: '', comment: '', propertyId: '' });
  };

  // Avg by tenant
  const getTenantAvg = (tenantUserId: string) => {
    const r = ratings.filter(r => r.tenantUserId === tenantUserId);
    if (!r.length) return 0;
    return r.reduce((s, r) => s + r.rating, 0) / r.length;
  };

  const getTenantUser = (id: string) => users.find(u => u.id === id);

  const reasons = [
    'Bom pagador', 'Excelente inquilino', 'Pontual', 'Cuidou bem do imóvel',
    'Inadimplência', 'Danificou imóvel', 'Atraso frequente', 'Problemas com vizinhos', 'Outro',
  ];

  const StarRating = ({ value, onChange }: { value: number; onChange?: (v: number) => void }) => (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(s => (
        <button key={s} type={onChange ? 'button' : undefined}
          onClick={() => onChange?.(s)}
          className={`transition-colors ${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}>
          <Star size={20} className={s <= value ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Avaliações de Inquilinos</h2>
          <div className="flex items-center gap-2 mt-1">
            <Shield size={14} className="text-sky-600" />
            <p className="text-sm text-gray-500">Rede global de proteção — visível para todos os proprietários</p>
          </div>
        </div>
        {(role === 'owner' || role === 'admin') && (
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
            <Plus size={16} /> Avaliar Inquilino
          </button>
        )}
      </div>

      {/* Global notice */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-start gap-3">
        <Shield size={20} className="text-sky-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-sky-700">
          <strong>Rede de Proteção Coletiva:</strong> As avaliações são visíveis para todos os proprietários e administradores da plataforma.
          Isso cria uma rede de confiança que protege toda a comunidade de locadores.
        </div>
      </div>

      {/* Tenant summaries */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenantUsers.map(tenant => {
          const avg = getTenantAvg(tenant.id);
          const count = ratings.filter(r => r.tenantUserId === tenant.id).length;
          if (count === 0) return null;
          const bgColor = avg >= 4 ? 'border-green-200 bg-green-50' : avg >= 3 ? 'border-yellow-200 bg-yellow-50' : 'border-red-200 bg-red-50';
          return (
            <div key={tenant.id} className={`rounded-2xl border p-4 ${bgColor}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center font-bold text-gray-700">
                  {tenant.name[0]}
                </div>
                <div>
                  <div className="font-semibold text-gray-800 text-sm">{tenant.name}</div>
                  <div className="text-xs text-gray-500">{tenant.cpfCnpj}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StarRating value={Math.round(avg)} />
                  <span className="text-sm font-bold text-gray-800">{avg.toFixed(1)}</span>
                </div>
                <span className="text-xs text-gray-500">{count} avaliação(ões)</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Avaliar Inquilino</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inquilino *</label>
                <select value={form.tenantUserId} onChange={set('tenantUserId')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione o inquilino</option>
                  {tenantUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Imóvel</label>
                <select value={form.propertyId} onChange={set('propertyId')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {properties.filter(p => p.tenantId === tid).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nota *</label>
                <div className="flex items-center gap-3">
                  <StarRating value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v as any }))} />
                  <span className="text-sm font-semibold text-gray-700">{form.rating}/5</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo *</label>
                <select value={form.reason} onChange={set('reason')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione o motivo</option>
                  {reasons.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Comentário</label>
                <textarea value={form.comment} onChange={set('comment')} rows={3}
                  placeholder="Detalhe sua avaliação..."
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Publicar Avaliação
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* All Ratings */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-4">Todas as Avaliações ({allRatings.length})</h3>
        <div className="space-y-4">
          {allRatings.map(r => {
            const tenant = getTenantUser(r.tenantUserId);
            const avg = getTenantAvg(r.tenantUserId);
            const ratingColors: Record<number, string> = {
              1: 'border-red-200 bg-red-50',
              2: 'border-orange-200 bg-orange-50',
              3: 'border-yellow-200 bg-yellow-50',
              4: 'border-sky-200 bg-sky-50',
              5: 'border-green-200 bg-green-50',
            };
            return (
              <div key={r.id} className={`rounded-2xl border p-5 ${ratingColors[r.rating]}`}>
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center font-bold text-gray-700">
                      {tenant?.name[0] || '?'}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">{tenant?.name}</div>
                      <div className="text-xs text-gray-500">{tenant?.cpfCnpj}</div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        Avaliação geral: {avg.toFixed(1)}★
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={16} className={s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-gray-600">{r.reason}</span>
                  </div>
                </div>
                {r.comment && (
                  <p className="mt-3 text-sm text-gray-700 bg-white/60 rounded-xl px-4 py-2.5">{r.comment}</p>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>Imóvel: {r.propertyName}</span>
                  <span>Avaliado por {r.ratedByName} em {formatDate(r.createdAt)}</span>
                </div>
              </div>
            );
          })}
          {allRatings.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <Star size={36} className="mx-auto mb-2 opacity-30" />
              <p>Nenhuma avaliação ainda</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
