import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import FileCard from '../components/Files/FileCard';
import UploadFileModal from '../components/Files/UploadFileModal';
import AuditLog from '../components/Dashboard/AuditLog';

const ProjectPage = () => {
  const { projectId } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [error, setError] = useState('');

  const fetchProjectData = async () => {
    try {
      const [projectRes, filesRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/files/${projectId}`)
      ]);
      setProject(projectRes.data);
      setFiles(filesRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjectData(); }, [projectId]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.patch(`/projects/${projectId}`, { status: newStatus });
      setProject(prev => ({ ...prev, status: newStatus }));
    } catch {
      alert('Failed to update status');
    }
  };

  const getStatusStyle = (status) => {
    if (status === 'In Progress') return 'bg-blue-100 text-blue-700';
    if (status === 'Under Review') return 'bg-amber-100 text-amber-700';
    if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
    return 'bg-slate-100 text-slate-600';
  };

  // Skeleton loading
  if (loading) return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-100">
      <div className="animate-pulse space-y-5">
        <div className="h-3 bg-slate-200 rounded w-24"></div>
        <div className="bg-white rounded-2xl p-6 space-y-3">
          <div className="h-5 bg-slate-200 rounded w-48"></div>
          <div className="h-3 bg-slate-200 rounded w-72"></div>
        </div>
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 space-y-3">
            <div className="h-4 bg-slate-200 rounded w-40"></div>
            <div className="h-3 bg-slate-200 rounded w-full"></div>
            <div className="h-3 bg-slate-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    </div>
  );

  if (error) return (
    <div className="p-8 min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="bg-white border border-slate-200 p-8 rounded-2xl max-w-md text-center shadow-sm">
        <p className="text-red-500 text-sm mb-4">⚠️ {error}</p>
        <Link to="/" className="bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl inline-block">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-100">

      {/* Back Link */}
      <Link to="/" className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 mb-6">
        ← Back to Dashboard
      </Link>

      {/* Project Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{project.projectName}</h1>
            {project.description && (
              <p className="text-xs text-slate-500 mt-1">{project.description}</p>
            )}
            {project.client && (
              <div className="flex items-center gap-2 mt-3">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {project.client.name?.charAt(0)}
                </div>
                <span className="text-xs text-slate-600 font-medium">{project.client.name}</span>
                <span className="text-xs text-slate-400">{project.client.email}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {user.role === 'Freelancer' ? (
              <select
                value={project.status}
                onChange={(e) => handleStatusUpdate(e.target.value)}
                className="text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500 bg-slate-50 font-medium"
              >
                <option>In Progress</option>
                <option>Under Review</option>
                <option>Completed</option>
              </select>
            ) : (
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusStyle(project.status)}`}>
                {project.status}
              </span>
            )}

            {user.role === 'Freelancer' && (
              <>
                <button
                  onClick={() => setShowAuditLog(!showAuditLog)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-all"
                >
                  📋 {showAuditLog ? 'Hide Log' : 'Activity Log'}
                </button>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md shadow-blue-500/20 transition-all"
                >
                  + Upload File
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      {showAuditLog && user.role === 'Freelancer' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 shadow-sm">
          <AuditLog projectId={projectId} />
        </div>
      )}

      {/* Files Section */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-800">
          Project Assets ({files.length})
        </h2>
      </div>

      {files.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <p className="text-sm text-slate-400">
            {user.role === 'Freelancer'
              ? 'No files yet — click "+ Upload File" to add the first version.'
              : 'No files uploaded yet. Check back soon!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {files.map((file) => (
            <FileCard
              key={file._id}
              file={file}
              userRole={user.role}
              onUpdate={fetchProjectData}
            />
          ))}
        </div>
      )}

      {showUploadModal && (
        <UploadFileModal
          projectId={projectId}
          existingAssets={files.map(f => f.assetName)}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => { fetchProjectData(); setShowUploadModal(false); }}
        />
      )}
    </div>
  );
};

export default ProjectPage;
