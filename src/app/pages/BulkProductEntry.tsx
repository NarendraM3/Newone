import { useState } from 'react';
import { ImagePlus, Plus, Trash2, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';

const emptyWeight = { weight: '', price: '', originalPrice: '', stock: '0' };

const emptyRow = {
  name: '',
  categoryId: '',
  description: '',
  price: '',
  originalPrice: '',
  stock: '0',
  weight: '',
  weights: [{ ...emptyWeight }],
  discount: '',
  status: 'active',
  featured: false,
  image: '',
  imageData: '',
  imageFileName: '',
  imageMimeType: '',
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

  const addWeightRow = (rowIndex: number) => {
    setRows(prev => {
      const updated = [...prev];
      updated[rowIndex] = { ...updated[rowIndex], weights: [...updated[rowIndex].weights, { ...emptyWeight }] };
      return updated;
    });
  };

  const removeWeightRow = (rowIndex: number, weightIndex: number) => {
    setRows(prev => {
      const updated = [...prev];
      const weights = updated[rowIndex].weights.filter((_: any, i: number) => i !== weightIndex);
      updated[rowIndex] = { ...updated[rowIndex], weights: weights.length === 0 ? [{ ...emptyWeight }] : weights };
      return updated;
    });
  };

  const updateWeightRow = (rowIndex: number, weightIndex: number, field: string, value: string) => {
    setRows(prev => {
      const updated = [...prev];
      const weights = [...updated[rowIndex].weights];
      weights[weightIndex] = { ...weights[weightIndex], [field]: value };
      updated[rowIndex] = { ...updated[rowIndex], weights };
      return updated;
    });
  };

  const handleImageFile = (rowIndex: number, file?: File) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Upload JPG, JPEG, PNG or WEBP images only');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRows(prev => {
        const updated = [...prev];
        updated[rowIndex] = {
          ...updated[rowIndex],
          imageData: String(reader.result || ''),
          imageFileName: file.name,
          imageMimeType: file.type,
          image: '',
        };
        return updated;
      });
    };
    reader.readAsDataURL(file);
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
        weight: r.weight || (r.weights[0]?.weight || ''),
        discount: r.discount || '',
        status: r.status,
        featured: r.featured,
        image: r.image || '',
        imageData: r.imageData || '',
        imageFileName: r.imageFileName || '',
        imageMimeType: r.imageMimeType || '',
        weights: r.weights.filter((w: any) => w.weight.trim()).map((w: any) => ({
          weight: w.weight.trim(),
          price: w.price || r.price,
          originalPrice: w.originalPrice || r.originalPrice || '',
          stock: w.stock || r.stock || 0,
        })),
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
      <div className="w-full sm:max-w-6xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-[#24160c]">Bulk Product Entry</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#f8f0df]">
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-28">Name *</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-14">Price *</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-14">Orig.</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-12">Stock</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-18">Category</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-48">Weights</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-12">Disc.</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-24">Description</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-36">Image</th>
                <th className="p-2 text-left font-bold text-[#7b6a58] uppercase w-10">Feat.</th>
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
                    <div className="space-y-1">
                      {row.weights.map((w: any, wi: number) => (
                        <div key={wi} className="flex gap-1 items-center">
                          <input value={w.weight} onChange={e => updateWeightRow(i, wi, 'weight', e.target.value)} placeholder="e.g. 250g" className="w-16 min-h-7 rounded bg-[#FFFDF7] px-1.5 text-xs outline-none border border-[#8B4513]/10" />
                          <input value={w.price} onChange={e => updateWeightRow(i, wi, 'price', e.target.value)} placeholder="Price" className="w-14 min-h-7 rounded bg-[#FFFDF7] px-1.5 text-xs outline-none border border-[#8B4513]/10" />
                          <input value={w.originalPrice} onChange={e => updateWeightRow(i, wi, 'originalPrice', e.target.value)} placeholder="Orig" className="w-14 min-h-7 rounded bg-[#FFFDF7] px-1.5 text-xs outline-none border border-[#8B4513]/10" />
                          <input value={w.stock} onChange={e => updateWeightRow(i, wi, 'stock', e.target.value)} placeholder="Stk" type="number" className="w-12 min-h-7 rounded bg-[#FFFDF7] px-1.5 text-xs outline-none border border-[#8B4513]/10" />
                          {row.weights.length > 1 && (
                            <button onClick={() => removeWeightRow(i, wi)} className="min-h-7 px-1 rounded bg-red-50 text-red-500 text-xs font-bold"><X size={12} /></button>
                          )}
                        </div>
                      ))}
                      <button onClick={() => addWeightRow(i)} className="text-[10px] font-bold text-[#8B4513] hover:underline flex items-center gap-0.5"><Plus size={10} /> Add</button>
                    </div>
                  </td>
                  <td className="p-1">
                    <input value={row.discount} onChange={e => updateRow(i, 'discount', e.target.value)} placeholder="e.g. 10%" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <input value={row.description} onChange={e => updateRow(i, 'description', e.target.value)} placeholder="Description" className="w-full min-h-9 rounded-lg bg-[#FFFDF7] px-2 text-xs outline-none border border-[#8B4513]/10" />
                  </td>
                  <td className="p-1">
                    <div className="flex flex-col gap-1">
                      {row.imageData ? (
                        <div className="relative w-full h-9 rounded-lg overflow-hidden bg-[#FFFDF7] border border-[#8B4513]/10">
                          <img src={row.imageData} alt="" className="w-full h-full object-cover" />
                          <button onClick={() => updateRow(i, 'imageData', '')} className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-lg p-0.5"><X size={10} /></button>
                        </div>
                      ) : (
                        <>
                          <label className="cursor-pointer">
                            <div className="flex items-center gap-1 text-[10px] font-bold text-[#8B4513]">
                              <ImagePlus size={12} /> Upload
                            </div>
                            <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="hidden" onChange={e => handleImageFile(i, e.target.files?.[0])} />
                          </label>
                          <input value={row.image} onChange={e => updateRow(i, 'image', e.target.value)} placeholder="Image URL" className="w-full min-h-7 rounded bg-[#FFFDF7] px-1.5 text-[10px] outline-none border border-[#8B4513]/10" />
                        </>
                      )}
                    </div>
                  </td>
                  <td className="p-1 text-center">
                    <input type="checkbox" checked={row.featured} onChange={e => updateRow(i, 'featured', e.target.checked)} className="accent-[#8B4513]" />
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
