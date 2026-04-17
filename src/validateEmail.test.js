const validateEmail = require('./validateEmail');

describe('validateEmail', () => {

  // --- 유효한 이메일 ---
  describe('유효한 이메일', () => {
    test('일반적인 이메일은 { valid: true }를 반환한다', () => {
      expect(validateEmail('user@example.com')).toEqual({ valid: true });
    });

    test('서브도메인이 있는 이메일도 유효하다', () => {
      expect(validateEmail('user@mail.example.com')).toEqual({ valid: true });
    });

    test('+ 기호가 포함된 이메일도 유효하다', () => {
      expect(validateEmail('user+tag@example.com')).toEqual({ valid: true });
    });
  });

  // --- null / 빈 문자열 ---
  describe('null 또는 빈 문자열', () => {
    test('null이면 { valid: false }를 반환한다', () => {
      const result = validateEmail(null);
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('빈 문자열이면 { valid: false }를 반환한다', () => {
      const result = validateEmail('');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('undefined이면 { valid: false }를 반환한다', () => {
      const result = validateEmail(undefined);
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- @ 포함 여부 ---
  describe('@ 기호', () => {
    test('@가 없으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('userexample.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/@/);
    });

    test('@가 두 개 이상이면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- @ 앞 (local part) ---
  describe('@ 앞 문자 존재', () => {
    test('@로 시작하면 (앞이 비어있으면) { valid: false }를 반환한다', () => {
      const result = validateEmail('@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- @ 뒤 (domain part) ---
  describe('@ 뒤 문자 존재', () => {
    test('@로 끝나면 (뒤가 비어있으면) { valid: false }를 반환한다', () => {
      const result = validateEmail('user@');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- 도메인에 점 포함 ---
  describe('도메인의 점(.)', () => {
    test('도메인에 점이 없으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@examplecom');
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/\./);
    });

    test('도메인이 점으로 시작하면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@.example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('도메인이 점으로 끝나면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@example.');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- 공백 불가 ---
  describe('공백', () => {
    test('이메일 중간에 공백이 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('us er@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/공백/);
    });

    test('앞뒤 공백이 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail(' user@example.com ');
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/공백/);
    });

    test('도메인에 공백이 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@exam ple.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/공백/);
    });
  });

  // --- 특수문자 ---
  describe('특수문자 포함 이메일', () => {
    test('local part에 점(.)이 있는 이메일은 유효하다', () => {
      expect(validateEmail('user.name@example.com')).toEqual({ valid: true });
    });

    test('local part에 언더스코어(_)가 있는 이메일은 유효하다', () => {
      expect(validateEmail('user_name@example.com')).toEqual({ valid: true });
    });

    test('local part에 하이픈(-)이 있는 이메일은 유효하다', () => {
      expect(validateEmail('user-name@example.com')).toEqual({ valid: true });
    });

    test('local part에 허용되지 않는 특수문자(콤마)가 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user,name@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part에 허용되지 않는 특수문자(공백 외 괄호)가 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user(name@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });
  });

  // --- 연속된 점 ---
  describe('연속된 점(..)', () => {
    test('도메인에 연속된 점이 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user@domain..com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part에 연속된 점이 있으면 { valid: false }를 반환한다', () => {
      const result = validateEmail('user..name@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part가 점으로 시작하면 { valid: false }를 반환한다', () => {
      const result = validateEmail('.username@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part가 점으로 끝나면 { valid: false }를 반환한다', () => {
      const result = validateEmail('username.@example.com');
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part 점 오류 메시지에는 "@ 앞 부분"이 포함된다', () => {
      const startResult = validateEmail('.user@example.com');
      expect(startResult.reason).toMatch(/@ 앞 부분/);

      const consecutiveResult = validateEmail('user..name@example.com');
      expect(consecutiveResult.reason).toMatch(/@ 앞 부분/);
    });

    test('도메인 점 오류 메시지에는 "도메인"이 포함된다', () => {
      const startResult = validateEmail('user@.example.com');
      expect(startResult.reason).toMatch(/도메인/);

      const consecutiveResult = validateEmail('user@domain..com');
      expect(consecutiveResult.reason).toMatch(/도메인/);
    });
  });

  // --- 길이 제한 ---
  describe('매우 긴 이메일 주소', () => {
    test('전체 길이가 254자를 초과하면 { valid: false }를 반환한다', () => {
      const local = 'a'.repeat(64);
      const domain = 'b'.repeat(186) + '.com'; // 64 + 1(@) + 190 = 255자 (254 초과)
      const result = validateEmail(`${local}@${domain}`);
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('local part가 64자를 초과하면 { valid: false }를 반환한다', () => {
      const local = 'a'.repeat(65);
      const result = validateEmail(`${local}@example.com`);
      expect(result.valid).toBe(false);
      expect(result.reason).toBeTruthy();
    });

    test('254자 이하의 긴 이메일은 유효하다', () => {
      const local = 'a'.repeat(50);
      expect(validateEmail(`${local}@example.com`)).toEqual({ valid: true });
    });
  });

  // --- 반환값 형태 ---
  describe('반환값 형태', () => {
    test('유효하지 않을 때 reason은 비어있지 않은 문자열이다', () => {
      const result = validateEmail('invalid');
      expect(typeof result.reason).toBe('string');
      expect(result.reason.length).toBeGreaterThan(0);
    });

    test('유효할 때 reason 필드는 없다', () => {
      const result = validateEmail('user@example.com');
      expect(result).not.toHaveProperty('reason');
    });
  });

});
