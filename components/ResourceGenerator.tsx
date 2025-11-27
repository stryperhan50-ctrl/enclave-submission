import React, { useState } from 'react';
import { Download, Share2, BookOpen, Sparkles, Copy, Check } from 'lucide-react';

type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export default function ResourceGenerator() {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [questionCount, setQuestionCount] = useState(10);
  const [subject, setSubject] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Mock 생성 (실제로는 API 호출)
  const mockGenerate = async () => {
    const mockQuestions: Record<Difficulty, string[]> = {
      beginner: [
        '이 주제를 처음 들었을 때 어떤 생각이 들었나요?',
        '일상생활에서 이것과 비슷한 예를 본 적이 있나요?',
        '이 개념을 친구에게 설명한다면 어떻게 말할 건가요?',
        '왜 이것이 중요하다고 생각하나요?',
        '이것을 이해하는 데 어떤 부분이 어려웠나요?',
        '이미 알고 있던 것과 어떤 연결고리가 있을까요?',
        '이것을 그림으로 그린다면 어떻게 표현할 건가요?',
        '실제로 이것을 경험해본 적이 있나요?',
        '이 개념의 반대는 무엇일까요?',
        '이것을 배우고 나서 생각이 바뀐 점이 있나요?'
      ],
      intermediate: [
        '이 개념과 관련된 다른 개념들은 무엇이 있을까요?',
        '만약 조건이 바뀐다면 결과는 어떻게 달라질까요?',
        '이 방법 말고 다른 접근 방식은 없을까요?',
        '왜 이 방법이 효과적이라고 생각하나요?',
        '이 원리를 다른 분야에도 적용할 수 있을까요?',
        '이 과정에서 가장 중요한 단계는 무엇일까요?',
        '비슷해 보이지만 다른 개념과의 차이점은 무엇인가요?',
        '이것을 실제로 활용한다면 어떤 문제를 해결할 수 있을까요?',
        '당신이 이 방법을 선택한 이유는 무엇인가요?',
        '이 개념을 더 깊이 이해하려면 무엇을 더 알아야 할까요?'
      ],
      advanced: [
        '이 이론의 근본적인 가정은 무엇이며, 그것이 타당한가요?',
        '이 방법론의 한계는 무엇이고, 어떻게 극복할 수 있을까요?',
        '상반된 관점에서 보면 어떤 비판이 가능할까요?',
        '이 개념을 일반화하면 어떤 원리를 도출할 수 있을까요?',
        '역사적으로 이 이론은 어떻게 발전해왔고, 앞으로는 어떻게 변화할까요?',
        '이 접근법의 철학적 함의는 무엇인가요?',
        '더 우아하거나 효율적인 대안이 존재할까요?',
        '이 원리가 성립하지 않는 경우는 언제인가요?',
        '서로 다른 분야의 관점을 융합하면 어떤 통찰을 얻을 수 있을까요?',
        '이 지식이 실재하는 것인가요, 아니면 우리의 해석인가요?'
      ]
    };

    await new Promise(resolve => setTimeout(resolve, 1500));
    return mockQuestions[difficulty].slice(0, questionCount);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    
    try {
      // TODO: 실제 API 호출
      // const response = await fetch('/api/resources/generate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ topic, difficulty, questionCount, subject })
      // });
      // const { questions } = await response.json();
      
      const generatedQuestions = await mockGenerate();
      setQuestions(generatedQuestions);
    } catch (error) {
      console.error('생성 실패:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    const content = `# ${topic} - 엔클레이브 질문 세트\n\n` +
      `**난이도:** ${difficulty === 'beginner' ? '초급' : difficulty === 'intermediate' ? '중급' : '고급'}\n` +
      `**과목:** ${subject || '일반'}\n` +
      `**생성일:** ${new Date().toLocaleDateString('ko-KR')}\n\n` +
      `## 질문 목록\n\n` +
      questions.map((q, i) => `${i + 1}. ${q}`).join('\n\n') +
      `\n\n---\n\n` +
      `💡 **사용 팁:** 이 질문들을 단계적으로 사용하여 학생들의 사고를 자극하세요. ` +
      `답을 바로 주지 말고 학생들이 스스로 발견하도록 유도하는 것이 핵심입니다.\n\n` +
      `🎓 생성: 엔클레이브 AI 튜터`;
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${topic.replace(/\s+/g, '-')}-엔클레이브-질문.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    const text = questions.map((q, i) => `${i + 1}. ${q}`).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const difficultyConfig = {
    beginner: {
      name: '초급',
      desc: '기초 개념 확인',
      color: 'bg-green-100 text-green-800',
      example: '예: "식물은 무엇을 먹고 살까요?"'
    },
    intermediate: {
      name: '중급',
      desc: '관계와 응용 탐색',
      color: 'bg-blue-100 text-blue-800',
      example: '예: "광합성과 호흡은 어떤 관계일까요?"'
    },
    advanced: {
      name: '고급',
      desc: '비판적 사고와 일반화',
      color: 'bg-purple-100 text-purple-800',
      example: '예: "광합성 효율이 100%가 아닌 이유는?"'
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md mb-4">
            <Sparkles className="text-yellow-500" size={24} />
            <span className="font-bold text-gray-900">학습 자료 생성기</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            엔클레이브식 질문 자동 생성
          </h1>
          <p className="text-lg text-gray-600">
            주제만 입력하면 학생들의 사고를 자극하는 질문을 자동으로 만들어드립니다
          </p>
        </div>

        {/* 메인 카드 */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* 입력 폼 */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                <BookOpen size={18} />
                주제 *
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 광합성, 이차방정식, 프랑스 혁명, 인공지능 윤리"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                과목 (선택)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="예: 생물학, 수학, 역사, 철학"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                난이도 *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(Object.entries(difficultyConfig) as [Difficulty, typeof difficultyConfig[Difficulty]][]).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setDifficulty(key)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      difficulty === key
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-2 ${config.color}`}>
                      {config.name}
                    </div>
                    <p className="text-xs text-gray-600">{config.desc}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2 italic">
                {difficultyConfig[difficulty].example}
              </p>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                질문 개수
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  min="5"
                  max="20"
                  className="flex-1"
                />
                <div className="bg-blue-100 text-blue-800 font-bold px-4 py-2 rounded-lg min-w-[60px] text-center">
                  {questionCount}개
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!topic.trim() || isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  생성 중...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  질문 생성하기
                </>
              )}
            </button>
          </div>

          {/* 결과 */}
          {questions.length > 0 && (
            <div className="border-t-2 border-gray-100 pt-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  생성된 질문 ({questions.length}개)
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? '복사됨!' : '복사'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                  >
                    <Download size={18} />
                    다운로드
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {questions.map((question, idx) => (
                  <div
                    key={idx}
                    className="group bg-gradient-to-r from-gray-50 to-blue-50 p-5 rounded-xl border border-gray-200 hover:border-blue-300 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-500 text-white font-bold px-3 py-1 rounded-full text-sm min-w-[44px] text-center">
                        Q{idx + 1}
                      </div>
                      <p className="flex-1 text-gray-800 leading-relaxed pt-0.5">
                        {question}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 사용 팁 */}
              <div className="mt-8 p-6 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200">
                <h3 className="font-bold text-yellow-900 mb-3 flex items-center gap-2">
                  💡 효과적인 사용법
                </h3>
                <ul className="space-y-2 text-sm text-yellow-900">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span><strong>단계적 접근:</strong> 쉬운 질문부터 시작해서 점진적으로 깊이를 더하세요</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span><strong>답 주지 않기:</strong> 학생이 막히더라도 힌트만 주고 스스로 발견하게 하세요</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span><strong>침묵의 힘:</strong> 질문 후 충분한 생각 시간을 주세요 (최소 30초)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span><strong>과정 중시:</strong> 정답보다 사고 과정을 칭찬하세요</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* 안내 */}
        {questions.length === 0 && (
          <div className="mt-8 bg-white rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-gray-900 mb-4">📚 이런 질문들이 생성됩니다</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {(Object.entries(difficultyConfig) as [Difficulty, typeof difficultyConfig[Difficulty]][]).map(([key, config]) => (
                <div key={key} className="p-4 bg-gray-50 rounded-lg">
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-2 ${config.color}`}>
                    {config.name}
                  </div>
                  <p className="text-sm text-gray-600">{config.desc}</p>
                  <p className="text-xs text-gray-500 mt-2 italic">{config.example}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}