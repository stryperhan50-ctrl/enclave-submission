/**
 * LANGUAGE FILTER ENGINE
 * API Response Optimizer & Accelerator
 * 
 * 핵심 기능:
 * 1. 언어 감지 및 검증 (한국어/영어만 허용)
 * 2. 다국어 필터링 (러시아어, 일본어, 중국어 등 제거)
 * 3. 한국어 정제 및 최적화
 * 4. 응답 속도 최적화
 */

import { franc } from 'franc-min';

export class CodeSpeedster {
    /**
     * 언어 감지 및 검증
     * franc 라이브러리를 사용하여 응답의 주요 언어를 감지
     */
    static detectLanguage(text: string): {
        language: string;
        isValid: boolean;
        confidence: string;
    } {
        // franc는 ISO 639-3 코드 반환
        // kor = Korean, eng = English, und = undefined (감지 불가)
        const detectedLang = franc(text);

        const validLanguages = ['kor', 'eng', 'und']; // und는 짧은 텍스트에서 나올 수 있음
        const isValid = validLanguages.includes(detectedLang);

        return {
            language: detectedLang,
            isValid,
            confidence: detectedLang === 'und' ? 'low' : 'high'
        };
    }

    /**
     * 응답 최적화 및 정제
     * 한국어와 영어, 숫자, 기본 문장부호만 허용
     */
    static optimize(response: string): string {
        let processed = response;

        // 1. 러시아어 제거 (Cyrillic script)
        processed = processed.replace(/[\u0400-\u04FF]/g, '');

        // 2. 일본어 제거 (Hiragana, Katakana, Kanji)
        processed = processed.replace(/[\u3040-\u309F]/g, ''); // Hiragana
        processed = processed.replace(/[\u30A0-\u30FF]/g, ''); // Katakana
        processed = processed.replace(/[\u4E00-\u9FFF]/g, ''); // Kanji/한자

        // 3. 중국어 간체/번체 추가 범위 제거
        processed = processed.replace(/[\u3400-\u4DBF]/g, ''); // CJK Extension A
        processed = processed.replace(/[\uF900-\uFAFF]/g, ''); // CJK Compatibility

        // 4. 아랍어 제거
        processed = processed.replace(/[\u0600-\u06FF]/g, '');

        // 5. 태국어 제거
        processed = processed.replace(/[\u0E00-\u0E7F]/g, '');

        // 6. 기타 비-라틴 문자 제거 (한글, 영어, 숫자, 기본 문장부호 제외)
        // 허용: 한글(가-힣), 영어(a-zA-Z), 숫자(0-9), 공백, 기본 문장부호
        processed = processed.replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s.,!?'"()\-:;%]/g, '');

        // 7. 불필요한 공백 정리
        processed = processed.replace(/\s+/g, ' ').trim();

        // 8. 마침표/쉼표 정규화 (전각 문자 -> 반각 문자)
        processed = processed.replace(/。/g, '.');
        processed = processed.replace(/，/g, ',');
        processed = processed.replace(/、/g, ',');
        processed = processed.replace(/！/g, '!');
        processed = processed.replace(/？/g, '?');

        // 9. 기본 문법/맞춤법 교정 (간단 정규식 기반)
        processed = this.intelligentGrammarCorrection(processed);

        return processed;
    }

    /**
     * 조사(josa) 누락 감지 및 복원
     * 한국어 조사가 빠진 경우를 감지하고 적절한 조사를 추가
     */
    private static detectMissingParticles(text: string): string {
        let result = text;

        // 패턴 1: 명사 + 공백 + 동사 (주격 조사 누락)
        // 예: "학생 공부한다" → "학생이 공부한다"
        result = result.replace(/([가-힣]+)\s+(공부|생각|말|행동|움직|달리|뛰|걷|먹|마시|읽|쓰|보|듣|느끼|알|모르|이해|배우|가르치|설명|질문|대답|시작|끝|계속|멈추|변화|성장|발전|노력|시도|도전|성공|실패|완성|준비|연습|복습|예습|정리|분석|비교|선택|결정|판단|평가|관찰|발견|탐구|연구|실험|증명|확인|검토|수정|개선|보완|강화|약화|증가|감소|상승|하락|확대|축소|확장|수축)(한다|했다|할|하는|하고|하며|하면|하니|해|했|합니다|했습니다)/g, '$1이 $2$3');

        // 패턴 2: 명사 + 공백 + 형용사 (주격 조사 누락)
        // 예: "날씨 좋다" → "날씨가 좋다"
        result = result.replace(/([가-힣]+)\s+(좋|나쁘|크|작|많|적|높|낮|빠르|느리|쉬|어렵|간단|복잡|중요|필요|가능|불가능|적절|부적절|명확|불명확|정확|부정확|안전|위험|유용|무용|효과적|비효과적|효율적|비효율적|합리적|비합리적|논리적|비논리적|과학적|비과학적|창의적|독창적|일반적|특별|평범|특이|정상|비정상|자연스럽|부자연스럽|편리|불편|편안|불편|행복|불행|즐겁|슬프|기쁘|화나|무섭|두렵|놀랍|신기|재미있|지루|흥미롭|따분|피곤|힘들|쉬|편하|불편하|아프|건강)(다|은|습니다|어요|아요|네요|죠)/g, '$1가 $2$3');

        // 패턴 3: 명사 + 공백 + 동사 (목적격 조사 누락)
        // 예: "책 읽었어요" → "책을 읽었어요"
        result = result.replace(/([가-힣]+)\s+(읽|쓰|보|듣|먹|마시|만들|그리|그|찍|찍|촬영|녹음|녹화|편집|수정|삭제|저장|복사|붙여넣|이동|전송|공유|업로드|다운로드|설치|제거|실행|종료|열|닫|켜|끄|누르|클릭|터치|스와이프|드래그|선택|해제|입력|출력|검색|찾|발견|확인|점검|조사|연구|분석|비교|평가|판단|결정|선택|구매|판매|교환|반품|주문|배송|수령|사용|활용|적용|실행|진행|완료|제출|발표|설명|소개|안내|알림|공지|전달|보고|요청|신청|등록|가입|탈퇴|로그인|로그아웃)(었|는|을|고|어|아|습니다|어요|아요|네요|죠)/g, '$1을 $2$3');

        return result;
    }

    /**
     * 불완전한 문장 종결 감지 및 보완
     * 문장이 어색하게 끝나는 경우 적절한 종결어미 추가
     */
    private static fixIncompleteSentences(text: string): string {
        let result = text;

        // 패턴 1: 형용사/동사 어간만 있고 종결어미 없음
        // 예: "이것은 중요" → "이것은 중요합니다"
        result = result.replace(/([가-힣]+은|는|이|가)\s+([가-힣]+)$/g, (match, particle, word) => {
            // 이미 종결어미가 있는지 확인
            if (/다|요|네요|죠|ㅂ니다|습니다/.test(word)) {
                return match;
            }
            // 종결어미 추가
            return `${particle} ${word}합니다`;
        });

        // 패턴 2: 동사 어간 + 조사로 끝나는 경우
        // 예: "공부하" → "공부합니다"
        result = result.replace(/([가-힣]+하)$/g, '$1ㅂ니다');

        return result;
    }

    /**
     * 기본적인 어순 교정
     * 한국어 기본 어순(SOV)에 맞지 않는 경우 교정
     */
    private static correctWordOrder(text: string): string {
        let result = text;

        // 패턴: 목적어(을/를) + 주어(은/는/이/가) + 동사 → 주어 + 목적어 + 동사
        // 예: "사과를 나는 먹는다" → "나는 사과를 먹는다"
        result = result.replace(/([가-힣]+을|를)\s+([가-힣]+은|는|이|가)\s+([가-힣]+다|습니다|어요|아요)/g, '$2 $1 $3');

        return result;
    }

    /**
     * 지능형 문법 교정 (통합)
     * - 조사 누락 복원
     * - 불완전한 문장 보완
     * - 어순 교정
     * - 기본 구두점 정리
     */
    private static intelligentGrammarCorrection(text: string): string {
        let result = text;

        // 1. 어순 교정 (먼저 수행)
        result = this.correctWordOrder(result);

        // 2. 조사 누락 복원
        result = this.detectMissingParticles(result);

        // 3. 불완전한 문장 보완
        result = this.fixIncompleteSentences(result);

        // 4. 기본 구두점 정리
        // 연속된 구두점 하나로 압축
        result = result.replace(/([.,!?:;]){2,}/g, '$1');

        // 문장 구분을 위해 마침표가 없으면 추가 (단, 이미 ? ! 로 끝나면 제외)
        result = result.replace(/([^.!?])$/g, '$1.');

        // 앞뒤 공백 정리
        result = result.trim();

        return result;
    }

    /**
     * 혼합 언어 감지 (영어/외계어 섞임 방지)
     * 허용된 기술 용어 외의 영어가 포함되어 있는지 확인
     */
    static detectMixedLanguage(text: string): { hasMixed: boolean; invalidWords: string[] } {
        // 기술 용어 화이트리스트 (소문자로 비교)
        const ALLOWED_TERMS = new Set([
            'ai', 'api', 'cpu', 'ram', 'gpu', 'html', 'css', 'js', 'sql', 'db',
            'ui', 'ux', 'rls', 'json', 'http', 'https', 'url', 'uri', 'sdk',
            'ide', 'npm', 'node', 'react', 'next', 'vue', 'aws', 'gcp', 'azure',
            'gpt', 'llm', 'rag', 'socrates', 'tutor', 'vs', 'code', 'app', 'web',
            'pdf', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'dom', 'div', 'span',
            'id', 'class', 'pw', 'email', 'sns', 'kakao', 'google', 'apple',
            'linux', 'mac', 'windows', 'os', 'ios', 'android', 'pc', 'mobile',
            'wifi', 'bluetooth', 'lte', '5g', 'usb', 'ssd', 'hdd', 'iot',
            'vr', 'ar', 'mr', 'xr', 'metaverse', 'nft', 'blockchain', 'bitcoin',
            'eth', 'btc', 'defi', 'dao', 'web3', 'saas', 'paas', 'iaas',
            'b2b', 'b2c', 'c2c', 'o2o', 'kpi', 'okr', 'roi', 'ceo', 'cto',
            'cfo', 'coo', 'cmo', 'hr', 'pr', 'ir', 'cs', 'as', 'vip', 'mvp',
            'faq', 'qna', 'notice', 'event', 'news', 'blog', 'vlog', 'youtube',
            'instagram', 'facebook', 'twitter', 'tiktok', 'linkedin', 'github',
            'gitlab', 'bitbucket', 'jira', 'slack', 'notion', 'discord', 'zoom',
            'meet', 'teams', 'skype', 'line', 'wechat', 'whatsapp', 'telegram'
        ]);

        // 영단어 추출 (2글자 이상)
        const englishWords = text.match(/[a-zA-Z]{2,}/g) || [];
        const invalidWords: string[] = [];

        for (const word of englishWords) {
            if (!ALLOWED_TERMS.has(word.toLowerCase())) {
                invalidWords.push(word);
            }
        }

        return {
            hasMixed: invalidWords.length > 0,
            invalidWords
        };
    }

    /**
     * 응답 품질 검증 (언어 감지 포함)
     */
    static validate(response: string): {
        isValid: boolean;
        issues: string[];
        detectedLanguage?: string;
    } {
        const issues: string[] = [];

        // 0. 언어 감지
        const langDetection = this.detectLanguage(response);

        if (!langDetection.isValid && langDetection.language !== 'und') {
            issues.push(`잘못된 언어 감지: ${langDetection.language} (한국어 또는 영어만 허용)`);
        }

        // 1. 한국어 포함 여부 확인
        const koreanChars = (response.match(/[가-힣]/g) || []).length;
        if (koreanChars === 0) {
            issues.push("한국어가 포함되지 않았습니다.");
        }

        // 2. 응답 길이 확인
        if (response.length < 5) {
            issues.push("응답이 너무 짧습니다.");
        }

        // 3. 외국어 문자 검출
        const hasCyrillic = /[\u0400-\u04FF]/.test(response);
        const hasJapanese = /[\u3040-\u309F\u30A0-\u30FF]/.test(response);
        const hasChinese = /[\u4E00-\u9FFF]/.test(response);

        if (hasCyrillic) issues.push("러시아어 문자가 포함되어 있습니다.");
        if (hasJapanese) issues.push("일본어 문자가 포함되어 있습니다.");
        if (hasChinese) issues.push("한자가 포함되어 있습니다.");

        // 4. 혼합 언어(잡음) 검출
        const mixedCheck = this.detectMixedLanguage(response);
        if (mixedCheck.hasMixed) {
            // 너무 많은 영단어가 섞여 있으면 문제로 간주 (예: 3개 이상)
            // 단, 짧은 문장에서는 1개라도 있으면 의심
            if (mixedCheck.invalidWords.length > 2 || (response.length < 50 && mixedCheck.invalidWords.length > 0)) {
                issues.push(`허용되지 않은 영단어가 포함됨: ${mixedCheck.invalidWords.slice(0, 3).join(', ')}...`);
            }
        }

        return {
            isValid: issues.length === 0,
            issues,
            detectedLanguage: langDetection.language
        };
    }

    /**
     * 실행 래퍼 (속도 측정 포함)
     */
    static async run<T>(
        taskName: string,
        task: () => Promise<T>
    ): Promise<T> {
        const start = Date.now();
        try {
            const result = await task();
            const duration = Date.now() - start;
            console.log(`[Language Filter] ${taskName}: ${duration}ms`);
            return result;
        } catch (error) {
            const duration = Date.now() - start;
            console.error(`[Language Filter] ${taskName} Failed (${duration}ms):`, error);
            throw error;
        }
    }
}
