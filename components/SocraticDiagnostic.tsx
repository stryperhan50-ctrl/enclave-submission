"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, RefreshCcw, Brain, Lightbulb, Zap, BookOpen, Target, MessageCircle } from 'lucide-react';

const SocraticDiagnostic = () => {
    const router = useRouter();
    const [step, setStep] = useState('intro');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [scores, setScores] = useState({
        autonomy: 0,
        curiosity: 0,
        metacognition: 0,
        resilience: 0
    });
    const [answers, setAnswers] = useState<any[]>([]);

    // 엔클레이브 방식으로 재설계된 질문들
    const questions = [
        {
            id: 1,
            category: 'autonomy',
            context: "당신이 수학 문제를 풀다가 완전히 막혔습니다.",
            question: "이 순간, 당신은 무엇이 가장 필요하다고 느끼나요?",
            options: [
                { text: "정답과 풀이 과정이 필요합니다", score: 1, feedback: "결과 중심" },
                { text: "누군가의 설명이 필요합니다", score: 2, feedback: "의존형" },
                { text: "어디서 막혔는지 파악할 시간이 필요합니다", score: 3, feedback: "분석형" },
                { text: "다른 방식으로 접근해볼 힌트가 필요합니다", score: 4, feedback: "탐구형" }
            ]
        },
        {
            id: 2,
            category: 'curiosity',
            context: "선생님이 '1+1=2'인 이유를 증명하라고 합니다.",
            question: "이 질문에 대한 당신의 첫 반응은?",
            options: [
                { text: "당연한 걸 왜 증명해? 시간 낭비 같다", score: 1, feedback: "실용주의" },
                { text: "공식이나 정리를 찾아보면 되지 않나?", score: 2, feedback: "답 찾기형" },
                { text: "흥미롭네. 어떻게 증명하지?", score: 3, feedback: "호기심형" },
                { text: "수의 정의부터 다시 생각해봐야겠다", score: 4, feedback: "근본 탐구형" }
            ]
        },
        {
            id: 3,
            category: 'metacognition',
            context: "친구가 '너는 어떻게 그렇게 빨리 이해해?'라고 물었습니다.",
            question: "당신은 자신의 학습 과정을 설명할 수 있나요?",
            options: [
                { text: "잘 모르겠어. 그냥 이해가 됐어", score: 1, feedback: "무의식형" },
                { text: "열심히 공부했으니까 당연하지", score: 2, feedback: "노력 귀속형" },
                { text: "여러 번 반복해서 패턴을 찾았어", score: 3, feedback: "경험 학습형" },
                { text: "내가 어떤 방식으로 생각하는지 알고 활용했어", score: 4, feedback: "메타인지형" }
            ]
        },
        {
            id: 4,
            category: 'resilience',
            context: "3시간 동안 고민한 문제를 결국 풀지 못했습니다.",
            question: "이 경험이 당신에게 남긴 것은?",
            options: [
                { text: "시간 낭비했다는 좌절감", score: 1, feedback: "결과 집착형" },
                { text: "내가 부족하다는 자책감", score: 2, feedback: "자기비판형" },
                { text: "어디까지 할 수 있는지 알게 됨", score: 3, feedback: "한계 인식형" },
                { text: "새로운 접근법을 배울 기회", score: 4, feedback: "성장 마인드형" }
            ]
        },
        {
            id: 5,
            category: 'autonomy',
            context: "AI가 모든 문제의 답을 즉시 줄 수 있는 시대입니다.",
            question: "그렇다면 '생각하는 능력'은 왜 필요할까요?",
            options: [
                { text: "잘 모르겠다. AI만 잘 쓰면 되지 않나?", score: 1, feedback: "도구 의존형" },
                { text: "시험 때문에 어쩔 수 없이 필요하다", score: 2, feedback: "외적 동기형" },
                { text: "AI가 줄 수 없는 것을 찾기 위해", score: 3, feedback: "차별화 추구형" },
                { text: "질문 자체를 만드는 힘이 진짜 능력이니까", score: 4, feedback: "본질 이해형" }
            ]
        },
        {
            id: 6,
            category: 'curiosity',
            context: "수업 중 선생님의 설명이 이해가 안 됩니다.",
            question: "당신은 어떻게 행동하나요?",
            options: [
                { text: "그냥 넘어간다. 시험에 안 나올 수도", score: 1, feedback: "회피형" },
                { text: "나중에 인터넷 검색해본다", score: 2, feedback: "자가 해결형" },
                { text: "수업 후 선생님께 질문한다", score: 3, feedback: "적극 질문형" },
                { text: "바로 손을 들고 '왜 그런가요?'라고 묻는다", score: 4, feedback: "실시간 탐구형" }
            ]
        },
        {
            id: 7,
            category: 'metacognition',
            context: "같은 유형의 문제를 계속 틀립니다.",
            question: "당신의 학습 전략은?",
            options: [
                { text: "더 많이 풀면 되겠지", score: 1, feedback: "반복형" },
                { text: "다른 문제집으로 바꿔본다", score: 2, feedback: "전환형" },
                { text: "왜 틀리는지 패턴을 분석한다", score: 3, feedback: "분석형" },
                { text: "내 사고 과정의 어디가 잘못됐는지 점검한다", score: 4, feedback: "메타인지형" }
            ]
        },
        {
            id: 8,
            category: 'resilience',
            context: "선생님이 답을 안 알려주고 계속 질문만 합니다.",
            question: "이 상황을 어떻게 받아들이나요?",
            options: [
                { text: "짜증난다. 시간 낭비 같다", score: 1, feedback: "효율 중시형" },
                { text: "불편하지만 어쩔 수 없이 따라간다", score: 2, feedback: "수동 순응형" },
                { text: "점점 답에 가까워지는 느낌이 든다", score: 3, feedback: "과정 인식형" },
                { text: "스스로 발견하는 쾌감이 있다", score: 4, feedback: "능동 탐구형" }
            ]
        }
    ];

    const handleAnswer = (score: number, category: keyof typeof scores, answerText: string) => {
        setScores(prev => ({
            ...prev,
            [category]: prev[category] + score
        }));

        setAnswers(prev => [...prev, {
            question: questions[currentQuestion].question,
            answer: answerText,
            category: category
        }]);

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
        } else {
            setStep('result');
        }
    };

    const calculateResult = () => {
        const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
        const maxScore = questions.length * 4;
        const percentage = (totalScore / maxScore) * 100;

        // 카테고리별 분석
        const categoryAnalysis = {
            autonomy: {
                score: scores.autonomy,
                max: questions.filter(q => q.category === 'autonomy').length * 4,
                label: '자율성',
                icon: <Target className="w-5 h-5" />
            },
            curiosity: {
                score: scores.curiosity,
                max: questions.filter(q => q.category === 'curiosity').length * 4,
                label: '호기심',
                icon: <Lightbulb className="w-5 h-5" />
            },
            metacognition: {
                score: scores.metacognition,
                max: questions.filter(q => q.category === 'metacognition').length * 4,
                label: '메타인지',
                icon: <Brain className="w-5 h-5" />
            },
            resilience: {
                score: scores.resilience,
                max: questions.filter(q => q.category === 'resilience').length * 4,
                label: '회복탄력성',
                icon: <Zap className="w-5 h-5" />
            }
        };

        let level, title, description, recommendation, mode, color, gradient;

        if (percentage < 40) {
            level = "Beginner";
            title = "안내가 필요한 탐험가";
            description = "아직 스스로 생각하는 것이 낯설고 불편할 수 있습니다. 정답을 빠르게 찾는 것에 익숙해져 있어, 과정의 가치를 경험할 기회가 부족했을 수 있어요.";
            recommendation = "작은 질문부터 시작해 성공 경험을 쌓고, 점진적으로 생각하는 즐거움을 발견하세요.";
            mode = "초급 모드 (Guided Discovery)";
            color = "text-yellow-700";
            gradient = "from-yellow-50 to-orange-50";
        } else if (percentage < 65) {
            level = "Intermediate";
            title = "잠재력이 깨어나는 사색가";
            description = "기본적인 사고력은 갖추었지만, 깊은 질문이나 복잡한 문제 앞에서는 아직 주저합니다. 조금만 더 자극을 받으면 폭발적으로 성장할 단계입니다.";
            recommendation = "소크라테스식 질문을 통해 사고의 깊이를 확장하고, 다양한 관점을 탐색하세요.";
            mode = "중급 모드 (Socratic Dialogue)";
            color = "text-blue-700";
            gradient = "from-blue-50 to-indigo-50";
        } else if (percentage < 85) {
            level = "Advanced";
            title = "스스로 길을 찾는 철학자";
            description = "질문하는 것을 즐기고, 과정 자체에서 가치를 발견합니다. 이미 메타인지가 발달해 있어, 단순한 주입식 교육은 지루할 뿐입니다.";
            recommendation = "비판적 사고를 더욱 날카롭게 다듬고, 복잡한 문제를 스스로 해체하는 훈련을 하세요.";
            mode = "고급 모드 (Critical Inquiry)";
            color = "text-purple-700";
            gradient = "from-purple-50 to-pink-50";
        } else {
            level = "Master";
            title = "질문으로 세상을 바꾸는 현자";
            description = "당신은 이미 엔클레이브의 정신을 체득했습니다. 답보다 질문이 중요하다는 것을 알고, 불확실성 속에서도 사고를 멈추지 않습니다.";
            recommendation = "이제 당신의 질문으로 다른 사람의 생각을 깨우는 멘토가 되어보세요.";
            mode = "마스터 모드 (Educator Mode)";
            color = "text-emerald-700";
            gradient = "from-emerald-50 to-teal-50";
        }

        return {
            level,
            title,
            description,
            recommendation,
            mode,
            color,
            gradient,
            percentage: Math.round(percentage),
            categoryAnalysis
        };
    };

    const result = step === 'result' ? calculateResult() : null;

    const handleStartTutor = () => {
        if (!result) return;

        let targetMode = 'beginner';
        if (result.level === 'Intermediate') targetMode = 'intermediate';
        if (result.level === 'Advanced') targetMode = 'advanced';
        if (result.level === 'Master') targetMode = 'educator';

        sessionStorage.setItem('deep_tutoring_mode', targetMode);
        // router.push('/') 대신 window.location.href를 사용하여 페이지를 완전히 새로고침
        // 이렇게 해야 app/page.tsx의 useEffect가 확실하게 실행되어 sessionStorage를 감지함
        window.location.href = '/';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center">
                    <div className="text-5xl mb-3">🧠</div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                        엔클레이브 학습 진단
                        <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm border border-white/30">BETA</span>
                    </h1>
                    <p className="text-indigo-100">AI 시대, 진짜 생각하는 힘 측정</p>
                </div>

                <div className="p-8">
                    {step === 'intro' && (
                        <div className="space-y-6 animate-fadeIn">
                            <div className="text-center space-y-4">
                                <p className="text-xl text-gray-700 leading-relaxed">
                                    "정답을 외우는 것이 아니라<br />
                                    <span className="font-bold text-indigo-600">질문하는 힘</span>이 진짜 실력입니다"
                                </p>

                                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6 text-left">
                                    <p className="text-gray-700 mb-4 font-medium">이 진단은 측정합니다:</p>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <Target className="w-5 h-5 text-indigo-600" />
                                            <span className="text-gray-700"><strong>자율성:</strong> 스스로 판단하고 결정하는 힘</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Lightbulb className="w-5 h-5 text-yellow-600" />
                                            <span className="text-gray-700"><strong>호기심:</strong> 근본적 질문을 던지는 태도</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Brain className="w-5 h-5 text-purple-600" />
                                            <span className="text-gray-700"><strong>메타인지:</strong> 내 사고를 관찰하는 능력</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Zap className="w-5 h-5 text-orange-600" />
                                            <span className="text-gray-700"><strong>회복탄력성:</strong> 실패를 성장으로 바꾸는 힘</span>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-sm text-gray-500">
                                    📌 8개 질문 | 약 3분 소요 | 정답 없음
                                </p>
                            </div>

                            <button
                                onClick={() => setStep('test')}
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg"
                            >
                                진단 시작하기 <ChevronRight size={24} />
                            </button>
                        </div>
                    )}

                    {step === 'test' && (
                        <div className="space-y-6 animate-fadeIn">
                            {/* Progress */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-600 font-medium">Question {currentQuestion + 1} / {questions.length}</span>
                                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                                        {questions[currentQuestion].category === 'autonomy' && '자율성'}
                                        {questions[currentQuestion].category === 'curiosity' && '호기심'}
                                        {questions[currentQuestion].category === 'metacognition' && '메타인지'}
                                        {questions[currentQuestion].category === 'resilience' && '회복탄력성'}
                                    </span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Context */}
                            <div className="bg-gradient-to-r from-slate-50 to-gray-50 p-4 rounded-lg border-l-4 border-indigo-500">
                                <p className="text-gray-600 italic">{questions[currentQuestion].context}</p>
                            </div>

                            {/* Question */}
                            <h2 className="text-2xl font-bold text-gray-800 leading-snug">
                                {questions[currentQuestion].question}
                            </h2>

                            {/* Options */}
                            <div className="space-y-3">
                                {questions[currentQuestion].options.map((option, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(option.score, questions[currentQuestion].category as keyof typeof scores, option.text)}
                                        className="w-full text-left p-5 rounded-xl border-2 border-gray-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-200 group"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700 group-hover:text-indigo-700 font-medium">{option.text}</span>
                                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 'result' && result && (
                        <div className="space-y-6 animate-fadeIn">
                            {/* Result Header */}
                            <div className={`bg-gradient-to-r ${result.gradient} p-6 rounded-xl border-2 border-gray-200 text-center`}>
                                <div className="text-4xl mb-3">
                                    {result.level === 'Beginner' && '🌱'}
                                    {result.level === 'Intermediate' && '🌿'}
                                    {result.level === 'Advanced' && '🌳'}
                                    {result.level === 'Master' && '🏆'}
                                </div>
                                <p className="text-sm text-gray-600 mb-2">당신의 엔클레이브 지수</p>
                                <div className="text-5xl font-bold mb-2">
                                    <span className={result.color}>{result.percentage}점</span>
                                </div>
                                <h2 className={`text-2xl font-bold ${result.color} mb-2`}>{result.title}</h2>
                                <span className="inline-block px-4 py-1 bg-white rounded-full text-sm font-medium text-gray-700">
                                    {result.level} Level
                                </span>
                            </div>

                            {/* Description */}
                            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                <p className="text-gray-700 leading-relaxed mb-4">{result.description}</p>
                                <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
                                    <MessageCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-1" />
                                    <div>
                                        <p className="font-semibold text-gray-800 mb-1">추천 전략</p>
                                        <p className="text-gray-600 text-sm">{result.recommendation}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Category Analysis */}
                            <div className="bg-white p-6 rounded-xl border border-gray-200">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-indigo-600" />
                                    세부 역량 분석
                                </h3>
                                <div className="space-y-4">
                                    {Object.entries(result.categoryAnalysis).map(([key, data]) => (
                                        <div key={key}>
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    {data.icon}
                                                    <span className="font-medium text-gray-700">{data.label}</span>
                                                </div>
                                                <span className="text-sm font-semibold text-gray-600">
                                                    {data.score} / {data.max}
                                                </span>
                                            </div>
                                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                                                    style={{ width: `${(data.score / data.max) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recommendation */}
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-xl text-white">
                                <div className="flex items-center gap-3 mb-3">
                                    <Brain className="w-6 h-6" />
                                    <h3 className="font-bold text-lg">추천 학습 모드</h3>
                                </div>
                                <p className="text-indigo-100 text-lg font-semibold mb-4">{result.mode}</p>
                                <p className="text-indigo-100 text-sm">
                                    당신의 현재 사고 수준에 최적화된 엔클레이브 튜터가 준비되어 있습니다.
                                </p>
                            </div>

                            {/* CTA Buttons */}
                            <div className="space-y-3">
                                <button
                                    onClick={handleStartTutor}
                                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg"
                                >
                                    엔클레이브 튜터 시작하기 <ChevronRight size={20} />
                                </button>
                                <button
                                    onClick={() => {
                                        setStep('intro');
                                        setCurrentQuestion(0);
                                        setScores({ autonomy: 0, curiosity: 0, metacognition: 0, resilience: 0 });
                                        setAnswers([]);
                                    }}
                                    className="w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 transition-all flex items-center justify-center gap-2"
                                >
                                    <RefreshCcw size={18} /> 다시 진단하기
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SocraticDiagnostic;
