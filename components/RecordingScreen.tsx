import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Visualizer } from './Visualizer';
import { SettingsPanel } from './SettingsPanel';
import { RecordIcon, StopIcon, CheckCircleIcon, CloseIcon } from './Icons';
import type { VisualizerSettings, Theme } from '../types';
import { useAudioProcessor } from '../hooks/useAudioProcessor';

interface RecordingScreenProps {
    onExit: () => void;
    onRecordingComplete: (file: File) => void;
    initialSettings: VisualizerSettings;
    theme: Theme;
    audioProcessor: ReturnType<typeof useAudioProcessor>;
}

const formatTime = (timeInSeconds: number): string => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const RecordingScreen: React.FC<RecordingScreenProps> = ({
    onExit,
    onRecordingComplete,
    initialSettings,
    theme,
    audioProcessor
}) => {
    const [settings, setSettings] = useState(initialSettings);
    const [isRecording, setIsRecording] = useState(false);
    const [recordedFile, setRecordedFile] = useState<File | null>(null);
    const [status, setStatus] = useState('Previewing... Mic is active.');
    const [recordingTime, setRecordingTime] = useState(0);
    // Fix: Changed NodeJS.Timeout to number for browser compatibility, as setInterval returns a number in the browser.
    const timerRef = useRef<number | null>(null);

    const {
        analyser,
        startMicrophone,
        startMicRecording,
        stopMicRecording
    } = audioProcessor;

    const visualizerContainerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    // Start mic for preview on component mount
    useEffect(() => {
        startMicrophone(settings.smoothing);
        // The cleanup is now handled by the parent component (App.tsx)
        // to prevent race conditions when the recording is passed up.
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [startMicrophone, settings.smoothing]);
    
    const handleStartRecording = async () => {
        try {
            await startMicRecording();
            setIsRecording(true);
            setRecordedFile(null);
            setStatus('Recording in progress...');
            setRecordingTime(0);
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } catch (error) {
            setStatus('Error: Could not start recording.');
        }
    };

    const handleStopRecording = async () => {
        try {
            if (timerRef.current) clearInterval(timerRef.current);
            setStatus('Processing your recording...');
            const file = await stopMicRecording();
            setRecordedFile(file);
            setIsRecording(false);
            setStatus('Recording finished. Click "Use This Recording" to edit.');
            // We need to restart the mic for preview after recording is done
            startMicrophone(settings.smoothing);
        } catch (error) {
            setStatus('Error: Could not stop recording.');
        }
    };
    
    const handleUseRecording = () => {
        if (recordedFile) {
            onRecordingComplete(recordedFile);
        }
    };
    
    const panelClass = "bg-surface-light dark:bg-surface-dark p-6 rounded-2xl shadow-xl transition-shadow";
    const baseButtonClass = "flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-dark text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5";
    const primaryButtonClass = `${baseButtonClass} bg-brand-primary text-white hover:bg-brand-secondary`;
    const secondaryButtonClass = `${baseButtonClass} bg-accent-dark text-text-primary-dark hover:bg-gray-700`;
     const destructiveButtonClass = `${baseButtonClass} bg-red-600 hover:bg-red-700 text-white`;

    return (
        <main className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Panel: Recording Controls */}
            <div className="md:col-span-3 space-y-6 lg:space-y-8">
                 <div className={`${panelClass}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark text-lg">Record Voice</h3>
                        <button onClick={onExit} className="p-2 rounded-full hover:bg-accent-dark transition-colors" aria-label="Exit recording mode">
                            <CloseIcon />
                        </button>
                    </div>
                    <div className="space-y-4">
                        <div className="text-sm text-center text-text-secondary-dark bg-accent-dark p-3 rounded-lg min-h-[44px] flex items-center justify-center">
                            <span>{status}</span>
                        </div>
                        
                        {isRecording && (
                            <div className="flex items-center justify-center gap-2 font-mono text-2xl text-red-400 p-2 bg-accent-dark rounded-lg">
                                <RecordIcon className="w-4 h-4 text-red-500 animate-pulse" />
                                <span>{formatTime(recordingTime)}</span>
                            </div>
                        )}
                        
                        {!isRecording && !recordedFile && (
                            <button onClick={handleStartRecording} className={primaryButtonClass}>
                                <RecordIcon /> Start Recording
                            </button>
                        )}
                        
                        {isRecording && (
                            <button onClick={handleStopRecording} className={destructiveButtonClass}>
                                <StopIcon /> Stop Recording
                            </button>
                        )}

                        {recordedFile && (
                            <div className="space-y-3 pt-2">
                                <button onClick={handleUseRecording} className={`${primaryButtonClass} bg-blue-500 hover:bg-blue-600`}>
                                    <CheckCircleIcon /> Use This Recording
                                </button>
                                <button onClick={handleStartRecording} className={secondaryButtonClass}>
                                    <RecordIcon /> Record Again
                                </button>
                            </div>
                        )}
                    </div>
                 </div>
            </div>

            {/* Center Panel: Live Visualizer */}
            <div className="md:col-span-6">
                <div ref={visualizerContainerRef} className="w-full relative rounded-2xl overflow-hidden shadow-xl aspect-video">
                    <div className="w-full h-full bg-black">
                        <Visualizer 
                            ref={canvasRef} 
                            analyser={analyser} 
                            isAudioPlaying={true} // Mic is always "playing"
                            settings={{...settings, sourceType: 'mic'}}
                            displayTheme={theme} 
                            isIdle={false}
                            sourceType="mic"
                        />
                    </div>
                </div>
            </div>

            {/* Right Panel: Settings */}
            <div className="md:col-span-3">
                 <div className={`${panelClass} h-full`}>
                    <SettingsPanel 
                        settings={settings} 
                        onSettingsChange={setSettings} 
                        onBgImageChange={() => {}} // Not applicable in this mode
                        theme={theme}
                    />
                </div>
            </div>
        </main>
    );
};