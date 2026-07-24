import { useState, useEffect } from 'react';
import api from '../../utils/api';

const AuditLog = ({ projectId }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const url = projectId ? `/audit/${projectId}` : '/audit';
        const res = await api.get(url);
        setLogs(res.data || []);
      } catch (err) {
        console.error('Error fetching audit logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [projectId]);

  const getActionIcon = (action) => {
    switch (action) {
      case 'PROJECT_CREATED':
        return '📁';
      case 'PROJECT_STATUS_UPDATED':
        return '🔄';
      case 'FILE_UPLOADED':
        return '📤';
      case 'VERSION_APPROVED':
        return '✅';
      case 'COMMENT_ADDED':
        return '💬';
      case 'PROJECT_DELETED':
      case 'FILE_DELETED':
      case 'VERSION_DELETED':
        return '🗑️';
      default:
        return '📝';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 tracking-wide">
          📜 Append-Only Audit Trail Log
        </h3>
        <span className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-semibold border border-blue-100">
          Immutably Logged
        </span>
      </div>

      {loading ? (
        <div className="text-xs text-slate-500 py-4 text-center">Loading audit log events...</div>
      ) : logs.length === 0 ? (
        <div className="text-xs text-slate-500 py-4 text-center italic bg-slate-50 rounded-xl border border-slate-200">
          No audit log events recorded yet.
        </div>
      ) : (
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {logs.map((log) => (
            <div
              key={log._id}
              className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex items-start gap-3 text-xs"
            >
              <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm shrink-0 mt-0.5 shadow-sm">
                {getActionIcon(log.action)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-slate-900">
                    {log.performedBy?.name || 'System User'} ({log.performedBy?.role || 'System'})
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-600">{log.details}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AuditLog;
