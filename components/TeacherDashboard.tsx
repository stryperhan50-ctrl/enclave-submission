import React, { useState } from 'react';
import { Users, BookOpen, TrendingUp, Settings, Download, Plus, Search, Filter, BarChart3, Clock, Award } from 'lucide-react';

interface Student {
  id: string;
  name: string;
  grade: string;
  totalSessions: number;
  totalMinutes: number;
  avgUnderstanding: number;
  avgEngagement: number;
  lastActive: Date;
  progress: {
    topic: string;
    completion: number;
  }[];
}

interface Class {
  id: string;
  name: string;
  grade: string;
  studentCount: number;
  subject: string;
}

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'students' | 'reports' | 'questions'>('overview');
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  // Mock 데이터
  const classes: Class[] = [
    { id: '1', name: '1반', grade: '중1', studentCount: 25, subject: '수학' },
    { id: '2', name: '2반', grade: '중1', studentCount: 28, subject: '수학' },
    { id: '3', name: '3반', grade: '중2', studentCount: 24, subject: '과학' }
  ];

  const students: Student[] = [
    {
      id: '1',
      name: '김민준',
      grade: '중1',
      totalSessions: 12,
      totalMinutes: 180,
      avgUnderstanding: 0.85,
      avgEngagement: 0.92,
      lastActive: new Date('2025-11-22'),
      progress: [
        { topic: '일차방정식', completion: 0.9 },
        { topic: '연립방정식', completion: 0.6 }
      ]
    },
    {
      id: '2',
      name: '이서윤',
      grade: '중1',
      totalSessions: 8,
      totalMinutes: 120,
      avgUnderstanding: 0.72,
      avgEngagement: 0.68,
      lastActive: new Date('2025-11-20'),
      progress: [
        { topic: '일차방정식', completion: 0.8 },
        { topic: '연립방정식', completion: 0.4 }
      ]
    },
    {
      id: '3',
      name: '박지호',
      grade: '중1',
      totalSessions: 15,
      totalMinutes: 240,
      avgUnderstanding: 0.95,
      avgEngagement: 0.88,
      lastActive: new Date('2025-11-23'),
      progress: [
        { topic: '일차방정식', completion: 1.0 },
        { topic: '연립방정식', completion: 0.85 }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-lg">
                <Users className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  선생님 관리 도구
                </h1>
                <p className="text-sm text-gray-600">
                  학생들의 학습을 체계적으로 관리하세요
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2">
                <Settings size={16} />
                설정
              </button>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">김선생님</p>
                <p className="text-xs text-gray-600">수학 교사</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-1">
            {[
              { id: 'overview', label: '대시보드', icon: BarChart3 },
              { id: 'classes', label: '반 관리', icon: Users },
              { id: 'students', label: '학생 관리', icon: BookOpen },
              { id: 'reports', label: '리포트', icon: TrendingUp },
              { id: 'questions', label: '질문 세트', icon: Plus }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-6 py-4 font-medium transition-all flex items-center gap-2 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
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
        {activeTab === 'overview' && <OverviewTab classes={classes} students={students} />}
        {activeTab === 'classes' && <ClassesTab classes={classes} />}
        {activeTab === 'students' && <StudentsTab students={students} />}
        {activeTab === 'reports' && <ReportsTab students={students} />}
        {activeTab === 'questions' && <QuestionsTab />}
      </main>
    </div>
  );
}

// 대시보드 탭
function OverviewTab({ classes, students }: { classes: Class[]; students: Student[] }) {
  const totalStudents = students.length;
  const avgUnderstanding = students.reduce((sum, s) => sum + s.avgUnderstanding, 0) / totalStudents;
  const totalMinutes = students.reduce((sum, s) => sum + s.totalMinutes, 0);
  const activeToday = students.filter(s => {
    const today = new Date().toDateString();
    return s.lastActive.toDateString() === today;
  }).length;

  return (
    <div className="space-y-6">
      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="총 학생 수"
          value={totalStudents}
          color="bg-blue-500"
          suffix="명"
        />
        <StatCard
          icon={TrendingUp}
          label="평균 이해도"
          value={Math.round(avgUnderstanding * 100)}
          color="bg-green-500"
          suffix="%"
        />
        <StatCard
          icon={Clock}
          label="총 학습 시간"
          value={Math.round(totalMinutes / 60)}
          color="bg-purple-500"
          suffix="시간"
        />
        <StatCard
          icon={Award}
          label="오늘 활동"
          value={activeToday}
          color="bg-orange-500"
          suffix="명"
        />
      </div>

      {/* 반별 현황 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">반별 현황</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {classes.map(cls => (
            <div key={cls.id} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-gray-900">{cls.name}</h4>
                <span className="text-xs text-gray-600">{cls.grade}</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">과목</span>
                  <span className="font-semibold text-gray-900">{cls.subject}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">학생</span>
                  <span className="font-semibold text-blue-600">{cls.studentCount}명</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 최근 활동 학생 */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">최근 활동 학생 (상위 5명)</h3>
        <div className="space-y-3">
          {students
            .sort((a, b) => b.lastActive.getTime() - a.lastActive.getTime())
            .slice(0, 5)
            .map((student, idx) => (
              <div key={student.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-600">{student.grade}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    이해도 {Math.round(student.avgUnderstanding * 100)}%
                  </p>
                  <p className="text-xs text-gray-600">
                    {student.lastActive.toLocaleDateString('ko-KR')}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

// 반 관리 탭
function ClassesTab({ classes }: { classes: Class[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">반 관리</h2>
        <button className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2">
          <Plus size={18} />
          새 반 추가
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map(cls => (
          <div key={cls.id} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 rounded-xl">
                  <Users className="text-orange-600" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{cls.name}</h3>
                  <p className="text-sm text-gray-600">{cls.grade} · {cls.subject}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">학생 수</span>
                <span className="font-bold text-blue-600">{cls.studentCount}명</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                상세보기
              </button>
              <button className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium">
                관리하기
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 학생 관리 탭
function StudentsTab({ students }: { students: Student[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'understanding' | 'engagement'>('name');

  const filteredStudents = students
    .filter(s => s.name.includes(searchTerm))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'understanding') return b.avgUnderstanding - a.avgUnderstanding;
      return b.avgEngagement - a.avgEngagement;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">학생 관리</h2>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="학생 이름 검색..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="name">이름순</option>
            <option value="understanding">이해도순</option>
            <option value="engagement">참여도순</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredStudents.map(student => (
          <StudentCard key={student.id} student={student} />
        ))}
      </div>
    </div>
  );
}

// 학생 카드 컴포넌트
function StudentCard({ student }: { student: Student }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {student.name[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-bold text-gray-900 text-lg">{student.name}</h3>
              <span className="text-sm text-gray-600">{student.grade}</span>
            </div>
            <div className="flex gap-4 text-sm text-gray-600">
              <span>세션 {student.totalSessions}회</span>
              <span>학습 {Math.round(student.totalMinutes / 60)}시간</span>
              <span>최근 {new Date().getDate() - student.lastActive.getDate()}일 전</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">이해도</p>
            <p className="text-2xl font-bold text-green-600">
              {Math.round(student.avgUnderstanding * 100)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">참여도</p>
            <p className="text-2xl font-bold text-blue-600">
              {Math.round(student.avgEngagement * 100)}%
            </p>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            {expanded ? '접기' : '상세'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
          <h4 className="font-semibold text-gray-900">학습 진행도</h4>
          {student.progress.map((prog, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-700">{prog.topic}</span>
                <span className="font-semibold text-gray-900">{Math.round(prog.completion * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${prog.completion * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 리포트 탭
function ReportsTab({ students }: { students: Student[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">학습 리포트</h2>
        <button className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2">
          <Download size={18} />
          전체 다운로드
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">주간 요약 리포트</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-600 mb-2">총 학습 시간</p>
            <p className="text-3xl font-bold text-blue-700">
              {Math.round(students.reduce((sum, s) => sum + s.totalMinutes, 0) / 60)}시간
            </p>
          </div>
          <div className="p-6 bg-green-50 rounded-xl">
            <p className="text-sm text-green-600 mb-2">평균 이해도</p>
            <p className="text-3xl font-bold text-green-700">
              {Math.round((students.reduce((sum, s) => sum + s.avgUnderstanding, 0) / students.length) * 100)}%
            </p>
          </div>
          <div className="p-6 bg-purple-50 rounded-xl">
            <p className="text-sm text-purple-600 mb-2">평균 참여도</p>
            <p className="text-3xl font-bold text-purple-700">
              {Math.round((students.reduce((sum, s) => sum + s.avgEngagement, 0) / students.length) * 100)}%
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900">학생별 상세 리포트</h4>
          {students.map(student => (
            <div key={student.id} className="p-4 bg-gray-50 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-900">{student.name}</p>
                <p className="text-sm text-gray-600">
                  이해도 {Math.round(student.avgUnderstanding * 100)}% · 
                  참여도 {Math.round(student.avgEngagement * 100)}%
                </p>
              </div>
              <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium flex items-center gap-2">
                <Download size={16} />
                PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 질문 세트 탭
function QuestionsTab() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">커스텀 질문 세트</h2>
        <button className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2">
          <Plus size={18} />
          새 질문 세트 만들기
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="text-orange-600" size={40} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            엔클레이브 질문 세트 생성
          </h3>
          <p className="text-gray-600 mb-6">
            주제를 입력하면 AI가 자동으로 엔클레이브 방식의 질문을 생성합니다
          </p>
          <button className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors font-semibold">
            시작하기 →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QuestionSetCard
          title="일차방정식 기초"
          grade="중1"
          questionCount={10}
          usageCount={15}
        />
        <QuestionSetCard
          title="연립방정식 응용"
          grade="중1"
          questionCount={12}
          usageCount={8}
        />
      </div>
    </div>
  );
}

// 질문 세트 카드
function QuestionSetCard({ title, grade, questionCount, usageCount }: {
  title: string;
  grade: string;
  questionCount: number;
  usageCount: number;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-lg mb-1">{title}</h3>
          <p className="text-sm text-gray-600">{grade}</p>
        </div>
        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
          {questionCount}개 질문
        </span>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        {usageCount}명의 학생이 사용 중
      </p>

      <div className="flex gap-2">
        <button className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
          편집
        </button>
        <button className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium">
          사용하기
        </button>
      </div>
    </div>
  );
}

// 통계 카드 컴포넌트
function StatCard({ icon: Icon, label, value, color, suffix }: {
  icon: any;
  label: string;
  value: number;
  color: string;
  suffix: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-3 ${color} rounded-xl`}>
          <Icon className="text-white" size={24} />
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">
        {value}<span className="text-lg ml-1">{suffix}</span>
      </p>
    </div>
  );
}