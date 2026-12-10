// Client-side form validation (mirrors the backend rules)
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLogin({ email, password }) {
  const e = {};
  if (!email.trim()) e.email = 'Enter your email address';
  else if (!EMAIL_RE.test(email.trim())) e.email = "This email doesn't look right";
  if (!password) e.password = 'Enter your password';
  return e;
}

export function validateRegister({ name, email, password, confirm, terms }) {
  const e = {};
  if (!name.trim()) e.name = 'Enter a name for your profile';
  else if (name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  else if (name.trim().length > 50) e.name = 'Name must be 50 characters or less';
  if (!email.trim()) e.email = 'Enter your email address';
  else if (!EMAIL_RE.test(email.trim())) e.email = "This email doesn't look right";
  if (!password) e.password = 'Create a password';
  else if (password.length < 6) e.password = 'Password must be at least 6 characters';
  if (confirm !== password) e.confirm = "Passwords don't match";
  if (!terms) e.terms = 'Please accept the terms to continue';
  return e;
}

export function validatePlaylist({ name, description = '' }) {
  const e = {};
  if (!name.trim()) e.name = 'Give your playlist a name';
  else if (name.trim().length > 60) e.name = 'Name must be 60 characters or less';
  if (description.length > 300) e.description = 'Description must be 300 characters or less';
  return e;
}

// 0-4 score for the password strength meter
export function passwordStrength(pw = '') {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}
