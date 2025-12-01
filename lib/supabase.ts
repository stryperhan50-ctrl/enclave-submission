// =============================================
// Supabase 클라이언트 & 헬퍼 함수
// =============================================

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// 환경 변수
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Supabase 클라이언트 (클라이언트 사이드용)
export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey);

// 클라이언트용 Supabase 인스턴스 생성 함수
export function createClient() {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey);
}

// =============================================
// 인증 관련
// =============================================

export async function createUserProfile(userId: string, email: string, profile: {
  full_name: string;
  role: 'student' | 'teacher' | 'parent';
  school_name?: string;
  grade?: string;
  subject?: string;
}) {
  console.log('=== createUserProfile START ===');
  console.log('userId:', userId);
  console.log('email:', email);
  console.log('profile:', profile);

  // 2. user_profiles 수동 생성 (트리거가 없으므로)
  console.log('Inserting into user_profiles...');
  const { error: profileError } = await supabase
    .from('user_profiles')
    .insert({
      id: userId,
      email: email,
      full_name: profile.full_name,
      role: profile.role,
      school_name: profile.school_name,
      grade: profile.grade,
      subject: profile.subject
    });

  if (profileError) {
    console.error('Profile Creation Error:', profileError);
    throw new Error(`프로필 생성 실패: ${profileError.message}`);
  }
  console.log('user_profiles insert SUCCESS');

  // 3. 역할별 추가 테이블 생성
  if (profile.role === 'student') {
    console.log('Inserting into students table...');
    const { error: studentError } = await supabase.from('students').insert({
      user_id: userId,
      grade: profile.grade || '',
      school_name: profile.school_name || ''
    });
    if (studentError) {
      console.error('Student Creation Error:', studentError);
      throw new Error(`학생 정보 생성 실패: ${studentError.message}`);
    }
    console.log('students insert SUCCESS');
  } else if (profile.role === 'teacher') {
    console.log('Inserting into teachers table...');
    const { error: teacherError } = await supabase.from('teachers').insert({
      user_id: userId,
      school_name: profile.school_name || '',
      subject: profile.subject || ''
    });
    if (teacherError) {
      console.error('Teacher Creation Error:', teacherError);
      throw new Error(`교사 정보 생성 실패: ${teacherError.message}`);
    }
    console.log('teachers insert SUCCESS');
  } else if (profile.role === 'parent') {
    console.log('Inserting into parents table...');
    const { error: parentError } = await supabase.from('parents').insert({
      user_id: userId
    });
    if (parentError) {
      console.error('Parent Creation Error:', parentError);
      throw new Error(`학부모 정보 생성 실패: ${parentError.message}`);
    }
    console.log('parents insert SUCCESS');
  }

  console.log('=== createUserProfile SUCCESS ===');
  return { success: true };
}

export async function signUp(email: string, password: string, profile?: {
  full_name: string;
  role: 'student' | 'teacher' | 'parent';
  school_name?: string;
  grade?: string;
  subject?: string;
}) {
  // 1. Auth 회원가입
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: profile ? {
        full_name: profile.full_name,
        role: profile.role
      } : undefined
    }
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('User creation failed');

  console.log('SignUp Auth Data:', authData);

  // 2. 프로필 생성 (분리된 함수 사용) - 프로필 정보가 있을 때만 실행
  if (profile) {
    await createUserProfile(authData.user.id, email, profile);
  }

  console.log('SignUp completed successfully');
  return { data: authData, error: null };
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  return { data, error };
}

export async function signOut() {
  try {
    console.log('SignOut: Starting logout process...');

    // Supabase 세션 삭제
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('SignOut: Supabase logout error:', error);
      throw error;
    }

    console.log('SignOut: Supabase session cleared');

    // 로컬 스토리지 정리 (추가 안전장치)
    if (typeof window !== 'undefined') {
      localStorage.clear();
      sessionStorage.clear();
      console.log('SignOut: Local storage cleared');
    }

    return { error: null };
  } catch (error) {
    console.error('SignOut: Failed with error:', error);

    // 에러가 발생해도 로컬 스토리지는 정리
    if (typeof window !== 'undefined') {
      localStorage.clear();
      sessionStorage.clear();
    }

    return { error };
  }
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return profile;
}

// =============================================
// 학습 세션 관련
// =============================================

export async function startSession(studentId: string, mode: string, topic?: string) {
  const { data, error } = await supabase
    .from('learning_sessions')
    .insert({
      student_id: studentId,
      mode,
      topic
    })
    .select()
    .single();

  return { data, error };
}

export async function endSession(sessionId: string, stats: {
  duration_minutes: number;
  message_count: number;
  avg_understanding: number;
  avg_engagement: number;
  ai_notes?: string;
}) {
  const { data, error } = await supabase
    .from('learning_sessions')
    .update({
      ended_at: new Date().toISOString(),
      ...stats
    })
    .eq('id', sessionId)
    .select()
    .single();

  return { data, error };
}

export async function saveMessage(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  vectors?: {
    cognitiveLoad: number;
    emotion: number;
    understanding: number;
    engagement: number;
  }
) {
  const { error } = await supabase
    .from('session_messages')
    .insert({
      session_id: sessionId,
      role,
      content,
      vectors
    });

  return { error };
}

export async function getSessionMessages(sessionId: string) {
  const { data, error } = await supabase
    .from('session_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });

  return { data, error };
}

export async function getStudentSessions(studentId: string, limit = 10) {
  const { data, error } = await supabase
    .from('learning_sessions')
    .select('*')
    .eq('student_id', studentId)
    .order('started_at', { ascending: false })
    .limit(limit);

  return { data, error };
}

// =============================================
// 학생 관련
// =============================================

export async function getStudentProfile(userId: string) {
  const { data, error } = await supabase
    .from('students')
    .select(`
      *,
      user_profiles!inner(*)
    `)
    .eq('user_id', userId)
    .single();

  return { data, error };
}

export async function updateStudentStats(studentId: string, stats: {
  total_sessions?: number;
  total_minutes?: number;
  avg_understanding?: number;
  avg_engagement?: number;
}) {
  const { data, error } = await supabase
    .from('students')
    .update(stats)
    .eq('id', studentId)
    .select()
    .single();

  return { data, error };
}

// =============================================
// 선생님 관련
// =============================================

export async function getTeacherClasses(teacherId: string) {
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .eq('teacher_id', teacherId);

  return { data, error };
}

export async function getClassStudents(classId: string) {
  const { data, error } = await supabase
    .from('class_students')
    .select(`
      *,
      students!inner(
        *,
        user_profiles!inner(*)
      )
    `)
    .eq('class_id', classId);

  return { data, error };
}

export async function createClass(teacherId: string, classData: {
  name: string;
  grade: string;
  subject: string;
  description?: string;
}) {
  const { data, error } = await supabase
    .from('classes')
    .insert({
      teacher_id: teacherId,
      ...classData
    })
    .select()
    .single();

  return { data, error };
}

export async function addStudentToClass(classId: string, studentId: string) {
  const { data, error } = await supabase
    .from('class_students')
    .insert({
      class_id: classId,
      student_id: studentId
    })
    .select()
    .single();

  return { data, error };
}

// =============================================
// 학부모 관련
// =============================================

export async function getParentChildren(parentId: string) {
  const { data, error } = await supabase
    .from('parent_children')
    .select(`
      *,
      students!inner(
        *,
        user_profiles!inner(*)
      )
    `)
    .eq('parent_id', parentId);

  return { data, error };
}

export async function linkChildToParent(
  parentId: string,
  studentId: string,
  relationship: string
) {
  const { data, error } = await supabase
    .from('parent_children')
    .insert({
      parent_id: parentId,
      student_id: studentId,
      relationship
    })
    .select()
    .single();

  return { data, error };
}

export async function getChildSessions(studentId: string, startDate: Date, endDate: Date) {
  const { data, error } = await supabase
    .from('learning_sessions')
    .select('*')
    .eq('student_id', studentId)
    .gte('started_at', startDate.toISOString())
    .lte('started_at', endDate.toISOString())
    .order('started_at', { ascending: false });

  return { data, error };
}

// =============================================
// 학습 진도 관련
// =============================================

export async function updateProgress(
  studentId: string,
  sessionId: string,
  progressData: {
    topic: string;
    completion: number;
    understanding_score: number;
    engagement_score: number;
    mastery_level: 'low' | 'medium' | 'high';
    notes?: string;
  }
) {
  // 기존 진도 확인
  const { data: existing } = await supabase
    .from('learning_progress')
    .select('*')
    .eq('student_id', studentId)
    .eq('topic', progressData.topic)
    .single();

  if (existing) {
    // 업데이트
    const { data, error } = await supabase
      .from('learning_progress')
      .update({
        ...progressData,
        session_id: sessionId
      })
      .eq('id', existing.id)
      .select()
      .single();

    return { data, error };
  } else {
    // 새로 생성
    const { data, error } = await supabase
      .from('learning_progress')
      .insert({
        student_id: studentId,
        session_id: sessionId,
        ...progressData
      })
      .select()
      .single();

    return { data, error };
  }
}

export async function getStudentProgress(studentId: string) {
  const { data, error } = await supabase
    .from('learning_progress')
    .select('*')
    .eq('student_id', studentId)
    .order('updated_at', { ascending: false });

  return { data, error };
}

// =============================================
// 리포트 관련
// =============================================

export async function generateReport(
  studentId: string,
  reportType: 'weekly' | 'monthly' | 'custom',
  startDate: Date,
  endDate: Date
) {
  // 기간 내 세션 가져오기
  const { data: sessions } = await getChildSessions(studentId, startDate, endDate);

  if (!sessions || sessions.length === 0) {
    return { data: null, error: new Error('해당 기간에 세션이 없습니다') };
  }

  // 통계 계산
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0);
  const avgUnderstanding = sessions.reduce((sum, s) => sum + (s.avg_understanding || 0), 0) / totalSessions;
  const avgEngagement = sessions.reduce((sum, s) => sum + (s.avg_engagement || 0), 0) / totalSessions;
  const topicsStudied = Array.from(new Set(sessions.map(s => s.topic).filter(Boolean)));

  // AI 요약 생성 (실제로는 Claude API 호출)
  const aiSummary = `이번 기간 동안 총 ${totalSessions}회의 학습 세션을 진행했습니다. 평균 이해도는 ${Math.round(avgUnderstanding * 100)}%로 양호한 수준입니다.`;

  // 리포트 저장
  const { data, error } = await supabase
    .from('reports')
    .insert({
      student_id: studentId,
      report_type: reportType,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      total_sessions: totalSessions,
      total_minutes: totalMinutes,
      avg_understanding: avgUnderstanding,
      avg_engagement: avgEngagement,
      topics_studied: topicsStudied,
      ai_summary: aiSummary
    })
    .select()
    .single();

  return { data, error };
}

export async function getStudentReports(studentId: string) {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  return { data, error };
}

// =============================================
// 알림 관련
// =============================================

export async function createNotification(
  userId: string,
  notification: {
    title: string;
    message: string;
    type: 'session' | 'progress' | 'report' | 'system';
    link?: string;
  }
) {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      ...notification
    })
    .select()
    .single();

  return { data, error };
}

export async function getNotifications(userId: string, unreadOnly = false) {
  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })
    .limit(20);

  return { data, error };
}

export async function markNotificationAsRead(notificationId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .select()
    .single();

  return { data, error };
}

// =============================================
// 실시간 구독
// =============================================

export function subscribeToSessions(studentId: string, callback: (payload: any) => void) {
  return supabase
    .channel('sessions')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'learning_sessions',
        filter: `student_id=eq.${studentId}`
      },
      callback
    )
    .subscribe();
}

export function subscribeToNotifications(userId: string, callback: (payload: any) => void) {
  return supabase
    .channel('notifications')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe();
}