import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, priorityLabel, repairStatusLabel } from '../utils/format';
import { RepairStatusBadge } from './DashboardPage';
import { Wrench, Plus, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import type { RepairPriority, RepairStatus } from '../types';

export default function RepairsPage() {
  const { currentUser, repairs, addRepair, updateRepair, leases, properties } = useApp();
  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  const myLeases = leases.filter(l => l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid));
  const myRepairs = repairs.filter(r => r.tenantId === tid && (role !== 'tenant' || r.requestedBy === uid));

  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [completionNote, setCompletionNote] = useState('');
  const [form, setForm] = useState({
    leaseId: '', title: '', description: '', priority: 'medium' as RepairPriority, category: '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.leaseId || !form.title) return;
    const lease = myLeases.find(l => l.id === form.leaseId);
    addRepair({
      ...form,
      tenantId: tid,
      propertyId: lease?.propertyId || '',
      requestedBy: uid,
      requestedByName: currentUser!.name,
      status: 'open',
      photos: [],
    });
    setShowForm(false);
    setForm({ leaseId: '', title: '', description: '', priority: 'medium', category: '' });
  };

  const changeStatus = (id: string, status: RepairStatus) => {
    const data: any = { status };
    if (status === 'completed' && completionNote) data.completionNotes = completionNote;
    updateRepair(id, data);
    setExpandedId(null);
    setCompletionNote('');
  };

  const getProperty = (leaseId: string) => {
    const lease = leases.find(l => l.id === leaseId);
    return lease ? properties.find(p => p.id === lease.propertyId) : null;
  };

  const priorityColors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const categories = ['Hidráulica', 'Elétrica', 'Estrutural', 'Climatização', 'Pintura', 'Infiltração', 'Fechadura/Porta', 'Outro'];

  const sortedRepairs = [...myRepairs].sort((a, b) => {
    const order = { urgent: 0, high: 1, medium: 2, low: 3 };
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (b.status === 'completed' && a.status !== 'completed') return -1;
    return order[a.priority] - order[b.priority];
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Solicitações de Reparo</h2>
          <p className="text-sm text-gray-500">{myRepairs.filter(r => r.status !== 'completed').length} aberta(s)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
          <Plus size={16} /> Nova Solicitação
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Solicitar Reparo</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contrato *</label>
                <select value={form.leaseId} onChange={set('leaseId')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {myLeases.map(l => {
                    const p = getProperty(l.id);
                    return <option key={l.id} value={l.id}>{p?.name}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select value={form.category} onChange={set('category')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                <input value={form.title} onChange={set('title')} required placeholder="Descreva brevemente o problema"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                <select value={form.priority} onChange={set('priority')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição detalhada</label>
                <textarea value={form.description} onChange={set('description')} rows={3}
                  placeholder="Descreva o problema com mais detalhes..."
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Enviar
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {sortedRepairs.map(repair => {
          const prop = getProperty(repair.leaseId);
          const expanded = expandedId === repair.id;
          return (
            <div key={repair.id} className={`bg-white rounded-2xl shadow-sm border transition-all ${
              repair.status === 'completed' ? 'border-gray-100 opacity-70' : 'border-gray-200'
            }`}>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      repair.status === 'completed' ? 'bg-green-50' :
                      repair.priority === 'urgent' ? 'bg-red-50' :
                      repair.priority === 'high' ? 'bg-orange-50' : 'bg-blue-50'
                    }`}>
                      <Wrench size={18} className={
                        repair.status === 'completed' ? 'text-green-600' :
                        repair.priority === 'urgent' ? 'text-red-600' :
                        repair.priority === 'high' ? 'text-orange-600' : 'text-blue-600'
                      } />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-gray-800 text-sm">{repair.title}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[repair.priority]}`}>
                          {priorityLabel(repair.priority)}
                        </span>
                        {repair.category && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{repair.category}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {prop?.name} · Por {repair.requestedByName} · {formatDate(repair.createdAt)}
                      </div>
                      {repair.description && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{repair.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <RepairStatusBadge status={repair.status} />
                    {role !== 'tenant' && repair.status !== 'completed' && repair.status !== 'rejected' && (
                      <button onClick={() => setExpandedId(expanded ? null : repair.id)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Completion notes */}
                {repair.completionNotes && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-100 rounded-xl">
                    <div className="text-xs font-medium text-green-700 mb-1">Notas de Conclusão:</div>
                    <p className="text-xs text-green-700">{repair.completionNotes}</p>
                  </div>
                )}

                {/* Actions (admin/owner) */}
                {expanded && role !== 'tenant' && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Nota de Conclusão</label>
                      <textarea
                        value={completionNote}
                        onChange={e => setCompletionNote(e.target.value)}
                        rows={2} placeholder="Descreva o que foi feito..."
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-400 resize-none"
                      />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {repair.status === 'open' && (
                        <button onClick={() => changeStatus(repair.id, 'in_progress')}
                          className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-3 py-2 rounded-lg border border-yellow-200 font-medium">
                          Iniciar Reparo
                        </button>
                      )}
                      {(repair.status === 'open' || repair.status === 'in_progress') && (
                        <button onClick={() => changeStatus(repair.id, 'completed')}
                          className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-2 rounded-lg border border-green-200 font-medium">
                          Concluir
                        </button>
                      )}
                      <button onClick={() => changeStatus(repair.id, 'rejected')}
                        className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-lg border border-red-200 font-medium">
                        Rejeitar
                      </button>
                      <button onClick={() => setExpandedId(null)}
                        className="text-xs bg-gray-50 text-gray-600 hover:bg-gray-100 px-3 py-2 rounded-lg border border-gray-200 font-medium">
                        Fechar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {sortedRepairs.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <Wrench size={40} className="mx-auto mb-3 opacity-30" />
            <p>Nenhuma solicitação de reparo</p>
          </div>
        )}
      </div>
    </div>
  );
}
