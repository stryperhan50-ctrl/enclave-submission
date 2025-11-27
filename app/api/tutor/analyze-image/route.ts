import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { image, file, mode } = await req.json();

        if (!image && !file) {
            return NextResponse.json(
                { error: '파일이 제공되지 않았습니다.' },
                { status: 400 }
            );
        }

        let contentToAnalyze = '';
        let fileType = 'image';

        // 파일 타입별 처리
        if (file) {
            const { data, type, name } = file;

            if (type === 'application/pdf') {
                // PDF 텍스트 추출
                try {
                    const pdf = require('pdf-parse');
                    const base64Data = data.split(',')[1] || data;
                    const buffer = Buffer.from(base64Data, 'base64');
                    const pdfData = await pdf(buffer);
                    contentToAnalyze = pdfData.text;
                    fileType = 'pdf';
                    console.log(`[PDF 추출] ${name}: ${contentToAnalyze.length}자`);
                } catch (error) {
                    console.error('PDF 파싱 오류:', error);
                    return NextResponse.json(
                        { error: 'PDF 파일을 읽을 수 없습니다.' },
                        { status: 400 }
                    );
                }
            } else if (type === 'text/plain') {
                // TXT 파일 읽기
                try {
                    const base64Data = data.split(',')[1] || data;
                    const buffer = Buffer.from(base64Data, 'base64');
                    contentToAnalyze = buffer.toString('utf-8');
                    fileType = 'txt';
                    console.log(`[TXT 읽기] ${name}: ${contentToAnalyze.length}자`);
                } catch (error) {
                    console.error('TXT 파싱 오류:', error);
                    return NextResponse.json(
                        { error: 'TXT 파일을 읽을 수 없습니다.' },
                        { status: 400 }
                    );
                }
            }
        }

        // TODO: 실제 Gemini Vision API 또는 Claude Vision API 연동
        // 현재는 Mock 응답 반환

        await new Promise(resolve => setTimeout(resolve, 2000)); // 2초 딜레이 시뮬레이션

        let mockAnalysis = '';

        if (fileType === 'pdf') {
            mockAnalysis = `[PDF 자료 분석 결과]
    
이 자료는 학습 교재의 일부분이군요.

주요 내용을 파악했습니다:
${contentToAnalyze.substring(0, 200)}...

이 자료를 바탕으로 몇 가지 질문을 드려볼게요:

1. 이 자료의 핵심 개념은 무엇이라고 생각하시나요?
2. 어떤 부분이 가장 이해하기 어려우셨나요?
3. 실생활에서 이 개념을 어떻게 적용할 수 있을까요?

천천히 생각해보시고, 궁금한 점을 질문해주세요!`;
        } else if (fileType === 'txt') {
            mockAnalysis = `[텍스트 질문 분석 결과]
    
질문 내용을 확인했습니다:
"${contentToAnalyze.substring(0, 150)}..."

좋은 질문이네요! 직접 답을 알려드리는 대신, 스스로 생각해볼 수 있도록 도와드리겠습니다:

1. 이 문제와 관련된 핵심 개념은 무엇일까요?
2. 비슷한 문제를 풀어본 경험이 있나요?
3. 어떤 부분에서 막히셨나요?

하나씩 차근차근 풀어봅시다!`;
        } else {
            mockAnalysis = `[이미지 분석 결과]
    
이 문제는 '이차방정식의 근의 공식'에 관한 것이군요.
    
직접 답을 알려주는 대신, 몇 가지 질문을 드려볼게요:
    
1. 근의 공식에서 판별식(D)이 무엇인지 기억나시나요?
2. 이 식에서 a, b, c의 값은 각각 무엇일까요?
3. 판별식의 부호에 따라 근의 개수가 어떻게 달라지나요?
    
천천히 생각해보시고, 첫 번째 단계부터 차근차근 풀어봅시다!`;
        }

        return NextResponse.json({ analysis: mockAnalysis });

    } catch (error) {
        console.error('File Analysis Error:', error);
        return NextResponse.json(
            { error: '파일 분석 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}
