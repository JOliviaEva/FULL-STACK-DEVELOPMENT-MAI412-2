import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, Headphones } from 'lucide-react';
import AuthLayout from './AuthLayout';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateLogin } from '../lib/validate';

const DEMO = { email: 'demo@sonora.app', password: 'demo1234' };

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // Live validation once a field has been visited
  const onChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value };
    setValues(next);
    setServerError('');
    if (touched[e.target.name]) setErrors(validateLogin(next));
  };
  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validateLogin(values));
  };

  const submit = async (creds = values) => {
    const v = validateLogin(creds);
    setErrors(v);
    setTouched({ email: true, password: true });
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const res = await login(creds.email.trim(), creds.password);
      toast.success(res.message);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Log in to Sonora</h1>
      <p className="mt-2 text-sm text-muted">Welcome back. Your library missed you.</p>

      <Button
        variant="outline"
        size="lg"
        icon={Headphones}
        className="mt-8 w-full"
        onClick={() => { setValues(DEMO); submit(DEMO); }}
        disabled={loading}
      >
        Continue with demo account
      </Button>

      <div className="my-7 flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-faint">
        <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
      </div>

      {serverError && (
        <div role="alert" className="mb-5 flex animate-pop items-center gap-3 rounded-md bg-[#e22134] px-4 py-3 text-sm font-semibold">
          <AlertCircle className="size-5 shrink-0" /> {serverError}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="space-y-5">
        <Field label="Email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com" value={values.email} onChange={onChange} onBlur={onBlur} error={touched.email && errors.email} />
        <Field
          label="Password"
          name="password"
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          icon={Lock}
          placeholder="Your password"
          value={values.password}
          onChange={onChange}
          onBlur={onBlur}
          error={touched.password && errors.password}
          right={
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="rounded-full p-2 text-muted hover:text-white">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />
        <Button type="submit" size="lg" className="w-full" loading={loading}>Log in</Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Don't have an account?{' '}
        <Link to="/register" className="font-bold text-white underline-offset-4 hover:text-brand hover:underline">Sign up for Sonora</Link>
      </p>
    </AuthLayout>
  );
}
