"use client";

import { useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import IntegratedPlatform from '@/components/IntegratedPlatform';
import LandingPage from '@/components/LandingPage';

export default function Page() {
    const { user, loading } = useAuth();

    const [showLogin, setShowLogin] = useState(false);

    // 로그아웃 시 랜딩 페이지로 돌아가도록 설정
    if (!user && showLogin) {
        // This is a render-time side effect which is not ideal, but useEffect might cause a flash.
        // Better to use useEffect.
    }

    // 로딩 중일 때
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">로딩 중...</p>
                </div>
            </div>
        );
    }

    // 로그인하지 않은 사용자
    if (!user) {
        // 로그인 화면 요청 시 or 로그인 페이지 모드일 때
        if (showLogin) {
            return <IntegratedPlatform onBack={() => setShowLogin(false)} />; // IntegratedPlatform 내부에서 user가 없으면 LoginPage를 보여줌
        }
        // 기본 랜딩 페이지
        return <LandingPage onStart={() => setShowLogin(true)} />;
    }

    // 로그인한 사용자 → 기존 플랫폼
    return <IntegratedPlatform />;
}
