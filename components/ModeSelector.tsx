import React from 'react';
import { TutorMode } from '@/types';

interface ModeSelectorProps {
    selectedMode: TutorMode;
    onModeChange: (mode: TutorMode) => void;
    onStart: () => void;
}

export default function ModeSelector({
    selectedMode,
    onModeChange,
    onStart
}: ModeSelectorProps) {
    const modes = [
        {
            id: 'beginner' as TutorMode,
            name: '초급 모드',
            icon: '📚',
            color: 'bg-green-500',
            borderColor: 'border-green-500',
            description: '부드러운 가이드',
            features: ['작은 단계', '넉넉한 힌트', '격려 중심']
        },
        {
            id: 'intermediate' as TutorMode,
            name: '중급 모드',
            icon: '🎯',
            color: 'bg-blue-500',
            borderColor: 'border-blue-500',
            description: '균형잡힌 도전',
            features: ['적절한 난이도', '메타인지', '연결 짓기']
        },
        {
            id: 'advanced' as TutorMode,
            name: '고급 모드',
            icon: '⚡',
            color: 'bg-purple-500',
            borderColor: 'border-purple-500',
            description: '강력한 엔클레이브',
            features: ['최소 개입', '비판적 사고', '철학적 질문']
        },
        {
            id: 'educator' as TutorMode,
            name: '교육자 모드',
            icon: '👥',
            color: 'bg-orange-500',
            borderColor: 'border-orange-500',
            description: '협력적 조교',
            features: ['교실 보완', '교사 존중', '학습 보고']
        }
    ];

    return (
        <div className="w-full max-w-6xl mx-auto space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    학습 모드 선택
                </h2>
                <p className="text-gray-600">
                    당신의 수준과 목표에 맞는 모드를 선택하세요
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {modes.map((mode) => {
                    const isSelected = selectedMode === mode.id;
                    return (
                        <button
                            key={mode.id}
                            onClick={() => onModeChange(mode.id)}
                            className={`
                relative p-6 rounded-2xl border-4 transition-all duration-300
                ${isSelected
                                    ? `${mode.borderColor} ${mode.color} bg-opacity-10 scale-105 shadow-xl`
                                    : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                                }
              `}
                        >
                            <div className={`
                w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center text-3xl
                ${isSelected ? mode.color : 'bg-gray-100'}
              `}>
                                {mode.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {mode.name}
                            </h3>
                            <p className="text-sm text-gray-600 mb-4">
                                {mode.description}
                            </p>
                            <ul className="space-y-2">
                                {mode.features.map((feature, idx) => (
                                    <li
                                        key={idx}
                                        className="text-xs text-gray-700 flex items-center gap-2"
                                    >
                                        <div className={`w-1.5 h-1.5 rounded-full ${mode.color}`} />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            {isSelected && (
                                <div className={`
                  absolute top-3 right-3 w-6 h-6 rounded-full 
                  ${mode.color} flex items-center justify-center text-white text-sm
                `}>
                                    ✓
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="flex justify-center">
                <button
                    onClick={onStart}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
                >
                    학습 시작하기 →
                </button>
            </div>
        </div>
    );
}
