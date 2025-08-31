

import React, { useState, useEffect } from 'react';
import type { ExportSettings, ExportFormat, ExportQuality } from '../types';
import { RecordIcon, ChevronDownIcon, DownloadIcon } from './Icons';

interface ExportPanelProps {
    settings: ExportSettings;
    onSettingsChange: (settings: ExportSettings) => void;
    onStartExport: () => void;
    onCancelExport: () => void;
    onClearExport: () => void;
    exportState: 'idle' | 'exporting' | 'done';
    exportProgress: number;
    downloadUrl: string | null;
    downloadFilename: string;
    isFileLoaded: boolean;
}

const Label: React.FC<{ htmlFor?: string, children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-2">{children}</label>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <div className="relative">
        <select {...props} className={`w-full bg-accent-light dark:bg-accent-dark border border-transparent text-text-primary-light dark:text-text-primary-dark rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary disabled:opacity-50 disabled:cursor-not-allowed appearance-none ${props.className}`} />
        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
            <svg className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
    </div>
);


export const ExportPanel: React.FC<ExportPanelProps> = ({ 
    settings, 
    onSettingsChange, 
    onStartExport, 
    onCancelExport,
    onClearExport,
    exportState, 
    exportProgress,
    downloadUrl,
    downloadFilename,
    isFileLoaded 
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleCancelClick = () => {
        onCancelExport();
    };
    
    const panelClass = "bg-surface-light/50 dark:bg-surface-dark/50 backdrop-blur-xl p-6 rounded-2xl border border-white/20 dark:border-white/10 shadow-xl transition-all";
    const baseButtonClass = "w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-light dark:focus:ring-offset-surface-dark text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5";
    const primaryButtonClass = `${baseButtonClass} bg-brand-primary text-white hover:bg-brand-secondary`;
    const secondaryButtonClass = `${baseButtonClass} bg-accent-light dark:bg-accent-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-300 dark:hover:bg-gray-700`;
    const disabledButtonClass = "opacity-50 cursor-not-allowed !shadow-none !transform-none";

    const renderContent = () => {
        if (exportState === 'exporting') {
            return (
                <div className="mt-6 space-y-4 text-center">
                    <p className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">Export in progress...</p>
                    <p className="text-5xl font-bold font-mono text-text-primary-light dark:text-text-primary-dark pt-4 pb-2">{Math.round(exportProgress)}%</p>
                    <div className="pt-2">
                        <button 
                            onClick={handleCancelClick} 
                            className={`${baseButtonClass} bg-red-600 hover:bg-red-700 text-white`}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            );
        }
        
        if (exportState === 'done' && downloadUrl) {
            return (
                 <div className="mt-6 space-y-3">
                    <a href={downloadUrl} download={downloadFilename} className={`${primaryButtonClass} bg-blue-500 hover:bg-blue-600`}>
                        <DownloadIcon /> Download Video
                    </a>
                    <button onClick={onClearExport} className={`${secondaryButtonClass}`}>Clear</button>
                 </div>
            )
        }
        
        if (isOpen) {
            return (
                <div className="mt-6 space-y-5">
                     <div>
                        <Label htmlFor="export-format-select">Format</Label>
                        <Select 
                            id="export-format-select" 
                            value={settings.format} 
                            onChange={(e) => onSettingsChange({ ...settings, format: e.target.value as ExportFormat })}
                        >
                            <option value="webm">WebM (VP8/Opus)</option>
                            <option value="mkv">MKV (VP8/Opus)</option>
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="export-quality-select">Quality</Label>
                        <Select 
                            id="export-quality-select" 
                            value={settings.quality} 
                            onChange={(e) => onSettingsChange({ ...settings, quality: e.target.value as ExportQuality })}
                        >
                            <option value="1080p">1080p (Full HD)</option>
                            <option value="720p">720p (HD)</option>
                            <option value="480p">480p (SD)</option>
                        </Select>
                    </div>
                    <div className="pt-3">
                        <button 
                            onClick={onStartExport}
                            className={`${primaryButtonClass}`}
                        >
                            <RecordIcon />
                            Start Export
                        </button>
                    </div>
                </div>
            )
        }
        
        return null;
    }

    return (
        <div className={`${panelClass} ${!isFileLoaded ? 'opacity-50' : ''}`}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-lg font-bold text-text-primary-light dark:text-text-primary-dark disabled:cursor-not-allowed"
                disabled={!isFileLoaded || exportState === 'exporting'}
            >
                <span>Create Video</span>
                <ChevronDownIcon className={`w-6 h-6 transition-transform ${isOpen && exportState !== 'done' ? 'rotate-180' : ''}`} />
            </button>
            
            {renderContent()}
        </div>
    );
}