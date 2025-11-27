-- 학습 세션 테이블의 student_id를 nullable로 변경
-- (임시 조치: 나중에 user_profiles -> students 조회 로직 추가 시 다시 NOT NULL로 변경 가능)

ALTER TABLE learning_sessions 
ALTER COLUMN student_id DROP NOT NULL;

-- 확인용 쿼리
SELECT column_name, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'learning_sessions' AND column_name = 'student_id';
