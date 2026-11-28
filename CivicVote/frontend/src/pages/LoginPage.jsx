import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Notice from '../components/Notice'
import { errorMessage } from '../utils/format'

function CivicIllustration() {
  return <svg className="login-illustration-art" viewBox="0 0 760 430" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ballot-box" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#18a99c" />
        <stop offset="1" stopColor="#07536d" />
      </linearGradient>
    </defs>
    <path d="M0 347c104-49 178-13 264-45 102-38 169-17 248 18 95 43 159 1 248-24v134H0z" fill="#d9eef0" />
    <g fill="#d4e8ec" stroke="#bfdce2" strokeWidth="3">
      <path d="M202 277h363l38 25H164z" />
      <path d="M180 302h409v19H180z" />
      <path d="M202 321h363v13H202z" />
      <path d="M236 266V226h32v40m37 0v-48h32v48m37 0v-48h32v48m37 0v-48h32v48m37 0v-40h32v40" />
      <path d="M196 220l187-72 187 72v10H196z" />
      <path d="M324 167c0-47 27-76 59-76s59 29 59 76zm55-76 4-28 4 28" />
      <path d="M367 54h32v8h-32z" />
    </g>
    <g fill="#a9cbd3" opacity=".72">
      <circle cx="92" cy="337" r="13" /><circle cx="126" cy="349" r="11" /><circle cx="163" cy="335" r="14" />
      <circle cx="291" cy="352" r="13" /><circle cx="334" cy="343" r="12" /><circle cx="383" cy="353" r="14" />
      <circle cx="435" cy="340" r="12" /><circle cx="484" cy="353" r="14" /><circle cx="537" cy="340" r="12" />
      <circle cx="598" cy="351" r="14" /><circle cx="644" cy="338" r="12" /><circle cx="692" cy="350" r="15" />
      <path d="M66 405c2-29 12-45 26-45s25 16 28 45zm39 25c2-27 12-43 24-43s22 16 24 43zm35-24c3-34 12-53 24-53s22 19 24 53zm132 24c3-34 12-53 24-53s22 19 24 53zm41-20c3-31 12-49 23-49s21 18 24 49zm47 20c3-34 12-53 24-53s22 19 24 53zm48-21c3-31 12-48 23-48s21 17 24 48zm45 21c3-34 12-53 24-53s22 19 24 53zm50-22c3-31 12-48 23-48s21 17 24 48zm43 22c3-34 12-53 24-53s22 19 24 53zm48-21c3-31 12-48 23-48s21 17 24 48z" />
    </g>
    <g fill="none" stroke="#91bdc7" strokeLinecap="round" strokeWidth="4" opacity=".7">
      <path d="M75 310v-28m0 9-12-10m12 7 11-11m30 30v-25m0 9-10-9m10 5 10-10m473 21v-26m0 10-11-10m11 7 11-11m33 31v-29m0 11-11-10m11 6 11-11" />
    </g>
    <g transform="translate(88 284)">
      <path d="M0 32h172l-17 18H15z" fill="#063e58" />
      <path d="M15 50h142v87H15z" fill="url(#ballot-box)" />
      <path d="M59 27h54l-9-33H68z" fill="#f3fbfb" stroke="#c3e4e6" strokeWidth="3" />
      <path d="m75 7 11 10 21-25" fill="none" stroke="#159c91" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
      <path d="m63 99 15 15 34-38" fill="none" stroke="#e9fbf8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" />
    </g>
  </svg>
}

export default function LoginPage() {
  const { user, login, register, logout } = useAuth(); const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [mode, setMode] = useState('login'); const [form, setForm] = useState({ username: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [showPassword, setShowPassword] = useState(false)
  const selectedRole = searchParams.get('role') === 'admin' ? 'ADMIN' : 'VOTER'
  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/'} replace />
  function selectRole(role) { setSearchParams(role === 'ADMIN' ? { role: 'admin' } : {}); setMode('login'); setError('') }
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); try { if (mode === 'register') await register(form); const authenticatedUser = await login(form); if (authenticatedUser.role !== selectedRole) { logout(); setError(selectedRole === 'ADMIN' ? 'This account is not an administrator. Use an assigned admin account.' : 'This is an administrator account. Choose Administrator sign in.'); return } navigate(authenticatedUser.role === 'ADMIN' ? '/admin' : '/') } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) } }
  return <main className="auth-page auth-page-centered">
    <header className="login-topbar">
      <div className="login-brand"><span className="brand-mark"><ShieldCheck size={21} /></span><span>Civic<span>Vote</span><small>TECHNOLOGIES</small></span></div>
      <span className="login-tagline"><span className="pulse" />Trusted civic participation</span>
    </header>
    <div className="login-main">
      <section className="login-hero" aria-labelledby="login-hero-title">
        <div className="login-hero-copy">
          <h1 id="login-hero-title">Democracy works when everyone <span>has a voice.</span></h1>
          <p>A secure and transparent space for your community to make decisions together.</p>
          <span className="login-hero-rule" />
        </div>
        <div className="login-illustration"><CivicIllustration /></div>
      </section>
      <section className="auth-panel" aria-label={mode === 'login' ? 'Sign in' : 'Create voter account'}>
        <div className="auth-card">
          <div className="auth-card-mark"><ShieldCheck size={22} /></div>
          <span className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'JOIN YOUR COMMUNITY'}</span>
          <h2>{mode === 'login' ? 'Sign in to CivicVote' : 'Create your voter account'}</h2>
          <p className="muted">{mode === 'login' ? 'Securely participate in community elections.' : 'Create an account to participate in your community.'}</p>
          <form className="auth-form" onSubmit={submit}>
            <div className="role-switch" role="group" aria-label="Choose account type">
              <button type="button" className={selectedRole === 'VOTER' ? 'active' : ''} aria-pressed={selectedRole === 'VOTER'} onClick={() => selectRole('VOTER')}><UserRound size={16} /> Voter</button>
              <button type="button" className={selectedRole === 'ADMIN' ? 'active' : ''} aria-pressed={selectedRole === 'ADMIN'} onClick={() => selectRole('ADMIN')}><LockKeyhole size={16} /> Administrator</button>
            </div>
            <Notice>{error}</Notice>
            <label>Username<input required minLength="3" autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
            <label>Password<span className="login-password-control"><input required minLength="8" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button className="login-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <button className="button primary wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : 'Create account'}</button>
            {selectedRole === 'VOTER' && <button className="text-button" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'New voter? Create an account' : 'Already registered? Sign in'}</button>}
          </form>
          <div className="login-security-note"><ShieldCheck size={15} /><span>Your account and vote are protected.</span></div>
        </div>
      </section>
    </div>
  </main>
}
