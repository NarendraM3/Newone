import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminService } from '../services/adminService';

const money = (value: number) => `Rs ${Number(value || 0).toLocaleString('en-IN')}`;

export function AdminCustomers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      adminService.getCustomers({ limit: 100, search }).then(res => setCustomers(res.data.customers || []));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3">
      <div>
        <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Customer Management</h1>
        <p className="text-xs text-white/70">Search customers and review purchase totals</p>
      </div>

      <div className="relative bg-white border border-gray-200 rounded-xl p-2 shadow-sm">
        <Search size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or mobile" className="w-full min-h-9 rounded-xl bg-gray-50 pl-9 pr-3 text-xs outline-none" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden divide-y divide-gray-100">
        {customers.map(customer => (
          <div key={customer.id} className="p-2.5 grid gap-2 md:grid-cols-[1fr_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-black text-gray-950 truncate text-sm">{customer.name}</p>
              <p className="text-xs text-gray-500 truncate">{customer.email}</p>
              <p className="text-[11px] text-gray-500">{customer.mobileNumber || customer.phone || 'No mobile'} · {new Date(customer.createdAt).toLocaleDateString('en-IN')}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 md:text-right">
              <div>
                <p className="text-sm font-black text-gray-950">{customer.totalOrders}</p>
                <p className="text-[10px] font-semibold text-gray-500">Orders</p>
              </div>
              <div>
                <p className="text-sm font-black text-gray-950">{money(customer.totalSpent)}</p>
                <p className="text-[10px] font-semibold text-gray-500">Spent</p>
              </div>
            </div>
          </div>
        ))}
        {!customers.length && <p className="p-6 text-center text-xs text-gray-400">No customers found</p>}
      </div>
    </div>
  );
}
