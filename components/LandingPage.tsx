"use client";

import { useRouter } from 'next/navigation';

import ImageUpload from './ImageUpload';

interface LandingPageProps {
    onStart?: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
    const router = useRouter();

    // 심층 튜터링 프로그램용
    const handleDeepTutoring = () => {
        router.push('/diagnostic');
    };

    // 실제 튜터 프로그램으로 이동 (로그인/회원가입)
    const handleStartTutor = () => {
        if (onStart) {
            onStart();
        } else {
            router.push('/'); // Fallback
        }
    };

    const handleImageUpload = (base64: string) => {
        if (base64) {
            // 세션 스토리지에 이미지 저장 (로그인 후 사용)
            sessionStorage.setItem('pending_image_upload', base64);
            // 로그인 화면으로 이동
            handleStartTutor();
        }
    };

    return (
        <div className="bg-gray-50">
            {/* Hero Section */}
            <section className="hero-gradient text-white py-20 px-6 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="text-center mb-12 slide-up">
                        <div className="inline-block mb-6">
                            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-6xl socrates-shadow relative">
                                🧠
                                <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
                                    BETA
                                </span>
                            </div>
                        </div>

                        <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
                            답만 주는 AI에<br />질리셨나요?
                        </h1>

                        <p className="text-3xl md:text-4xl font-bold mb-8 text-purple-100">
                            지식은 잊어도, <span className="text-yellow-300">사고력은 남습니다.</span>
                        </p>

                        <p className="text-xl md:text-2xl mb-10 text-purple-100 max-w-3xl mx-auto">
                            실제 강사 1시간 비용으로,<br />
                            엔클레이브 튜터의 심층 튜터링을 <span className="font-bold text-white">30일 무제한</span> 경험하세요.
                        </p>

                        <button
                            onClick={handleDeepTutoring}
                            className="bg-yellow-400 text-purple-900 px-10 py-5 rounded-full text-xl font-bold hover:bg-yellow-300 transition transform hover:scale-105 pulse-glow"
                        >
                            📝 간단 학습 진단하기
                        </button>

                        <p className="text-sm mt-4 text-purple-200">카드 등록 불필요 · 즉시 시작</p>
                    </div>
                </div>
            </section>

            {/* Problem Definition Section */}
            <section className="py-20 px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4 text-gray-800">
                        당신의 튜터링이<br />비효율적인 3가지 이유
                    </h2>
                    <p className="text-center text-gray-600 mb-16 text-lg">
                        이 중 하나라도 해당된다면, 당신의 학습 성장은 멈춰있습니다.
                    </p>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-gradient-to-br from-red-50 to-pink-50 p-8 rounded-2xl border-4 border-red-200">
                            <div className="text-5xl mb-4">💰</div>
                            <h3 className="text-2xl font-bold mb-4 text-red-900">비용의 딜레마</h3>
                            <p className="text-gray-700 leading-relaxed">
                                비싼 튜터에게 정작 <span className="font-bold">'사소하고 깊은'</span> 질문은 망설이지 않습니까?<br /><br />
                                <span className="text-red-700 font-bold">질문을 아끼는 순간, 학습 성장은 멈춥니다.</span>
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-8 rounded-2xl border-4 border-orange-200">
                            <div className="text-5xl mb-4">⏰</div>
                            <h3 className="text-2xl font-bold mb-4 text-orange-900">시간의 제약</h3>
                            <p className="text-gray-700 leading-relaxed">
                                강사 스케줄에 맞춰 당신의 가장 중요한 학습 흐름을 끊고 있습니까?<br /><br />
                                <span className="text-orange-700 font-bold">당신의 질문은 새벽 3시에도 기다려야 합니다.</span>
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border-4 border-blue-200">
                            <div className="text-5xl mb-4">🧠</div>
                            <h3 className="text-2xl font-bold mb-4 text-blue-900">수동적 주입</h3>
                            <p className="text-gray-700 leading-relaxed">
                                정답만 받아 적는 교육은 시험장에서 쓸모가 없습니다.<br /><br />
                                <span className="text-blue-700 font-bold">생각하는 방법을 가르치는 파트너가 필요합니다.</span>
                            </p>
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <button
                            onClick={handleStartTutor}
                            className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-full text-xl font-bold hover:scale-105 transition transform cursor-pointer shadow-lg"
                        >
                            ✨ 엔클레이브 튜터가 이 모든 것을 해결합니다.
                        </button>
                    </div>
                </div>
            </section>

            {/* Experience Section (New) */}
            <section className="py-20 px-6 bg-blue-50">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-4xl font-black mb-6 text-gray-800">
                        지금 바로 경험해보세요
                    </h2>
                    <p className="text-xl text-gray-600 mb-10">
                        궁금한 문제의 사진을 올려보세요. <br />
                        <span className="font-bold text-blue-600">엔클레이브 튜터</span>가 즉시 분석하고 대화를 시작합니다.
                    </p>

                    <div className="bg-white p-8 rounded-3xl shadow-xl max-w-2xl mx-auto">
                        <ImageUpload onImageSelect={handleImageUpload} />
                        <p className="text-sm text-gray-500 mt-4">
                            * 이미지를 업로드하면 무료 체험이 즉시 시작됩니다.
                        </p>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-6 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4 text-gray-800">
                        엔클레이브 튜터가<br />사고력과 성적을 3배 높이는 방법
                    </h2>
                    <p className="text-center text-gray-600 mb-16 text-lg">
                        단순한 AI 챗봇이 아닌, 당신의 전담 튜터입니다.
                    </p>

                    <div className="space-y-8">
                        {/* Feature 1 */}
                        <div className="bg-white p-8 rounded-2xl socrates-shadow hover:scale-105 transition">
                            <div className="flex items-start gap-6">
                                <div className="bg-gradient-to-br from-purple-500 to-indigo-600 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                                    🎯
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mb-3 text-gray-800">The Socratic Method</h3>
                                    <p className="text-xl text-purple-900 font-bold mb-4">질문의 꼬리를 물다. 답은 스스로 찾게 됩니다.</p>
                                    <p className="text-gray-700 leading-relaxed text-lg">
                                        당신이 답을 찾을 때까지 꼬리에 꼬리를 무는 질문으로 <span className="font-bold">사고력의 근육</span>을 단련합니다.
                                        답만 주는 일반 Q&A 챗봇과는 차원이 다릅니다.
                                    </p>
                                    <div className="mt-4 inline-block bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-bold">
                                        💡 독점 가치: 사고력 훈련
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="bg-white p-8 rounded-2xl socrates-shadow hover:scale-105 transition">
                            <div className="flex items-start gap-6">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-600 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                                    ⏰
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mb-3 text-gray-800">The Perpetual Tutor</h3>
                                    <p className="text-xl text-blue-900 font-bold mb-4">24/7. 질문이 떠오르는 순간, 튜터는 이미 대기 중.</p>
                                    <p className="text-gray-700 leading-relaxed text-lg">
                                        새벽 3시에도, 출근길에도, <span className="font-bold">당신의 학습 리듬</span>을 깨지 않습니다.
                                        질문이 떠오르는 그 순간 바로 강사급 튜터가 응답합니다.
                                    </p>
                                    <div className="mt-4 inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-bold">
                                        🚀 시간 제약 해결: 24시간 접근성
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-8 rounded-2xl border-4 border-yellow-400 hover:scale-105 transition">
                            <div className="flex items-start gap-6">
                                <div className="bg-gradient-to-br from-yellow-500 to-orange-600 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                                    🏆
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mb-3 text-gray-800">The Outcome Optimizer</h3>
                                    <p className="text-xl text-orange-900 font-bold mb-4">튜터링을 성적으로 전환하세요. 면접, 에세이, 토론까지 AI가 최종 완성합니다.</p>
                                    <p className="text-gray-700 leading-relaxed text-lg">
                                        당신의 튜터링 기록을 기반으로 <span className="font-bold">합격/A+ 등급</span>에 최적화된 결과물을 제공합니다.
                                        사고력 훈련을 넘어, 실제 성과로 연결됩니다.
                                    </p>
                                    <div className="mt-4 flex gap-2 flex-wrap">
                                        <span className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-bold">
                                            📝 에세이 완성
                                        </span>
                                        <span className="bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-bold">
                                            🎤 면접 시뮬레이션
                                        </span>
                                        <span className="bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-bold">
                                            💬 토론 준비
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 실제 튜터 접근 CTA */}
                    <div className="text-center mt-16">
                        <div className="bg-white p-10 rounded-3xl socrates-shadow max-w-3xl mx-auto">
                            <h3 className="text-3xl font-black mb-4 text-gray-800">
                                💬 지금 바로 AI 튜터와 대화 시작하기
                            </h3>
                            <p className="text-lg text-gray-600 mb-6">
                                회원가입 후 즉시 엔클레이브 튜터를 무료로 체험하세요.
                            </p>
                            <button
                                onClick={handleStartTutor}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-12 py-5 rounded-full text-xl font-bold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg"
                            >
                                ✨ 무료로 튜터 시작하기
                            </button>
                            <p className="text-sm text-gray-500 mt-4">
                                카드 등록 불필요 · 이메일만으로 즉시 시작
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section className="py-20 px-6 bg-gray-900 text-white">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4">
                        AI 튜터링의 혁명
                    </h2>
                    <p className="text-center text-2xl mb-4 text-purple-300">
                        당신의 가치는 <span className="line-through text-gray-400">$50</span>이 아닌 <span className="text-yellow-400 font-bold">$29</span>입니다.
                    </p>
                    <p className="text-center text-gray-400 mb-16">
                        스타벅스 커피 몇 잔 값으로 한 달 내내 강사급 파트너를 곁에 두세요.
                    </p>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Trial */}
                        <div className="bg-gray-800 p-8 rounded-2xl border-2 border-gray-700 hover:border-purple-500 transition">
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-bold mb-2">Trial</h3>
                                <div className="text-5xl font-black mb-2">무료</div>
                                <p className="text-gray-400">30분 심층 체험</p>
                            </div>

                            <ul className="space-y-3 mb-8">
                                <li className="flex items-start gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span>엔클레이브식 질문 체험</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span>사고력 진단 리포트</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-400">✓</span>
                                    <span>카드 등록 불필요</span>
                                </li>
                            </ul>

                            <button
                                onClick={handleStartTutor}
                                className="w-full bg-gray-700 hover:bg-gray-600 text-white py-4 rounded-lg font-bold transition"
                            >
                                무료 체험 시작
                            </button>

                            <p className="text-center text-sm text-purple-300 mt-4">
                                💡 지적 충격 경험. 사고력이 커지는 것을 느껴보세요.
                            </p>
                        </div>

                        {/* Premium */}
                        <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 rounded-2xl transform scale-105 relative">
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-6 py-2 rounded-full font-bold text-sm">
                                가장 인기
                            </div>

                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-bold mb-2">Premium</h3>
                                <div className="text-5xl font-black mb-2">₩29,000</div>
                                <p className="text-purple-200">월간 무제한</p>
                            </div>

                            <ul className="space-y-3 mb-8">
                                <li className="flex items-start gap-2">
                                    <span className="text-yellow-300">✓</span>
                                    <span>무제한 심층 대화</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-yellow-300">✓</span>
                                    <span>24/7 접근</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-yellow-300">✓</span>
                                    <span>월간 사고력 리포트</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-yellow-300">✓</span>
                                    <span>학습 기록 저장</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-yellow-300">✓</span>
                                    <span>우선 응답</span>
                                </li>
                            </ul>

                            <button
                                onClick={handleStartTutor}
                                className="w-full bg-yellow-400 hover:bg-yellow-300 text-gray-900 py-4 rounded-lg font-bold transition"
                            >
                                지금 시작하기
                            </button>

                            <p className="text-center text-sm text-yellow-200 mt-4 font-bold">
                                🎯 가장 현명한 투자. 한 달 내내 강사급 파트너를 곁에.
                            </p>
                        </div>

                        {/* Gold */}
                        <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-8 rounded-2xl border-4 border-yellow-300">
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-bold mb-2">Gold</h3>
                                <div className="text-5xl font-black mb-2">₩49,000</div>
                                <p className="text-yellow-100">결과 보장</p>
                            </div>

                            <ul className="space-y-3 mb-8">
                                <li className="flex items-start gap-2">
                                    <span className="text-white">✓</span>
                                    <span>Premium 모든 기능</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-white">✓</span>
                                    <span className="font-bold">면접 시뮬레이션</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-white">✓</span>
                                    <span className="font-bold">에세이 최종 완성</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-white">✓</span>
                                    <span className="font-bold">토론 준비 코칭</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-white">✓</span>
                                    <span className="font-bold">AI 완성도 검토</span>
                                </li>
                            </ul>

                            <button
                                onClick={handleStartTutor}
                                className="w-full bg-white hover:bg-gray-100 text-orange-600 py-4 rounded-lg font-bold transition"
                            >
                                최고 등급 선택
                            </button>

                            <p className="text-center text-sm text-white mt-4 font-bold">
                                🏆 합격은 우연이 아닙니다. 최종 결과물까지 책임집니다.
                            </p>
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <div className="inline-block bg-red-600 text-white px-8 py-4 rounded-full font-bold text-lg pulse-glow">
                            🔥 첫 달 50% 할인 + 면접 시뮬레이션 1회 무료! (기간 한정)
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section className="py-20 px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4 text-gray-800">
                        튜터링 전문가들은 왜<br />엔클레이브 튜터를 추천하는가?
                    </h2>
                    <p className="text-center text-gray-600 mb-16 text-lg">
                        실제 강사들이 인정한 교육의 미래
                    </p>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0">
                                    A
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">現 대치동 OO 학원 강사</h4>
                                    <p className="text-sm text-gray-600">15년 경력 · 수학/과학 전문</p>
                                </div>
                            </div>
                            <p className="text-gray-800 text-lg leading-relaxed italic">
                                "이 AI는 단순히 답을 외우게 하지 않고, <span className="font-bold text-blue-900">학생에게 질문하는 용기</span>를 줍니다.
                                제가 10년간 가르쳐온 방식을 그대로 구현했습니다. <span className="font-bold text-blue-900">교육의 미래</span>입니다."
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-8 rounded-2xl">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="bg-purple-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0">
                                    B
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">現 입시 컨설턴트</h4>
                                    <p className="text-sm text-gray-600">서울대 합격생 200명+ 배출</p>
                                </div>
                            </div>
                            <p className="text-gray-800 text-lg leading-relaxed italic">
                                "학생이 <span className="font-bold text-purple-900">사고력을 기르는 데 실제 강사보다 낫습니다.</span>
                                24시간 질문할 수 있다는 점이 결정적입니다. 비싼 과외보다 이걸 먼저 추천합니다."
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 bg-gradient-to-r from-green-50 to-teal-50 p-8 rounded-2xl border-4 border-green-200">
                        <h3 className="text-2xl font-bold text-center mb-6 text-gray-800">실제 성과</h3>
                        <div className="grid md:grid-cols-3 gap-6 text-center">
                            <div>
                                <div className="text-4xl font-black text-green-600 mb-2">30점↑</div>
                                <p className="text-gray-700">3개월 평균 성적 향상</p>
                            </div>
                            <div>
                                <div className="text-4xl font-black text-blue-600 mb-2">87%</div>
                                <p className="text-gray-700">목표 대학 합격률</p>
                            </div>
                            <div>
                                <div className="text-4xl font-black text-purple-600 mb-2">4.9/5</div>
                                <p className="text-gray-700">학부모 만족도</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA Section */}
            <section className="py-20 px-6 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 text-white">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-4xl md:text-5xl font-black mb-6">
                        지식은 잊어도,<br />사고력은 남습니다.
                    </h2>
                    <p className="text-2xl mb-10 text-purple-100">
                        지금 시작하세요. 30분 무료 체험으로.
                    </p>
                    <button
                        onClick={handleDeepTutoring}
                        className="bg-yellow-400 text-purple-900 px-12 py-6 rounded-full text-2xl font-bold hover:bg-yellow-300 transition transform hover:scale-105 pulse-glow"
                    >
                        📝 간단 학습 진단하기
                    </button>
                    <p className="text-sm mt-6 text-purple-200">카드 등록 불필요 · 30초면 시작 가능</p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-12 px-6">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="text-4xl mb-4">🧠</div>
                    <h3 className="text-xl font-bold text-white mb-2">엔클레이브 튜터</h3>
                    <p className="mb-6">질문을 통해 스스로 깨닫는 진정한 교육</p>
                    <div className="flex justify-center gap-8 text-sm">
                        <a href="#" className="hover:text-white transition">이용약관</a>
                        <a href="#" className="hover:text-white transition">개인정보처리방침</a>
                        <a href="#" className="hover:text-white transition">고객센터</a>
                    </div>
                    <p className="text-sm mt-6">© 2024 Enclave Tutor. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
