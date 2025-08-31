// Fix: Corrected React import.
import React from 'react';
import { Visualizer } from './components/Visualizer';
import { PreviewBar } from './components/PreviewBar';
import { StatusMessage } from './components/StatusMessage';
import { SettingsPanel } from './components/SettingsPanel';
import { ExportPanel } from './components/ExportModal';
import { TourGuide } from './components/TourGuide';
import { UploadIcon, MicIcon, SunIcon, MoonIcon, RecordIcon, FullscreenIcon, ExitFullscreenIcon, StopIcon } from './components/Icons';
import { useAudioProcessor } from './hooks/useAudioProcessor';
import { drawFrame } from './utils/drawingUtils';
import { RecordingScreen } from './components/RecordingScreen';
import type { AudioSource, Status, Theme, VisualizerSettings, TrimRange, ExportSettings, ExportQuality, ExportPreset, AppMode } from './types';


const ToggleSwitch: React.FC<{ label: string; isChecked: boolean; onChange: (checked: boolean) => void }> = ({ label, isChecked, onChange }) => (
    <label className="flex justify-between items-center cursor-pointer group">
        <span className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark group-hover:text-text-primary-light dark:group-hover:text-text-primary-dark transition-colors">{label}</span>
        <div className="relative">
            <input type="checkbox" checked={isChecked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
            <div className="w-12 h-7 bg-accent-light dark:bg-accent-dark peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-brand-primary/50 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 dark:after:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
        </div>
    </label>
);

const ThemeToggle: React.FC<{ theme: Theme, setTheme: (theme: Theme) => void }> = ({ theme, setTheme }) => {
    return (
        <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2.5 rounded-full bg-surface-light dark:bg-surface-dark text-text-secondary-light dark:text-text-secondary-dark hover:bg-accent-light dark:hover:bg-accent-dark hover:text-text-primary-light dark:hover:text-text-primary-dark transition-all duration-200 border border-accent-light dark:border-accent-dark"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
    )
};

const RecordingIndicator = () => (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600 text-white text-sm font-medium border border-red-500/50 shadow-lg">
        <RecordIcon className="w-3 h-3 text-white animate-pulse" />
        <span>Recording Video...</span>
    </div>
);


const App: React.FC = () => {
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [appMode, setAppMode] = React.useState<AppMode>('editor');
    const [audioSource, setAudioSource] = React.useState<AudioSource>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [audioFile, setAudioFile] = React.useState<File | null>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [status, setStatus] = React.useState<Status>({ type: 'idle', message: 'Select an audio source to begin' });
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [isDraggingOver, setIsDraggingOver] = React.useState(false);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const dragCounter = React.useRef(0);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [visualizerSettings, setVisualizerSettings] = React.useState<VisualizerSettings>({
        visualizerType: 'bars',
        colorConfig: { type: 'single', color: '#1DB954' },
        barWidth: 2.5,
        opacity: 1,
        glow: 0,
        smoothing: 0.8,
        backgroundColor: '#000000',
        backgroundImage: undefined,
        preset: '16:9',
        width: 1280,
        height: 720,
        sourceType: null,
    });
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [exportSettings, setExportSettings] = React.useState<ExportSettings>({
        format: 'webm',
        // Fix: Corrected typo from '108p' to '1080p' to match the ExportQuality type.
        quality: '1080p',
    });
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [isReverbOn, setIsReverbOn] = React.useState(false);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [isEchoOn, setIsEchoOn] = React.useState(false);
    
    // Theme Management
    const [theme, setThemeState] = React.useState<Theme>('dark');
    const [themeSource, setThemeSource] = React.useState<'system' | 'user'>('system');

    const setTheme = (newTheme: Theme) => {
        setThemeSource('user');
        setThemeState(newTheme);
    };

    // Effect for detecting and applying system theme
    React.useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const updateTheme = (event: MediaQueryList | MediaQueryListEvent) => {
            if (themeSource === 'system') {
                setThemeState(event.matches ? 'dark' : 'light');
            }
        };

        updateTheme(mediaQuery); // Set initial theme based on system preference
        mediaQuery.addEventListener('change', updateTheme);

        return () => mediaQuery.removeEventListener('change', updateTheme);
    }, [themeSource]);

    
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [trimRange, setTrimRange] = React.useState<TrimRange>({ start: 0, end: 0 });
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [previewVolume, setPreviewVolume] = React.useState(1);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [isMuted, setIsMuted] = React.useState(false);
    
    // New Export State Management
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [exportState, setExportState] = React.useState<'idle' | 'exporting' | 'done'>('idle');
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [exportProgress, setExportProgress] = React.useState(0);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [downloadFilename, setDownloadFilename] = React.useState('');
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const isCancelledRef = React.useRef(false);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const visualizerContainerRef = React.useRef<HTMLDivElement>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const audioRef = React.useRef<HTMLAudioElement>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    
    // Tour refs
    const sourcePanelRef = React.useRef<HTMLDivElement>(null);
    const settingsPanelRef = React.useRef<HTMLDivElement>(null);
    const exportPanelRef = React.useRef<HTMLDivElement>(null);

    // Tour state
    const [isTourActive, setIsTourActive] = React.useState(false);
    React.useEffect(() => {
        const hasSeenTour = localStorage.getItem('hasSeenTour');
        if (!hasSeenTour) {
            setIsTourActive(true);
        }
    }, []);

    const completeTour = () => {
        localStorage.setItem('hasSeenTour', 'true');
        setIsTourActive(false);
    };

    const audioProcessor = useAudioProcessor(audioRef);
    const {
        analyser,
        currentTime,
        duration,
        isAudioPlaying,
        waveformPeaks,
        loadAudioFile,
        startMicrophone,
        stopAll,
        playAudio,
        pauseAudio,
        seek,
        toggleReverb,
        toggleEcho,
        setSmoothing,
        setVolume,
    } = audioProcessor;
    
    // Effect to apply theme class and update visualizer background
    React.useEffect(() => {
        const defaultDarkBg = '#000000';
        const defaultLightBg = '#FFFFFF';

        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            setVisualizerSettings(s => {
                // Only change if it's the default light color to avoid overriding user's custom color
                if (s.backgroundColor === defaultLightBg) {
                    return { ...s, backgroundColor: defaultDarkBg };
                }
                return s;
            });
        } else {
            document.documentElement.classList.remove('dark');
            setVisualizerSettings(s => {
                // Only change if it's the default dark color
                if (s.backgroundColor === defaultDarkBg) {
                    return { ...s, backgroundColor: defaultLightBg };
                }
                return s;
            });
        }
    }, [theme]);
    
     React.useEffect(() => {
        if (status.type === 'success') {
            const timer = setTimeout(() => {
                setStatus(s => (s.type === 'success' ? { type: 'idle', message: 'Select an audio source to begin' } : s));
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [status.type, status.message]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        setVolume(isMuted ? 0 : previewVolume);
    }, [previewVolume, isMuted, setVolume]);
    
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        if (duration > 0) {
            setTrimRange({ start: 0, end: duration });
        } else {
            setTrimRange({ start: 0, end: 0 });
        }
    }, [duration]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        setSmoothing(visualizerSettings.smoothing);
    }, [visualizerSettings.smoothing, setSmoothing]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        toggleReverb(isReverbOn);
    }, [isReverbOn, toggleReverb]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        toggleEcho(isEchoOn);
    }, [isEchoOn, toggleEcho]);
    
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        if (isAudioPlaying && currentTime >= trimRange.end - 0.1) {
            pauseAudio();
            seek(trimRange.start);
        }
    }, [currentTime, isAudioPlaying, trimRange, pauseAudio, seek]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handlePlayPause = React.useCallback(() => {
        if (isAudioPlaying) {
            pauseAudio();
        } else {
            if (currentTime < trimRange.start || currentTime >= trimRange.end) {
                seek(trimRange.start);
            }
            playAudio();
        }
    }, [isAudioPlaying, pauseAudio, playAudio, seek, trimRange, currentTime]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                const target = e.target as HTMLElement;
                if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(target.tagName)) {
                    return;
                }
                e.preventDefault();
                if (audioSource === 'file' && audioFile) {
                    handlePlayPause();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [audioFile, audioSource, handlePlayPause]);

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handleFileChange = React.useCallback(async (file: File) => {
        stopAll();
        setAudioFile(file);
        setAudioSource('file');
        setVisualizerSettings(s => ({ ...s, sourceType: 'file' }));
        setStatus({ type: 'loading', message: 'Loading audio file...' });
        setDownloadUrl(null);
        try {
            await loadAudioFile(file, visualizerSettings.smoothing);
            setStatus({ type: 'success', message: `Loaded: ${file.name}` });
        } catch (error) {
            console.error("Error loading audio file:", error);
            setStatus({ type: 'error', message: 'Failed to load audio file.' });
        }
    }, [loadAudioFile, stopAll, visualizerSettings.smoothing]);

    const handleFileButtonClick = () => fileInputRef.current?.click();

    const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            handleFileChange(event.target.files[0]);
        }
    };

    const handleMicSelect = async () => {
        stopAll();
        setAudioFile(null);
        setAudioSource('mic');
        setVisualizerSettings(s => ({ ...s, sourceType: 'mic' }));
        setStatus({ type: 'loading', message: 'Requesting microphone access...' });
        setDownloadUrl(null);
        try {
            await startMicrophone(visualizerSettings.smoothing);
            setStatus({ type: 'success', message: 'Microphone is active' });
        } catch (error) {
            console.error("Error accessing microphone:", error);
            setStatus({ type: 'error', message: 'Microphone access denied.' });
        }
    };
    
    const enterRecordingMode = () => {
        stopAll();
        setAppMode('recording');
    }
    
    const handleRecordingComplete = (file: File) => {
        setAppMode('editor');
        handleFileChange(file);
    };

    const getExportDimensions = (quality: ExportQuality, preset: ExportPreset, customW: number, customH: number) => {
        if (preset === 'custom') return { width: customW, height: customH };
        let baseDim: number;
        switch (quality) {
            case '1080p': baseDim = 1080; break;
            case '720p': baseDim = 720; break;
            case '480p': baseDim = 480; break;
        }
        switch (preset) {
            case '16:9': return { width: Math.round(baseDim * 16 / 9), height: baseDim };
            case '9:16': return { width: Math.round(baseDim * 9 / 16), height: baseDim };
            case '1:1': return { width: baseDim, height: baseDim };
        }
        return { width: 1280, height: 720 }; // Fallback
    };
    
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const startExport = React.useCallback(async () => {
        if (!audioFile || !analyser) {
            setStatus({ type: 'error', message: 'Audio file or analyser not ready for export.' });
            return;
        }
        
        setExportState('exporting');
        isCancelledRef.current = false;
        setStatus({ type: 'loading', message: 'Preparing export...' });
        setDownloadUrl(null);
        setExportProgress(0);

        const offscreenCanvas = document.createElement('canvas');
        const { width, height } = getExportDimensions(exportSettings.quality, visualizerSettings.preset, visualizerSettings.width, visualizerSettings.height);
        offscreenCanvas.width = width;
        offscreenCanvas.height = height;

        let bgImage: HTMLImageElement | null = null;
        if (visualizerSettings.backgroundImage) {
            const img = new Image();
            img.src = visualizerSettings.backgroundImage;
            await new Promise(resolve => { img.onload = resolve; });
            bgImage = img;
        }
        
        try {
            const videoStream = offscreenCanvas.captureStream(30);
            
            if (!analyser.context) throw new Error("Audio context not available from analyser.");
            
            const audioContext = analyser.context as AudioContext;
            const mediaStreamDestination = audioContext.createMediaStreamDestination();
            analyser.connect(mediaStreamDestination);
            const audioStream = mediaStreamDestination.stream;

            const combinedStream = new MediaStream([
                ...videoStream.getVideoTracks(),
                ...audioStream.getAudioTracks(),
            ]);

            const videoCodec = 'vp8', audioCodec = 'opus';
            const format = exportSettings.format;
            const mimeType = format === 'mkv' ? `video/x-matroska;codecs=${videoCodec},${audioCodec}` : `video/webm;codecs=${videoCodec},${audioCodec}`;
            if (!MediaRecorder.isTypeSupported(mimeType)) throw new Error(`${format.toUpperCase()} not supported.`);
            
            let bitsPerSecond: number;
            switch (exportSettings.quality) {
                case '1080p': bitsPerSecond = 10000000; break;
                case '720p': bitsPerSecond = 7500000; break;
                case '480p': bitsPerSecond = 4000000; break;
            }
            
            const chunks: Blob[] = [];
            const recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: bitsPerSecond });
            recorder.ondataavailable = (e) => chunks.push(e.data);

            const offscreenCtx = offscreenCanvas.getContext('2d');
            if (!offscreenCtx) throw new Error("Could not get offscreen canvas context.");

            const trimDurationMs = (trimRange.end - trimRange.start) * 1000;
            const recordStartTime = Date.now();
            
            const renderLoop = () => {
                if (isCancelledRef.current || recorder.state !== 'recording') {
                     if(recorder.state === 'recording') recorder.stop();
                    return;
                }
                const elapsedTime = Date.now() - recordStartTime;
                
                if (elapsedTime >= trimDurationMs) {
                    if (recorder.state === 'recording') recorder.stop();
                    return;
                }
                
                // Fix: Added the missing `isIdle` argument (false) to the `drawFrame` call to match its definition.
                drawFrame(offscreenCtx, offscreenCanvas, analyser, visualizerSettings, true, theme, bgImage, false, audioSource, "@waisee");
                
                const progress = Math.min((elapsedTime / trimDurationMs) * 100, 100);
                setExportProgress(progress);
                
                requestAnimationFrame(renderLoop);
            };
            
            recorder.start();
            seek(trimRange.start);
            await playAudio();
            requestAnimationFrame(renderLoop);
             
            await new Promise<void>(resolve => {
                recorder.onstop = () => {
                    try {
                        analyser.disconnect(mediaStreamDestination);
                        combinedStream.getTracks().forEach(track => track.stop());
                    } catch(e) { /* ignore if already disconnected */ }
                    resolve();
                };
                 // Safety stop
                setTimeout(() => {
                    if (recorder.state === 'recording') recorder.stop();
                }, trimDurationMs + 500);
            });
            
            pauseAudio();
            seek(trimRange.start);

            if (isCancelledRef.current) {
                setStatus({ type: 'idle', message: 'Export cancelled.' });
                setExportState('idle');
                return;
            }

            const blob = new Blob(chunks, { type: mimeType });
            const url = URL.createObjectURL(blob);
            setDownloadUrl(url);
            setDownloadFilename(`Waisee_visulizer_app_${Date.now()}.${format}`);
            setStatus({ type: 'success', message: 'Video ready for download!' });
            setExportState('done');
            
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Video export failed.' });
            setExportState('idle');
        }
    }, [audioFile, analyser, playAudio, pauseAudio, seek, trimRange, exportSettings, visualizerSettings, theme, audioSource]);

    const cancelExport = () => {
        isCancelledRef.current = true;
    };
    
    const clearExport = () => {
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
        setDownloadFilename('');
        setExportState('idle');
        setExportProgress(0);
        setStatus({ type: 'idle', message: 'Select an audio source to begin' });
    }

    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handleDragEnter = React.useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); dragCounter.current++;
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) setIsDraggingOver(true);
    }, []);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handleDragLeave = React.useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); dragCounter.current--;
        if (dragCounter.current === 0) setIsDraggingOver(false);
    }, []);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handleDragOver = React.useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); }, []);
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    const handleDrop = React.useCallback((e: React.DragEvent) => {
        e.preventDefault(); e.stopPropagation(); setIsDraggingOver(false); dragCounter.current = 0;
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('audio/')) handleFileChange(file);
            else setStatus({ type: 'error', message: 'Please drop an audio file.' });
            e.dataTransfer.clearData();
        }
    }, [handleFileChange]);

    const handleSeek = (time: number) => { if (isFinite(time)) seek(time); };
    
    const handleBgImageChange = (file: File | null) => {
        if (visualizerSettings.backgroundImage) URL.revokeObjectURL(visualizerSettings.backgroundImage);
        if (file) setVisualizerSettings(s => ({ ...s, backgroundImage: URL.createObjectURL(file) }));
        else setVisualizerSettings(s => ({ ...s, backgroundImage: undefined }));
    };

    const handleFullscreen = () => {
        if (!document.fullscreenElement) {
            visualizerContainerRef.current?.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    };
    
    // Fix: Replaced 'aistudio' with 'React' for hooks.
    React.useEffect(() => {
        const onFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);
    
    const handleMuteToggle = () => {
        setIsMuted(currentlyMuted => {
            const newMutedState = !currentlyMuted;
            // If we are unmuting and the stored volume is 0, 
            // restore it to a sensible default.
            if (!newMutedState && previewVolume === 0) {
                setPreviewVolume(0.5);
            }
            return newMutedState;
        });
    };

    const panelClass = "bg-surface-light dark:bg-surface-dark p-6 rounded-2xl shadow-xl transition-shadow";
    
    const editorContent = (
         <main className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
            <div className="md:col-span-3 space-y-6 lg:space-y-8">
                <div ref={sourcePanelRef} className={`${panelClass}`}>
                    <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark mb-4 text-lg">Source</h3>
                    <div className="space-y-3">
                        <button onClick={handleFileButtonClick} className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 bg-accent-light dark:bg-accent-dark hover:bg-gray-300 dark:hover:bg-gray-700 shadow-sm hover:shadow-md ${!audioFile ? 'animate-pulse-glow' : ''}`} disabled={exportState !== 'idle'}><UploadIcon /> Upload Audio</button>
                        <button onClick={handleMicSelect} className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 bg-accent-light dark:bg-accent-dark hover:bg-gray-300 dark:hover:bg-gray-700 shadow-sm hover:shadow-md`} disabled={exportState !== 'idle'}><MicIcon /> Live Visualize</button>
                        <button onClick={enterRecordingMode} className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 shadow-sm hover:shadow-md bg-accent-light dark:bg-accent-dark hover:bg-gray-300 dark:hover:bg-gray-700`} disabled={exportState !== 'idle'}><RecordIcon /> Record Voice</button>
                    </div>
                </div>
                <div className={`${panelClass}`}>
                    <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark mb-4 text-lg">Audio Effects</h3>
                    <div className="space-y-4">
                        <ToggleSwitch label="Reverb" isChecked={isReverbOn} onChange={setIsReverbOn} />
                        <ToggleSwitch label="Echo" isChecked={isEchoOn} onChange={setIsEchoOn} />
                    </div>
                </div>
                <div ref={exportPanelRef}>
                    <ExportPanel
                        settings={exportSettings}
                        onSettingsChange={setExportSettings}
                        onStartExport={startExport}
                        onCancelExport={cancelExport}
                        onClearExport={clearExport}
                        exportState={exportState}
                        exportProgress={exportProgress}
                        downloadUrl={downloadUrl}
                        downloadFilename={downloadFilename}
                        isFileLoaded={!!audioFile}
                    />
                </div>
            </div>

            <div className="md:col-span-6 space-y-6 lg:space-y-8">
                 <div ref={visualizerContainerRef} className="w-full relative rounded-2xl overflow-hidden shadow-xl" style={{ 
                        aspectRatio: visualizerSettings.preset === 'custom' ? 'auto' : visualizerSettings.preset.replace(':', ' / '),
                        width: visualizerSettings.preset === 'custom' ? `${visualizerSettings.width}px` : '100%',
                        height: visualizerSettings.preset === 'custom' ? `${visualizerSettings.height}px` : 'auto',
                        maxWidth: '100%'
                    }}>
                    <div 
                        className={`w-full h-full bg-black ${!audioSource ? 'cursor-pointer' : ''}`}
                        onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                        onClick={!audioSource ? handleFileButtonClick : undefined}
                    >
                        <Visualizer ref={canvasRef} analyser={analyser} isAudioPlaying={isAudioPlaying} settings={visualizerSettings} displayTheme={theme} isIdle={!audioSource} sourceType={audioSource} />
                        {isDraggingOver && <div className="absolute inset-0 bg-surface-dark/80 backdrop-blur-sm flex items-center justify-center pointer-events-none border-4 border-dashed border-brand-primary rounded-xl"><div className="text-center"><UploadIcon className="w-16 h-16 text-brand-primary mx-auto mb-4" /><h2 className="text-2xl font-bold text-white">Drop to Upload</h2><p className="text-text-secondary-dark">Release your audio file to begin.</p></div></div>}
                        <div className="absolute top-4 left-4 z-10"><StatusMessage status={status} /></div>
                        {exportState === 'exporting' && <div className="absolute top-4 left-4 z-20"><RecordingIndicator/></div>}
                         <button
                            onClick={handleFullscreen}
                            className="absolute bottom-4 right-4 z-20 p-2 rounded-full bg-black/20 text-white/70 hover:bg-black/40 hover:text-white transition-all duration-200 backdrop-blur-sm"
                            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                        >
                            {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
                        </button>
                    </div>
                </div>
                 <div className={`${panelClass}`}>
                     <PreviewBar 
                        currentTime={currentTime} 
                        duration={duration} 
                        onSeek={handleSeek} 
                        waveformPeaks={waveformPeaks} 
                        trimRange={trimRange} 
                        onTrimChange={setTrimRange} 
                        theme={theme}
                        onPlayPause={handlePlayPause}
                        isPlaying={isAudioPlaying}
                        previewVolume={previewVolume}
                        onVolumeChange={(v) => { setPreviewVolume(v); if(v>0 && isMuted) setIsMuted(false); }}
                        isMuted={isMuted}
                        onMuteToggle={handleMuteToggle}
                        isExporting={exportState === 'exporting'}
                    />
                </div>
            </div>

            <div ref={settingsPanelRef} className="md:col-span-3"><div className={`${panelClass} h-full`}><SettingsPanel settings={visualizerSettings} onSettingsChange={setVisualizerSettings} onBgImageChange={handleBgImageChange} theme={theme}/></div></div>
        </main>
    );
    
    return (
        <div className="min-h-screen text-text-secondary-light dark:text-text-secondary-dark font-sans p-4 sm:p-6 lg:p-8 transition-colors duration-300">
            <audio ref={audioRef} crossOrigin="anonymous" />
            <input type="file" ref={fileInputRef} onChange={handleFileSelected} accept="audio/*" className="hidden" />
            
            {isTourActive && appMode === 'editor' && (
                <TourGuide
                    onComplete={completeTour}
                    tourRefs={{
                        source: sourcePanelRef,
                        visualizer: visualizerContainerRef,
                        settings: settingsPanelRef,
                        export: exportPanelRef,
                    }}
                />
            )}

            <div className="w-full max-w-7xl mx-auto">
                 <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-text-primary-light dark:text-text-primary-dark">Waisee audio visualizer</h1>
                        <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">Create stunning visuals from any sound.</p>
                    </div>
                    <ThemeToggle theme={theme} setTheme={setTheme} />
                </header>
                
                {appMode === 'editor' ? editorContent : (
                    <RecordingScreen
                        onExit={() => {
                            stopAll();
                            setAppMode('editor');
                        }}
                        onRecordingComplete={handleRecordingComplete}
                        initialSettings={visualizerSettings}
                        theme={theme}
                        audioProcessor={audioProcessor}
                    />
                )}

                <footer className="text-center py-6 mt-6 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    <a href="https://aceveu.com/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-primary transition-colors">
                        build by ❤️ @aceveu
                    </a>
                </footer>
            </div>
        </div>
    );
};

export default App;