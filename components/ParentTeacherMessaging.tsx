import React, { useState } from 'react';
import { Send, User, CheckCheck, Clock, Paperclip, Star, AlertCircle } from 'lucide-react';

type Message = {
  id: number;
  sender: 'parent' | 'teacher';
  content: string;
  timestamp: Date;
  read: boolean;
  priority?: 'normal' | 'urgent';
  attachments?: string[];
};

type Conversation = {
  studentName: string;
  teacherName: string;
  subject: string;
  lastMessage: string;
  unreadCount: number;
  timestamp: Date;
};

const mockConversations: Conversation[] = [
  {
    studentName: '김학생',
    teacherName: '박선생님',
    subject: '수학',
    lastMessage: '이차방정식 부분 추가 설명 부탁드립니다',
    unreadCount: 2,
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    studentName: '김학생',
    teacherName: '이선생님',
    subject: '과학',
    lastMessage: '실험 과제 제출 완료했습니다',
    unreadCount: 0,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2)
  }
];

const mockMessages: Message[] = [
  {
    id: 1,
    sender: 'parent',
    content: '안녕하세요 선생님, 아이가 이차방정식을 어려워하는 것 같아요. 집에서 어떻게 도와주면 좋을까요?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    read: true
  },
  {
    id: 2,
    sender: 'teacher',
    content: '안녕하세요! 학생이 기초 개념은 잘 이해하고 있습니다. 다만 응용 문제에서 약간 어려움이 있어요. 첨부한 연습 문제를 함께 풀어보시면 도움이 될 것 같습니다.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23),
    read: true,
    attachments: ['practice_problems.pdf']
  },
  {
    id: 3,
    sender: 'parent',
    content: '감사합니다! 함께 풀어보겠습니다. 혹시 추가로 추천해주실 수 있는 온라인 자료가 있을까요?',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 22),
    read: true
  },
  {
    id: 4,
    sender: 'teacher',
    content: '칸 아카데미의 이차방정식 강의를 추천드립니다. 학생 수준에 맞춰서 설명이 잘 되어 있어요.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false
  },
  {
    id: 5,
    sender: 'teacher',
    content: '그리고 다음 주 화요일에 추가 보충 수업이 있는데, 참여하시면 좋을 것 같습니다.',
    timestamp: new Date(Date.now() - 1000 * 60 * 29),
    read: false,
    priority: 'urgent'
  }
];

export default function ParentTeacherMessaging() {
  const [selectedConversation, setSelectedConversation] = useState(0);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [inputMessage, setInputMessage] = useState('');
  const [view, setView] = useState<'parent' | 'teacher'>('parent');

  const handleSend = () => {
    if (!inputMessage.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      sender: view,
      content: inputMessage,
      timestamp: new Date(),
      read: false
    };

    setMessages([...messages, newMessage]);
    setInputMessage('');
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString('ko-KR');
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            💬 학부모-선생님 메시지
          </h1>
          
          <div className="flex gap-2">
            <button
              onClick={() => setView('parent')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'parent'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              학부모 보기
            </button>
            <button
              onClick={() => setView('teacher')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'teacher'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              선생님 보기
            </button>
          </div>
        </div>
      </div>

      {/* 메인 */}
      <div className="flex-1 overflow-hidden flex max-w-7xl mx-auto w-full">
        {/* 대화 목록 */}
        <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h2 className="font-bold text-gray-900 mb-4">대화 목록</h2>
            
            <div className="space-y-2">
              {mockConversations.map((conv, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedConversation(idx)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    selectedConversation === idx
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-gray-900">{conv.teacherName}</p>
                      <p className="text-sm text-gray-500">{conv.subject}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 truncate mb-1">
                    {conv.lastMessage}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatTime(conv.timestamp)}
                  </p>
                </button>
              ))}
            </div>

            <button className="w-full mt-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium">
              + 새 대화 시작
            </button>
          </div>
        </div>

        {/* 메시지 영역 */}
        <div className="flex-1 flex flex-col bg-gray-50">
          {/* 대화 헤더 */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  {mockConversations[selectedConversation].teacherName[0]}
                </div>
                <div>
                  <p className="font-bold text-gray-900">
                    {mockConversations[selectedConversation].teacherName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {mockConversations[selectedConversation].subject} 담당
                  </p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Star size={20} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <AlertCircle size={20} className="text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* 메시지 목록 */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-4 max-w-4xl mx-auto">
              {messages.map((msg) => {
                const isOwnMessage = msg.sender === view;
                
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isOwnMessage && (
                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        T
                      </div>
                    )}
                    
                    <div className={`max-w-lg ${isOwnMessage ? 'order-1' : 'order-2'}`}>
                      {msg.priority === 'urgent' && (
                        <div className="mb-1 flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle size={14} />
                          <span className="font-medium">긴급</span>
                        </div>
                      )}
                      
                      <div
                        className={`rounded-2xl px-5 py-3 ${
                          isOwnMessage
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-blue-500">
                            {msg.attachments.map((file, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 text-sm"
                              >
                                <Paperclip size={16} />
                                <span>{file}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className={`flex items-center gap-2 mt-1 px-1 ${
                        isOwnMessage ? 'justify-end' : 'justify-start'
                      }`}>
                        <p className="text-xs text-gray-400">
                          {formatTime(msg.timestamp)}
                        </p>
                        {isOwnMessage && (
                          msg.read ? (
                            <CheckCheck size={14} className="text-blue-500" />
                          ) : (
                            <Clock size={14} className="text-gray-400" />
                          )
                        )}
                      </div>
                    </div>

                    {isOwnMessage && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 order-2">
                        P
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 입력창 */}
          <div className="bg-white border-t border-gray-200 p-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3">
                <button className="p-3 hover:bg-gray-100 rounded-lg transition-colors">
                  <Paperclip size={20} className="text-gray-600" />
                </button>
                
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                
                <button
                  onClick={handleSend}
                  disabled={!inputMessage.trim()}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Send size={20} />
                  전송
                </button>
              </div>
              
              <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <span>긴급 메시지로 표시</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}