import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate } from '../utils/format';
import { Plus, FileText, Check, X, Download, Printer } from 'lucide-react';
import type { Lease } from '../types';

export default function LeasesPage() {
  const { currentUser, leases, properties, users, addLease, updateLease, getUserById, getPropertyById } = useApp();
  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  const myLeases = leases.filter(l =>
    l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid)
  );

  const [showForm, setShowForm] = useState(false);
  const [viewContract, setViewContract] = useState<Lease | null>(null);
  const [form, setForm] = useState({
    propertyId: '', tenantUserId: '', adminId: '',
    startDate: '', endDate: '', rentValue: 0, depositValue: 0,
  });

  const tenantProps = properties.filter(p => p.tenantId === tid && p.status !== 'rented');
  const tenantUsers = users.filter(u => u.tenantId === tid && u.role === 'tenant');
  const adminUsers = users.filter(u => u.tenantId === tid && (u.role === 'admin' || u.role === 'owner'));

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyId || !form.tenantUserId || !form.startDate || !form.endDate) return;
    addLease({ ...form, tenantId: tid, status: 'active', adminId: form.adminId || uid });
    setShowForm(false);
    setForm({ propertyId: '', tenantUserId: '', adminId: '', startDate: '', endDate: '', rentValue: 0, depositValue: 0 });
  };

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    terminated: 'bg-gray-100 text-gray-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };
  const statusLabels: Record<string, string> = {
    active: 'Ativo', terminated: 'Encerrado', pending: 'Pendente',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Contratos</h2>
          <p className="text-sm text-gray-500">{myLeases.length} contrato(s)</p>
        </div>
        {(role === 'owner' || role === 'admin') && (
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
            <Plus size={16} /> Novo Contrato
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Novo Contrato de Locação</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Imóvel *</label>
                <select value={form.propertyId} onChange={set('propertyId')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {tenantProps.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inquilino *</label>
                <select value={form.tenantUserId} onChange={set('tenantUserId')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {tenantUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Administrador</label>
                <select value={form.adminId} onChange={set('adminId')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {adminUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valor Aluguel (R$) *</label>
                <input type="number" min="0" value={form.rentValue} onChange={set('rentValue')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caução (R$)</label>
                <input type="number" min="0" value={form.depositValue} onChange={set('depositValue')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Início *</label>
                <input type="date" value={form.startDate} onChange={set('startDate')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Término *</label>
                <input type="date" value={form.endDate} onChange={set('endDate')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Criar Contrato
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
      <div className="space-y-4">
        {myLeases.map(lease => {
          const prop = getPropertyById(lease.propertyId);
          const tenantUser = getUserById(lease.tenantUserId);
          const adminUser = getUserById(lease.adminId);
          return (
            <div key={lease.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                    <FileText className="text-indigo-600" size={22} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{prop?.name || 'Imóvel'}</h4>
                    <p className="text-sm text-gray-500">{prop?.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[lease.status]}`}>
                    {statusLabels[lease.status]}
                  </span>
                  <button onClick={() => setViewContract(lease)}
                    className="flex items-center gap-1.5 text-xs bg-sky-50 text-sky-700 hover:bg-sky-100 px-3 py-1.5 rounded-lg border border-sky-200 font-medium">
                    <FileText size={12} /> Ver Contrato
                  </button>
                  {(role === 'owner' || role === 'admin') && lease.status === 'active' && (
                    <button onClick={() => updateLease(lease.id, { status: 'terminated' })}
                      className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-200 font-medium">
                      Encerrar
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-gray-100">
                <LeaseInfo label="Inquilino" value={tenantUser?.name || '-'} />
                <LeaseInfo label="Administrador" value={adminUser?.name || '-'} />
                <LeaseInfo label="Aluguel" value={formatCurrency(lease.rentValue)} />
                <LeaseInfo label="Caução" value={formatCurrency(lease.depositValue)} />
                <LeaseInfo label="Início" value={formatDate(lease.startDate)} />
                <LeaseInfo label="Término" value={formatDate(lease.endDate)} />
              </div>
            </div>
          );
        })}
        {myLeases.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <FileText size={40} className="mx-auto mb-3 opacity-30" />
            <p>Nenhum contrato cadastrado</p>
          </div>
        )}
      </div>

      {/* Contract Modal */}
      {viewContract && (
        <ContractModal lease={viewContract} onClose={() => setViewContract(null)} />
      )}
    </div>
  );
}

function LeaseInfo({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</div>
      <div className="text-sm font-semibold text-gray-700 mt-0.5">{value}</div>
    </div>
  );
}

function ContractModal({ lease, onClose }: { lease: Lease; onClose: () => void }) {
  const { getPropertyById, getUserById } = useApp();
  const prop = getPropertyById(lease.propertyId);
  const tenantUser = getUserById(lease.tenantUserId);
  const adminUser = getUserById(lease.adminId);

  const printContract = () => window.print();

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="font-bold text-gray-800 text-lg">Contrato de Locação</h3>
          <div className="flex items-center gap-2">
            <button onClick={printContract} className="flex items-center gap-1.5 text-sm bg-sky-50 text-sky-700 hover:bg-sky-100 px-3 py-2 rounded-lg border border-sky-200 font-medium">
              <Printer size={14} /> Imprimir
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2">
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-6 text-sm text-gray-700 space-y-4 leading-relaxed">
          <div className="text-center">
            <h4 className="text-xl font-bold text-gray-900 mb-1">CONTRATO DE LOCAÇÃO RESIDENCIAL</h4>
            <p className="text-gray-500">Celebrado entre as partes abaixo identificadas</p>
          </div>
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
            <div><strong>Imóvel:</strong> {prop?.name}<br /><span className="text-gray-500">{prop?.address}, {prop?.city}/{prop?.state}</span></div>
            <div><strong>Tipo:</strong> {prop?.type === 'apartment' ? 'Apartamento' : 'Casa'}</div>
          </div>
          <div className="space-y-2">
            <p><strong>LOCATÁRIO (Inquilino):</strong> {tenantUser?.name} — CPF/CNPJ: {tenantUser?.cpfCnpj}</p>
            <p><strong>GESTOR:</strong> {adminUser?.name} — CPF/CNPJ: {adminUser?.cpfCnpj}</p>
          </div>
          <div className="border-t border-gray-200 pt-4 space-y-2">
            <p><strong>CLÁUSULA 1ª – OBJETO:</strong> O presente contrato tem por objeto a locação do imóvel situado em {prop?.address}, {prop?.city}/{prop?.state}.</p>
            <p><strong>CLÁUSULA 2ª – PRAZO:</strong> O prazo da locação é de {Math.round((new Date(lease.endDate).getTime() - new Date(lease.startDate).getTime()) / (1000 * 60 * 60 * 24 * 30))} meses, com início em {formatDate(lease.startDate)} e término em {formatDate(lease.endDate)}.</p>
            <p><strong>CLÁUSULA 3ª – ALUGUEL:</strong> O valor mensal do aluguel é de {formatCurrency(lease.rentValue)}, a ser pago até o dia 10 de cada mês.</p>
            <p><strong>CLÁUSULA 4ª – CAUÇÃO:</strong> O locatário entregou a título de caução o valor de {formatCurrency(lease.depositValue)}, que será devolvido ao término do contrato, descontadas eventuais despesas.</p>
            <p><strong>CLÁUSULA 5ª – ENCARGOS:</strong> O locatário é responsável pelo pagamento de água, luz, gás, internet e demais encargos do imóvel.</p>
            <p><strong>CLÁUSULA 6ª – CONSERVAÇÃO:</strong> O locatário obriga-se a conservar o imóvel em perfeito estado, devolvendo-o nas mesmas condições em que o recebeu.</p>
            <p><strong>CLÁUSULA 7ª – RESCISÃO:</strong> O presente contrato poderá ser rescindido por qualquer das partes mediante notificação prévia de 30 dias.</p>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-200 grid grid-cols-2 gap-8 text-center">
            <div>
              <div className="border-t border-gray-400 pt-2 mt-12">{tenantUser?.name}</div>
              <div className="text-xs text-gray-500">Locatário</div>
            </div>
            <div>
              <div className="border-t border-gray-400 pt-2 mt-12">{adminUser?.name}</div>
              <div className="text-xs text-gray-500">Gestor/Administrador</div>
            </div>
          </div>
          <p className="text-center text-xs text-gray-400">{prop?.city}, {formatDate(lease.startDate)}</p>
        </div>
      </div>
    </div>
  );
}
