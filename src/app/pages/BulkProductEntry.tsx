import { useState } from 'react';
import { Plus, Trash2, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';

const emptyRow = {
  name: '',
  categoryId: '',
  description: '',
  price: '',
  originalPrice: '',
  stock: '0',
  weight: '',
  discount: '',
  status: 'active',
  featured: false,
  image: '',
};

interface Props {
  categories: any[];
  onClose: () => void;
  onSave: () => void;
}

export function BulkProductEntry({ categories, onClose, onSave }: Props) {
  const [rows, setRows] = useState<any[]>([{ ...emptyRow }]);
  const [saving, setSaving] = useState(false);

  const addRow = () => {
    setRows(prev => [...prev, { ...emptyRow }]);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: string, value: any) => {
    setRows(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const saveAll = async () => {
    const validRows = rows.filter(r => r.name.trim() && r.price);
    if (validRows.length === 0) {
      toast.error('At least one product with name and price is required');
      return;
    }

    const missing: string[] = [];
    validRows.forEach((r, i) => {
      if (!r.name.trim()) missing.push(`Row ${i + 1}: Name`);
      if (!r.description.trim()) missing.push(`Row ${i + 1}: Description`);
      if (!r.price) missing.push(`Row ${i + 1}: Price`);
    });

    if (missing.length > 0) {
      toast.error(`Missing required fields:\n${missing.join('\n')}`);
      return;
    }

    setSaving(true);
    try {
      const products = validRows.map(r => ({
        name: r.name.trim(),
        category: r.categoryId || null,
        description: r.description,
        price: String(r.price),
        originalPrice: r.originalPrice ? String(r.originalPrice) : '',
        stock: String(r.stock || 0),
        weight: r.weight || '',
        discount: r.discount || '',
        status: r.status,
        featured: r.featured,
        image: r.image || '',
      }));

      const res = await adminService.bulkCreateProducts(products);
      const data = res.data;
      toast.success(data.message || 'Products created');
      onSave();
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to create products';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
      <div className="w-full sm:max-w-4xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-[#24160c]">Bulk Product Entry</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#f8f0df]">
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-32">Name *</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-16">Price *</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-16">Orig.</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-14">Stock</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-20">Category</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-16">Weight</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-14">Disc.</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-28">Description</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-12">Status</th>
                <th className="p-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-[#8B4513]/5">
                  <td className="p-1">
                    <input value={row.name} onChange={e => updateRow(i, 'name', e.target.value)} placeholder="Product name" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.price} onChange={e => updateRow(i, 'price', e.target.value)} placeholder="0" type="number" step="0.01" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.originalPrice} onChange={e => updateRow(i, 'originalPrice', e.target.value)} placeholder="0" type="number" step="0.01" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.stock} onChange={e => updateRow(i, 'stock', e.target.value)} placeholder="0" type="number" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <select value={row.categoryId} onChange={e => updateRow(i, 'categoryId', e.target.value)} className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10">
                      <option value="">Select</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-1">
                    <input value={row.weight} onChange={e => updateRow(i, 'weight', e.target.value)} placeholder="e.g. 500g" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.discount} onChange={e => updateRow(i, 'discount', e.target.value)} placeholder="e.g. 10%" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.description} onChange={e => updateRow(i, 'description', e.target.value)} placeholder="Description" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <select value={row.status} onChange={e => updateRow(i, 'status', e.target.value)} className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="p-1">
                    {rows.length > 1 && (
                      <button onClick={() => removeRow(i)} className="min-h-9 px-2 rounded-lg bg-red-50 text-red-500 text-xs font-bold"><Trash2 size={14} /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2 mt-3">
          <button onClick={addRow} className="min-h-9 px-4 rounded-full bg-[#f8f0df] text-[#6f5a48] text-xs font-bold flex items-center gap-1"><Plus size={14} /> Add Row</button>
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold">Cancel</button>
          <button onClick={saveAll} disabled={saving} className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold flex items-center justify-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            Save All ({rows.filter(r => r.name.trim()).length} products)
          </button>
        </div>
      </div>
    </div>
  );
}