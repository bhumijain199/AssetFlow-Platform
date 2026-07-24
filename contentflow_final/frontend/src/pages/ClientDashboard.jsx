import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(Array.isArray(res.data) ? res.data : res.data.projects || []);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const getStatusStyle = (status) => {
    if (status === 'In Progress') return 'bg-blue-100 text-blue-700';
    if (status === 'Under Review') return 'bg-amber-100 text-amber-700';
    if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
    return 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-100">

      {/* Header */}
      <div className="mb-8">
        <p className="text-xs text-slate-500 font-medium">Welcome back,</p>
        <h1 className="text-xl font-bold text-slate-900">{user?.name}</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-5 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-5 rounded-2xl text-white relative overflow-hidden shadow-lg">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-6 -right-2 w-28 h-28 bg-white/10 rounded-full"></div>
          <div className="relative z-10">
            <p className="text-xs text-white/80 mb-1">Total Projects</p>
            <p className="text-3xl font-bold">{projects.length}</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-5 rounded-2xl text-white relative overflow-hidden shadow-lg">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-6 -right-2 w-28 h-28 bg-white/10 rounded-full"></div>
          <div className="relative z-10">
            <p className="text-xs text-white/80 mb-1">Completed</p>
            <p className="text-3xl font-bold">{projects.filter(p => p.status === 'Completed').length}</p>
          </div>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-800">Your Projects</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-[11px] font-semibold text-slate-500 px-6 py-3">Project</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Created</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Status</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-3 bg-slate-200 rounded w-40"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-24"></div></td>
                    <td className="px-4 py-4"><div className="h-5 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-12"></div></td>
                  </tr>
                ))
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-sm text-slate-400">
                    No projects assigned yet. Check back soon!
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-xs font-semibold text-slate-800">{project.projectName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{project.description || 'No description'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-slate-500">
                        {new Date(project.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${getStatusStyle(project.status)}`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        to={`/projects/${project._id}`}
                        className="text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
