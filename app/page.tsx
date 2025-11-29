"use client";

import { useState, useEffect } from 'react';

import { useAuth } from '@/context/AuthContext';
import IntegratedPlatform from '@/components/IntegratedPlatform';
import LandingPage from '@/components/LandingPage';

export default function Page() {
    const { user, loading } = useAuth();

    const [showLogin, setShowLogin] = useState(false);

    // 진단 결과나 이미지 업로드가 있으면 자동으로 로그인 화면 표시
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const hasDiagnostic = sessionStorage.getItem('deep_tutoring_mode');
            const hasUpload = sessionStorage.getItem('pending_image_upload');
            if (hasDiagnostic || hasUpload) {
                setShowLogin(true);
            }
        }
    }, []);

    // 로그아웃 시 랜딩 페이지로 돌아가도록 설정
    useEffect(() => {
        if (!user && showLogin) {
            // 로그아웃 직후에는 랜딩 페이지로 리셋하지 않음 (사용자가 의도적으로 로그인 화면에 있을 수 있음)
            // 하지만 여기서는 명시적인 로그아웃 처리가 AuthContext에서 리다이렉트로 처리되므로
            // 이 로직은 크게 필요 없을 수 있으나, 안전장치로 유지
        }
    }, [user, showLogin]);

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
