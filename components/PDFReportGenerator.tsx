import React, { useState } from 'react';
import { Download, FileText, Calendar, TrendingUp, Award, Clock, BarChart3, CheckCircle } from 'lucide-react';

type ReportType = 'weekly' | 'monthly' | 'custom';
type ReportFormat = 'summary' | 'detailed' | 'progress';

export default function PDFReportGenerator() {
  const [reportType, setReportType] = useState<ReportType>('weekly');
  const [reportFormat, setReportFormat] = useState<ReportFormat>('summary');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeMessages, setIncludeMessages] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState(false);

  // Mock 리포트 데이터
  const reportData = {
    studentName: '김학생',
    period: '2025.11.17 - 2025.11.23',
    summary: {
      totalSessions: 7,
      totalMinutes: 245,
      totalQuestions: 89,
      averageUnderstanding: 82,
      averageEngagement: 88,
      streak: 7
    },
    achievements: [
      { name: '일주일 연속', icon: '🔥', date: '2025.11.23' },
      { name: '질문왕 50', icon: '❓', date: '2025.11.21' }
    ],
    strengths: [
      '논리적 사고력이 뛰어남',
      '어려운 문제도 포기하지 않음',
      '질문의 깊이가 점점 깊어지고 있음'
    ],
    improvements: [
      '기초 개념 복습 권장',
      '충분한 생각 시간 필요',
      '실생활 연결 연습 필요'
    ],
    topTopics: [
      { topic: '이차방정식', sessions: 3, understanding: 85 },
      { topic: '광합성', sessions: 2, understanding: 78 },
      { topic: '프랑스 혁명', sessions: 2, understanding: 90 }
    ]
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    // Mock: 실제로는 서버에서 PDF 생성
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setGeneratedReport(true);
    setIsGenerating(false);
  };

  const handleDownload = () => {
    // Mock: 실제로는 생성된 PDF 다운로드
    const content = generateMarkdownReport();
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `학습리포트_${reportData.studentName}_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateMarkdownReport = () => {
    return `# 학습 리포트

**학생:** ${reportData.studentName}  
**기간:** ${reportData.period}  
**생성일:** ${new Date().toLocaleDateString('ko-KR')}

---

## 📊 학습 요약

- **총 학습 세션:** ${reportData.summary.totalSessions}회
- **총 학습 시간:** ${reportData.summary.totalMinutes}분
- **답변한 질문:** ${reportData.summary.totalQuestions}개
- **평균 이해도:** ${reportData.summary.averageUnderstanding}%
- **평균 참여도:** ${reportData.summary.averageEngagement}%
- **연속 학습:** ${reportData.summary.streak}일

## 🏆 달성한 업적

${reportData.achievements.map(a => `- ${a.icon} **${a.name}** (${a.date})`).join('\n')}

## 💪 강점

${reportData.strengths.map(s => `- ${s}`).join('\n')}

## 📈 개선 영역

${reportData.improvements.map(i => `- ${i}`).join('\n')}

## 📚 주요 학습 주제

${reportData.topTopics.map(t => `
### ${t.topic}
- 학습 횟수: ${t.sessions}회
- 이해도: ${t.understanding}%
`).join('\n')}

---

**생성:** 엔클레이브 AI 튜터  
**문의:** support@socrates-tutor.com`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md mb-4">
            <FileText className="text-blue-500" size={24} />
            <span className="font-bold text-gray-900">PDF 리포트 생성</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            학습 리포트 자동 생성
          </h1>
          <p className="text-lg text-gray-600">
            학생의 학습 현황을 전문적인 리포트로 자동 생성합니다
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 설정 패널 */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              리포트 설정
            </h2>

            {/* 기간 선택 */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                리포트 기간
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'weekly', label: '주간', desc: '지난 7일' },
                  { value: 'monthly', label: '월간', desc: '지난 30일' },
                  { value: 'custom', label: '사용자 지정', desc: '기간 선택' }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => setReportType(option.value as ReportType)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      reportType === option.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-bold text-gray-900 mb-1">{option.label}</p>
                    <p className="text-xs text-gray-600">{option.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 포맷 선택 */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                리포트 포맷
              </label>
              <div className="space-y-2">
                {[
                  { value: 'summary', label: '요약', desc: '핵심 지표만 간단히' },
                  { value: 'detailed', label: '상세', desc: '모든 학습 세션 포함' },
                  { value: 'progress', label: '진행도', desc: '성장 과정 중심' }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => setReportFormat(option.value as ReportFormat)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      reportFormat === option.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-bold text-gray-900">{option.label}</p>
                    <p className="text-sm text-gray-600">{option.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 추가 옵션 */}
            <div className="mb-6 space-y-3">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                포함할 내용
              </label>
              
              <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="checkbox"
                  checked={includeCharts}
                  onChange={(e) => setIncludeCharts(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300"
                />
                <div>
                  <p className="font-medium text-gray-900">차트 포함</p>
                  <p className="text-sm text-gray-600">학습 그래프 및 시각화</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                <input
                  type="checkbox"
                  checked={includeMessages}
                  onChange={(e) => setIncludeMessages(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300"
                />
                <div>
                  <p className="font-medium text-gray-900">선생님 코멘트</p>
                  <p className="text-sm text-gray-600">교사 피드백 포함</p>
                </div>
              </label>
            </div>

            {/* 생성 버튼 */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  생성 중...
                </>
              ) : (
                <>
                  <FileText size={20} />
                  리포트 생성하기
                </>
              )}
            </button>
          </div>

          {/* 미리보기 */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              미리보기
            </h2>

            {!generatedReport ? (
              <div className="text-center py-12">
                <FileText size={64} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  리포트를 생성하면 여기에 미리보기가 표시됩니다
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 리포트 헤더 */}
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    학습 리포트
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <User size={16} />
                      {reportData.studentName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={16} />
                      {reportData.period}
                    </span>
                  </div>
                </div>

                {/* 핵심 지표 */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <p className="text-sm text-blue-600 mb-1">총 학습 시간</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {reportData.summary.totalMinutes}분
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-xl">
                    <p className="text-sm text-green-600 mb-1">평균 이해도</p>
                    <p className="text-2xl font-bold text-green-900">
                      {reportData.summary.averageUnderstanding}%
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-xl">
                    <p className="text-sm text-purple-600 mb-1">학습 세션</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {reportData.summary.totalSessions}회
                    </p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-xl">
                    <p className="text-sm text-orange-600 mb-1">연속 학습</p>
                    <p className="text-2xl font-bold text-orange-900">
                      {reportData.summary.streak}일
                    </p>
                  </div>
                </div>

                {/* 강점 */}
                <div className="bg-green-50 p-4 rounded-xl">
                  <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                    <CheckCircle size={20} />
                    강점
                  </h4>
                  <ul className="space-y-2">
                    {reportData.strengths.map((strength, idx) => (
                      <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                        <span className="text-green-600 mt-1">•</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 개선 영역 */}
                <div className="bg-blue-50 p-4 rounded-xl">
                  <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <TrendingUp size={20} />
                    개선 영역
                  </h4>
                  <ul className="space-y-2">
                    {reportData.improvements.map((improvement, idx) => (
                      <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 다운로드 버튼 */}
                <button
                  onClick={handleDownload}
                  className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Download size={20} />
                  PDF 다운로드
                </button>

                <p className="text-xs text-gray-500 text-center">
                  * 현재는 Markdown 형식으로 다운로드됩니다
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 안내 */}
        <div className="mt-8 bg-white rounded-xl p-6 shadow-md">
          <h3 className="font-bold text-gray-900 mb-4">📄 리포트 활용 팁</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="font-medium text-blue-900 mb-2">학부모용</p>
              <p>자녀의 학습 현황을 한눈에 파악하고 적절한 지원을 제공하세요</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="font-medium text-green-900 mb-2">교사용</p>
              <p>학생별 맞춤 피드백과 학습 계획 수립에 활용하세요</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="font-medium text-purple-900 mb-2">학생용</p>
              <p>자신의 성장을 확인하고 학습 동기를 높이세요</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 누락된 import
const User = Clock;