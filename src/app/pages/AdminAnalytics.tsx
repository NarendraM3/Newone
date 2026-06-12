import { useEffect, useState } from 'react';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminService } from '../services/adminService';

const money = (value: number) => `Rs ${Number(value || 0).toLocaleString('en-IN')}`;

export function AdminAnalytics() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    adminService.getRevenueAnalytics().then(res => setData(res.data));
  }, []);

  const charts = [
    ['Daily Sales', data?.dailySales],
    ['Weekly Sales', data?.weeklySales],
    ['Monthly Sales', data?.monthlySales],
    ['Yearly Sales', data?.yearlySales],
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5">
      <div>
        <h1 className="text-2xl font-black text-gray-950">Revenue Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Sales performance from completed store orders</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {[
          ['Total Revenue', money(data?.summary?.totalRevenue)],
          ['Total Orders', data?.summary?.totalOrders || 0],
          ['Average Order Value', money(data?.summary?.averageOrderValue)],
        ].map(([label, value]) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <p className="text-xl font-black text-gray-950">{value}</p>
            <p className="text-xs font-semibold text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        {charts.map(([title, rows]: any) => (
          <section key={title} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <h2 className="font-black text-gray-950 mb-4">{title}</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: number) => money(value)} />
                  <Bar dataKey="revenue" fill="#111827" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <h2 className="font-black text-gray-950 mb-3">Top Selling Products</h2>
        <div className="divide-y divide-gray-100">
          {(data?.topSellingProducts || []).map((product: any) => (
            <div key={`${product.product_id}-${product.name}`} className="py-3 flex justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{product.name}</p>
                <p className="text-xs text-gray-500">{product.quantity} units sold</p>
              </div>
              <p className="text-sm font-black text-gray-950">{money(product.revenue)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
