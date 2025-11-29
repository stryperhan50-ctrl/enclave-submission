import React, { useState, useEffect } from 'react';
import { User, Users, Heart, BookOpen, LogOut, Settings, Bell, Menu, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import ParentDashboard from './ParentDashboard';

type UserRole = 'student' | 'teacher' | 'parent' | null;

export default function IntegratedPlatform({ onBack }: { onBack?: () => void }) {
    const { user, profile, loading, signOut } = useAuth();
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // 로딩 중
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">엔클레이브 AI 로딩 중...</p>
                </div>
            </div>
        );
    }

    // 로그인 전 화면
    if (!user) {
        return <LoginPage onBack={onBack} />;
    }

    // 프로필이 없으면 기본값으로 학생 역할 사용
    const effectiveProfile = profile || {
        id: user.id,
        email: user.email || '',
        full_name: user.email?.split('@')[0] || '사용자',
        role: 'student' as const
    };

    // 역할별 라우팅
    return (
        <div className="min-h-screen bg-gray-50">
            {effectiveProfile.role !== 'student' && (
                <Header
                    user={effectiveProfile}
                    onLogout={signOut}
                    showMobileMenu={showMobileMenu}
                    setShowMobileMenu={setShowMobileMenu}
                />
            )}

            {/* 역할별 대시보드 */}
            <main>
                {effectiveProfile.role === 'student' && (
                    <StudentDashboard
                        user={{ name: effectiveProfile.full_name, email: effectiveProfile.email }}
                        onLogout={signOut}
                    />
                )}
                {effectiveProfile.role === 'teacher' && <TeacherDashboard />}
                {effectiveProfile.role === 'parent' && <ParentDashboard />}
            </main>
        </div>
    );
}

// 프로필 설정 페이지
function ProfileSetupPage() {
    const { completeSignup, signOut } = useAuth();
    const [selectedRole, setSelectedRole] = useState<UserRole>(null);
    const [fullName, setFullName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const roles = [
        {
            id: 'student' as UserRole,
            name: '학생',
            icon: BookOpen,
            color: 'from-blue-500 to-purple-500',
            description: '엔클레이브 AI와 함께 학습하기'
        },
        {
            id: 'teacher' as UserRole,
            name: '선생님',
            icon: Users,
            color: 'from-orange-500 to-red-500',
            description: '학생들을 체계적으로 관리하기'
        },
        {
            id: 'parent' as UserRole,
            name: '학부모',
            icon: Heart,
            color: 'from-pink-500 to-purple-500',
            description: '자녀의 학습 현황 확인하기'
        }
    ];

    const handleComplete = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRole) {
            setError('역할을 선택해주세요.');
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            await completeSignup({
                full_name: fullName,
                role: selectedRole
            });
        } catch (err: any) {
            console.error(err);
            setError(err.message || '프로필 생성 중 오류가 발생했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
            <div className="max-w-4xl w-full">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        프로필 완성하기
                    </h1>
                    <p className="text-xl text-gray-600">
                        서비스 이용을 위해 추가 정보를 입력해주세요.
                    </p>
                </div>

                {!selectedRole ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {roles.map((role) => {
                            const Icon = role.icon;
                            return (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRole(role.id)}
                                    className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all hover:-translate-y-2 text-center group"
                                >
                                    <div className={`w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br ${role.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                        <Icon className="text-white" size={40} />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                        {role.name}
                                    </h3>
                                    <p className="text-gray-600">
                                        {role.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl p-8">
                        <button
                            onClick={() => setSelectedRole(null)}
                            className="text-gray-600 hover:text-gray-900 mb-6 flex items-center gap-2"
                        >
                            ← 역할 다시 선택
                        </button>

                        <div className="text-center mb-8">
                            {(() => {
                                const role = roles.find(r => r.id === selectedRole);
                                const Icon = role?.icon;
                                return (
                                    <>
                                        <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${role?.color} flex items-center justify-center`}>
                                            {Icon && <Icon className="text-white" size={32} />}
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                            {role?.name} 프로필 설정
                                        </h2>
                                    </>
                                );
                            })()}
                        </div>

                        <form onSubmit={handleComplete} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    이름
                                </label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="홍길동"
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-4 bg-gradient-to-r ${roles.find(r => r.id === selectedRole)?.color
                                    } text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                            >
                                {isLoading && <Loader2 className="animate-spin" size={20} />}
                                시작하기
                            </button>
                        </form>
                    </div>
                )}

                <div className="mt-8 text-center">
                    <button
                        onClick={() => signOut()}
                        className="text-gray-500 hover:text-gray-700 underline"
                    >
                        로그아웃하고 처음으로 돌아가기
                    </button>
                </div>
            </div>
        </div>
    );
}

// 로그인 페이지
function LoginPage({ onBack }: { onBack?: () => void }) {
    const { signIn, signUp } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (isLoginMode) {
                await signIn(email, password);
            } else {
                // 회원가입 시 프로필 정보 없이 가입 (이후 ProfileSetupPage에서 처리)
                await signUp(email, password);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || '인증 중 오류가 발생했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full">
                {/* 로고 & 제목 */}
                <div className="text-center mb-8">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="mb-6 text-gray-500 hover:text-gray-700 flex items-center gap-2 mx-auto"
                        >
                            ← 홈으로 돌아가기
                        </button>
                    )}
                    <div className="inline-block p-4 bg-white rounded-3xl shadow-lg mb-6">
                        <BookOpen className="text-blue-600" size={48} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        엔클레이브 AI
                    </h1>
                    <p className="text-gray-600">
                        질문으로 답하는 AI 교육 플랫폼
                    </p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                        {isLoginMode ? '로그인' : '회원가입'}
                    </h2>

                    <form onSubmit={handleAuth} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                이메일
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="example@email.com"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                비밀번호
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading && <Loader2 className="animate-spin" size={20} />}
                            {isLoginMode ? '로그인' : '계정 생성'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={() => {
                                setIsLoginMode(!isLoginMode);
                                setError(null);
                            }}
                            className="text-sm text-blue-600 hover:underline font-semibold"
                        >
                            {isLoginMode ? '계정이 없으신가요? 회원가입' : '이미 계정이 있으신가요? 로그인'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// 공통 헤더
function Header({ user, onLogout, showMobileMenu, setShowMobileMenu }: {
    user: any;
    onLogout: () => void;
    showMobileMenu: boolean;
    setShowMobileMenu: (show: boolean) => void;
}) {
    const roleColors = {
        student: 'from-blue-500 to-purple-500',
        teacher: 'from-orange-500 to-red-500',
        parent: 'from-pink-500 to-purple-500'
    };

    const roleNames = {
        student: '학생',
        teacher: '선생님',
        parent: '학부모'
    };

    const roleIcons = {
        student: BookOpen,
        teacher: Users,
        parent: Heart
    };

    const role = user.role as keyof typeof roleColors;
    const Icon = roleIcons[role] || BookOpen;

    return (
        <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* 로고 */}
                    <div className="flex items-center gap-3">
                        <div className={`p-2 bg-gradient-to-br ${roleColors[role] || 'from-gray-500 to-gray-700'} rounded-lg`}>
                            <Icon className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                엔클레이브 AI
                                <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full border border-red-200">BETA</span>
                            </h1>
                            <p className="text-xs text-gray-600">
                                {roleNames[role] || '사용자'} 대시보드
                            </p>
                        </div>
                    </div>

                    {/* 데스크톱 메뉴 */}
                    <div className="hidden md:flex items-center gap-4">
                        <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            <Bell size={22} />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                        </button>
                        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            <Settings size={22} />
                        </button>
                        <div className="h-8 w-px bg-gray-300"></div>
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColors[role] || 'bg-gray-500'} flex items-center justify-center text-white font-bold`}>
                                {user.full_name?.[0] || user.email?.[0]}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-900">{user.full_name || '사용자'}</p>
                                <p className="text-xs text-gray-600">{user.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={onLogout}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
                        >
                            <LogOut size={18} />
                            로그아웃
                        </button>
                    </div>

                    {/* 모바일 메뉴 버튼 */}
                    <button
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                        className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                        {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* 모바일 메뉴 */}
                {showMobileMenu && (
                    <div className="md:hidden mt-4 pt-4 border-t border-gray-200">
                        <div className="space-y-2">
                            <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg flex items-center gap-2">
                                <Bell size={18} />
                                알림
                            </button>
                            <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg flex items-center gap-2">
                                <Settings size={18} />
                                설정
                            </button>
                            <button
                                onClick={onLogout}
                                className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
                            >
                                <LogOut size={18} />
                                로그아웃
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
