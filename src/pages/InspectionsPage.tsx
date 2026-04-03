import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, conditionLabel } from '../utils/format';
import { Camera, Plus, Check, X, Image, ArrowLeftRight } from 'lucide-react';
import type { Inspection } from '../types';

export default function InspectionsPage() {
  const { currentUser, inspections, addInspection, updateInspection, leases, properties } = useApp();
  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  const myLeases = leases.filter(l => l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid));
  const myInspections = inspections.filter(i => i.tenantId === tid && myLeases.some(l => l.id === i.leaseId));

  const [showForm, setShowForm] = useState(false);
  const [viewInsp, setViewInsp] = useState<Inspection | null>(null);
  const [form, setForm] = useState({
    leaseId: '', type: 'entry' as 'entry' | 'exit',
    date: new Date().toISOString().split('T')[0],
    generalCondition: 'good' as Inspection['generalCondition'],
    notes: '', damages: '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.leaseId) return;
    const lease = myLeases.find(l => l.id === form.leaseId);
    addInspection({
      ...form,
      tenantId: tid,
      propertyId: lease?.propertyId || '',
      conductedBy: uid,
      conductedByName: currentUser!.name,
      photos: [],
      status: 'completed',
    });
    setShowForm(false);
    setForm({ leaseId: '', type: 'entry', date: new Date().toISOString().split('T')[0], generalCondition: 'good', notes: '', damages: '' });
  };

  const getProperty = (leaseId: string) => {
    const lease = leases.find(l => l.id === leaseId);
    return lease ? properties.find(p => p.id === lease.propertyId) : null;
  };

  const conditionColors: Record<string, string> = {
    excellent: 'bg-green-100 text-green-700',
    good: 'bg-sky-100 text-sky-700',
    regular: 'bg-yellow-100 text-yellow-700',
    poor: 'bg-red-100 text-red-700',
  };

  const typeLabels: Record<string, string> = { entry: 'Entrada', exit: 'Saída' };
  const typeColors: Record<string, string> = {
    entry: 'bg-green-100 text-green-700',
    exit: 'bg-orange-100 text-orange-700',
  };

  // Group by property for comparison
  const grouped: Record<string, Inspection[]> = {};
  myInspections.forEach(i => {
    if (!grouped[i.propertyId]) grouped[i.propertyId] = [];
    grouped[i.propertyId].push(i);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Vistorias</h2>
          <p className="text-sm text-gray-500">Registro do estado do imóvel na entrada e saída</p>
        </div>
        {role !== 'tenant' && (
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
            <Plus size={16} /> Nova Vistoria
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Registrar Vistoria</h3>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select value={form.type} onChange={set('type')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="entry">Entrada</option>
                  <option value="exit">Saída</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
                <input type="date" value={form.date} onChange={set('date')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Condição Geral</label>
                <select value={form.generalCondition} onChange={set('generalCondition')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="excellent">Excelente</option>
                  <option value="good">Bom</option>
                  <option value="regular">Regular</option>
                  <option value="poor">Ruim</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observações Gerais</label>
                <textarea value={form.notes} onChange={set('notes')} rows={2}
                  placeholder="Estado geral do imóvel, condições de pintura, pisos, etc."
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Danos / Avarias</label>
                <textarea value={form.damages} onChange={set('damages')} rows={2}
                  placeholder="Liste os danos encontrados, se houver"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Fotos</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 hover:border-sky-300 hover:text-sky-500 transition-colors cursor-pointer">
                  <Camera size={24} className="mx-auto mb-2" />
                  <p className="text-sm font-medium">Clique para adicionar fotos</p>
                  <p className="text-xs mt-1">Suporte a PNG, JPG, HEIC</p>
                  <p className="text-xs text-gray-400 mt-1">(Simulação — em produção faria upload real)</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Registrar
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Comparison view */}
      {Object.entries(grouped).map(([propId, inspList]) => {
        const prop = properties.find(p => p.id === propId);
        const entry = inspList.find(i => i.type === 'entry');
        const exit = inspList.find(i => i.type === 'exit');
        if (!entry && !exit) return null;
        return (
          <div key={propId} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Camera size={20} className="text-sky-600" />
              <h4 className="font-semibold text-gray-800">{prop?.name}</h4>
              {entry && exit && (
                <span className="ml-auto flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full font-medium">
                  <ArrowLeftRight size={12} /> Comparativo disponível
                </span>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[entry, exit].map((insp, idx) => {
                if (!insp) {
                  return (
                    <div key={idx} className="border-2 border-dashed border-gray-100 rounded-xl p-4 text-center text-gray-300">
                      <p className="text-sm">{idx === 0 ? 'Vistoria de entrada' : 'Vistoria de saída'} ainda não realizada</p>
                    </div>
                  );
                }
                return (
                  <div key={insp.id} className={`rounded-xl border p-4 ${insp.type === 'entry' ? 'border-green-200 bg-green-50/30' : 'border-orange-200 bg-orange-50/30'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[insp.type]}`}>
                        Vistoria de {typeLabels[insp.type]}
                      </span>
                      <span className="text-xs text-gray-500">{formatDate(insp.date)}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Condição:</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${conditionColors[insp.generalCondition]}`}>
                          {conditionLabel(insp.generalCondition)}
                        </span>
                      </div>
                      {insp.notes && (
                        <div>
                          <div className="text-xs text-gray-500 font-medium mb-1">Observações:</div>
                          <p className="text-xs text-gray-700 bg-white/70 rounded-lg p-2">{insp.notes}</p>
                        </div>
                      )}
                      {insp.damages && (
                        <div>
                          <div className="text-xs text-gray-500 font-medium mb-1">Danos:</div>
                          <p className="text-xs text-red-700 bg-red-50 rounded-lg p-2">{insp.damages}</p>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <Image size={12} className="text-gray-400" />
                        <span className="text-xs text-gray-400">{insp.photos.length} foto(s) registrada(s)</span>
                      </div>
                      <div className="text-xs text-gray-500">Realizada por: {insp.conductedByName}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {myInspections.length === 0 && !showForm && (
        <div className="py-16 text-center text-gray-400">
          <Camera size={40} className="mx-auto mb-3 opacity-30" />
          <p>Nenhuma vistoria registrada</p>
        </div>
      )}
    </div>
  );
}
