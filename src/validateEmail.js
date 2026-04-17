const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_LENGTH = 64;
const LOCAL_ALLOWED_CHARS = /^[a-zA-Z0-9.!#$%&'*+\-/=?^_`{|}~]+$/;

function fail(reason) {
  return { valid: false, reason };
}

function validateLocal(local) {
  if (local.length === 0) {
    return fail('@ 앞에 문자가 없습니다.');
  }
  if (local.length > MAX_LOCAL_LENGTH) {
    return fail(`@ 앞 부분은 ${MAX_LOCAL_LENGTH}자를 초과할 수 없습니다. (현재 ${local.length}자)`);
  }
  if (local.startsWith('.') || local.endsWith('.')) {
    return fail('@ 앞 부분은 . 으로 시작하거나 끝날 수 없습니다.');
  }
  if (local.includes('..')) {
    return fail('@ 앞 부분에 연속된 . 을 사용할 수 없습니다.');
  }
  if (!LOCAL_ALLOWED_CHARS.test(local)) {
    return fail('@ 앞 부분에 허용되지 않는 문자가 있습니다.');
  }
  return null;
}

function validateDomain(domain) {
  if (domain.length === 0) {
    return fail('@ 뒤에 문자가 없습니다.');
  }
  if (!domain.includes('.')) {
    return fail('도메인에 . 이 없습니다. (예: example.com)');
  }
  if (domain.startsWith('.') || domain.endsWith('.')) {
    return fail('도메인이 . 으로 시작하거나 끝날 수 없습니다.');
  }
  if (domain.includes('..')) {
    return fail('도메인에 연속된 . 을 사용할 수 없습니다.');
  }
  return null;
}

function validateEmail(email) {
  if (email == null || email === '') {
    return fail('이메일을 입력해주세요.');
  }
  if (/\s/.test(email)) {
    return fail('공백을 포함할 수 없습니다.');
  }

  const atCount = (email.match(/@/g) || []).length;
  if (atCount === 0) {
    return fail('@ 기호가 없습니다.');
  }
  if (atCount > 1) {
    return fail('@ 기호가 두 개 이상 포함되어 있습니다.');
  }

  if (email.length > MAX_EMAIL_LENGTH) {
    return fail(`이메일은 ${MAX_EMAIL_LENGTH}자를 초과할 수 없습니다. (현재 ${email.length}자)`);
  }

  const [local, domain] = email.split('@');

  return validateLocal(local) || validateDomain(domain) || { valid: true };
}

module.exports = validateEmail;
