import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, Check } from 'lucide-react';
import AuthLayout from './AuthLayout';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { passwordStrength, validateRegister } from '../lib/validate';

const STRENGTH_COLORS = ['bg-white/20', 'bg-[#e22134]', 'bg-[#f59b23]', 'bg-[#a3e635]', 'bg-brand'];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const strength = passwordStrength(values.password);

  const onChange = (e) => {
    const { name, type, checked, value } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    setServerError('');
    if (touched[name] || type === 'checkbox') setErrors(validateRegister(next));
  };
  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validateRegister(values));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateRegister(values);
    setErrors(v);
    setTouched({ name: true, email: true, password: true, confirm: true, terms: true });
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const res = await register({ name: values.name.trim(), email: values.email.trim(), password: values.password });
      toast.success(res.message);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message);
      if (err.errors) setErrors((prev) => ({ ...prev, ...err.errors }));
    } finally {
      setLoading(false);
    }
  };

  const err = (k) => touched[k] && errors[k];

  return (
    <AuthLayout>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Sign up to start listening</h1>
      <p className="mt-2 text-sm text-muted">Free forever. No credit card, no ads, no nonsense.</p>

      {serverError && (
        <div role="alert" className="mt-6 flex animate-pop items-center gap-3 rounded-md bg-[#e22134] px-4 py-3 text-sm font-semibold">
          <AlertCircle className="size-5 shrink-0" /> {serverError}
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-7 space-y-5">
        <Field label="What should we call you?" name="name" autoComplete="name" icon={User} placeholder="Your profile name" value={values.name} onChange={onChange} onBlur={onBlur} error={err('name')} />
        <Field label="Email address" name="email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com" value={values.email} onChange={onChange} onBlur={onBlur} error={err('email')} />
        <div>
          <Field
            label="Create a password"
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={values.password}
            onChange={onChange}
            onBlur={onBlur}
            error={err('password')}
            right={
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="rounded-full p-2 text-muted hover:text-white">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />
          {values.password && (
            <div className="mt-2 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${strength.score >= i ? STRENGTH_COLORS[strength.score] : 'bg-white/10'}`} />
                ))}
              </div>
              <span className="w-16 text-right text-xs font-semibold text-muted">{strength.label}</span>
            </div>
          )}
        </div>
        <Field label="Confirm password" name="confirm" type={show ? 'text' : 'password'} autoComplete="new-password" icon={Lock} placeholder="Type it again" value={values.confirm} onChange={onChange} onBlur={onBlur} error={err('confirm')} />

        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
          <span className="relative mt-0.5">
            <input type="checkbox" name="terms" checked={values.terms} onChange={onChange} className="peer sr-only" />
            <span className={`flex size-5 items-center justify-center rounded border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-white ${values.terms ? 'border-brand bg-brand text-black' : err('terms') ? 'border-danger' : 'border-white/40'}`}>
              {values.terms && <Check className="size-3.5 stroke-[3]" />}
            </span>
          </span>
          <span>I agree to the Sonora terms and understand this is a student demo project.</span>
        </label>
        {err('terms') && <p className="-mt-3 text-xs font-medium text-danger">{errors.terms}</p>}

        <Button type="submit" size="lg" className="w-full" loading={loading}>Create account</Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-white underline-offset-4 hover:text-brand hover:underline">Log in here</Link>
      </p>
    </AuthLayout>
  );
}
