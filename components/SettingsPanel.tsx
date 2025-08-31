import React, { useState, useRef } from 'react';
import type { VisualizerSettings, VisualizerType, ColorConfig, VisualizerThemeName, Theme, ExportPreset } from '../types';
import { ColorPicker } from './ColorPicker';
import { PaletteIcon, TrashIcon, UploadIcon } from './Icons';

interface SettingsPanelProps {
    settings: VisualizerSettings;
    onSettingsChange: (settings: VisualizerSettings) => void;
    onBgImageChange: (file: File | null) => void;
    theme: Theme;
}

const Label: React.FC<{ htmlFor?: string, children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-2">{children}</label>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className={`w-full bg-accent-light dark:bg-accent-dark border border-transparent text-text-primary-light dark:text-text-primary-dark rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary disabled:opacity-50 disabled:cursor-not-allowed appearance-none ${props.className}`} />
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} type="range" className={`w-full h-2 bg-transparent rounded-lg appearance-none cursor-pointer ${props.className}`} />
);

const ColorModeButton: React.FC<{ active: boolean, onClick: () => void, children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`w-full py-2 rounded-md text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:ring-offset-2 focus:ring-offset-surface-light dark:focus:ring-offset-surface-dark ${
        active
          ? 'bg-surface-light dark:bg-surface-dark text-text-primary-light dark:text-text-primary-dark shadow-sm'
          : 'text-text-secondary-light dark:text-text-secondary-dark hover:bg-white/50 dark:hover:bg-white/10'
      }`}
    >
      {children}
    </button>
);


export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange, onBgImageChange, theme }) => {
    const [activePicker, setActivePicker] = useState<string | null>(null);
    const bgImageInputRef = useRef<HTMLInputElement>(null);

    const visualizerTypes: { value: VisualizerType; label: string }[] = [
        { value: 'bars', label: 'Bars' },
        { value: 'bars_reflected', label: 'Reflected Bars' },
        { value: 'wave', label: 'Wave' },
        { value: 'circle', label: 'Circle' },
        { value: 'sunburst', label: 'Sunburst' },
        { value: 'waveform_line', label: 'Waveform' },
        { value: 'flower', label: 'Flower' },
        { value: 'ring', label: 'Ring' },
        { value: 'spiral', label: 'Spiral' },
        { value: 'vortex', label: 'Vortex' },
        { value: 'plexus', label: 'Plexus' },
        { value: 'tunnel', label: 'Tunnel' },
        { value: 'dynamic_orb', label: 'Dynamic Orb' },
    ];
    const themeNames: VisualizerThemeName[] = ['rainbow', 'ocean', 'fire', 'grayscale', 'aurora', 'synthwave', 'forest', 'ice'];

    const handleSettingChange = <K extends keyof VisualizerSettings>(field: K, value: VisualizerSettings[K]) => {
        onSettingsChange({ ...settings, [field]: value });
    };

    const handleColorConfigChange = (newConfig: ColorConfig) => {
        handleSettingChange('colorConfig', newConfig);
    };
    
    const handleResetBackgroundColor = () => {
        const defaultBg = theme === 'dark' ? '#000000' : '#FFFFFF';
        handleSettingChange('backgroundColor', defaultBg);
    };

    const handleColorConfigTypeChange = (type: ColorConfig['type']) => {
        if (type === settings.colorConfig.type) return;
        switch (type) {
            case 'gradient':
                handleColorConfigChange({ type: 'gradient', colors: ['#ff007f', '#007fff'] });
                break;
            case 'single':
                handleColorConfigChange({ type: 'single', color: '#1DB954' });
                break;
            case 'theme':
            default:
                handleColorConfigChange({ type: 'theme', name: 'rainbow' });
                break;
        }
    };
    
    const handleBgImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            onBgImageChange(event.target.files[0]);
        }
        event.target.value = ''; // Reset input
    };
    
    const handlePresetChange = (preset: ExportPreset) => {
        handleSettingChange('preset', preset);
    };
    
     const handleCustomDimChange = (axis: 'width' | 'height', value: number) => {
        onSettingsChange({
            ...settings,
            preset: 'custom',
            [axis]: value > 0 ? value : 1,
        });
    };

    const renderPicker = (pickerId: string, color: string, onChange: (newColor: string) => void) => {
       if (activePicker !== pickerId) return null;
       return (
         <div className="absolute z-10 top-full mt-2 right-0">
           <ColorPicker
             color={color}
             onChange={onChange}
             onClose={() => setActivePicker(null)}
           />
         </div>
       );
    }

    return (
        <div className="space-y-8">
            <div>
                <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark mb-4 text-lg">Visualizer Settings</h3>
                <div className="space-y-5">
                     <div>
                        <Label htmlFor="aspect-ratio-select">Aspect Ratio</Label>
                        <Select id="aspect-ratio-select" value={settings.preset} onChange={(e) => handlePresetChange(e.target.value as ExportPreset)}>
                            <option value="16:9">Landscape (16:9)</option>
                            <option value="9:16">Portrait (9:16)</option>
                            <option value="1:1">Square (1:1)</option>
                            <option value="custom">Custom</option>
                        </Select>
                    </div>
                     {settings.preset === 'custom' && (
                        <div className="flex items-center gap-3">
                            <div>
                                <Label htmlFor="preview-width">Width</Label>
                                <input type="number" id="preview-width" value={settings.width} onChange={(e) => handleCustomDimChange('width', parseInt(e.target.value, 10) || 1)} className="w-full bg-accent-light dark:bg-accent-dark text-text-primary-light dark:text-text-primary-dark rounded-lg py-2.5 px-3 text-sm border border-transparent focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"/>
                            </div>
                            <span className="pt-7 text-text-secondary-light dark:text-text-secondary-dark">x</span>
                            <div>
                                <Label htmlFor="preview-height">Height</Label>
                                <input type="number" id="preview-height" value={settings.height} onChange={(e) => handleCustomDimChange('height', parseInt(e.target.value, 10) || 1)} className="w-full bg-accent-light dark:bg-accent-dark text-text-primary-light dark:text-text-primary-dark rounded-lg py-2.5 px-3 text-sm border border-transparent focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"/>
                            </div>
                        </div>
                    )}
                    <div>
                        <Label htmlFor="visualizer-type-select">Style</Label>
                        <Select
                            id="visualizer-type-select"
                            value={settings.visualizerType}
                            onChange={(e) => handleSettingChange('visualizerType', e.target.value as VisualizerType)}
                        >
                            {visualizerTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </Select>
                    </div>

                    {/* Color Controls */}
                    <div className="p-3 bg-accent-light/50 dark:bg-accent-dark/50 rounded-xl space-y-4">
                        <Label>Color Mode</Label>
                        <div className="flex w-full rounded-lg bg-accent-light dark:bg-accent-dark p-1">
                            <ColorModeButton active={settings.colorConfig.type === 'theme'} onClick={() => handleColorConfigTypeChange('theme')}>Theme</ColorModeButton>
                            <ColorModeButton active={settings.colorConfig.type === 'gradient'} onClick={() => handleColorConfigTypeChange('gradient')}>Gradient</ColorModeButton>
                            <ColorModeButton active={settings.colorConfig.type === 'single'} onClick={() => handleColorConfigTypeChange('single')}>Single</ColorModeButton>
                        </div>

                        {settings.colorConfig.type === 'theme' && (
                            <Select value={settings.colorConfig.name} onChange={e => handleColorConfigChange({ type: 'theme', name: e.target.value as VisualizerThemeName })}>
                                {themeNames.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                            </Select>
                        )}
                        {settings.colorConfig.type === 'single' && (() => {
                            const singleConfig = settings.colorConfig;
                            return (
                                <div className="relative">
                                    <button onClick={() => setActivePicker('single')} className="w-full h-10 p-1 bg-surface-light dark:bg-surface-dark border border-accent-light dark:border-accent-dark rounded-lg cursor-pointer hover:border-brand-primary/50 transition-colors">
                                        <div className="w-full h-full rounded" style={{ backgroundColor: singleConfig.color }} />
                                    </button>
                                    {renderPicker('single', singleConfig.color, (newColor) => handleColorConfigChange({ type: 'single', color: newColor }))}
                                </div>
                            );
                        })()}
                        {settings.colorConfig.type === 'gradient' && (() => {
                            const gradientConfig = settings.colorConfig;
                            return (
                                <div className="flex gap-3">
                                    <div className="relative w-full">
                                        <button onClick={() => setActivePicker('gradient1')} className="w-full h-10 p-1 bg-surface-light dark:bg-surface-dark border border-accent-light dark:border-accent-dark rounded-lg cursor-pointer hover:border-brand-primary/50 transition-colors">
                                            <div className="w-full h-full rounded" style={{ backgroundColor: gradientConfig.colors[0] }} />
                                        </button>
                                        {renderPicker('gradient1', gradientConfig.colors[0], (newColor) => handleColorConfigChange({ type: 'gradient', colors: [newColor, gradientConfig.colors[1]] }))}
                                    </div>
                                     <div className="relative w-full">
                                        <button onClick={() => setActivePicker('gradient2')} className="w-full h-10 p-1 bg-surface-light dark:bg-surface-dark border border-accent-light dark:border-accent-dark rounded-lg cursor-pointer hover:border-brand-primary/50 transition-colors">
                                            <div className="w-full h-full rounded" style={{ backgroundColor: gradientConfig.colors[1] }} />
                                        </button>
                                        {renderPicker('gradient2', gradientConfig.colors[1], (newColor) => handleColorConfigChange({ type: 'gradient', colors: [gradientConfig.colors[0], newColor] }))}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                     <div className="relative">
                        <div className="flex justify-between items-center mb-2">
                            <Label>Canvas Background</Label>
                            <button onClick={handleResetBackgroundColor} className="text-xs text-brand-primary hover:underline font-medium">Reset Color</button>
                        </div>
                        <input type="file" ref={bgImageInputRef} accept="image/*" onChange={handleBgImageSelect} className="hidden" />

                        <div className="relative group w-full h-20 rounded-xl overflow-hidden border-2 border-accent-light dark:border-accent-dark transition-all">
                            {settings.backgroundImage ? (
                                <img src={settings.backgroundImage} className="w-full h-full object-cover" alt="Background preview" />
                            ) : (
                                <div className="w-full h-full" style={{ backgroundColor: settings.backgroundColor }} />
                            )}
                            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                                <button onClick={() => setActivePicker('background')} className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors" title="Change Color">
                                    <PaletteIcon />
                                </button>
                                <button onClick={() => bgImageInputRef.current?.click()} className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors" title="Upload Image">
                                    <UploadIcon className="w-5 h-5"/>
                                </button>
                                {settings.backgroundImage && (
                                    <button onClick={() => onBgImageChange(null)} className="p-3 rounded-full bg-red-500/50 hover:bg-red-500/70 text-white transition-colors" title="Remove Image">
                                        <TrashIcon />
                                    </button>
                                )}
                            </div>
                        </div>
                        {renderPicker('background', settings.backgroundColor, (newColor) => handleSettingChange('backgroundColor', newColor))}
                    </div>


                    {/* Sliders */}
                    <div>
                        <Label htmlFor="opacity-slider">Opacity ({Math.round(settings.opacity * 100)}%)</Label>
                        <Input id="opacity-slider" min="0" max="1" step="0.01" value={settings.opacity} onChange={(e) => handleSettingChange('opacity', parseFloat(e.target.value))} />
                    </div>
                     <div>
                        <Label htmlFor="glow-slider">Glow ({settings.glow})</Label>
                        <Input id="glow-slider" min="0" max="30" step="1" value={settings.glow} onChange={(e) => handleSettingChange('glow', parseInt(e.target.value, 10))} />
                    </div>
                     <div>
                        <Label htmlFor="smoothing-slider">Smoothing ({settings.smoothing.toFixed(2)})</Label>
                        <Input id="smoothing-slider" min="0" max="0.99" step="0.01" value={settings.smoothing} onChange={(e) => handleSettingChange('smoothing', parseFloat(e.target.value))} />
                    </div>
                    <div>
                        <Label htmlFor="bar-width-slider">Detail ({settings.barWidth.toFixed(1)})</Label>
                        <Input id="bar-width-slider" min="0.5" max="10" step="0.1" value={settings.barWidth} onChange={(e) => handleSettingChange('barWidth', parseFloat(e.target.value))} />
                    </div>
                </div>
            </div>
        </div>
    );
};