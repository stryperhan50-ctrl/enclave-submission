import React from 'react';
import { Brain, Heart, Target, Zap } from 'lucide-react';
import { TutorMode, VectorMetrics } from '@/types';

interface VectorVisualizationProps {
    vector: VectorMetrics;
    mode: TutorMode;
}

export default function VectorVisualization({ vector, mode }: VectorVisualizationProps) {
    const metrics = [
        {
            icon: Brain,
            label: '인지 부하',
            value: vector.cognitiveLoad,
            color: 'text-red-500',
            bgColor: 'bg-red-500'
        },
        {
            icon: Heart,
            label: '감정 상태',
            value: vector.emotion,
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-500'
        },
        {
            icon: Target,
            label: '이해도',
            value: vector.understanding,
            color: 'text-green-500',
            bgColor: 'bg-green-500'
        },
        {
            icon: Zap,
            label: '참여도',
            value: vector.engagement,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500'
        }
    ];

    return (
        <div className="w-full p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
                🎯 학습 벡터 분석
            </h3>
            <div className="space-y-4">
                {metrics.map((metric, idx) => {
                    const Icon = metric.icon;
                    return (
                        <div key={idx} className="p-3 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-2 mb-2">
                                <Icon className={metric.color} size={20} />
                                <span className="font-semibold text-sm text-gray-900">{metric.label}</span>
                                <span className={`ml-auto text-sm font-bold ${metric.color}`}>
                                    {Math.round(metric.value * 100)}%
                                </span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${metric.bgColor} transition-all duration-700`}
                                    style={{ width: `${metric.value * 100}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
