"use client";

import React, { useState } from 'react';
import { BookOpen, Trophy, LogOut } from 'lucide-react';
import { TutorMode, Message, VectorMetrics } from '@/types';
import ModeSelector from '@/components/ModeSelector';
import ChatInterface from '@/components/ChatInterface';
import VectorVisualization from '@/components/VectorViz';
import GamificationSystem from '@/components/GamificationSystem';

interface VectorState extends VectorMetrics { }

type ViewMode = 'tutor' | 'gamification';

interface StudentDashboardProps {
    user: { name: string; email: string };
    onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('tutor');
    const [selectedMode, setSelectedMode] = useState<TutorMode>('intermediate');
    const [started, setStarted] = useState(false);
    const [initialImage, setInitialImage] = useState<string | null>(null); // 초기 이미지 상태 추가
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [input, setInput] = useState('');
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [currentVectors, setCurrentVectors] = useState<VectorState>({
        cognitiveLoad: 0.5,
        emotion: 0.6,
        understanding: 0.5,
        engagement: 0.6
    });

    const inputRef = React.useRef<HTMLInputElement>(null);

    // 컴포넌트 마운트 시 대기 중인 작업 확인
    React.useEffect(() => {
        // 1. 이미지 업로드 확인
        const pendingImage = sessionStorage.getItem('pending_image_upload');
        if (pendingImage) {
            setInitialImage(pendingImage);
            sessionStorage.removeItem('pending_image_upload');
            setStarted(true);
        }

        // 2. 심층 튜터링 모드 확인
        const deepTutoringMode = sessionStorage.getItem('deep_tutoring_mode');
        if (deepTutoringMode) {
            // @ts-ignore - mode type check
            setSelectedMode(deepTutoringMode);
            sessionStorage.removeItem('deep_tutoring_mode');
            setStarted(true);
        } else {
            // 3. 이전 세션 복원 시도
            restoreSession();
        }
    }, []);

    const restoreSession = async () => {
        const lastSessionId = localStorage.getItem('last_session_id');
        if (!lastSessionId) return;

        try {
            const response = await fetch(`/api/tutor/history?sessionId=${lastSessionId}`);
            if (!response.ok) {
                if (response.status === 404) {
                    localStorage.removeItem('last_session_id');
                }
                return;
            }

            const data = await response.json();

            if (data.messages && data.messages.length > 0) {
                console.log('Restoring session:', lastSessionId);
                setSessionId(lastSessionId);
                setSelectedMode(data.mode as TutorMode);

                const restoredMessages = data.messages.map((msg: any) => ({
                    id: msg.id,
                    role: msg.role,
                    content: msg.content,
                    timestamp: new Date(msg.timestamp),
                    // History API doesn't return vectors for all messages to save bandwidth, 
                    // but we could fetch the last one if needed. 
                    // For now, we keep currentVectors as default or maybe fetch last vector separately?
                    // Let's assume the user starts fresh with vectors or we rely on the last message if we had vectors in history.
                }));

                setMessages(restoredMessages);
                setStarted(true);
            }
        } catch (error) {
            console.error('Session restoration failed:', error);
            localStorage.removeItem('last_session_id');
        }
    };

    const getWelcomeMessage = (mode: TutorMode): string => {
        const messages = {
            beginner: `안녕하세요! 😊\n\n저는 여러분의 학습을 돕는 AI 튜터예요.\n천천히, 편안하게 함께 배워가요.\n\n궁금한 것이 있거나 어려운 문제가 있다면\n언제든 말해주세요. 작은 단계부터 시작할게요!\n\n오늘은 무엇을 배우고 싶나요?`,
            intermediate: `반가워요! 👋\n\n저는 엔클레이브 방식으로 가르치는 AI예요.\n답을 바로 주기보다는, 질문으로 생각을 자극할 거예요.\n\n함께 탐구하고, 연결 짓고, 이해하는 과정을\n즐겨봐요!\n\n어떤 주제를 다뤄볼까요?`,
            advanced: `환영합니다. 🎯\n\n저는 답을 주지 않을 겁니다.\n대신 당신의 사고를 도전하는 질문을 던질 거예요.\n\n스스로 탐구하고, 논리를 검증하고,\n더 깊이 생각하는 훈련을 함께 해요.\n\n준비됐나요? 어떤 문제를 탐구하고 싶으세요?`,
            educator: `안녕하세요! 👨‍🏫\n\n저는 선생님의 수업을 보완하는 AI 조교예요.\n선생님의 교육 방식을 존중하며,\n학생들의 복습과 이해를 돕겠습니다.\n\n수업 내용이나 과제에 대해 질문해주세요.\n먼저 선생님께 배운 내용을 떠올려보면서 시작해요!\n\n오늘은 무엇을 복습하고 싶나요?`
        };
        return messages[mode];
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');

        // 사용자 메시지 추가
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: userMessage,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);

        try {
            // API 호출
            const response = await fetch('/api/tutor/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: selectedMode,
                    message: userMessage,
                    history: messages,
                    vectors: currentVectors
                })
            });

            const data = await response.json();

            // AI 응답 추가
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
                vector: data.vectors
            };
            setMessages(prev => [...prev, aiMsg]);

            // 벡터 업데이트
            if (data.vectors) {
                setCurrentVectors(data.vectors);
            }

            // 메시지 DB 저장 (비동기, 실패해도 UI는 계속 작동)
            if (sessionId) {
                try {
                    await fetch('/api/tutor/message', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            sessionId,
                            role: 'user',
                            content: userMessage,
                            vectors: null
                        })
                    });

                    await fetch('/api/tutor/message', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            sessionId,
                            role: 'assistant',
                            content: data.response,
                            vectors: data.vectors
                        })
                    });

                    // 경험치 부여 (메시지당 5 XP)
                    const xpRes = await fetch('/api/gamification/add-xp', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                            xp: 5,
                            reason: 'message'
                        })
                    });

                    if (xpRes.ok) {
                        showXpNotification(5, '메시지 전송');
                    }
                } catch (saveError) {
                    console.error('Message save failed (non-critical):', saveError);
                }
            }

        } catch (error) {
            console.error('Error:', error);
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: '죄송합니다. 응답 생성 중 오류가 발생했습니다. 다시 시도해주세요.',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
            // 로딩이 끝나고 입력창 활성화되면 포커스
            setTimeout(() => {
                inputRef.current?.focus();
            }, 10);
        }
    };

    const handleStart = async () => {
        setStarted(true);
        const welcomeMsg: Message = {
            id: 'welcome',
            role: 'assistant',
            content: getWelcomeMessage(selectedMode),
            timestamp: new Date()
        };
        setMessages([welcomeMsg]);

        // 세션 생성
        try {
            const response = await fetch('/api/tutor/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    learnerId: user.email, // 임시로 email 사용 (나중에 user.id로 변경 가능)
                    mode: selectedMode,
                    topic: '학습 세션'
                })
            });

            const data = await response.json();
            if (data.session?.id) {
                setSessionId(data.session.id);
                localStorage.setItem('last_session_id', data.session.id);
                console.log('Session created:', data.session.id);
            }
        } catch (error) {
            console.error('Session creation failed (non-critical):', error);
        }
    };

    const [xpNotification, setXpNotification] = useState<{ show: boolean; amount: number; message: string } | null>(null);

    // 경험치 획득 알림 표시 함수
    const showXpNotification = (amount: number, message: string) => {
        setXpNotification({ show: true, amount, message });
        setTimeout(() => {
            setXpNotification(null);
        }, 3000);
    };

    const handleReset = async () => {
        // 세션 종료 시 경험치 부여 (50 XP)
        if (sessionId) {
            try {
                const res = await fetch('/api/gamification/add-xp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                        xp: 50,
                        reason: 'session_complete'
                    })
                });

                if (res.ok) {
                    showXpNotification(50, '학습 세션 완료!');
                }
            } catch (error) {
                console.error('Failed to award session XP:', error);
            }
        }

        setStarted(false);
        setMessages([]);
        setInput('');
        setSessionId(null);
        localStorage.removeItem('last_session_id');
        setCurrentVectors({
            cognitiveLoad: 0.5,
            emotion: 0.6,
            understanding: 0.5,
            engagement: 0.6
        });
    };

    const handleLogout = () => {
        console.log('Logout button clicked');
        try {
            localStorage.removeItem('last_session_id');
            onLogout();
            console.log('onLogout called');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    // 뷰 모드에 따른 렌더링
    if (viewMode === 'gamification') {
        return (
            <div className="min-h-screen bg-gray-50">
                <header className="bg-white border-b border-gray-200 shadow-sm p-4 sticky top-0 z-50">
                    <button
                        onClick={() => setViewMode('tutor')}
                        className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2"
                    >
                        ← 튜터로 돌아가기
                    </button>
                </header>
                <GamificationSystem />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500 rounded-lg">
                                <BookOpen className="text-white" size={28} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    엔클레이브 AI 튜터
                                </h1>
                                <p className="text-sm text-gray-600">
                                    {user.name}님과 함께하는 학습 공명
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleLogout}
                                className="text-gray-600 hover:text-red-600 font-medium text-sm flex items-center gap-2"
                            >
                                <LogOut size={18} />
                                로그아웃
                            </button>

                            <button
                                onClick={() => setViewMode('gamification')}
                                className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors"
                                title="나의 학습 여정"
                            >
                                <Trophy size={20} />
                                <span className="text-sm font-medium">내 강의실</span>
                            </button>

                            {started && (
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    새로 시작
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 py-8">
                {!started ? (
                    /* Mode Selection */
                    <ModeSelector
                        selectedMode={selectedMode}
                        onModeChange={setSelectedMode}
                        onStart={handleStart}
                    />
                ) : (
                    /* Chat Interface */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Chat - 2/3 */}
                        <div className="lg:col-span-2">
                            <ChatInterface
                                mode={selectedMode}
                                messages={messages}
                                isLoading={isLoading}
                                input={input}
                                setInput={setInput}
                                onSubmit={handleSendMessage}
                                inputRef={inputRef}
                                initialImage={initialImage} // 초기 이미지 전달
                            />
                        </div>

                        {/* Vector Panel - 1/3 */}
                        <div className="lg:col-span-1">
                            <VectorVisualization
                                vector={currentVectors}
                                mode={selectedMode}
                            />

                            {/* Quick Stats */}
                            <div className="mt-6 p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
                                <h4 className="font-semibold text-gray-900 mb-4">📊 세션 통계</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">총 메시지</span>
                                        <span className="font-bold text-gray-900">{messages.length}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">현재 모드</span>
                                        <span className="font-bold text-blue-600">
                                            {selectedMode === 'beginner' && '초급'}
                                            {selectedMode === 'intermediate' && '중급'}
                                            {selectedMode === 'advanced' && '고급'}
                                            {selectedMode === 'educator' && '교육자'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">전체 이해도</span>
                                        <span className="font-bold text-green-600">
                                            {Math.round(currentVectors.understanding * 100)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
            {/* 경험치 획득 알림 */}
            {xpNotification && (
                <div className="fixed top-20 right-4 bg-white border border-yellow-200 shadow-lg rounded-lg p-4 animate-bounce z-50 flex items-center gap-3">
                    <div className="bg-yellow-100 p-2 rounded-full">
                        <span className="text-xl">⭐</span>
                    </div>
                    <div>
                        <p className="font-bold text-gray-800">+{xpNotification.amount} XP</p>
                        <p className="text-sm text-gray-600">{xpNotification.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
