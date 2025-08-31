// --- HSVA/RGBA/HEX Color Conversion Utilities ---

interface RGBA { r: number; g: number; b: number; a: number; }
interface HSVA { h: number; s: number; v: number; a: number; }

export const hsvaToRgba = ({ h, s, v, a }: HSVA): RGBA => {
    s /= 100;
    v /= 100;
    const i = Math.floor(h / 60);
    const f = h / 60 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    let r = 0, g = 0, b = 0;
    switch (i % 6) {
        case 0: r = v; g = t; b = p; break;
        case 1: r = q; g = v; b = p; break;
        case 2: r = p; g = v; b = t; break;
        case 3: r = p; g = q; b = v; break;
        case 4: r = t; g = p; b = v; break;
        case 5: r = v; g = p; b = q; break;
    }

    return { r: r * 255, g: g * 255, b: b * 255, a };
};

export const rgbaToHsva = ({ r, g, b, a }: RGBA): HSVA => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    const v = max;
    const d = max - min;
    const s = max === 0 ? 0 : d / max;

    if (max !== min) {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return { h: h * 360, s: s * 100, v: v * 100, a };
};

const formatHex = (val: number): string => {
    return val.toString(16).padStart(2, '0');
}

export const hsvaToHex = (hsva: HSVA): string => {
    const { r, g, b } = hsvaToRgba(hsva);
    return `#${formatHex(Math.round(r))}${formatHex(Math.round(g))}${formatHex(Math.round(b))}`;
};

export const hexToRgba = (hex: string): RGBA => {
    hex = hex.startsWith("#") ? hex.slice(1) : hex;

    if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
    }

    const r = parseInt(hex.substring(0, 2), 16) || 0;
    const g = parseInt(hex.substring(2, 4), 16) || 0;
    const b = parseInt(hex.substring(4, 6), 16) || 0;
    const a = (parseInt(hex.substring(6, 8), 16) || 255) / 255;

    return { r, g, b, a };
};

export const hexToHsva = (hex: string): HSVA => {
    const rgba = hexToRgba(hex);
    return rgbaToHsva(rgba);
};
