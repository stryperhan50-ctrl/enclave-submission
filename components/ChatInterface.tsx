import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { TutorMode, Message } from '@/types';
import ImageUpload from './ImageUpload';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatInterfaceProps {
  mode: TutorMode;
  messages: Message[];
  isLoading: boolean;
  input: string;
  setInput: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  initialImage?: string | null;
}

export default function ChatInterface({
  mode,
  messages,
  isLoading,
  input,
  setInput,
  onSubmit,
  inputRef,
  initialImage
}: ChatInterfaceProps) {
  const [showUpload, setShowUpload] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 메시지 업데이트 시 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // 초기 이미지 설정
  useEffect(() => {
    if (initialImage) {
      setSelectedImage(initialImage);
      setShowUpload(true);
    }
  }, [initialImage]);

  const getModeColor = (mode: TutorMode) => {
    const colors = {
      beginner: 'bg-green-500',
      intermediate: 'bg-blue-500',
      advanced: 'bg-purple-500',
      educator: 'bg-orange-500'
    };
    return colors[mode];
  };

  const handleImageSelect = async (base64: string) => {
    setSelectedImage(base64);
  };

  const handleImageAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/tutor/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: selectedImage,
          mode
        })
      });

      const data = await response.json();

      setInput(`[이미지 분석 요청] ${data.analysis}`);
      setShowUpload(false);
      setSelectedImage(null);

    } catch (error) {
      console.error('Image analysis failed:', error);
      alert('이미지 분석에 실패했습니다.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-[800px] bg-white rounded-2xl shadow-xl border border-gray-200">
      {/* Header */}
      <div className={`px-6 py-4 border-b border-gray-200 ${getModeColor(mode)} bg-opacity-10 flex justify-between items-center`}>
        <div>
          <h3 className="font-bold text-gray-900">엔클레이브 튜터</h3>
          <p className="text-sm text-gray-600">
            {mode === 'beginner' && '초급 모드 - 부드러운 가이드'}
            {mode === 'intermediate' && '중급 모드 - 균형잡힌 도전'}
            {mode === 'advanced' && '고급 모드 - 강력한 엔클레이브'}
            {mode === 'educator' && '교육자 모드 - 협력적 조교'}
          </p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className={`p-2 rounded-lg transition-colors ${showUpload ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'
            }`}
          title="문제 사진 업로드"
        >
          <ImageIcon size={20} />
        </button>
      </div>

      {/* Image Upload Area */}
      {showUpload && (
        <div className="p-4 border-b border-gray-200 bg-gray-50 animate-in slide-in-from-top-2">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold text-sm text-gray-700">📸 문제 사진 올리기</h4>
            <button onClick={() => setShowUpload(false)} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          </div>

          {!selectedImage ? (
            <ImageUpload onImageSelect={handleImageSelect} />
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-gray-200 max-h-60">
                <img src={selectedImage} alt="Selected" className="w-full h-full object-contain bg-black/5" />
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                >
                  <X size={14} />
                </button>
              </div>
              <button
                onClick={handleImageAnalyze}
                disabled={isAnalyzing}
                className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    분석 중...
                  </>
                ) : (
                  '이 문제 분석하고 힌트 받기'
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                ? `${getModeColor(mode)} text-white`
                : 'bg-gray-100 text-gray-900'
                }`}
            >
              {message.role === 'user' ? (
                <div className="text-sm whitespace-pre-wrap">
                  {message.content}
                </div>
              ) : (
                <div className="text-sm prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-strong:text-gray-900 prose-strong:font-bold">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                </div>
              )}
              <div className={`text-xs mt-2 ${message.role === 'user' ? 'text-white opacity-70' : 'text-gray-500'
                }`}>
                {new Date(message.timestamp).toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
              <span className="text-sm text-gray-600">생각 중...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={onSubmit} className="flex gap-3 items-end">
          <textarea
            ref={inputRef as any}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSubmit(e as any);
              }
            }}
            placeholder="메시지를 입력하세요... (Shift+Enter로 줄바꿈)"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[48px] max-h-[200px] overflow-y-auto text-gray-900 bg-white"
            disabled={isLoading}
            rows={1}
            style={{
              height: 'auto',
              minHeight: '48px',
              maxHeight: '200px'
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 200) + 'px';
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${isLoading || !input.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : `${getModeColor(mode)} text-white hover:opacity-90`
              }`}
          >
            <Send size={18} />
            전송
          </button>
        </form>
      </div>
    </div>
  );
}
