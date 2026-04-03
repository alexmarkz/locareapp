export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('pt-BR');
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatMonth(month: string): string {
  const [year, m] = month.split('-');
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${months[parseInt(m) - 1]} ${year}`;
}

export function billTypeLabel(type: string): string {
  const map: Record<string, string> = {
    water: 'Água', electricity: 'Luz', condo: 'Condomínio',
    iptu: 'IPTU', gas: 'Gás', internet: 'Internet', other: 'Outro',
  };
  return map[type] || type;
}

export function billTypeIcon(type: string): string {
  const map: Record<string, string> = {
    water: '💧', electricity: '⚡', condo: '🏢',
    iptu: '📋', gas: '🔥', internet: '🌐', other: '📄',
  };
  return map[type] || '📄';
}

export function roleLabel(role: string): string {
  const map: Record<string, string> = { owner: 'Proprietário', admin: 'Administrador', tenant: 'Inquilino' };
  return map[role] || role;
}

export function propertyTypeLabel(type: string): string {
  const map: Record<string, string> = { apartment: 'Apartamento', house: 'Casa', commercial: 'Comercial', land: 'Terreno' };
  return map[type] || type;
}

export function conditionLabel(c: string): string {
  const map: Record<string, string> = { excellent: 'Excelente', good: 'Bom', regular: 'Regular', poor: 'Ruim' };
  return map[c] || c;
}

export function repairStatusLabel(s: string): string {
  const map: Record<string, string> = { open: 'Aberto', in_progress: 'Em Progresso', completed: 'Concluído', rejected: 'Rejeitado' };
  return map[s] || s;
}

export function priorityLabel(p: string): string {
  const map: Record<string, string> = { low: 'Baixa', medium: 'Média', high: 'Alta', urgent: 'Urgente' };
  return map[p] || p;
}

export function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
