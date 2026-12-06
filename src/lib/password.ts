/** Backend-ийн `Password()` дүрэм: 8–72 тэмдэгт, үсэг ба тоо хоёуланг агуулна. */
export function passwordError(pw: string): string | null {
  if (pw.length < 8 || pw.length > 72) return 'Нууц үг 8–72 тэмдэгт байна.';
  if (!/\p{L}/u.test(pw) || !/\d/.test(pw)) return 'Нууц үг үсэг, тоо хоёуланг агуулна.';
  return null;
}
