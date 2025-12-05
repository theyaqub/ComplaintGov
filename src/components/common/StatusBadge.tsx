export type Status = 'open' | 'in_progress' | 'resolved';

interface StatusBadgeProps {
    status: Status | string;
    size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
    const normalizedStatus = status as Status;

    const styles = {
        open: 'bg-red-100 text-red-800 border-red-200',
        in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
        resolved: 'bg-green-100 text-green-800 border-green-200',
    };

    const labels = {
        open: 'Open',
        in_progress: 'In Progress',
        resolved: 'Resolved',
    };

    const style = styles[normalizedStatus] || styles.open;
    const label = labels[normalizedStatus] || status.replace('_', ' ');

    const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';

    return (
        <span className={`inline-flex items-center font-medium rounded-full border ${sizeClasses} ${style}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${normalizedStatus === 'open' ? 'bg-red-500' :
                    normalizedStatus === 'in_progress' ? 'bg-blue-500' : 'bg-green-500'
                }`}></span>
            {label}
        </span>
    );
}
