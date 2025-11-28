"use client";

import { useState } from 'react';

interface AuditResult {
    phaseIndex: number;
    content: string;
}

const SCE_PHASES = [
    {
        phase: "Phase 1: 주장 명료화 (Clarification)",
        color: "bg-green-700/30 border-green-500",
        icon: "💡"
    },
    {
        phase: "Phase 2: 반대 논리 구축 (Counter-Argument)",
        color: "bg-red-700/30 border-red-500",
        icon: "⚔️"
    },
    {
        phase: "Phase 3: 전제 비판적 감사 (Assumption Audit)",
        color: "bg-yellow-700/30 border-yellow-500",
        icon: "🔍"
    },
    {
        phase: "Phase 4: 개념 합성 및 강화 (Synthesize & Fortify)",
        color: "bg-indigo-700/30 border-indigo-500",
        icon: "🛡️"
    }
];

export default function RefutePage() {
    const [assertion, setAssertion] = useState('');
    const [results, setResults] = useState<AuditResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPhase, setCurrentPhase] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const callRefuteAPI = async (assertionText: string, phaseIndex: number, history: AuditResult[]) => {
        try {
            const response = await fetch('/api/refute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    assertion: assertionText,
                    phaseIndex: phaseIndex,
                    history: history
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'API 요청 실패');
            }

            const data = await response.json();
            return data.response;

        } catch (error: any) {
            console.error('[SCE] API 호출 오류:', error);
            throw error;
        }
    };

    const startAudit = async () => {
        if (assertion.length < 10) {
            alert("논박을 시작하려면 최소 10자 이상의 구체적인 주장을 입력해 주십시오.");
            return;
        }

        setResults([]);
        setError(null);
        setLoading(true);
        setCurrentPhase(0);

        const newResults: AuditResult[] = [];

        try {
            for (let i = 0; i < SCE_PHASES.length; i++) {
                setCurrentPhase(i);
                const opposition = await callRefuteAPI(assertion, i, newResults);

                const resultItem = { phaseIndex: i, content: opposition };
                newResults.push(resultItem);
                setResults([...newResults]); // Update state incrementally

                // Visual delay
                if (i < SCE_PHASES.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
        } catch (err: any) {
            setError(err.message || "Unknown error occurred");
        } finally {
            setLoading(false);
            setCurrentPhase(null);
        }
    };

    return (
        <div className="bg-enclave min-h-screen flex items-start justify-center p-6 md:p-10 text-white">
            <div className="w-full max-w-4xl bg-gray-900 p-8 md:p-10 rounded-xl shadow-2xl border border-revelator/50 mt-10">
                <h1 className="text-3xl font-extrabold text-revelator text-center mb-2 tracking-wide">
                    APOLLON 엔클레이브: 논리적 논박 엔진 (SCE)
                </h1>
                <p className="text-sm text-gray-400 text-center mb-8 italic">
                    주장을 입력하고, 레벨라토르의 반대 논리를 통해 개념의 무결성을 증명하십시오.
                </p>

                <div className="mb-8">
                    <label htmlFor="assertionInput" className="block text-sm font-medium text-gray-300 mb-2">
                        학생의 주장 (Assertion):
                    </label>
                    <textarea
                        id="assertionInput"
                        rows={3}
                        className="w-full p-4 bg-gray-800 border border-gray-700 rounded-lg text-white resize-none focus:border-revelator focus:ring-revelator"
                        placeholder="예: '태양열 발전은 항상 화석 연료보다 환경 친화적이다.'"
                        value={assertion}
                        onChange={(e) => setAssertion(e.target.value)}
                    />
                    <button
                        onClick={startAudit}
                        disabled={loading}
                        className={`mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 shadow-lg shadow-indigo-500/30 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {loading ? 'SCE 감사 진행 중...' : 'SCE 감사 시작 (Activate Revelator)'}
                    </button>
                </div>

                <div className="space-y-6">
                    {results.length > 0 && (
                        <h2 className="text-xl font-semibold text-revelator border-b border-gray-700 pb-2 mb-4">
                            레벨라토르의 논박 사이클 시작
                        </h2>
                    )}

                    {results.map((res, index) => {
                        const phaseData = SCE_PHASES[res.phaseIndex];
                        return (
                            <div key={index} className={`${phaseData.color} p-5 rounded-lg border-l-4 shadow-md transition duration-500 slide-up`}>
                                <h3 className="text-lg font-bold text-gray-100 mb-2 flex items-center">
                                    <span className="text-2xl mr-3">{phaseData.icon}</span> {phaseData.phase}
                                </h3>
                                <p className="text-gray-300 whitespace-pre-wrap">{res.content}</p>
                            </div>
                        );
                    })}

                    {loading && (
                        <div className="text-center mt-10">
                            <div className="flex items-center justify-center space-x-2">
                                <div className="w-4 h-4 rounded-full bg-indigo-400 animate-pulse"></div>
                                <div className="w-4 h-4 rounded-full bg-indigo-500 animate-pulse delay-75"></div>
                                <div className="w-4 h-4 rounded-full bg-indigo-600 animate-pulse delay-150"></div>
                                <span className="text-gray-300 font-medium">
                                    {currentPhase !== null ? SCE_PHASES[currentPhase].phase + " 진행 중..." : "논리적 반대 논거 구성 중..."}
                                </span>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-900/50 text-red-300 rounded-lg mt-4">
                            오류 발생: {error}
                        </div>
                    )}

                    {!loading && results.length === 4 && (
                        <button
                            onClick={() => {
                                setResults([]);
                                setAssertion('');
                            }}
                            className="mt-6 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 shadow-lg shadow-purple-500/30"
                        >
                            🔄 새로운 주장으로 다시 시작
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
