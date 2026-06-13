import { useEffect, useState } from 'react';
import { AlertTriangle, Boxes } from 'lucide-react';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

export function AdminInventory() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    adminService.getInventory().then(res => setData(res.data));
  }, []);

  const products = data?.products || [];

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3">
      <div>
        <h1 className="text-xl font-black text-[#FFFDF7] drop-shadow">Inventory Dashboard</h1>
        <p className="text-xs text-white/70">Low stock threshold: {data?.threshold ?? 5} units</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-2">
        {[
          ['Current Stock', products.reduce((sum: number, product: any) => sum + Number(product.stock || 0), 0), Boxes],
          ['Low Stock Products', data?.lowStockProducts?.length || 0, AlertTriangle],
          ['Out Of Stock Products', data?.outOfStockProducts?.length || 0, AlertTriangle],
        ].map(([label, value, Icon]: any) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
            <Icon size={18} className="text-gray-500 mb-2" />
            <p className="text-lg font-black text-gray-950">{value}</p>
            <p className="text-[11px] font-semibold text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 border-b border-gray-100">
          <h2 className="font-black text-gray-950 text-sm">Inventory Alerts</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {(data?.alerts || []).map((alert: any) => (
            <div key={alert.id} className="p-2.5 flex items-start gap-2">
              <AlertTriangle size={15} className={alert.type === 'out_of_stock' ? 'text-red-500' : 'text-amber-500 shrink-0 mt-0.5'} />
              <div>
                <p className="text-xs font-black text-gray-950">{alert.title}</p>
                <p className="text-[11px] text-gray-500">{alert.message}</p>
              </div>
            </div>
          ))}
          {!data?.alerts?.length && <p className="p-3 text-sm text-gray-400">No inventory alerts</p>}
        </div>
      </section>

      <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3 border-b border-gray-100">
          <h2 className="font-black text-gray-950 text-sm">Current Stock</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {products.map((product: any) => (
            <div key={product.id} className="p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 truncate">{product.name}</p>
                <p className="text-[11px] text-gray-500">{product.weight || 'No weight'}</p>
              </div>
              <span className={cn(
                'text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0',
                product.stockStatus === 'out_of_stock' ? 'bg-red-50 text-red-600' :
                  product.stockStatus === 'low_stock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
              )}>
                {product.stock} units
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
