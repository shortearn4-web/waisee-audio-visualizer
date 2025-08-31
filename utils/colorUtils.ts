import type { ColorConfig } from '../types';

// Helper to interpolate between two colors in hex format
const lerpColor = (a: string, b: string, amount: number): string => {
    const ah = parseInt(a.replace(/#/g, ''), 16);
    const ar = ah >> 16;
    const ag = (ah >> 8) & 0xff;
    const ab = ah & 0xff;

    const bh = parseInt(b.replace(/#/g, ''), 16);
    const br = bh >> 16;
    const bg = (bh >> 8) & 0xff;
    const bb = bh & 0xff;

    const rr = Math.round(ar + amount * (br - ar));
    const rg = Math.round(ag + amount * (bg - ag));
    const rb = Math.round(ab + amount * (bb - ab));

    return '#' + ((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1);
};


export const getDrawColor = (
    config: ColorConfig,
    value: number, // intensity (0-255)
    index: number, // position in the array
    total: number // total items in the array
): string => {
    const intensity = value / 255;
    const position = total > 1 ? index / (total - 1) : 0;

    switch (config.type) {
        case 'single':
            return config.color;

        case 'gradient':
            return lerpColor(config.colors[0], config.colors[1], position);

        case 'theme':
            let hue: number, saturation: number, lightness: number;
            switch (config.name) {
                case 'ocean':
                    hue = 200 - (intensity * 40);
                    saturation = 85;
                    lightness = intensity * 50 + 25;
                    break;
                case 'fire':
                    hue = (intensity * 60);
                    saturation = 100;
                    lightness = intensity * 50 + 25;
                    break;
                case 'grayscale':
                    hue = 0;
                    saturation = 0;
                    lightness = intensity * 80 + 10;
                    break;
                case 'aurora':
                    hue = 150 + (position * 150); // green/teal to purple/magenta
                    saturation = 70 + intensity * 30;
                    lightness = 30 + intensity * 40;
                    break;
                case 'synthwave':
                    hue = 280 - (position * 100); // magenta to cyan
                    saturation = 100;
                    lightness = 50 + intensity * 25;
                    break;
                case 'forest':
                    hue = 80 + (intensity * 40 - 20); // yellow-green to deep green
                    saturation = 50 + intensity * 30; // earthy, less saturated
                    lightness = 25 + intensity * 35; // darker
                    break;
                case 'ice':
                    hue = 180 + (position * 40); // cyan to blue
                    saturation = 60 + intensity * 40;
                    lightness = 60 + intensity * 30; // brighter
                    break;
                case 'rainbow':
                default:
                    hue = position * 360;
                    saturation = 100;
                    lightness = intensity * 50 + 25;
                    break;
            }
            return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }
};