import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import CreateClientModal from '../components/Dashboard/CreateClientModal';
import CreateProjectModal from '../components/Dashboard/CreateProjectModal';

const FreelancerDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [projectsRes, clientsRes] = await Promise.all([
        api.get('/projects'),
        api.get('/auth/clients')
      ]);
      setProjects(Array.isArray(projectsRes.data) ? projectsRes.data : projectsRes.data.projects || []);
      setClients(clientsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Filter projects based on search and status
  const filteredProjects = projects.filter(p => {
    const matchSearch = p.projectName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? p.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  const getStatusStyle = (status) => {
    if (status === 'In Progress') return 'bg-blue-100 text-blue-700';
    if (status === 'Under Review') return 'bg-amber-100 text-amber-700';
    if (status === 'Completed') return 'bg-emerald-100 text-emerald-700';
    return 'bg-slate-100 text-slate-600';
  };

  // Stat cards data
  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      change: '+12%',
      color: 'from-blue-500 to-indigo-600',
      icon: '📁'
    },
    {
      label: 'Total Clients',
      value: clients.length,
      change: '+5%',
      color: 'from-purple-500 to-pink-600',
      icon: '👥'
    },
    {
      label: 'In Progress',
      value: projects.filter(p => p.status === 'In Progress').length,
      change: '+8%',
      color: 'from-orange-400 to-rose-500',
      icon: '⚡'
    },
  ];

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-100">

      {/* Top Header Bar */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs text-slate-500 font-medium">Welcome back,</p>
          <h1 className="text-xl font-bold text-slate-900">{user?.name}</h1>
        </div>

        {/* Search bar - like the image */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search Project"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-52 shadow-sm"
            />
            <span className="absolute left-3 top-2.5 text-slate-400 text-xs">🔍</span>
          </div>

          <button
            onClick={() => setShowClientModal(true)}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50"
          >
            + Client
          </button>
          <button
            onClick={() => setShowProjectModal(true)}
            className="bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md shadow-blue-500/20 hover:bg-blue-700"
          >
            + Project
          </button>
        </div>
      </div>

      {/* Stat Cards - gradient like the image */}
      <div className="grid grid-cols-3 gap-5 mb-8">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`bg-gradient-to-br ${stat.color} p-5 rounded-2xl text-white relative overflow-hidden shadow-lg`}
          >
            {/* Decorative circles like the image */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full"></div>
            <div className="absolute -bottom-6 -right-2 w-28 h-28 bg-white/10 rounded-full"></div>

            <div className="relative z-10">
              <p className="text-xs font-medium text-white/80 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold mb-2">{stat.value}</p>
              <p className="text-xs text-white/70 font-medium">
                {stat.change} this month
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Projects Table - like the image's data table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Table header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Project Workspace</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-600 focus:outline-none focus:border-blue-500 bg-slate-50"
          >
            <option value="">All Status</option>
            <option value="In Progress">In Progress</option>
            <option value="Under Review">Under Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-[11px] font-semibold text-slate-500 px-6 py-3">Project Name</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Client</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Email</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Created</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Status</th>
                <th className="text-left text-[11px] font-semibold text-slate-500 px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                // Skeleton loading rows
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-3 bg-slate-200 rounded w-36"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-24"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-32"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-20"></div></td>
                    <td className="px-4 py-4"><div className="h-5 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="px-4 py-4"><div className="h-3 bg-slate-200 rounded w-12"></div></td>
                  </tr>
                ))
              ) : filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-sm text-slate-400">
                    No projects found. Click <strong className="text-blue-600">+ Project</strong> to create one.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-xs font-semibold text-slate-800">{project.projectName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">
                        {project.description || 'No description'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                          {project.client?.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-xs text-slate-700 font-medium">{project.client?.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-slate-500">{project.client?.email || '—'}</span>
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
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clients Section */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-sm font-bold text-slate-800 mb-4">Clients Directory ({clients.length})</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {clients.map((client) => (
            <div key={client._id} className="border border-slate-100 bg-slate-50 p-3 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {client.name?.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{client.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{client.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showClientModal && (
        <CreateClientModal
          onClose={() => setShowClientModal(false)}
          onSuccess={() => { fetchData(); setShowClientModal(false); }}
        />
      )}
      {showProjectModal && (
        <CreateProjectModal
          clients={clients}
          onClose={() => setShowProjectModal(false)}
          onSuccess={() => { fetchData(); setShowProjectModal(false); }}
        />
      )}
    </div>
  );
};

export default FreelancerDashboard;
