import { useState } from 'react';
import api from '../../utils/api';

const UploadFileModal = ({ projectId, existingAssets = [], onClose, onSuccess }) => {
  const [assetName, setAssetName] = useState('');
  const [selectedExisting, setSelectedExisting] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalAssetName = selectedExisting || assetName.trim();

    if (!finalAssetName) {
      setError('Please enter or select an asset name.');
      return;
    }

    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      formData.append('assetName', finalAssetName);
      formData.append('file', file);

      await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-slate-900">Upload Asset / New Version</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-4 text-xs">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {existingAssets.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Option A: Push New Version to Existing Asset
              </label>
              <select
                value={selectedExisting}
                onChange={(e) => {
                  setSelectedExisting(e.target.value);
                  if (e.target.value) setAssetName('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
              >
                <option value="">-- Choose Existing Asset (Auto Version Up) --</option>
                {existingAssets.map((name, i) => (
                  <option key={i} value={name}>{name}</option>
                ))}
              </select>
            </div>
          )}

          {!selectedExisting && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Option B: Create New Asset Name
              </label>
              <input
                type="text"
                placeholder="e.g. Logo_Design_Master, Homepage_Wireframe"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select File
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-600 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-xl border border-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded-xl shadow-md disabled:opacity-60"
            >
              {loading ? 'Uploading File...' : 'Upload Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadFileModal;
