import { useState, useEffect } from 'react';
import api from '../../utils/api';
import CommentSection from '../Comments/CommentSection';

const FileCard = ({ file, userRole, onUpdate }) => {
  const [selectedVersion, setSelectedVersion] = useState(file.versions.length);
  const [approving, setApproving] = useState(false);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    if (file.versions && file.versions.length > 0) {
      setSelectedVersion(file.versions.length);
    }
  }, [file]);

  const currentVersion = file.versions.find(v => v.versionNumber === selectedVersion) || file.versions[file.versions.length - 1];

  const handleApprove = async () => {
    if (!window.confirm(`Are you sure you want to approve Version ${selectedVersion} of "${file.assetName}"? Approved versions will lock further comments.`)) {
      return;
    }

    setApproving(true);
    try {
      await api.patch(`/files/${file._id}/version/${selectedVersion}/approve`);
      alert('Version approved successfully!');
      onUpdate();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to approve version');
    } finally {
      setApproving(false);
    }
  };

  const handleViewFile = async () => {
    try {
      const res = await api.get(`/files/signed-url/${file._id}/${selectedVersion}`);
      if (res.data?.signedUrl) {
        window.open(res.data.signedUrl, '_blank');
      }
    } catch (error) {
      alert('Could not open file URL. Please check server connection.');
    }
  };

  const getFileIcon = (fileType) => {
    if (!fileType) return '📁';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('video')) return '🎬';
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('zip')) return '🗜️';
    return '📁';
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm transition-all hover:border-blue-200">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-xl">
            {getFileIcon(currentVersion?.fileType)}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">{file.assetName}</h3>
            <p className="text-xs text-slate-500">
              {currentVersion?.originalName} • {formatFileSize(currentVersion?.fileSize)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Version Selector Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <span className="text-[10px] text-slate-500 font-medium">Version:</span>
            <select
              value={selectedVersion}
              onChange={(e) => setSelectedVersion(parseInt(e.target.value))}
              className="bg-transparent text-xs text-blue-700 font-semibold focus:outline-none"
            >
              {file.versions.map(v => (
                <option key={v.versionNumber} value={v.versionNumber} className="bg-white text-slate-900">
                  v{v.versionNumber} {v.versionNumber === file.versions.length ? '(Latest)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Status Badge */}
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${
            currentVersion?.status === 'Approved'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            {currentVersion?.status === 'Approved' ? '✓ Approved' : '⏳ Pending Review'}
          </span>
        </div>
      </div>

      {/* Metadata */}
      <div className="text-[11px] text-slate-500 mb-5 flex flex-wrap gap-x-4 gap-y-1">
        <span>Version {selectedVersion} of {file.versions.length}</span>
        <span>•</span>
        <span>Uploaded {new Date(currentVersion?.uploadedAt).toLocaleDateString()}</span>
        {currentVersion?.uploadedBy?.name && (
          <>
            <span>•</span>
            <span>By {currentVersion.uploadedBy.name}</span>
          </>
        )}
      </div>

      {/* Actions Toolbar */}
      <div className="flex items-center gap-3 flex-wrap pt-2">
        <button
          onClick={handleViewFile}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 transition-all flex items-center gap-1.5"
        >
          👁️ Preview / Download
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold px-4 py-2 rounded-xl border border-blue-200 transition-all flex items-center gap-1.5"
        >
          💬 {showComments ? 'Hide Comments' : 'Threaded Feedback'}
        </button>

        {/* Client Approve Action */}
        {userRole === 'Client' && currentVersion?.status === 'Pending' && (
          <button
            onClick={handleApprove}
            disabled={approving}
            className="ml-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-emerald-600/20 transition-all disabled:opacity-60"
          >
            {approving ? 'Approving...' : '✓ Approve Version'}
          </button>
        )}
      </div>

      {/* Embedded Threaded Comments Drawer */}
      {showComments && (
        <div className="mt-6 pt-6 border-t border-slate-100">
          <CommentSection
            fileId={file._id}
            versionNumber={selectedVersion}
            isApproved={currentVersion?.status === 'Approved'}
          />
        </div>
      )}
    </div>
  );
};

export default FileCard;
