import { useState, useEffect } from 'react';
import { LayoutList, Map as MapIcon, Search, Filter, RefreshCw, LogOut, CheckCircle2, Clock, AlertCircle, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Complaint } from '../lib/database.types';
import { ComplaintMap } from './ComplaintMap';
import { ComplaintCard } from './dashboard/ComplaintCard';
import { StatusBadge } from './common/StatusBadge';

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setComplaints(data);
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('complaints')
      .update({ status: newStatus as any })
      .eq('id', id);

    if (!error) {
      fetchComplaints();
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint({ ...selectedComplaint, status: newStatus as any });
      }
    }
  };

  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch =
      complaint.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || complaint.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || complaint.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'open').length,
    in_progress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy">Dashboard Overview</h2>
          <p className="text-gray-600 text-sm">Welcome back, Admin</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchComplaints}
            className="flex items-center gap-2 px-3 py-2 text-sm text-navy bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 bg-white border border-red-100 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Complaints</p>
              <h3 className="text-3xl font-bold text-navy mt-1">{stats.total}</h3>
            </div>
            <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
              <FileText size={20} />
            </div>
          </div>
          <p className="text-xs text-green-600 mt-4 flex items-center font-medium">
            <span className="bg-green-100 px-1.5 py-0.5 rounded mr-1">↑ 12%</span> from last month
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Open</p>
              <h3 className="text-3xl font-bold text-red-600 mt-1">{stats.open}</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-red-600">
              <AlertCircle size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">Requires attention</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">In Progress</p>
              <h3 className="text-3xl font-bold text-blue-600 mt-1">{stats.in_progress}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">Currently being resolved</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Resolved</p>
              <h3 className="text-3xl font-bold text-green-600 mt-1">{stats.resolved}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="text-xs text-green-600 mt-4 font-medium">94% resolution rate</p>
        </div>
      </div>

      {/* Filters & Toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between gap-4">
        <div className="flex flex-1 gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search ID, name, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy focus:border-transparent text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-navy focus:border-navy bg-white"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-navy focus:border-navy bg-white"
            >
              <option value="all">All Categories</option>
              <option value="pothole">Roads</option>
              <option value="garbage">Garbage</option>
              <option value="streetlight">Lights</option>
              <option value="water">Water</option>
              <option value="drainage">Drainage</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-white text-navy shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <LayoutList size={16} />
            List
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'map' ? 'bg-white text-navy shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <MapIcon size={16} />
            Map
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading complaints data...</p>
        </div>
      ) : (
        <>
          {viewMode === 'list' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map(complaint => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    onSelect={setSelectedComplaint}
                    onStatusChange={updateStatus}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                  <p className="text-gray-500">No complaints found matching your filters.</p>
                </div>
              )}
            </div>
          ) : (
            <ComplaintMap
              complaints={filteredComplaints}
              onSelectComplaint={setSelectedComplaint}
            />
          )}
        </>
      )}

      {/* Complaint Detail Modal would go here (using selectedComplaint) */}
      {/* For now we just focus on the list/map flow */}
    </div>
  );
}
