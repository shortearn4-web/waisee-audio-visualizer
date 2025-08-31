import React, { useRef, useEffect, forwardRef, useImperativeHandle, useState } from 'react';
import { drawFrame } from '../utils/drawingUtils';
import type { VisualizerSettings, Theme, AudioSource } from '../types';

interface VisualizerProps {
    analyser: AnalyserNode | null;
    isAudioPlaying: boolean;
    settings: VisualizerSettings;
    displayTheme: Theme;
    isIdle: boolean;
    sourceType: AudioSource;
}

export const Visualizer = forwardRef<HTMLCanvasElement, VisualizerProps>(({ analyser, isAudioPlaying, settings, displayTheme, isIdle, sourceType }, ref) => {
    const internalCanvasRef = useRef<HTMLCanvasElement>(null);
    useImperativeHandle(ref, () => internalCanvasRef.current as HTMLCanvasElement);
    const animationFrameId = useRef<number>(0);
    const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

    useEffect(() => {
        if (settings.backgroundImage) {
            const img = new Image();
            img.onload = () => setBgImage(img);
            img.src = settings.backgroundImage;
        } else {
            setBgImage(null);
        }
    }, [settings.backgroundImage]);


    useEffect(() => {
        const canvas = internalCanvasRef.current;
        if (!canvas) return; // Allow drawing idle state without analyser

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const draw = () => {
            animationFrameId.current = requestAnimationFrame(draw);
            // Pass analyser only if it exists
            drawFrame(ctx, canvas, analyser, settings, isAudioPlaying, displayTheme, bgImage, isIdle, sourceType);
        };
        
        const resizeCanvas = () => {
            const container = canvas.parentElement;
            if (container) {
                canvas.width = container.clientWidth;
                canvas.height = container.clientHeight;
                // Redraw immediately on resize
                 drawFrame(ctx, canvas, analyser, settings, isAudioPlaying, displayTheme, bgImage, isIdle, sourceType);
            }
        };

        resizeCanvas();
        draw();
        
        window.addEventListener('resize', resizeCanvas);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId.current);
        };
    }, [analyser, isAudioPlaying, settings, displayTheme, bgImage, isIdle, sourceType]);

    return <canvas ref={internalCanvasRef} className="w-full h-full" />;
});
