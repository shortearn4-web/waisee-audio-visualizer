

import { useState, useRef, useCallback, useEffect } from 'react';

// Use a singleton pattern for the AudioContext
let audioContext: AudioContext;
const getAudioContext = () => {
    if (!audioContext) {
        try {
            audioContext = new AudioContext();
        } catch (e) {
            console.error("Web Audio API is not supported in this browser.", e);
        }
    }
    return audioContext;
};

const generateImpulseResponse = (context: AudioContext): AudioBuffer => {
    const duration = 2;
    const decay = 2;
    const sampleRate = context.sampleRate;
    const length = sampleRate * duration;
    const impulse = context.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
        const channelData = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
            channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
    }
    return impulse;
};

// Helper to generate waveform peaks from an AudioBuffer
const generateWaveformPeaks = async (buffer: AudioBuffer, targetPoints: number): Promise<number[]> => {
    const data = buffer.getChannelData(0);
    const step = Math.floor(data.length / targetPoints);
    const peaks: number[] = [];
    for (let i = 0; i < targetPoints; i++) {
        const start = i * step;
        const end = start + step;
        let max = 0;
        for (let j = start; j < end; j++) {
            const val = Math.abs(data[j]);
            if (val > max) {
                max = val;
            }
        }
        peaks.push(max);
    }
    return peaks;
};


export const useAudioProcessor = (audioElementRef: React.RefObject<HTMLAudioElement>) => {
    const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);
    const [isMicRecording, setIsMicRecording] = useState(false);


    const sourceNodeRef = useRef<MediaElementAudioSourceNode | MediaStreamAudioSourceNode | null>(null);
    // Fix: Added a persistent ref for the MediaElementSourceNode to avoid recreation errors.
    const mediaElementSourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
    const micStreamRef = useRef<MediaStream | null>(null);
    const animationFrameRef = useRef<number>(0);
    
    const effectNodesRef = useRef<{ reverb?: ConvolverNode, echoDelay?: DelayNode, echoFeedback?: GainNode }>({});
    const activeEffectsRef = useRef<AudioNode[]>([]);
    
    const micRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);

    const wireGraph = useCallback(() => {
        const context = getAudioContext();
        if (!sourceNodeRef.current || !analyserRef.current) return;

        let lastNode: AudioNode = sourceNodeRef.current;
        lastNode.disconnect();

        activeEffectsRef.current.forEach(node => {
            lastNode.connect(node);
            lastNode = node;
        });

        lastNode.connect(analyserRef.current);

        if (!(sourceNodeRef.current instanceof MediaStreamAudioSourceNode)) {
            analyserRef.current.connect(context.destination);
        } else {
            try {
                analyserRef.current.disconnect(context.destination);
            } catch (e) {
                // Ignore if not connected
            }
        }
    }, []);

    const toggleReverb = useCallback((enable: boolean) => {
        const context = getAudioContext();
        if (enable) {
            if (!effectNodesRef.current.reverb) {
                const convolver = context.createConvolver();
                convolver.buffer = generateImpulseResponse(context);
                effectNodesRef.current.reverb = convolver;
            }
            if (!activeEffectsRef.current.includes(effectNodesRef.current.reverb)) {
                 activeEffectsRef.current.push(effectNodesRef.current.reverb);
            }
        } else {
            const reverbNode = effectNodesRef.current.reverb;
            if (reverbNode) {
                activeEffectsRef.current = activeEffectsRef.current.filter(node => node !== reverbNode);
            }
        }
        wireGraph();
    }, [wireGraph]);

    const toggleEcho = useCallback((enable: boolean) => {
        const context = getAudioContext();
        if (enable) {
            if (!effectNodesRef.current.echoDelay) {
                const delay = context.createDelay(0.5);
                delay.delayTime.value = 0.5;
                const feedback = context.createGain();
                feedback.gain.value = 0.4;
                delay.connect(feedback);
                feedback.connect(delay);
                effectNodesRef.current.echoDelay = delay;
                effectNodesRef.current.echoFeedback = feedback;
            }
            if (!activeEffectsRef.current.includes(effectNodesRef.current.echoDelay)) {
                activeEffectsRef.current.push(effectNodesRef.current.echoDelay);
            }
        } else {
            const echoNode = effectNodesRef.current.echoDelay;
            if (echoNode) {
                activeEffectsRef.current = activeEffectsRef.current.filter(node => node !== echoNode);
            }
        }
        wireGraph();
    }, [wireGraph]);

    const setSmoothing = useCallback((value: number) => {
        if (analyserRef.current) {
            analyserRef.current.smoothingTimeConstant = Math.max(0, Math.min(0.99, value));
        }
    }, []);
    
    const setVolume = useCallback((volume: number) => {
        if (audioElementRef.current) {
            audioElementRef.current.volume = Math.max(0, Math.min(1, volume));
        }
    }, [audioElementRef]);

    const setupAnalyser = useCallback((smoothing: number) => {
        const context = getAudioContext();
        if (!analyserRef.current) {
            const newAnalyser = context.createAnalyser();
            newAnalyser.fftSize = 2048;
            analyserRef.current = newAnalyser;
            setAnalyser(newAnalyser);
        }
        setSmoothing(smoothing);
    }, [setSmoothing]);

    const stopAll = useCallback(() => {
        if (audioElementRef.current) {
            audioElementRef.current.pause();
            audioElementRef.current.removeAttribute('src');
            audioElementRef.current.load();
        }
        if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(track => track.stop());
            micStreamRef.current = null;
        }
        if (sourceNodeRef.current) {
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;
        }
        if (micRecorderRef.current && micRecorderRef.current.state === "recording") {
            micRecorderRef.current.stop();
        }
        micRecorderRef.current = null;
        recordedChunksRef.current = [];
        setIsMicRecording(false);

        Object.values(effectNodesRef.current).forEach(node => node?.disconnect());
        effectNodesRef.current = {};
        activeEffectsRef.current = [];
        
        // Disconnect the analyser from any outputs (like context.destination)
        // but keep the analyser instance alive for reuse.
        if (analyserRef.current) {
            try {
                analyserRef.current.disconnect();
            } catch (e) { /* ignore if already disconnected */ }
        }

        setIsAudioPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setWaveformPeaks([]);
    }, [audioElementRef]);

    const loadAudioFile = useCallback(async (file: File, smoothing: number) => {
        stopAll();
        setupAnalyser(smoothing);
        const context = getAudioContext();
        
        // Generate waveform
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await context.decodeAudioData(arrayBuffer.slice(0)); // slice to create a copy
        const peaks = await generateWaveformPeaks(audioBuffer, 1000); // 1000 points of detail
        setWaveformPeaks(peaks);

        if (audioElementRef.current) {
            const url = URL.createObjectURL(file);
            audioElementRef.current.src = url;

            // Fix: Reuse the MediaElementSourceNode to prevent errors on subsequent loads.
            if (!mediaElementSourceNodeRef.current) {
                 try {
                    mediaElementSourceNodeRef.current = context.createMediaElementSource(audioElementRef.current);
                } catch(e) {
                    console.error("Failed to create media element source. This can happen on hot-reloads or if the audio element is already in use by the context.", e);
                    // If this fails, we cannot proceed with audio processing for the file.
                    return;
                }
            }
            
            sourceNodeRef.current = mediaElementSourceNodeRef.current;
            wireGraph();
            
            audioElementRef.current.onloadedmetadata = () => {
                setDuration(audioElementRef.current?.duration || 0);
            };
        }
    }, [setupAnalyser, stopAll, wireGraph, audioElementRef]);

    const startMicrophone = useCallback(async (smoothing: number) => {
        stopAll();
        setupAnalyser(smoothing);
        const context = getAudioContext();
        if (context.state === 'suspended') {
            await context.resume();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        
        const source = context.createMediaStreamSource(stream);
        sourceNodeRef.current = source;
        wireGraph();
        setIsAudioPlaying(true);
    }, [setupAnalyser, stopAll, wireGraph]);
    
    const startMicRecording = useCallback(async () => {
        if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(track => track.stop());
        }
        if (sourceNodeRef.current && sourceNodeRef.current instanceof MediaStreamAudioSourceNode) {
            sourceNodeRef.current.disconnect();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        
        if (!analyserRef.current) {
            setupAnalyser(0.8);
        }
        
        const context = getAudioContext();
        if (context.state === 'suspended') {
            await context.resume();
        }

        const source = context.createMediaStreamSource(stream);
        sourceNodeRef.current = source;
        wireGraph();
        
        const recorder = new MediaRecorder(stream);
        micRecorderRef.current = recorder;
        recordedChunksRef.current = [];

        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunksRef.current.push(event.data);
            }
        };

        recorder.start();
        setIsAudioPlaying(true); 
        setIsMicRecording(true);
    }, [wireGraph, setupAnalyser]);


    const stopMicRecording = useCallback((): Promise<File> => {
        return new Promise((resolve, reject) => {
            if (!micRecorderRef.current || micRecorderRef.current.state !== "recording") {
                return reject(new Error("Recording not in progress."));
            }

            micRecorderRef.current.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
                const file = new File([blob], `voice-recording-${Date.now()}.webm`, { type: 'audio/webm' });
                
                micStreamRef.current?.getTracks().forEach(track => track.stop());
                micStreamRef.current = null;
                micRecorderRef.current = null;
                recordedChunksRef.current = [];
                
                if (sourceNodeRef.current && sourceNodeRef.current instanceof MediaStreamAudioSourceNode) {
                    sourceNodeRef.current.disconnect();
                    sourceNodeRef.current = null;
                }
                
                setIsAudioPlaying(false);
                resolve(file);
            };

            micRecorderRef.current.stop();
            setIsMicRecording(false);
        });
    }, []);


    const playAudio = useCallback(async (fromStart = false) => {
        const audioEl = audioElementRef.current;
        if (audioEl) {
            if (fromStart) {
                audioEl.currentTime = 0;
            }
            try {
                if (getAudioContext().state === 'suspended') {
                  await getAudioContext().resume();
                }
                await audioEl.play();
            } catch (err) {
                console.error("Error playing audio:", err);
            }
        }
    }, [audioElementRef]);

    const pauseAudio = useCallback(() => {
        if (audioElementRef.current) {
            audioElementRef.current.pause();
        }
    }, [audioElementRef]);
    
    const seek = useCallback((time: number) => {
        if (audioElementRef.current) {
            audioElementRef.current.currentTime = time;
            setCurrentTime(time);
        }
    }, [audioElementRef]);

    useEffect(() => {
        const audioEl = audioElementRef.current;
        if (!audioEl) return;

        const updateProgress = () => {
            setCurrentTime(audioEl.currentTime);
            if (!audioEl.paused) {
                animationFrameRef.current = requestAnimationFrame(updateProgress);
            }
        };

        const handlePlay = () => {
            setIsAudioPlaying(true);
            animationFrameRef.current = requestAnimationFrame(updateProgress);
        };
        const handlePause = () => {
             setIsAudioPlaying(false);
             cancelAnimationFrame(animationFrameRef.current);
        };
        const handleEnded = () => {
            setIsAudioPlaying(false);
            setCurrentTime(duration);
            cancelAnimationFrame(animationFrameRef.current);
        };

        audioEl.addEventListener('play', handlePlay);
        audioEl.addEventListener('pause', handlePause);
        audioEl.addEventListener('ended', handleEnded);

        return () => {
            audioEl.removeEventListener('play', handlePlay);
            audioEl.removeEventListener('pause', handlePause);
            audioEl.removeEventListener('ended', handleEnded);
            cancelAnimationFrame(animationFrameRef.current);
        };
    }, [audioElementRef, duration]);

    return {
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
        isMicRecording,
        startMicRecording,
        stopMicRecording,
    };
};
