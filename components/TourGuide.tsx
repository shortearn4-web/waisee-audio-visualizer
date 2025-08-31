import React, { useState, useEffect, useLayoutEffect, useMemo } from 'react';

interface TourStep {
    ref: React.RefObject<HTMLElement>;
    title: string;
    content: string;
    placement: 'right' | 'left' | 'bottom';
}

interface TourGuideProps {
    onComplete: () => void;
    tourRefs: {
        source: React.RefObject<HTMLElement>;
        visualizer: React.RefObject<HTMLElement>;
        settings: React.RefObject<HTMLElement>;
        export: React.RefObject<HTMLElement>;
    };
}

export const TourGuide: React.FC<TourGuideProps> = ({ onComplete, tourRefs }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [style, setStyle] = useState({});

    const tourSteps: TourStep[] = useMemo(() => [
        {
            ref: tourRefs.source,
            title: '1. Start Here',
            content: 'Begin by uploading an audio file or using your microphone.',
            placement: 'right',
        },
        {
            ref: tourRefs.visualizer,
            title: '2. See the Magic',
            content: 'Your audio comes to life here! You can also drag & drop audio files directly onto this area.',
            placement: 'bottom',
        },
        {
            ref: tourRefs.settings,
            title: '3. Customize Everything',
            content: 'Change the style, colors, background, and effects to create a unique look.',
            placement: 'left',
        },
        {
            ref: tourRefs.export,
            title: '4. Create Your Video',
            content: 'When you\'re ready, open this panel to export your creation.',
            placement: 'right',
        },
    ], [tourRefs.source, tourRefs.visualizer, tourRefs.settings, tourRefs.export]);

    const currentStep = tourSteps[stepIndex];

    useLayoutEffect(() => {
        const updateStyle = () => {
             if (currentStep && currentStep.ref.current) {
                const element = currentStep.ref.current;
                const rect = element.getBoundingClientRect();
                const padding = 12;

                const spotlightStyle = {
                    width: `${rect.width + padding * 2}px`,
                    height: `${rect.height + padding * 2}px`,
                    top: `${rect.top - padding}px`,
                    left: `${rect.left - padding}px`,
                    boxShadow: `0 0 0 9999px rgba(0,0,0,0.7)`,
                    borderRadius: '1.2rem',
                };
                
                let tooltipStyle: React.CSSProperties = {
                    opacity: 1,
                    transform: 'translateY(0)',
                };
                
                const offset = 16;
                
                switch(currentStep.placement) {
                    case 'right':
                        tooltipStyle.top = rect.top;
                        tooltipStyle.left = rect.right + offset;
                        break;
                    case 'left':
                        tooltipStyle.top = rect.top;
                        tooltipStyle.left = rect.left - offset;
                        tooltipStyle.transform = 'translateX(-100%)';
                        break;
                    case 'bottom':
                    default:
                         tooltipStyle.top = rect.bottom + offset;
                         tooltipStyle.left = rect.left;
                         break;
                }

                setStyle({ spotlight: spotlightStyle, tooltip: tooltipStyle });
            }
        }
        updateStyle();
        window.addEventListener('resize', updateStyle);
        return () => window.removeEventListener('resize', updateStyle);
    }, [stepIndex, currentStep]);

    const handleNext = () => {
        if (stepIndex < tourSteps.length - 1) {
            setStepIndex(stepIndex + 1);
        } else {
            onComplete();
        }
    };

    if (!currentStep || !currentStep.ref.current) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50">
            {/* Spotlight element */}
            <div className="absolute transition-all duration-500 ease-in-out pointer-events-none" style={(style as any).spotlight} />
            
            {/* Tooltip */}
            <div 
                className="absolute w-64 p-5 bg-surface-dark rounded-xl shadow-2xl text-white transition-all duration-500 ease-in-out" 
                style={(style as any).tooltip}
            >
                <h3 className="font-bold text-lg mb-2">{currentStep.title}</h3>
                <p className="text-sm text-text-secondary-dark mb-4">{currentStep.content}</p>
                <div className="flex justify-between items-center">
                    <span className="text-xs text-text-secondary-dark">{stepIndex + 1} / {tourSteps.length}</span>
                    <button 
                        onClick={handleNext}
                        className="px-4 py-2 bg-brand-primary hover:bg-brand-secondary text-white font-semibold rounded-lg text-sm transition-colors"
                    >
                        {stepIndex === tourSteps.length - 1 ? 'Done' : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    );
};
