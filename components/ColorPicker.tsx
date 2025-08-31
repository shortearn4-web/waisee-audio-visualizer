import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { hexToHsva, hsvaToHex } from '../utils/colorConversion';

interface HSVA { h: number; s: number; v: number; a: number; }

// --- Sub-components for Sliders and Saturation ---

const Saturation = ({ hsva, onChange }: { hsva: HSVA, onChange: (newColor: { s: number, v: number }) => void }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const handleMove = useCallback((e: React.MouseEvent | MouseEvent) => {
        if (!containerRef.current) return;
        const { width, height, left, top } = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - left, width));
        const y = Math.max(0, Math.min(e.clientY - top, height));
        onChange({ s: (x / width) * 100, v: 100 - (y / height) * 100 });
    }, [onChange]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        handleMove(e);
        const onMouseMove = (moveE: MouseEvent) => handleMove(moveE);
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }, [handleMove]);

    return (
        <div
            ref={containerRef}
            className="w-full h-40 relative rounded-lg cursor-crosshair"
            style={{ backgroundColor: `hsl(${hsva.h}, 100%, 50%)` }}
            onMouseDown={handleMouseDown}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent rounded-lg" />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent rounded-lg" />
            <div
                className="absolute w-5 h-5 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: `${hsva.s}%`, top: `${100 - hsva.v}%` }}
            />
        </div>
    );
};

const Hue = ({ hue, onChange }: { hue: number, onChange: (newHue: { h: number }) => void }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const handleMove = useCallback((e: React.MouseEvent | MouseEvent) => {
        if (!containerRef.current) return;
        const { width, left } = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - left, width));
        onChange({ h: Math.round((x / width) * 360) });
    }, [onChange]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        handleMove(e);
        const onMouseMove = (moveE: MouseEvent) => handleMove(moveE);
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }, [handleMove]);

    return (
        <div ref={containerRef} onMouseDown={handleMouseDown} className="relative w-full h-4 rounded-full cursor-pointer" style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)'}}>
            <div
                className="absolute top-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: `${(hue / 360) * 100}%` }}
            />
        </div>
    );
};

const Alpha = ({ hsva, onChange }: { hsva: HSVA, onChange: (newAlpha: { a: number }) => void }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const handleMove = useCallback((e: React.MouseEvent | MouseEvent) => {
        if (!containerRef.current) return;
        const { width, left } = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - left, width));
        onChange({ a: Math.round((x / width) * 100) / 100 });
    }, [onChange]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        handleMove(e);
        const onMouseMove = (moveE: MouseEvent) => handleMove(moveE);
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }, [handleMove]);

    const colorFrom = `hsl(${hsva.h}, ${hsva.s}%, ${hsva.v * 100 / (hsva.v/50+1)}%)`; // A bit of math to make bg darker
    const colorTo = `hsla(${hsva.h}, ${hsva.s}%, ${hsva.v*100/(hsva.v/50+1)}%, 0)`;

    return (
        <div ref={containerRef} onMouseDown={handleMouseDown} className="relative w-full h-4 rounded-full cursor-pointer bg-gray-400" style={{ backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="8" height="8" x="0" y="0" fill="%23fff"/><rect width="8" height="8" x="8" y="8" fill="%23fff"/><rect width="8" height="8" x="8" y="0" fill="%23ccc"/><rect width="8" height="8" x="0" y="8" fill="%23ccc"/></svg>')` }}>
            <div className="absolute inset-0 rounded-full" style={{ background: `linear-gradient(to right, ${colorTo}, ${colorFrom})` }} />
            <div
                className="absolute top-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: `${hsva.a * 100}%` }}
            />
        </div>
    );
};

const HexInput = ({ hex, onHexChange }: { hex: string, onHexChange: (newHex: string) => void }) => {
    const [inputValue, setInputValue] = useState(hex.replace('#', ''));

    useEffect(() => {
        setInputValue(hex.replace('#', ''));
    }, [hex]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ''));
    };

    const handleBlur = () => {
        const validHex = /^([0-9A-F]{3}){1,2}$/i.test(inputValue);
        if (validHex) {
            onHexChange(`#${inputValue}`);
        } else {
            // Revert to original valid hex if input is invalid
            setInputValue(hex.replace('#', ''));
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleBlur();
            e.currentTarget.blur();
        }
    };

    return (
        <div className="flex flex-col flex-1">
            <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark text-center">HEX</label>
            <div className="flex items-center mt-1">
                <span className="font-mono text-sm text-text-secondary-light dark:text-text-secondary-dark">#</span>
                <input
                    value={inputValue}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    className="w-full font-mono text-sm bg-transparent text-text-primary-light dark:text-text-primary-dark focus:outline-none text-center"
                    spellCheck="false"
                    maxLength={6}
                />
            </div>
        </div>
    );
}

// --- Main ColorPicker Component ---

interface ColorPickerProps {
    color: string;
    onChange: (newColor: string) => void;
    onClose: () => void;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange, onClose }) => {
    const [hsva, setHsva] = useState(() => hexToHsva(color));
    const pickerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setHsva(hexToHsva(color));
    }, [color]);

    const handleColorChange = useCallback((newHsva: Partial<HSVA>) => {
        const updatedHsva = { ...hsva, ...newHsva };
        setHsva(updatedHsva);
        onChange(hsvaToHex(updatedHsva));
    }, [hsva, onChange]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    const hexValue = useMemo(() => hsvaToHex(hsva), [hsva]);
    
    const handleHexChange = (newHex: string) => {
        const newHsva = hexToHsva(newHex);
        setHsva(newHsva);
        onChange(hsvaToHex(newHsva));
    }

    return (
        <div ref={pickerRef} className="w-64 p-3 bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-accent-light dark:border-accent-dark space-y-4">
            <Saturation hsva={hsva} onChange={(newVal) => handleColorChange(newVal)} />
            <div className="space-y-4 px-1">
                <Hue hue={hsva.h} onChange={(newVal) => handleColorChange(newVal)} />
                <Alpha hsva={hsva} onChange={(newVal) => handleColorChange(newVal)} />
                <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-lg border border-accent-light dark:border-accent-dark" style={{ backgroundColor: hexValue }} />
                     <div className="flex-1 bg-accent-light dark:bg-accent-dark rounded-lg p-1.5">
                        <HexInput hex={hexValue} onHexChange={handleHexChange} />
                     </div>
                </div>
            </div>
        </div>
    );
};