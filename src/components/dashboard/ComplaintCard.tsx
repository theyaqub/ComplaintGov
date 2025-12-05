import { MapPin, Calendar, User, Clock, AlertTriangle } from 'lucide-react';
import { Complaint } from '../../lib/database.types';
import { StatusBadge } from '../common/StatusBadge';

interface ComplaintCardProps {
    complaint: Complaint;
    onSelect: (complaint: Complaint) => void;
    onStatusChange: (complaintId: string, status: string) => void;
}

export function ComplaintCard({ complaint, onSelect, onStatusChange }: ComplaintCardProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getCategoryLabel = (cat: string) => {
        const labels: Record<string, string> = {
            pothole: 'Roads & Maintenance',
            garbage: 'Garbage & Sanitation',
            streetlight: 'Street Lighting',
            water: 'Water Supply',
            drainage: 'Drainage & Sewerage',
            other: 'General / Other'
        };
        return labels[cat] || cat;
    };

    return (
        <div
            className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer overflow-hidden group"
            onClick={() => onSelect(complaint)}
        >
            <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            #{complaint.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-xs font-semibold text-navy-light bg-blue-50 px-2 py-1 rounded border border-blue-100">
                            {getCategoryLabel(complaint.category)}
                        </span>
                    </div>
                    <StatusBadge status={complaint.status} />
                </div>

                <h3 className="font-bold text-gray-900 mb-2 group-hover:text-navy transition-colors line-clamp-1">
                    {complaint.description.substring(0, 50)}{complaint.description.length > 50 ? '...' : ''}
                </h3>

                <div className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">
                    {complaint.description}
                </div>

                <div className="flex flex-col gap-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-gray-400" />
                        <span className="truncate">
                            {complaint.address || `${complaint.latitude?.toFixed(4)}, ${complaint.longitude?.toFixed(4)}`}
                        </span>
                    </div>

                    <div className="flex justify-between items-center mt-1">
                        <div className="flex items-center gap-2">
                            <User size={14} className="text-gray-400" />
                            <span>{complaint.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-gray-400" />
                            <span>{formatDate(complaint.created_at)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Action Footer */}
            <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex justify-between items-center" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs text-gray-500 font-medium">Update Status:</span>
                <select
                    value={complaint.status}
                    onChange={(e) => onStatusChange(complaint.id, e.target.value)}
                    className="text-xs border-gray-300 rounded focus:ring-navy focus:border-navy bg-white py-1 pl-2 pr-6"
                >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                </select>
            </div>
        </div>
    );
}
