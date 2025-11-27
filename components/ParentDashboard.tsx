import React, { useState } from 'react';
import { User, TrendingUp, Clock, Book, Award, Calendar, MessageCircle, Download, Bell, Heart, Brain, Target, Zap, ChevronRight, ChevronDown } from 'lucide-react';

interface Child {
  id: string;
  name: string;
  grade: string;
  school: string;
  subject: string;
}

interface WeeklyStats {
  totalMinutes: number;
  sessionCount: number;
  avgUnderstanding: number;
  avgEngagement: number;
  topicsStudied: string[];
  improvement: number;
}

interface Session {
  id: string;
  date: Date;
  duration: number;
  topic: string;
  mode: string;
  understanding: number;
  engagement: number;
  aiNotes: string;
}

export default function ParentDashboard() {
  const [selectedChild, setSelectedChild] = useState<string>('1');
  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'sessions' | 'messages'>('overview');

  // Mock 데이터
  const children: Child[] = [
    { id: '1', name: '김민준', grade: '중1', school: '서울중학교', subject: '수학' },
    { id: '2', name: '김서윤', grade: '초5', school: '서울초등학교', subject: '영어' }
  ];

  const weeklyStats: WeeklyStats = {
    totalMinutes: 180,
    sessionCount: 8,
    avgUnderstanding: 0.85,
    avgEngagement: 0.92,
    topicsStudied: ['일차방정식', '연립방정식', '부등식'],
    improvement: 12
  };

  const recentSessions: Session[] = [
    {
      id: '1',
      date: new Date('2025-11-23'),
      duration: 25,
      topic: '일차방정식',
      mode: '중급',
      understanding: 0.9,
      engagement: 0.95,
      aiNotes: '오늘 민준이는 일차방정식을 매우 잘 이해했습니다. 스스로 문제를 풀어내는 모습이 인상적이었습니다.'
    },
    {
      id: '2',
      date: new Date('2025-11-22'),
      duration: 30,
      topic: '연립방정식',
      mode: '중급',
      understanding: 0.75,
      engagement: 0.85,
      aiNotes: '연립방정식의 기본 개념은 이해했으나, 응용 문제에서 약간 어려움을 보였습니다. 추가 연습을 권장합니다.'
    },
    {
      id: '3',
      date: new Date('2025-11-21'),
      duration: 20,
      topic: '부등식',
      mode: '초급',
      understanding: 0.88,
      engagement: 0.90,
      aiNotes: '부등식의 개념을 빠르게 습득했습니다. 자신감이 높아진 것 같습니다.'
    }
  ];

  const selectedChildData = children.find(c => c.id === selectedChild);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-pink-500 to-purple-500 rounded-lg">
                <Heart className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  학부모 대시보드
                </h1>
                <p className="text-sm text-gray-600">
                  자녀의 학습 상황을 한눈에 확인하세요
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell size={22} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">김학부모님</p>
                <p className="text-xs text-gray-600">{children.length}명 자녀</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Child Selector */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-3">
            {children.map(child => (
              <button
                key={child.id}
                onClick={() => setSelectedChild(child.id)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  selectedChild === child.id
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User size={18} />
                  <div className="text-left">
                    <p className="font-bold">{child.name}</p>
                    <p className="text-xs opacity-90">{child.grade} · {child.subject}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-1">
            {[
              { id: 'overview', label: '전체 현황', icon: TrendingUp },
              { id: 'progress', label: '학습 진도', icon: Target },
              { id: 'sessions', label: '세션 기록', icon: Book },
              { id: 'messages', label: 'AI 선생님 의견', icon: MessageCircle }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-6 py-4 font-medium transition-all flex items-center gap-2 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <OverviewTab 
            child={selectedChildData!} 
            stats={weeklyStats} 
            recentSessions={recentSessions}
          />
        )}
        {activeTab === 'progress' && (
          <ProgressTab child={selectedChildData!} stats={weeklyStats} />
        )}
        {activeTab === 'sessions' && (
          <SessionsTab sessions={recentSessions} />
        )}
        {activeTab === 'messages' && (
          <MessagesTab sessions={recentSessions} />
        )}
      </main>
    </div>
  );
}

// 전체 현황 탭
function OverviewTab({ child, stats, recentSessions }: {
  child: Child;
  stats: WeeklyStats;
  recentSessions: Session[];
}) {
  return (
    <div className="space-y-6">
      {/* 학생 정보 카드 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {child.name[0]}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{child.name}</h2>
            <p className="text-gray-600">{child.school} · {child.grade}</p>
            <div className="flex gap-4 mt-3">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                {child.subject}
              </span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                엔클레이브 AI 학습 중
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">이번 주 개선도</p>
            <p className="text-3xl font-bold text-green-600">+{stats.improvement}%</p>
          </div>
        </div>
      </div>

      {/* 주간 통계 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={Clock}
          label="이번 주 학습 시간"
          value={`${Math.round(stats.totalMinutes / 60)}시간 ${stats.totalMinutes % 60}분`}
          color="bg-blue-500"
        />
        <StatCard
          icon={Book}
          label="완료한 세션"
          value={`${stats.sessionCount}회`}
          color="bg-purple-500"
        />
        <StatCard
          icon={TrendingUp}
          label="평균 이해도"
          value={`${Math.round(stats.avgUnderstanding * 100)}%`}
          color="bg-green-500"
        />
        <StatCard
          icon={Zap}
          label="평균 참여도"
          value={`${Math.round(stats.avgEngagement * 100)}%`}
          color="bg-orange-500"
        />
      </div>

      {/* 학습 벡터 상태 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          🎯 현재 학습 상태
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          AI가 실시간으로 분석한 {child.name}의 학습 상태입니다
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <VectorCard
            icon={Brain}
            label="인지 부하"
            value={0.6}
            color="red"
            description="적절한 난이도로 학습 중"
          />
          <VectorCard
            icon={Heart}
            label="감정 상태"
            value={0.85}
            color="yellow"
            description="긍정적이고 편안한 상태"
          />
          <VectorCard
            icon={Target}
            label="이해도"
            value={stats.avgUnderstanding}
            color="green"
            description="개념을 잘 이해하고 있음"
          />
          <VectorCard
            icon={Zap}
            label="참여도"
            value={stats.avgEngagement}
            color="blue"
            description="능동적으로 참여 중"
          />
        </div>
      </div>

      {/* 이번 주 학습 주제 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          📚 이번 주 학습 주제
        </h3>
        <div className="flex flex-wrap gap-3">
          {stats.topicsStudied.map((topic, idx) => (
            <div key={idx} className="px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full font-semibold">
              {topic}
            </div>
          ))}
        </div>
      </div>

      {/* 최근 세션 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            최근 학습 활동
          </h3>
          <button className="text-purple-600 hover:text-purple-700 font-semibold text-sm flex items-center gap-1">
            전체보기 <ChevronRight size={16} />
          </button>
        </div>
        <div className="space-y-3">
          {recentSessions.slice(0, 3).map(session => (
            <SessionCard key={session.id} session={session} compact />
          ))}
        </div>
      </div>
    </div>
  );
}

// 학습 진도 탭
function ProgressTab({ child, stats }: { child: Child; stats: WeeklyStats }) {
  const progressData = [
    { month: '9월', understanding: 65, engagement: 70 },
    { month: '10월', understanding: 75, engagement: 80 },
    { month: '11월', understanding: 85, engagement: 92 }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          📈 3개월 학습 성장 추이
        </h3>
        
        {/* 간단한 차트 */}
        <div className="space-y-6">
          {progressData.map((data, idx) => (
            <div key={idx}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900">{data.month}</span>
                <div className="flex gap-4 text-sm">
                  <span className="text-green-600">이해도 {data.understanding}%</span>
                  <span className="text-blue-600">참여도 {data.engagement}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 transition-all duration-500"
                      style={{ width: `${data.understanding}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${data.engagement}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 주제별 진도 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          📖 주제별 학습 진도
        </h3>
        <div className="space-y-4">
          {[
            { topic: '일차방정식', completion: 95, mastery: 'high' },
            { topic: '연립방정식', completion: 70, mastery: 'medium' },
            { topic: '부등식', completion: 45, mastery: 'low' }
          ].map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-900">{item.topic}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${
                    item.mastery === 'high' ? 'text-green-600' :
                    item.mastery === 'medium' ? 'text-yellow-600' :
                    'text-orange-600'
                  }`}>
                    {item.mastery === 'high' ? '우수' :
                     item.mastery === 'medium' ? '보통' : '연습 필요'}
                  </span>
                  <span className="text-gray-600">{item.completion}%</span>
                </div>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    item.mastery === 'high' ? 'bg-green-500' :
                    item.mastery === 'medium' ? 'bg-yellow-500' :
                    'bg-orange-500'
                  }`}
                  style={{ width: `${item.completion}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI 추천 */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-purple-900 mb-3 flex items-center gap-2">
          <Brain size={24} />
          AI 선생님의 추천
        </h3>
        <p className="text-purple-800 mb-4">
          {child.name}이는 일차방정식을 매우 잘 이해했습니다. 
          연립방정식을 조금 더 연습하면 완전히 숙달할 수 있을 것 같습니다.
          부등식은 이제 시작 단계이니 천천히 진행하는 것을 권장합니다.
        </p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold">
            맞춤 학습 계획 받기
          </button>
        </div>
      </div>
    </div>
  );
}

// 세션 기록 탭
function SessionsTab({ sessions }: { sessions: Session[] }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">세션 기록</h2>
        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2">
          <Download size={18} />
          전체 다운로드
        </button>
      </div>
      
      {sessions.map(session => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
}

// AI 의견 탭
function MessagesTab({ sessions }: { sessions: Session[] }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          💬 AI 선생님의 학습 피드백
        </h3>
        <p className="text-gray-600 mb-6">
          각 세션마다 AI 튜터가 작성한 학습 피드백입니다
        </p>
        
        <div className="space-y-4">
          {sessions.map(session => (
            <div key={session.id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-purple-500 rounded-full flex-shrink-0">
                  <MessageCircle className="text-white" size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{session.topic}</p>
                      <p className="text-sm text-gray-600">
                        {session.date.toLocaleDateString('ko-KR')} · {session.duration}분
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                        이해도 {Math.round(session.understanding * 100)}%
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                        참여도 {Math.round(session.engagement * 100)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {session.aiNotes}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 종합 의견 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          📊 이번 주 종합 의견
        </h3>
        <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
          <p className="text-gray-800 leading-relaxed mb-4">
            이번 주 학습 활동을 분석한 결과, 학생은 전반적으로 매우 긍정적인 학습 태도를 보였습니다.
            특히 일차방정식 분야에서 뛰어난 이해력을 보였으며, 스스로 문제를 해결하려는 적극적인 자세가 인상적이었습니다.
          </p>
          <p className="text-gray-800 leading-relaxed mb-4">
            연립방정식에서는 기본 개념은 잘 이해했으나, 복잡한 응용 문제에서 약간의 어려움을 겪었습니다.
            하지만 포기하지 않고 계속 도전하는 모습이 좋았습니다.
          </p>
          <div className="pt-4 border-t border-purple-200">
            <p className="font-semibold text-purple-900 mb-2">권장사항:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>연립방정식 응용 문제 추가 연습</li>
              <li>하루 20-30분 정도의 짧은 학습 시간 유지</li>
              <li>이해한 내용을 자신의 말로 설명해보는 연습</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// 통계 카드
function StatCard({ icon: Icon, label, value, color }: {
  icon: any;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className={`p-3 ${color} rounded-xl w-fit mb-3`}>
        <Icon className="text-white" size={24} />
      </div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// 벡터 카드
function VectorCard({ icon: Icon, label, value, color, description }: {
  icon: any;
  label: string;
  value: number;
  color: string;
  description: string;
}) {
  const colors = {
    red: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-50' },
    yellow: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-50' },
    green: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-50' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-50' }
  };

  const colorSet = colors[color as keyof typeof colors];

  return (
    <div className={`p-4 ${colorSet.light} rounded-xl`}>
      <div className="flex items-center gap-3 mb-3">
        <Icon className={colorSet.text} size={20} />
        <span className="font-semibold text-gray-900">{label}</span>
        <span className={`ml-auto text-sm font-bold ${colorSet.text}`}>
          {Math.round(value * 100)}%
        </span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${colorSet.bg} transition-all duration-700`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
      <p className="text-xs text-gray-600">{description}</p>
    </div>
  );
}

// 세션 카드
function SessionCard({ session, compact }: { session: Session; compact?: boolean }) {
  const [expanded, setExpanded] = useState(!compact);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="font-bold text-gray-900 text-lg">{session.topic}</h4>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
              {session.mode} 모드
            </span>
          </div>
          <div className="flex gap-4 text-sm text-gray-600 mb-3">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {session.date.toLocaleDateString('ko-KR')}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {session.duration}분
            </span>
          </div>
          <div className="flex gap-3">
            <div className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-semibold">
              이해도 {Math.round(session.understanding * 100)}%
            </div>
            <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold">
              참여도 {Math.round(session.engagement * 100)}%
            </div>
          </div>
        </div>
        {compact && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="ml-4 p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-900 mb-2">AI 선생님 의견:</p>
          <p className="text-gray-700 leading-relaxed">{session.aiNotes}</p>
        </div>
      )}
    </div>
  );
}