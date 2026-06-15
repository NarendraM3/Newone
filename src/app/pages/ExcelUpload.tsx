import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertCircle, X, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { cn } from '../lib/utils';

interface Props {
  onClose: () => void;
  onSave: () => void;
}

export function ExcelUpload({ onClose, onSave }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; failed: number; errors: any[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (f: File | null) => {
    if (!f) return;
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
      toast.error('Please upload .xlsx, .xls, or .csv files');
      return;
    }
    setFile(f);
    setResult(null);
    try {
      const res = await adminService.excelPreview(f);
      setPreview(res.data.products || []);
    } catch {
      toast.error('Failed to parse Excel file');
      setPreview([]);
    }
  };

  const doImport = async () => {
    if (!file) return;
    setImporting(true);
    try {
      const res = await adminService.excelUploadProducts(file);
      const data = res.data;
      setResult({ imported: data.imported || 0, failed: data.failed || 0, errors: data.errors || [] });
      if (data.imported > 0) {
        toast.success(data.message || `${data.imported} products imported`);
        onSave();
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Import failed';
      toast.error(msg);
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const headers = ['Product Name', 'Price', 'Original Price', 'Discount', 'Stock', 'Category', 'Weights', 'Description', 'Image URL', 'Status', 'Featured Product'];
    const toCsvRow = (values: string[]) => values.map(v => {
      if (typeof v === 'string' && (v.includes(',') || v.includes('"') || v.includes('\n'))) {
        return `"${v.replace(/"/g, '""')}"`;
      }
      return v;
    }).join(',');
    const csv = headers.join(',') + '\n' + toCsvRow(['California Raw Almonds', '899', '1099', '18', '150', 'Almonds', '250g,500g,1kg', 'Premium California raw almonds, rich in Vitamin E and healthy fats.', 'https://images.unsplash.com/photo-cgLsjE9kP8o?w=400&q=80', 'Active', 'Yes']);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
      <div className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-[#24160c]">Excel Import</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-[#f8f0df] flex items-center justify-center"><X size={18} /></button>
        </div>

        {!result ? (
          <>
            <div className="bg-[#f8f0df] rounded-xl p-4 mb-4">
              <p className="text-xs font-bold text-[#7b6a58] mb-2">Required Excel Columns:</p>
              <div className="flex flex-wrap gap-1.5">
                {['Product Name', 'Price', 'Original Price', 'Discount', 'Stock', 'Category', 'Weights', 'Description', 'Image URL', 'Status', 'Featured Product'].map(col => (
                  <span key={col} className="bg-white text-[10px] font-semibold text-[#5c3a22] px-2 py-1 rounded-full border border-[#8B4513]/10">{col}</span>
                ))}
              </div>
              <button onClick={downloadTemplate} className="mt-3 text-[10px] font-bold text-[#8B4513] hover:underline flex items-center gap-1">
                <Download size={12} /> Download CSV Template
              </button>
            </div>

            <label className="block border-2 border-dashed border-[#8B4513]/20 rounded-xl p-8 text-center cursor-pointer hover:border-[#8B4513]/40 transition-colors">
              <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={e => handleFile(e.target.files?.[0] || null)} />
              <Upload size={32} className="mx-auto text-[#c9b9a6]" />
              <p className="font-bold text-sm text-[#6f5a48] mt-2">Click to upload Excel file</p>
              <p className="text-[10px] text-[#9a8c7f] mt-1">.xlsx, .xls, or .csv files supported</p>
            </label>

            {file && (
              <div className="flex items-center gap-2 mt-3 bg-[#f8f0df] rounded-xl px-3 py-2">
                <FileSpreadsheet size={16} className="text-[#8B4513]" />
                <span className="text-xs font-semibold text-[#24160c] flex-1">{file.name}</span>
                <button onClick={() => { setFile(null); setPreview(null); }} className="text-red-500"><X size={14} /></button>
              </div>
            )}

            {preview && (
              <div className="mt-4">
                <p className="text-xs font-bold text-[#7b6a58] mb-2">Preview ({preview.length} products found):</p>
                <div className="max-h-48 overflow-y-auto border border-[#8B4513]/10 rounded-xl">
                  <table className="w-full text-xs">
                    <thead className="bg-[#f8f0df] sticky top-0">
                      <tr>
                        <th className="p-2 text-left font-bold">Name</th>
                        <th className="p-2 text-left font-bold">Price</th>
                        <th className="p-2 text-left font-bold">Stock</th>
                        <th className="p-2 text-left font-bold">Category</th>
                        <th className="p-2 text-left font-bold">Weights</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((p, i) => (
                        <tr key={i} className="border-t border-[#8B4513]/5">
                          <td className="p-2 font-medium truncate max-w-32">{p.name || <span className="text-red-400">Missing</span>}</td>
                          <td className="p-2">{p.price || '-'}</td>
                          <td className="p-2">{p.stock ?? 0}</td>
                          <td className="p-2">{p.category || '-'}</td>
                          <td className="p-2">{(p.weights || []).map((w: any) => w.weight).join(', ') || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button onClick={onClose} className="flex-1 min-h-12 rounded-full bg-[#f8f0df] text-[#6f5a48] font-bold">Cancel</button>
              <button onClick={doImport} disabled={!file || importing} className="flex-1 min-h-12 rounded-full bg-[#8B4513] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50">
                {importing ? <><Loader2 size={16} className="animate-spin" /> Importing...</> : <>Import {preview ? `(${preview.length})` : ''}</>}
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            {result.failed === 0 ? (
              <CheckCircle2 size={48} className="mx-auto text-green-500 mb-3" />
            ) : (
              <AlertCircle size={48} className="mx-auto text-amber-500 mb-3" />
            )}
            <h3 className="font-black text-lg text-[#24160c]">Import Complete</h3>
            <div className="flex justify-center gap-6 mt-3">
              <div className="text-center">
                <p className="text-2xl font-black text-green-600">{result.imported}</p>
                <p className="text-xs text-[#6f5a48]">Imported</p>
              </div>
              {result.failed > 0 && (
                <div className="text-center">
                  <p className="text-2xl font-black text-red-500">{result.failed}</p>
                  <p className="text-xs text-[#6f5a48]">Failed</p>
                </div>
              )}
            </div>
            {result.errors.length > 0 && (
              <div className="mt-4 text-left max-h-32 overflow-y-auto bg-red-50 rounded-xl p-3">
                {result.errors.map((e, i) => (
                  <p key={i} className="text-[11px] text-red-600 mb-1">Row {e.row}: {e.error}</p>
                ))}
              </div>
            )}
            <button onClick={onClose} className="mt-5 min-h-12 px-8 rounded-full bg-[#8B4513] text-white font-bold">Done</button>
          </div>
        )}
      </div>
    </div>
  );
}