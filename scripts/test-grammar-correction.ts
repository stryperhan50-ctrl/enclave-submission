// CodeSpeedster 문법 교정 테스트 케이스

console.log('=== CodeSpeedster 지능형 문법 교정 테스트 ===\n');

import { CodeSpeedster } from '../lib/code-speedster';

// 테스트 케이스 1: 조사 누락 (주격)
const test1 = "학생 공부한다";
const result1 = CodeSpeedster.optimize(test1);
console.log(`테스트 1 - 조사 누락 (주격)`);
console.log(`입력: "${test1}"`);
console.log(`출력: "${result1}"`);
console.log(`예상: "학생이 공부한다."`);
console.log(`통과: ${result1.includes('학생이 공부한다') ? '✓' : '✗'}\n`);

// 테스트 케이스 2: 조사 누락 (주격 - 형용사)
const test2 = "날씨 좋다";
const result2 = CodeSpeedster.optimize(test2);
console.log(`테스트 2 - 조사 누락 (주격 - 형용사)`);
console.log(`입력: "${test2}"`);
console.log(`출력: "${result2}"`);
console.log(`예상: "날씨가 좋다."`);
console.log(`통과: ${result2.includes('날씨가 좋다') ? '✓' : '✗'}\n`);

// 테스트 케이스 3: 조사 누락 (목적격)
const test3 = "책 읽었어요";
const result3 = CodeSpeedster.optimize(test3);
console.log(`테스트 3 - 조사 누락 (목적격)`);
console.log(`입력: "${test3}"`);
console.log(`출력: "${result3}"`);
console.log(`예상: "책을 읽었어요."`);
console.log(`통과: ${result3.includes('책을 읽었') ? '✓' : '✗'}\n`);

// 테스트 케이스 4: 불완전한 문장 종결
const test4 = "이것은 중요";
const result4 = CodeSpeedster.optimize(test4);
console.log(`테스트 4 - 불완전한 문장 종결`);
console.log(`입력: "${test4}"`);
console.log(`출력: "${result4}"`);
console.log(`예상: "이것은 중요합니다."`);
console.log(`통과: ${result4.includes('중요합니다') ? '✓' : '✗'}\n`);

// 테스트 케이스 5: 어순 교정
const test5 = "사과를 나는 먹는다";
const result5 = CodeSpeedster.optimize(test5);
console.log(`테스트 5 - 어순 교정`);
console.log(`입력: "${test5}"`);
console.log(`출력: "${result5}"`);
console.log(`예상: "나는 사과를 먹는다."`);
console.log(`통과: ${result5.includes('나는 사과를 먹는다') ? '✓' : '✗'}\n`);

// 테스트 케이스 6: 복합 오류
const test6 = "학생 책 읽는다";
const result6 = CodeSpeedster.optimize(test6);
console.log(`테스트 6 - 복합 오류 (조사 2개 누락)`);
console.log(`입력: "${test6}"`);
console.log(`출력: "${result6}"`);
console.log(`예상: "학생이 책을 읽는다." 또는 유사한 형태`);
console.log(`결과: ${result6}\n`);

// 테스트 케이스 7: 정상 문장 (변경 없어야 함)
const test7 = "학생이 열심히 공부합니다.";
const result7 = CodeSpeedster.optimize(test7);
console.log(`테스트 7 - 정상 문장 (변경 없어야 함)`);
console.log(`입력: "${test7}"`);
console.log(`출력: "${result7}"`);
console.log(`통과: ${result7 === test7 ? '✓' : '✗'}\n`);

console.log('=== 테스트 완료 ===');
