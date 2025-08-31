import { getDrawColor } from './colorUtils';
import type { VisualizerSettings, Theme, AudioSource } from '../types';

// A cache for the last valid audio data array to "freeze" the visualizer when paused.
let lastValidDataArray: Uint8Array | null = null;
let lastBufferLength: number | null = null;

const drawBars = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const calculatedBarWidth = (canvas.width / bufferLen) * settings.barWidth;
    let x = 0;
    for (let i = 0; i < bufferLen; i++) {
        const barHeight = (data[i] / 255) * canvas.height * 1.5;
        ctx.fillStyle = getDrawColor(settings.colorConfig, data[i], i, bufferLen);
        ctx.fillRect(x, canvas.height - barHeight, calculatedBarWidth, barHeight);
        x += calculatedBarWidth + 1;
    }
};

const drawBarsReflected = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.7);
    const barW = (canvas.width / relevantLength) * settings.barWidth;
    const centerY = canvas.height / 2;
    let x = 0;
    for (let i = 0; i < relevantLength; i++) {
        const barH = (data[i] / 255) * centerY * 1.5;
        ctx.fillStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
        ctx.fillRect(x, centerY - barH, barW, barH);
        ctx.fillRect(x, centerY, barW, barH);
        x += barW + 1;
    }
};

const drawWave = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.7);
    ctx.lineWidth = settings.barWidth / 2.5 + 1;
    ctx.strokeStyle = getDrawColor(settings.colorConfig, 128, 0, 1);
    ctx.beginPath();
    const sliceWidth = canvas.width * 1.0 / relevantLength;
    let x = 0;
    for (let i = 0; i < relevantLength; i++) {
        const v = data[i] / 255.0;
        const y = canvas.height - (v * canvas.height);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.stroke();
};

const drawCircle = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.5);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.3;
    const maxBarLength = Math.min(centerX, centerY) * 0.6;
    for (let i = 0; i < relevantLength; i++) {
        const barHeight = (data[i] / 255) * maxBarLength;
        const angle = (i / relevantLength) * 2 * Math.PI;
        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + barHeight);
        const y2 = centerY + Math.sin(angle) * (radius + barHeight);
        ctx.strokeStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
        ctx.lineWidth = settings.barWidth;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
};

const drawSunburst = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.5);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const maxRadius = Math.min(centerX, centerY);
    for (let i = 0; i < relevantLength; i++) {
        const value = data[i] / 255;
        const radius = value * maxRadius;
        const angle = (i / (relevantLength / (settings.barWidth / 1.5))) * Math.PI * 2;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        ctx.strokeStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
};

const drawFlower = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.3);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const petals = 12;
    const maxRadius = Math.min(centerX, centerY) * 0.9;
    ctx.lineWidth = settings.barWidth;
    for (let i = 0; i < relevantLength; i++) {
        const value = data[i] / 255;
        const radius = value * maxRadius * 1.5;
        const angle = (i / (relevantLength / petals)) * Math.PI * 2;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        ctx.strokeStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
};

const drawRing = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.6);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const maxRadius = Math.min(centerX, centerY) * 0.9;
    const baseRadius = maxRadius * 0.2;
    for (let i = 0; i < relevantLength; i++) {
        const value = data[i] / 255;
        if (value > 0.1) {
            const radius = baseRadius + (value * (maxRadius - baseRadius));
            ctx.strokeStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
            ctx.lineWidth = (value * (settings.barWidth / 2)) + 0.5;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }
};

const drawWaveformLine = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    ctx.lineWidth = settings.barWidth / 2.5 + 1;
    ctx.strokeStyle = getDrawColor(settings.colorConfig, 128, 0, 1);
    ctx.beginPath();
    const sliceWidth = canvas.width * 1.0 / bufferLen;
    let x = 0;
    for (let i = 0; i < bufferLen; i++) {
        const v = data[i] / 128.0;
        const y = v * canvas.height / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
    }
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
};

const drawSpiral = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.7);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const maxRadius = Math.min(centerX, centerY) * 0.9;
    const rotations = 4;

    ctx.beginPath();
    for (let i = 0; i < relevantLength; i++) {
        const value = data[i] / 255.0;
        const angle = (i / relevantLength) * Math.PI * 2 * rotations;
        const radius = (i / relevantLength) * maxRadius + value * 20 * (settings.barWidth / 5);
        
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = getDrawColor(settings.colorConfig, 150, 0, 1);
    ctx.lineWidth = settings.barWidth / 2;
    ctx.stroke();
};

const drawVortex = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.4);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const arms = 6;
    const maxRadius = Math.min(centerX, centerY);

    for (let i = 0; i < relevantLength; i++) {
        const value = data[i] / 255.0;
        if (value < 0.1) continue;

        const angle = (i / (relevantLength / arms)) * Math.PI * 2 + (value * 0.5);
        const radius = value * maxRadius * 0.9;
        
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        const particleRadius = value * (settings.barWidth);
        ctx.beginPath();
        ctx.arc(x, y, particleRadius, 0, Math.PI * 2);
        ctx.fillStyle = getDrawColor(settings.colorConfig, data[i], i, relevantLength);
        ctx.fill();
    }
};

const drawPlexus = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const relevantLength = Math.floor(bufferLen * 0.4);
    const particles: { x: number, y: number, value: number }[] = [];
    const particleCount = 64;

    for (let i = 0; i < particleCount; i++) {
        const index = Math.floor(Math.pow(i / particleCount, 2) * relevantLength);
        const value = data[index] / 255;
        if (value < 0.1) continue;

        const angle = (i / particleCount) * Math.PI * 4;
        const radius = (canvas.width * 0.1) + (value * canvas.width * 0.35);
        
        particles.push({
            x: canvas.width / 2 + Math.cos(angle) * radius,
            y: canvas.height / 2 + Math.sin(angle) * radius,
            value: value,
        });
    }

    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const connectDistance = canvas.width / 8;

            if (distance < connectDistance) {
                const opacity = 1 - (distance / connectDistance);
                ctx.strokeStyle = getDrawColor(settings.colorConfig, (particles[i].value * 255 + particles[j].value * 255) / 2, i, particles.length);
                ctx.globalAlpha = settings.opacity * opacity * 0.5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    
    ctx.globalAlpha = settings.opacity;
    for (const particle of particles) {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.value * (settings.barWidth / 2) + 1, 0, Math.PI * 2);
        ctx.fillStyle = getDrawColor(settings.colorConfig, particle.value * 255, 0, 1);
        ctx.fill();
    }
};

const drawTunnel = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const numRings = 32;
    const bassAvg = (data[0] + data[1] + data[2]) / 3 / 255;
    
    ctx.lineWidth = settings.barWidth / 2;
    
    for (let i = numRings; i > 0; i--) {
        const progress = i / numRings;
        const perspectiveRadius = Math.pow(progress, 2) * canvas.width * 0.5;
        const dataIndex = Math.floor(progress * (bufferLen * 0.5));
        const value = data[dataIndex] / 255;
        const finalRadius = perspectiveRadius * (0.8 + value * 0.4 + bassAvg * 0.2);
        
        if (finalRadius < 2) continue;

        ctx.strokeStyle = getDrawColor(settings.colorConfig, data[dataIndex], i, numRings);
        ctx.globalAlpha = settings.opacity * (1 - progress) * 1.5;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, finalRadius, 0, Math.PI * 2);
        ctx.stroke();
    }
};

// State for the Dynamic Orb visualizer to allow for smooth animation
let orbWaveState = {
    swell: 0, // Governed by bass
    sway: 0,  // Governed by mids
};

const drawDynamicOrb = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => {
    // 1. Position & Dimensions
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.8;
    const outerLineWidth = settings.barWidth * 2 + 5; 

    // 2. Analyze Audio Data
    const bassAvg = (data.slice(0, 8).reduce((s, v) => s + v, 0) / 8) / 255;
    const midAvg = (data.slice(8, 32).reduce((s, v) => s + v, 0) / 24) / 255;

    // 3. Smoothly animate state (more reactive)
    const easing = 0.25; 
    orbWaveState.swell += (bassAvg - orbWaveState.swell) * easing;
    orbWaveState.sway += (midAvg - orbWaveState.sway) * easing;

    const orbColor = getDrawColor(settings.colorConfig, 128, 0, 1);

    // Save context state
    ctx.save();
    
    // Set up rotation around the center
    ctx.translate(centerX, centerY);
    ctx.rotate(45 * Math.PI / 180); // Rotate to 45 degrees
    ctx.translate(-centerX, -centerY);

    // 4. Draw the full, filled circle which will be carved from
    ctx.fillStyle = orbColor;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // 5. Use 'destination-out' to carve out the wave shape
    ctx.globalCompositeOperation = 'destination-out';
    
    ctx.beginPath();
    const waveHeight = radius * 2.2 * orbWaveState.swell;
    const waveSway = (orbWaveState.sway - 0.5) * radius * 0.8;

    // This path defines the "air" part that carves from the full circle.
    // Start from the top-left of the circle's bounding box
    const startX = centerX - radius - 5;
    const startY = centerY - radius - 5;
    ctx.moveTo(startX, startY); 
    
    // Curve to a point influenced by audio, then to the end point
    const controlX = centerX + waveSway;
    const controlY = centerY - waveHeight;
    const endX = centerX + radius + 5;
    const endY = startY;
    
    ctx.quadraticCurveTo(controlX, controlY, endX, endY);
    
    // Complete the shape to be carved out by drawing lines around the top part of the canvas
    ctx.lineTo(endX, startY - canvas.height);
    ctx.lineTo(startX, startY - canvas.height);
    ctx.closePath();
    ctx.fill();

    // 6. Reset composite operation
    ctx.globalCompositeOperation = 'source-over';

    // 7. Draw the thick outer border on top of everything
    ctx.strokeStyle = orbColor;
    ctx.lineWidth = outerLineWidth;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - outerLineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();

    // Restore the context to remove rotation
    ctx.restore();
};

const drawIdleText = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, theme: Theme) => {
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const primaryTextSize = Math.max(24, Math.min(canvas.width / 18, 48));
    ctx.font = `700 ${primaryTextSize}px Inter, sans-serif`;
    ctx.fillStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.85)';
    ctx.fillText('Drag & Drop Your Audio File', canvas.width / 2, canvas.height / 2 - primaryTextSize * 0.7);

    const secondaryTextSize = Math.max(14, Math.min(canvas.width / 35, 18));
    ctx.font = `400 ${secondaryTextSize}px Inter, sans-serif`;
    ctx.fillStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';
    ctx.fillText('or use the upload/record buttons to start', canvas.width / 2, canvas.height / 2 + primaryTextSize * 0.4);
};

export const drawFrame = (
    ctx: CanvasRenderingContext2D, 
    canvas: HTMLCanvasElement, 
    analyser: AnalyserNode | null,
    settings: VisualizerSettings,
    isAudioPlaying: boolean,
    displayTheme: Theme,
    bgImage: HTMLImageElement | null,
    isIdle: boolean,
    sourceType: AudioSource,
    watermarkText?: string
) => {
    // 1. Draw Background
    ctx.save();
    if (bgImage) {
        const canvasAspect = canvas.width / canvas.height;
        const imgAspect = bgImage.width / bgImage.height;
        let sx = 0, sy = 0, sWidth = bgImage.width, sHeight = bgImage.height;

        if (canvasAspect > imgAspect) {
            sHeight = bgImage.width / canvasAspect;
            sy = (bgImage.height - sHeight) / 2;
        } else {
            sWidth = bgImage.height * canvasAspect;
            sx = (bgImage.width - sWidth) / 2;
        }
        ctx.drawImage(bgImage, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);
    } else {
         ctx.fillStyle = settings.backgroundColor || (displayTheme === 'dark' ? '#000000' : '#FFFFFF');
         ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (isIdle || !analyser) {
        drawIdleText(ctx, canvas, displayTheme);
        // Reset state when idle
        orbWaveState.swell = 0;
        orbWaveState.sway = 0;
        lastValidDataArray = null; // Clear cache
        lastBufferLength = null;
        ctx.restore();
        return;
    }

    // 2. Get Audio Data
    const isWaveform = settings.visualizerType === 'waveform_line';
    analyser.fftSize = 2048;
    
    const bufferLength = isWaveform ? analyser.fftSize : analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    if (isAudioPlaying || sourceType === 'mic') { // Get new data if playing or mic is active
        if (isWaveform) {
            analyser.getByteTimeDomainData(dataArray);
        } else {
            analyser.getByteFrequencyData(dataArray);
        }
        // Cache the new data
        lastValidDataArray = new Uint8Array(dataArray);
        lastBufferLength = bufferLength;
    } else if (lastValidDataArray && lastBufferLength === bufferLength) {
        // Use cached data when paused, but only if buffer length matches
        dataArray.set(lastValidDataArray);
    } // Otherwise, dataArray remains zeroed for a "calm" state when paused
    
    // 3. Set Global Drawing Styles
    ctx.globalAlpha = settings.opacity;
    if (settings.glow > 0) {
        ctx.shadowBlur = settings.glow;
    } else {
        ctx.shadowBlur = 0;
    }
    ctx.shadowColor = getDrawColor(settings.colorConfig, 128, 0, 1);
    
    // 4. Call appropriate drawing function
    const drawCall = (drawFn: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: Uint8Array, bufferLen: number, settings: VisualizerSettings) => void) => {
        ctx.beginPath();
        drawFn(ctx, canvas, dataArray, bufferLength, settings);
    }

    switch (settings.visualizerType) {
        case 'bars_reflected': drawCall(drawBarsReflected); break;
        case 'wave': drawCall(drawWave); break;
        case 'circle': drawCall(drawCircle); break;
        case 'sunburst': drawCall(drawSunburst); break;
        case 'waveform_line': drawCall(drawWaveformLine); break;
        case 'flower': drawCall(drawFlower); break;
        case 'ring': drawCall(drawRing); break;
        case 'spiral': drawCall(drawSpiral); break;
        case 'vortex': drawCall(drawVortex); break;
        case 'plexus': drawCall(drawPlexus); break;
        case 'tunnel': drawCall(drawTunnel); break;
        case 'dynamic_orb': drawCall(drawDynamicOrb); break;
        case 'bars':
        default: drawCall(drawBars); break;
    }

    ctx.restore();
    
    // 5. Draw Watermark (on top of everything)
    if (watermarkText) {
        ctx.font = `${canvas.width * 0.015}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(watermarkText, canvas.width - (canvas.width * 0.015), canvas.height - (canvas.width * 0.015));
    }
};