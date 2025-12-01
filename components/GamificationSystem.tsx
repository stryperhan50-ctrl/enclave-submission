import React, { useState, useEffect } from 'react';
import { Trophy, Star, Zap, Target, Award, TrendingUp, Flame, Crown, Lock, Check, Clock, MessageSquare, Loader2 } from 'lucide-react';

// 레벨 정의
const LEVELS = [
    { level: 1, name: '호기심 많은 새싹', xp: 0, color: 'text-green-600' },
    { level: 2, name: '질문하는 학생', xp: 100, color: 'text-green-600' },
    { level: 3, name: '탐구하는 학자', xp: 300, color: 'text-blue-600' },
    { level: 4, name: '사색하는 철학자', xp: 600, color: 'text-blue-600' },
    { level: 5, name: '지혜로운 현자', xp: 1000, color: 'text-purple-600' },
    { level: 6, name: '엔클레이브의 제자', xp: 1500, color: 'text-purple-600' },
    { level: 7, name: '진리를 찾는 자', xp: 2200, color: 'text-orange-600' },
    { level: 8, name: '깨달은 스승', xp: 3000, color: 'text-orange-600' },
    { level: 9, name: '위대한 사상가', xp: 4000, color: 'text-red-600' },
    { level: 10, name: '전설의 엔클레이브', xp: 5500, color: 'text-yellow-600' }
];

interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: string;
    unlocked: boolean;
    unlocked_at?: string | null;
}

interface Challenge {
    id: string;
    name: string;
    desc: string;
    progress: number;
    max: number;
    xp: number;
    type: string;
    completed: boolean;
}

interface UserStats {
    current_xp: number;
    current_level: number;
    total_xp: number;
    streak_days: number;
    total_sessions: number;
    total_questions: number;
    achievements_count: number;
}

export default function GamificationSystem() {
    const [activeTab, setActiveTab] = useState<'overview' | 'badges' | 'challenges' | 'levels' | 'guide'>('overview');
    const [userStats, setUserStats] = useState<UserStats | null>(null);
    const [badges, setBadges] = useState<Badge[]>([]);
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadGamificationData();
    }, []);

    const loadGamificationData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // 통계 로드
            const statsRes = await fetch('/api/gamification/stats', { credentials: 'include' });
            if (!statsRes.ok) {
                const errorData = await statsRes.json().catch(() => ({}));
                throw new Error(errorData.details || errorData.error || `Failed to load stats (${statsRes.status})`);
            }
            const statsData = await statsRes.json();
            setUserStats(statsData.stats);

            // 뱃지 로드
            const badgesRes = await fetch('/api/gamification/badges', { credentials: 'include' });
            if (!badgesRes.ok) {
                const errorData = await badgesRes.json().catch(() => ({}));
                throw new Error(errorData.details || errorData.error || `Failed to load badges (${badgesRes.status})`);
            }
            const badgesData = await badgesRes.json();
            setBadges(badgesData.badges);

            // 도전과제 로드
            const challengesRes = await fetch('/api/gamification/challenges', { credentials: 'include' });
            if (!challengesRes.ok) {
                const errorData = await challengesRes.json().catch(() => ({}));
                throw new Error(errorData.details || errorData.error || `Failed to load challenges (${challengesRes.status})`);
            }
            const challengesData = await challengesRes.json();
            setChallenges(challengesData.challenges);
        } catch (err) {
            console.error('Error loading gamification data:', err);
            setError('데이터를 불러오는데 실패했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-purple-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-600">로딩 중...</p>
                </div>
            </div>
        );
    }

    if (error || !userStats) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error || '데이터를 불러올 수 없습니다.'}</p>
                    <button
                        onClick={loadGamificationData}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                        다시 시도
                    </button>
                </div>
            </div>
        );
    }

    const currentLevelData = LEVELS.find(l => l.level === userStats.current_level)!;
    const nextLevelData = LEVELS.find(l => l.level === userStats.current_level + 1);
    const xpProgress = nextLevelData
        ? ((userStats.current_xp) / (nextLevelData.xp - currentLevelData.xp)) * 100
        : 100;

    const rarityColors = {
        common: 'border-gray-300 bg-gray-50',
        rare: 'border-blue-300 bg-blue-50',
        epic: 'border-purple-300 bg-purple-50',
        legendary: 'border-yellow-300 bg-yellow-50'
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* 헤더 */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        🎮 나의 학습 여정
                    </h1>
                    <p className="text-gray-600">
                        질문하고, 탐구하고, 성장하세요!
                    </p>
                </div>

                {/* 레벨 & XP */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-3xl shadow-lg">
                                {userStats.current_level >= 7 ? '👑' : userStats.current_level >= 4 ? '🧙' : '🎓'}
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Level {userStats.current_level}</p>
                                <h2 className={`text-2xl font-bold ${currentLevelData.color}`}>
                                    {currentLevelData.name}
                                </h2>
                            </div>
                        </div>

                        <div className="text-right">
                            <div className="flex items-center gap-2 justify-end mb-1">
                                <Flame className="text-orange-500" size={24} />
                                <span className="text-2xl font-bold text-orange-600">{userStats.streak_days}</span>
                                <span className="text-gray-600">일 연속</span>
                            </div>
                            <p className="text-sm text-gray-500">연속 학습 중!</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">
                                {userStats.current_xp} / {nextLevelData?.xp || '∞'} XP
                            </span>
                            <span className="font-medium text-purple-600">
                                {nextLevelData ? `${nextLevelData.xp - currentLevelData.xp - userStats.current_xp} XP 남음` : 'MAX'}
                            </span>
                        </div>
                        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
                                style={{ width: `${xpProgress}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* 통계 카드 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl p-5 shadow-md text-center">
                        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Clock className="text-blue-600" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{userStats.total_sessions}</p>
                        <p className="text-sm text-gray-600">학습 세션</p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-md text-center">
                        <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                            <MessageSquare className="text-green-600" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{userStats.total_questions}</p>
                        <p className="text-sm text-gray-600">답변한 질문</p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-md text-center">
                        <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Award className="text-purple-600" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{badges.filter(b => b.unlocked).length}</p>
                        <p className="text-sm text-gray-600">업적 달성</p>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-md text-center">
                        <div className="bg-yellow-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Star className="text-yellow-600" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{userStats.total_xp}</p>
                        <p className="text-sm text-gray-600">총 경험치</p>
                    </div>
                </div>

                {/* 탭 */}
                <div className="flex gap-2 mb-6 flex-wrap">
                    {[
                        { id: 'overview', name: '도전과제', icon: Target },
                        { id: 'badges', name: '뱃지', icon: Award },
                        { id: 'levels', name: '레벨 정보', icon: Crown },
                        { id: 'challenges', name: '리더보드', icon: Trophy },
                        { id: 'guide', name: '튜터 사용법', icon: MessageSquare }
                    ].map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === tab.id
                                    ? 'bg-white shadow-lg text-purple-600'
                                    : 'bg-white/50 text-gray-600 hover:bg-white'
                                    }`}
                            >
                                <Icon size={20} />
                                {tab.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 도전과제 탭 */}
            {activeTab === 'overview' && (
                <div className="space-y-4">
                    {challenges.map((challenge: Challenge) => {
                        const progress = (challenge.progress / challenge.max) * 100;
                        const isComplete = challenge.progress >= challenge.max;

                        return (
                            <div key={challenge.id} className="bg-white rounded-xl p-6 shadow-md">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-gray-900">{challenge.name}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${challenge.type === 'daily' ? 'bg-blue-100 text-blue-700' :
                                                challenge.type === 'weekly' ? 'bg-green-100 text-green-700' :
                                                    'bg-purple-100 text-purple-700'
                                                }`}>
                                                {challenge.type === 'daily' ? '일일' : challenge.type === 'weekly' ? '주간' : '도전'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600">{challenge.desc}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Zap className="text-yellow-500" size={20} />
                                        <span className="font-bold text-yellow-600">+{challenge.xp} XP</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">
                                            {challenge.progress} / {challenge.max}
                                        </span>
                                        <span className={`font-medium ${isComplete ? 'text-green-600' : 'text-gray-900'}`}>
                                            {Math.round(progress)}%
                                        </span>
                                    </div>
                                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-500 ${isComplete
                                                ? 'bg-gradient-to-r from-green-400 to-green-600'
                                                : 'bg-gradient-to-r from-blue-400 to-purple-600'
                                                }`}
                                            style={{ width: `${Math.min(progress, 100)}%` }}
                                        />
                                    </div>
                                </div>

                                {isComplete && (
                                    <div className="mt-4 flex items-center justify-center gap-2 bg-green-50 text-green-700 py-2 rounded-lg">
                                        <Check size={18} />
                                        <span className="font-medium">완료! 보상 수령 가능</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 뱃지 탭 */}
            {activeTab === 'badges' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {badges.map((badge: Badge) => (
                        <div
                            key={badge.id}
                            className={`relative rounded-xl p-6 border-2 transition-all ${badge.unlocked
                                ? `${rarityColors[badge.rarity as keyof typeof rarityColors]} shadow-md hover:shadow-lg cursor-pointer`
                                : 'bg-gray-100 border-gray-200 opacity-50'
                                }`}
                        >
                            {!badge.unlocked && (
                                <div className="absolute top-3 right-3">
                                    <Lock className="text-gray-400" size={20} />
                                </div>
                            )}

                            <div className="text-center">
                                <div className="text-5xl mb-3">{badge.icon}</div>
                                <h3 className="font-bold text-gray-900 mb-1">{badge.name}</h3>
                                <p className="text-xs text-gray-600 mb-2">{badge.description}</p>
                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${badge.rarity === 'common' ? 'bg-gray-200 text-gray-700' :
                                    badge.rarity === 'rare' ? 'bg-blue-200 text-blue-700' :
                                        badge.rarity === 'epic' ? 'bg-purple-200 text-purple-700' :
                                            'bg-yellow-200 text-yellow-700'
                                    }`}>
                                    {badge.rarity === 'legendary' ? '전설' : badge.rarity === 'epic' ? '영웅' : badge.rarity === 'rare' ? '희귀' : '일반'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* 레벨 정보 탭 */}
            {activeTab === 'levels' && (
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Crown className="text-yellow-500" />
                        모든 레벨 정보
                    </h2>

                    <div className="space-y-3">
                        {LEVELS.map(level => {
                            const isCurrentLevel = level.level === userStats.current_level;
                            const isPastLevel = level.level < userStats.current_level;
                            const isFutureLevel = level.level > userStats.current_level;

                            return (
                                <div
                                    key={level.level}
                                    className={`flex items-center gap-4 p-4 rounded-xl transition-all ${isCurrentLevel
                                        ? 'bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300 shadow-md'
                                        : isPastLevel
                                            ? 'bg-gray-50'
                                            : 'bg-white border border-gray-200'
                                        }`}
                                >
                                    <div className={`text-2xl font-bold w-12 text-center ${isCurrentLevel ? 'text-purple-600' : 'text-gray-400'}`}>
                                        {level.level}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-bold ${isCurrentLevel ? level.color : 'text-gray-900'}`}>
                                            {level.name} {isCurrentLevel && '(현재 레벨)'}
                                        </p>
                                        <div className="flex items-center gap-4 text-sm text-gray-600">
                                            <span className="flex items-center gap-1">
                                                <Star size={14} className="text-yellow-500" />
                                                {level.xp} XP 필요
                                            </span>
                                            {isPastLevel && (
                                                <span className="flex items-center gap-1 text-green-600">
                                                    <Check size={14} />
                                                    달성 완료
                                                </span>
                                            )}
                                            {isFutureLevel && (
                                                <span className="flex items-center gap-1 text-gray-500">
                                                    <Lock size={14} />
                                                    {level.xp - userStats.total_xp} XP 남음
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {isCurrentLevel && (
                                        <div className="text-3xl">
                                            {userStats.current_level >= 7 ? '👑' : userStats.current_level >= 4 ? '🧙' : '🎓'}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 rounded-lg text-center">
                        <p className="text-sm text-blue-900">
                            💡 꾸준히 학습하면 레벨이 올라갑니다! 현재 총 경험치: {userStats.total_xp} XP
                        </p>
                    </div>
                </div>
            )}

            {/* 리더보드 탭 */}
            {activeTab === 'challenges' && (
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Trophy className="text-yellow-500" />
                        이번 주 리더보드
                    </h2>

                    <div className="space-y-3">
                        {[
                            { rank: 1, name: '박지혜', xp: 1250, streak: 14, icon: '🥇' },
                            { rank: 2, name: '이민준', xp: 1100, streak: 12, icon: '🥈' },
                            { rank: 3, name: '나', xp: userStats.total_xp, streak: userStats.streak_days, icon: '🥉', isMe: true },
                            { rank: 4, name: '최서연', xp: 780, streak: 9, icon: '4' },
                            { rank: 5, name: '김도윤', xp: 650, streak: 7, icon: '5' }
                        ].map(user => (
                            <div
                                key={user.rank}
                                className={`flex items-center gap-4 p-4 rounded-xl ${user.isMe
                                    ? 'bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-300'
                                    : 'bg-gray-50'
                                    }`}
                            >
                                <div className="text-2xl font-bold w-10 text-center">
                                    {user.icon}
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold ${user.isMe ? 'text-purple-700' : 'text-gray-900'}`}>
                                        {user.name} {user.isMe && '(나)'}
                                    </p>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <Star size={14} className="text-yellow-500" />
                                            {user.xp} XP
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Flame size={14} className="text-orange-500" />
                                            {user.streak}일 연속
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 rounded-lg text-center">
                        <p className="text-sm text-blue-900">
                            💡 꾸준히 학습하면 순위가 올라갑니다!
                        </p>
                    </div>
                </div>
            )}

            {/* 튜터 사용법 탭 */}
            {activeTab === 'guide' && (
                <div className="space-y-6">
                    {/* 소개 */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            🎓 엔클레이브 튜터 사용법
                        </h2>
                        <p className="text-gray-700 leading-relaxed">
                            엔클레이브 튜터는 여러분의 학습 여정을 함께하는 AI 선생님입니다.
                            단순히 답을 알려주는 것이 아니라, 스스로 생각하고 깨달을 수 있도록 도와줍니다.
                        </p>
                    </div>

                    {/* 4가지 학습 모드 */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Target className="text-purple-600" />
                            4가지 학습 모드
                        </h3>
                        <div className="space-y-4">
                            {/* 초급 모드 */}
                            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                                <h4 className="font-bold text-green-900 mb-2">🌱 초급 모드 - 부드러운 가이드</h4>
                                <p className="text-sm text-green-800 mb-2">
                                    처음 배우는 내용이거나 자신감이 부족할 때 추천합니다.
                                </p>
                                <ul className="text-sm text-green-700 space-y-1 ml-4">
                                    <li>• 친절하고 격려하는 말투</li>
                                    <li>• 힌트를 넉넉하게 제공</li>
                                    <li>• 작은 성공 경험을 쌓도록 도와줌</li>
                                    <li>• 틀려도 괜찮다는 분위기</li>
                                </ul>
                            </div>

                            {/* 중급 모드 */}
                            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                                <h4 className="font-bold text-blue-900 mb-2">⚡ 중급 모드 - 균형잡힌 도전</h4>
                                <p className="text-sm text-blue-800 mb-2">
                                    기초는 알고 있고, 더 깊이 이해하고 싶을 때 추천합니다.
                                </p>
                                <ul className="text-sm text-blue-700 space-y-1 ml-4">
                                    <li>• 질문으로 생각을 자극</li>
                                    <li>• 개념 간 연결을 강조</li>
                                    <li>• 스스로 생각하도록 유도</li>
                                    <li>• 적절한 수준의 도전 제공</li>
                                </ul>
                            </div>

                            {/* 고급 모드 */}
                            <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                                <h4 className="font-bold text-purple-900 mb-2">🧠 고급 모드 - 강력한 엔클레이브</h4>
                                <p className="text-sm text-purple-800 mb-2">
                                    스스로 깊이 탐구하고 싶을 때, 비판적 사고를 훈련하고 싶을 때 추천합니다.
                                </p>
                                <ul className="text-sm text-purple-700 space-y-1 ml-4">
                                    <li>• 답을 직접 알려주지 않음</li>
                                    <li>• 날카로운 질문으로 도전</li>
                                    <li>• 논리의 허점 찾기</li>
                                    <li>• 최소 개입, 최대 자율</li>
                                </ul>
                            </div>

                            {/* 교육자 모드 */}
                            <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                                <h4 className="font-bold text-orange-900 mb-2">👨‍🏫 교육자 모드 - 협력적 조교</h4>
                                <p className="text-sm text-orange-800 mb-2">
                                    학교 수업 내용을 복습하거나, 선생님의 교육 방식을 존중하며 학습할 때 추천합니다.
                                </p>
                                <ul className="text-sm text-orange-700 space-y-1 ml-4">
                                    <li>• 선생님의 권위 존중</li>
                                    <li>• 교실 학습 보완 (대체 아님)</li>
                                    <li>• 수업 내용 먼저 확인</li>
                                    <li>• 시험 답 직접 제공 금지</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* 효과적인 사용 팁 */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Zap className="text-yellow-500" />
                            효과적인 사용 팁
                        </h3>
                        <div className="space-y-3">
                            <div className="flex gap-3">
                                <span className="text-2xl">💬</span>
                                <div>
                                    <h4 className="font-semibold text-gray-900">구체적으로 질문하세요</h4>
                                    <p className="text-sm text-gray-600">
                                        "수학 어려워요" 보다는 "이차방정식에서 근의 공식을 왜 사용하는지 모르겠어요"가 더 좋습니다.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-2xl">🤔</span>
                                <div>
                                    <h4 className="font-semibold text-gray-900">생각하는 과정을 공유하세요</h4>
                                    <p className="text-sm text-gray-600">
                                        "이렇게 생각했는데 맞나요?"처럼 자신의 사고 과정을 말하면 더 정확한 도움을 받을 수 있습니다.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-2xl">⏰</span>
                                <div>
                                    <h4 className="font-semibold text-gray-900">충분한 시간을 가지세요</h4>
                                    <p className="text-sm text-gray-600">
                                        급하게 답만 얻으려 하지 말고, 대화를 통해 천천히 이해해 나가세요.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-2xl">🔄</span>
                                <div>
                                    <h4 className="font-semibold text-gray-900">모드를 바꿔보세요</h4>
                                    <p className="text-sm text-gray-600">
                                        막힐 때는 초급 모드로, 쉬울 때는 고급 모드로 바꿔가며 학습하세요.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 주의사항 */}
                    <div className="bg-yellow-50 rounded-xl border-2 border-yellow-200 p-6">
                        <h3 className="text-lg font-bold text-yellow-900 mb-3">⚠️ 주의사항</h3>
                        <ul className="text-sm text-yellow-800 space-y-2">
                            <li>• AI는 완벽하지 않습니다. 중요한 내용은 선생님께 확인하세요.</li>
                            <li>• 시험이나 과제를 대신 풀어달라고 하지 마세요.</li>
                            <li>• 답만 얻으려 하지 말고, 이해하는 과정을 즐기세요.</li>
                            <li>• 개인정보나 민감한 정보는 입력하지 마세요.</li>
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}
