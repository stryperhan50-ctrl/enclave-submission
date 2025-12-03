-- =============================================
-- 엔클레이브 튜터 로직 (Supabase PostgreSQL Functions)
-- =============================================

-- 1. 모범 답변 예시 테이블
CREATE TABLE IF NOT EXISTS tutor_examples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mode TEXT NOT NULL CHECK (mode IN ('beginner', 'intermediate', 'advanced', 'educator')),
  user_question TEXT NOT NULL,
  ideal_response TEXT NOT NULL,
  follow_up_questions TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 인덱스 추가
CREATE INDEX IF NOT EXISTS idx_tutor_examples_mode ON tutor_examples(mode);

-- 2. 엔클레이브 전략 생성 함수
CREATE OR REPLACE FUNCTION generate_socratic_strategy(
  p_mode TEXT,
  p_message TEXT,
  p_history JSONB DEFAULT '[]'::JSONB,
  p_student_level TEXT DEFAULT 'intermediate'
)
RETURNS TABLE(
  strategy_type TEXT,
  follow_up_questions TEXT[],
  cognitive_hints TEXT[],
  example_responses TEXT[]
) AS $$
DECLARE
  v_questions TEXT[];
  v_hints TEXT[];
  v_examples TEXT[];
  v_history_length INT;
BEGIN
  -- 대화 이력 길이 확인
  v_history_length := jsonb_array_length(p_history);

  -- 모드별 엔클레이브 전략
  CASE p_mode
    WHEN 'beginner' THEN
      v_questions := ARRAY[
        '이 개념을 자신의 말로 설명해볼 수 있나요?',
        '비슷한 예시를 일상에서 찾아볼 수 있을까요?',
        '이해가 안 되는 부분이 있다면 어디인가요?'
      ];
      v_hints := ARRAY[
        '작은 단계로 나누어 생각해보세요',
        '그림이나 도표로 그려보면 도움이 될 거예요',
        '천천히 하나씩 확인해봅시다'
      ];
      
    WHEN 'intermediate' THEN
      v_questions := ARRAY[
        '이 방법과 다른 방법의 차이점은 무엇일까요?',
        '왜 이런 결과가 나왔을까요?',
        '이 개념을 다른 상황에 적용하면 어떻게 될까요?'
      ];
      v_hints := ARRAY[
        '원인과 결과를 연결해보세요',
        '패턴을 찾아보세요',
        '가정을 의심해보세요'
      ];
      
    WHEN 'advanced' THEN
      v_questions := ARRAY[
        '이 개념의 한계는 무엇일까요?',
        '반례를 찾을 수 있나요?',
        '더 일반화할 수 있을까요?'
      ];
      v_hints := ARRAY[
        '비판적으로 사고하세요',
        '전제를 재검토하세요',
        '철학적으로 접근해보세요'
      ];
      
    WHEN 'educator' THEN
      v_questions := ARRAY[
        '학생들이 이 부분에서 어려워할 것 같나요?',
        '어떻게 설명하면 더 효과적일까요?',
        '평가 기준은 무엇인가요?'
      ];
      v_hints := ARRAY[
        '학생 관점에서 생각하세요',
        '교실 상황을 고려하세요',
        '학습 목표를 명확히 하세요'
      ];
  END CASE;

  -- 모범 답변 예시 가져오기
  SELECT ARRAY_AGG(ideal_response)
  INTO v_examples
  FROM (
    SELECT ideal_response
    FROM tutor_examples
    WHERE mode = p_mode
    ORDER BY created_at DESC
    LIMIT 3
  ) sub;

  RETURN QUERY SELECT 
    p_mode AS strategy_type,
    v_questions,
    v_hints,
    COALESCE(v_examples, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql;

-- 3. 대화 품질 분석 함수
CREATE OR REPLACE FUNCTION analyze_conversation_quality(
  p_session_id UUID
)
RETURNS TABLE(
  total_messages INT,
  student_questions INT,
  tutor_questions INT,
  avg_message_length FLOAT,
  engagement_score FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::INT AS total_messages,
    COUNT(*) FILTER (WHERE role = 'user')::INT AS student_questions,
    COUNT(*) FILTER (WHERE role = 'assistant')::INT AS tutor_questions,
    AVG(LENGTH(content))::FLOAT AS avg_message_length,
    -- 간단한 참여도 점수 (튜터 질문 / 전체 메시지)
    (COUNT(*) FILTER (WHERE role = 'assistant' AND content LIKE '%?%')::FLOAT / 
     NULLIF(COUNT(*)::FLOAT, 0) * 100) AS engagement_score
  FROM session_messages
  WHERE session_id = p_session_id;
END;
$$ LANGUAGE plpgsql;

-- 4. 모범 답변 예시 데이터 삽입
INSERT INTO tutor_examples (mode, user_question, ideal_response, follow_up_questions) VALUES
('beginner', '이차방정식이 뭐예요?', '좋은 질문이에요! 먼저 "방정식"이 무엇인지 알고 있나요? 방정식은 등호(=)를 사용해서 양쪽이 같다는 것을 나타내는 식이에요. 그럼 "이차"는 무슨 뜻일까요?', ARRAY['방정식에 대해 들어본 적 있나요?', '이차라는 말에서 어떤 느낌이 드나요?']),
('intermediate', '미분을 왜 배워야 하나요?', '흥미로운 질문이네요. 혹시 "변화율"이라는 개념을 들어본 적 있나요? 예를 들어, 자동차의 속도가 시간에 따라 어떻게 변하는지 생각해봅시다. 미분이 이런 변화를 설명하는 도구라면, 실생활에서 어디에 쓰일 수 있을까요?', ARRAY['변화율이 무엇인지 설명해볼 수 있나요?', '속도와 가속도의 관계를 생각해본 적 있나요?']),
('advanced', '괴델의 불완전성 정리가 뭔가요?', '매우 깊이 있는 질문이네요. 먼저 "완전성"이 수학에서 무엇을 의미하는지 생각해봅시다. 어떤 시스템이 "완전하다"는 것은 무슨 뜻일까요? 그리고 괴델이 왜 이것을 "불가능하다"고 증명했을까요?', ARRAY['수학적 증명의 한계에 대해 생각해본 적 있나요?', '자기 참조의 역설을 아시나요?'])
ON CONFLICT DO NOTHING;

-- =============================================
-- 5. 시스템 프롬프트 테이블 (Fat Server Architecture)
-- =============================================
CREATE TABLE IF NOT EXISTS system_prompts (
  key TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 정책 (읽기 전용)
ALTER TABLE system_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to system prompts" ON system_prompts FOR SELECT USING (true);

-- 프롬프트 데이터 삽입 (Upsert)
-- ⚠️ 보안 주의: 실제 프롬프트 데이터는 'supabase-secrets.sql' 파일에 분리되어 있습니다.
-- 이 파일은 GitHub에 공개되므로 민감한 정보를 포함하지 마세요.


-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE '✅ 엔클레이브 튜터 로직 및 시스템 프롬프트가 Supabase에 성공적으로 적용되었습니다!';
END $$;
