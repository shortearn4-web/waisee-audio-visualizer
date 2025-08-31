import React, { useRef, useCallback, useEffect } from 'react';
import type { TrimRange, Theme } from '../types';
import { PlayIcon, PauseIcon, VolumeMaxIcon, VolumeMidIcon, VolumeMuteIcon } from './Icons';

interface PreviewBarProps {
    currentTime: number;
    duration: number;
    onSeek: (time: number) => void;
    waveformPeaks: number[] | null;
    trimRange: TrimRange;
    onTrimChange: (range: TrimRange) => void;
    theme: Theme;
    // New unified controls
    onPlayPause: () => void;
    isPlaying: boolean;
    previewVolume: number;
    onVolumeChange: (volume: number) => void;
    isMuted: boolean;
    onMuteToggle: () => void;
    isExporting: boolean;
}

const formatTime = (time: number): string => {
    if (isNaN(time) || time === Infinity) {
        return '00:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const PreviewBar: React.FC<PreviewBarProps> = ({ 
    currentTime, 
    duration, 
    onSeek, 
    waveformPeaks, 
    trimRange, 
    onTrimChange, 
    theme,
    onPlayPause,
    isPlaying,
    previewVolume,
    onVolumeChange,
    isMuted,
    onMuteToggle,
    isExporting
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const draggingHandleRef = useRef<'start' | 'end' | 'seek' | null>(null);
    
    const baseButtonClass = "flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-dark text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5";
    const secondaryButtonClass = `${baseButtonClass} bg-accent-dark text-text-primary-dark hover:bg-gray-700`;
    const disabledButtonClass = "opacity-50 cursor-not-allowed !shadow-none !transform-none";

    const isDisabled = isExporting || duration === 0;

    const timeToPercent = useCallback((time: number) => duration > 0 ? (time / duration) * 100 : 0, [duration]);
    const percentToTime = useCallback((percent: number) => (percent / 100) * duration, [duration]);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        const ctx = canvas?.getContext('2d');

        if (!canvas || !ctx || !container || !waveformPeaks || container.clientWidth === 0) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = container.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const activeColor = '#1DB954';
        const inactiveColor = theme === 'dark' ? '#4A5568' : '#A0AEC0';
        
        const startPercent = timeToPercent(trimRange.start);
        const endPercent = timeToPercent(trimRange.end);
        
        const barWidth = canvas.width / waveformPeaks.length;

        for (let i = 0; i < waveformPeaks.length; i++) {
            const percent = (i / waveformPeaks.length) * 100;
            const barHeight = waveformPeaks[i] * canvas.height;
            
            ctx.fillStyle = (percent >= startPercent && percent <= endPercent) ? activeColor : inactiveColor;
            
            ctx.fillRect(i * barWidth, (canvas.height - barHeight) / 2, barWidth * 0.9, barHeight);
        }
    }, [waveformPeaks, trimRange, timeToPercent, theme]);
    
    const handleInteraction = useCallback((e: MouseEvent | React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current || duration <= 0) return;

        const rect = containerRef.current.getBoundingClientRect();
        const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        const time = percentToTime(percent);

        if (draggingHandleRef.current === 'start') {
            if (time < trimRange.end) onTrimChange({ ...trimRange, start: time });
        } else if (draggingHandleRef.current === 'end') {
            if (time > trimRange.start) onTrimChange({ ...trimRange, end: time });
        } else if (draggingHandleRef.current === 'seek') {
            onSeek(time);
        }
    }, [duration, percentToTime, onSeek, onTrimChange, trimRange]);

    const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>, handle: 'start' | 'end' | 'seek') => {
        e.stopPropagation();
        draggingHandleRef.current = handle;
        if (handle === 'seek') {
           handleInteraction(e);
        }
    }, [handleInteraction]);

    const handleMouseUp = useCallback(() => {
        draggingHandleRef.current = null;
    }, []);
    
    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (draggingHandleRef.current) {
            handleInteraction(e);
        }
    }, [handleInteraction]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const resizeObserver = new ResizeObserver(() => {
            draw();
        });
        resizeObserver.observe(container);

        draw();
        
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        
        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [draw, handleMouseMove, handleMouseUp]);

    const startHandlePos = timeToPercent(trimRange.start);
    const endHandlePos = timeToPercent(trimRange.end);
    const playheadPos = timeToPercent(currentTime);

    return (
         <div className="space-y-2">
            <div className="flex items-center justify-between px-2">
                 <button
                    onClick={onPlayPause}
                    className={`${secondaryButtonClass} ${isDisabled ? disabledButtonClass : ''}`}
                    disabled={isDisabled}
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                    {isPlaying ? 'Pause' : 'Play'}
                </button>
               <div className="flex items-center gap-3 w-full max-w-[200px] md:w-auto">
                   <button onClick={onMuteToggle} className="p-2.5 rounded-full text-text-secondary-dark hover:bg-accent-dark transition-colors" disabled={duration === 0}>
                       {isMuted || previewVolume === 0 ? <VolumeMuteIcon /> : (previewVolume < 0.5 ? <VolumeMidIcon /> : <VolumeMaxIcon />)}
                   </button>
                   <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : previewVolume} onChange={(e) => onVolumeChange(parseFloat(e.target.value))} className="w-full" aria-label="Preview volume" disabled={duration === 0}/>
               </div>
            </div>
             <div className="flex justify-between items-center px-2 text-xs text-text-secondary-light dark:text-text-secondary-dark font-mono">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>
            <div className="relative pt-2">
                <div 
                    ref={containerRef}
                    className="w-full h-20 relative cursor-pointer rounded-lg"
                    onMouseDown={(e) => handleMouseDown(e, 'seek')}
                >
                    <canvas ref={canvasRef} className="w-full h-full absolute inset-0 rounded-lg" />
                    <div className="absolute top-0 left-0 h-full w-full">
                        {/* Playhead */}
                        <div 
                            className="absolute top-0 h-full w-0.5 bg-red-500 shadow-lg rounded-full transform -translate-x-1/2 pointer-events-none"
                            style={{ left: `${playheadPos}%`}}
                        />

                        {/* Trim Handles */}
                        <div
                            className="absolute -top-1 h-[calc(100%+0.5rem)] w-4 transform -translate-x-1/2 cursor-ew-resize flex items-center justify-center group"
                            style={{ left: `${startHandlePos}%` }}
                            onMouseDown={(e) => handleMouseDown(e, 'start')}
                        >
                            <div className="w-full h-full bg-green-500/80 group-hover:bg-green-400 rounded-md border-2 border-green-300 transition-colors" />
                        </div>
                        <div
                             className="absolute -top-1 h-[calc(100%+0.5rem)] w-4 transform -translate-x-1/2 cursor-ew-resize flex items-center justify-center group"
                            style={{ left: `${endHandlePos}%` }}
                            onMouseDown={(e) => handleMouseDown(e, 'end')}
                        >
                             <div className="w-full h-full bg-green-500/80 group-hover:bg-green-400 rounded-md border-2 border-green-300 transition-colors" />
                        </div>

                        {/* Shaded Areas */}
                        <div className="absolute top-0 left-0 h-full bg-black/70 rounded-l-lg pointer-events-none" style={{ width: `${startHandlePos}%` }} />
                        <div className="absolute top-0 right-0 h-full bg-black/70 rounded-r-lg pointer-events-none" style={{ width: `${100 - endHandlePos}%` }} />
                    </div>
                </div>
            </div>
        </div>
    );
};