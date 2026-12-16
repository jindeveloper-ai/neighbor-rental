export function getAuthErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : ''

  if (/supabase 설정이 없습니다/i.test(message)) {
    return message
  }
  if (/invalid login credentials/i.test(message)) {
    return '이메일 또는 비밀번호를 확인해 주세요.'
  }
  if (/user already registered|already registered/i.test(message)) {
    return '이미 가입된 이메일입니다.'
  }
  if (/password.*(at least|min).{0,8}6|password should be at least 6/i.test(message)) {
    return '비밀번호는 6자 이상 입력해 주세요.'
  }
  if (/email not confirmed/i.test(message)) {
    return '이메일 인증을 완료한 뒤 로그인해 주세요.'
  }
  if (/rate limit|too many requests/i.test(message)) {
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.'
  }

  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}
