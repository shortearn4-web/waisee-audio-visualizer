
import React from 'react';
import type { Status } from '../types';
import { InfoIcon, CheckCircleIcon, AlertTriangleIcon, LoaderIcon } from './Icons';

interface StatusMessageProps {
    status: Status;
}

export const StatusMessage: React.FC<StatusMessageProps> = ({ status }) => {
    const getStatusStyle = () => {
        switch (status.type) {
            case 'success':
                return {
                    icon: <CheckCircleIcon />,
                    classes: 'bg-brand-primary text-white border-green-400/50'
                };
            case 'error':
                return {
                    icon: <AlertTriangleIcon />,
                    classes: 'bg-red-600 text-white border-red-500/50'
                };
            case 'loading':
                return {
                    icon: <LoaderIcon />,
                    classes: 'bg-blue-600 text-white border-blue-500/50'
                };
            case 'idle':
            default:
                // Idle messages are generally not shown, but this provides a fallback.
                return {
                    icon: <InfoIcon />,
                    classes: 'bg-surface-dark text-text-primary-dark border-accent-dark'
                };
        }
    };

    if (status.type === 'idle' && status.message === 'Select an audio source to begin') {
        return null; // Don't show the default idle message
    }

    const { icon, classes } = getStatusStyle();

    return (
        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition-all duration-300 border ${classes} backdrop-blur-lg shadow-lg`}>
            {icon}
            <span className="font-medium">{status.message}</span>
        </div>
    );
};
