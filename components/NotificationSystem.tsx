import React, { useState, useEffect } from 'react';
import { Bell, X, Check, MessageSquare, Trophy, Calendar, BookOpen, AlertTriangle, Info, CheckCircle } from 'lucide-react';

type NotificationType = 'message' | 'achievement' | 'reminder' | 'alert' | 'info';

type Notification = {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  priority?: 'low' | 'medium' | 'high';
};

const mockNotifications: Notification[] = [
  {
    id: 1,
    type: 'achievement',
    title: '🏆 새로운 뱃지 획득!',
    message: '"일주일 연속" 뱃지를 획득했습니다!',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    read: false,
    priority: 'medium'
  },
  {
    id: 2,
    type: 'message',
    title: '💬 새 메시지',
    message: '박선생님이 메시지를 보냈습니다',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    read: false,
    priority: 'high'
  },
  {
    id: 3,
    type: 'reminder',
    title: '📅 학습 리마인더',
    message: '오늘 30분 학습 목표를 달성하세요!',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
    priority: 'medium'
  },
  {
    id: 4,
    type: 'alert',
    title: '⚠️ 연속 기록 위험',
    message: '오늘 학습하지 않으면 7일 연속 기록이 끊깁니다',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    read: true,
    priority: 'high'
  },
  {
    id: 5,
    type: 'info',
    title: '💡 새로운 기능',
    message: '학습 자료 생성기를 사용해보세요!',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    read: true,
    priority: 'low'
  }
];

export default function NotificationSystem() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [showPanel, setShowPanel] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [showToast, setShowToast] = useState(false);
  const [toastNotification, setToastNotification] = useState<Notification | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // 새 알림 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newNotif: Notification = {
          id: Date.now(),
          type: ['message', 'achievement', 'reminder'][Math.floor(Math.random() * 3)] as NotificationType,
          title: '새 알림',
          message: '테스트 알림입니다',
          timestamp: new Date(),
          read: false,
          priority: 'medium'
        };
        
        setNotifications(prev => [newNotif, ...prev]);
        setToastNotification(newNotif);
        setShowToast(true);
        
        // 5초 후 토스트 숨김
        setTimeout(() => setShowToast(false), 5000);
      }
    }, 30000); // 30초마다

    return () => clearInterval(interval);
  }, []);

  const markAsRead = (id: number) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getIcon = (type: NotificationType) => {
    const icons = {
      message: MessageSquare,
      achievement: Trophy,
      reminder: Calendar,
      alert: AlertTriangle,
      info: Info
    };
    return icons[type];
  };

  const getColor = (type: NotificationType) => {
    const colors = {
      message: 'bg-blue-100 text-blue-600',
      achievement: 'bg-yellow-100 text-yellow-600',
      reminder: 'bg-green-100 text-green-600',
      alert: 'bg-red-100 text-red-600',
      info: 'bg-purple-100 text-purple-600'
    };
    return colors[type];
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
    return `${days}일 전`;
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  return (
    <>
      {/* 알림 아이콘 버튼 */}
      <div className="fixed top-6 right-6 z-50">
        <button
          onClick={() => setShowPanel(!showPanel)}
          className="relative p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
        >
          <Bell size={24} className="text-gray-700" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* 알림 패널 */}
      {showPanel && (
        <div className="fixed top-20 right-6 w-96 bg-white rounded-2xl shadow-2xl z-40 max-h-[600px] flex flex-col">
          {/* 헤더 */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                알림 {unreadCount > 0 && `(${unreadCount})`}
              </h3>
              <button
                onClick={() => setShowPanel(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                전체
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === 'unread'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                읽지 않음
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium"
                >
                  모두 읽음
                </button>
              )}
            </div>
          </div>

          {/* 알림 목록 */}
          <div className="flex-1 overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell size={48} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">알림이 없습니다</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notif) => {
                  const Icon = getIcon(notif.type);
                  
                  return (
                    <div
                      key={notif.id}
                      className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                        !notif.read ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => markAsRead(notif.id)}
                    >
                      <div className="flex gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getColor(notif.type)}`}>
                          <Icon size={20} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className={`font-medium ${!notif.read ? 'text-gray-900' : 'text-gray-700'}`}>
                              {notif.title}
                            </p>
                            {!notif.read && (
                              <span className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2">
                            {notif.message}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">
                              {formatTime(notif.timestamp)}
                            </span>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="text-xs text-gray-400 hover:text-red-600 transition-colors"
                            >
                              삭제
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 설정 버튼 */}
          <div className="p-4 border-t border-gray-200">
            <button className="w-full py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
              알림 설정
            </button>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
      {showToast && toastNotification && (
        <div className="fixed top-6 right-24 z-50 animate-slide-in-right">
          <div className="bg-white rounded-xl shadow-2xl p-4 w-80 border-l-4 border-blue-500">
            <div className="flex gap-3">
              <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
                <Bell size={20} className="text-blue-600" />
              </div>
              
              <div className="flex-1">
                <p className="font-bold text-gray-900 mb-1">
                  {toastNotification.title}
                </p>
                <p className="text-sm text-gray-600">
                  {toastNotification.message}
                </p>
              </div>
              
              <button
                onClick={() => setShowToast(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              >
                <X size={18} className="text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 알림 설정 모달 (간단 버전) */}
      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </>
  );
}

// DB 스키마 (Supabase)
/*
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES learner_profiles(id),
  type TEXT CHECK (type IN ('message', 'achievement', 'reminder', 'alert', 'info')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- 알림 설정
CREATE TABLE notification_settings (
  user_id UUID PRIMARY KEY REFERENCES learner_profiles(id),
  email_enabled BOOLEAN DEFAULT TRUE,
  push_enabled BOOLEAN DEFAULT TRUE,
  message_notifications BOOLEAN DEFAULT TRUE,
  achievement_notifications BOOLEAN DEFAULT TRUE,
  reminder_notifications BOOLEAN DEFAULT TRUE,
  daily_digest BOOLEAN DEFAULT FALSE,
  quiet_hours_start TIME,
  quiet_hours_end TIME
);
*/