import { useId, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'

/* Carbon theme. These resolve to the same custom properties the rest of the
   app uses, so the auth screen follows the light/dark switch instead of
   staying locked to dark. `coral` is aliased to the accent so the existing
   markup picks up the palette without a rename pass; `coralSolid` is the
   deeper fill reserved for surfaces carrying white text (AA). */
const C = {
  bg:'var(--bg)', surface:'var(--surface)', surface2:'var(--surface-2)',
  coral:'var(--accent)', coralDim:'var(--accent-solid-hi)', coralSolid:'var(--accent-solid)',
  text:'var(--text)', textSoft:'var(--text-soft)', textMuted:'var(--text-muted)',
  border:'var(--border)', borderFocus:'var(--accent-br)',
  accentBg:'var(--accent-bg)', dangerBg:'var(--danger-bg)',
  green:'var(--success)', red:'var(--danger)',
}
const D = { display:"'Space Grotesk Variable', sans-serif", body:"'Inter Variable', sans-serif" }

const CAR_MAKES = [
  'Toyota','Honda','Ford','BMW','Mercedes','Audi','Volkswagen',
  'Hyundai','Kia','Nissan','Mazda','Suzuki','Mahindra','Tata',
  'Royal Enfield','Yamaha','Bajaj','Hero','KTM','Kawasaki',
  'Ducati','Harley-Davidson','Other'
]

function InputField({ label, type='text', value, onChange, placeholder, suffix, error }) {
  const id = useId()
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
      <label htmlFor={id} style={{ fontFamily:D.body, fontSize:'0.75rem', fontWeight:600, color: focused ? C.coral : C.textMuted, letterSpacing:'0.06em', textTransform:'uppercase', transition:'color 0.2s' }}>
        {label}
      </label>
      <div style={{ position:'relative' }}>
        <input id={id} aria-invalid={!!error}
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width:'100%', padding: suffix ? '0.85rem 3rem 0.85rem 1rem' : '0.85rem 1rem',
            background:C.surface2, border:`1.5px solid ${focused ? C.coral : error ? C.red : C.border}`,
            borderRadius:12, color:C.text, fontFamily:D.body, fontSize:'1rem',
            outline:'none', transition:'border-color 0.2s',
            boxSizing:'border-box',
          }}
        />
        {suffix && (
          <div style={{ position:'absolute', right:'0.85rem', top:'50%', transform:'translateY(-50%)', color:C.textMuted }}>
            {suffix}
          </div>
        )}
      </div>
      {error && <span style={{ fontFamily:D.body, fontSize:'0.75rem', color:C.red }}>{error}</span>}
    </div>
  )
}

function SelectField({ label, value, onChange, options, error }) {
  const id = useId()
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
      <label htmlFor={id} style={{ fontFamily:D.body, fontSize:'0.75rem', fontWeight:600, color: focused ? C.coral : C.textMuted, letterSpacing:'0.06em', textTransform:'uppercase', transition:'color 0.2s' }}>
        {label}
      </label>
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ width:'100%', padding:'0.85rem 1rem', background:C.surface2, border:`1.5px solid ${focused ? C.coral : error ? C.red : C.border}`, borderRadius:12, color: value ? C.text : C.textMuted, fontFamily:D.body, fontSize:'1rem', outline:'none', cursor:'pointer', transition:'border-color 0.2s' }}>
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <span style={{ fontFamily:D.body, fontSize:'0.75rem', color:C.red }}>{error}</span>}
    </div>
  )
}

function SubmitBtn({ loading, label, icon }) {
  return (
    <button type="submit" disabled={loading}
      style={{ width:'100%', padding:'0.95rem', backgroundColor: loading ? C.surface2 : C.coralSolid, border:'none', borderRadius:12, color: loading ? C.textMuted : '#fff', fontFamily:D.body, fontWeight:700, fontSize:'0.95rem', cursor: loading ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', transition:'background-color 0.2s' }}
      onMouseEnter={e => { if (!loading) e.currentTarget.style.background=C.coralDim }}
      onMouseLeave={e => { if (!loading) e.currentTarget.style.background=C.coralSolid }}>
      {loading ? (
        <div style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      ) : <>{label} {icon}</>}
    </button>
  )
}

function StepDot({ n, active, done }) {
  return (
    <div style={{ width:30, height:30, borderRadius:'50%', backgroundColor: done ? C.green : active ? C.coralSolid : C.surface2, border:`2px solid ${done ? C.green : active ? C.coral : C.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:D.display, fontWeight:700, fontSize:'0.8rem', color: done || active ? '#fff' : C.textMuted, transition:'background-color 0.3s, border-color 0.3s, color 0.3s', flexShrink:0 }}>
      {done ? '✓' : n}
    </div>
  )
}

export default function AuthPage() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [resetState, setResetState] = useState('idle')   // idle | sending | sent | error
  const [resetError, setResetError] = useState('')

  const [form, setForm] = useState({
    email:'', password:'', confirmPassword:'', username:'',
    vehicleMake:'', vehicleModel:'', vehicleYear:'', vehicleType:'car'
  })

  const { signIn, signUp, resetPassword, recovering, updatePassword, signOut, resend } = useAuth()
  const navigate = useNavigate()

  const u = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, general:'', [k]: '' }))
    if (k === 'email') setResetState('idle')
  }

  const validateLogin = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep1 = () => {
    const e = {}
    if (!form.username || form.username.trim().length < 3) e.username = 'At least 3 characters'
    if (!form.email) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email'
    if (!form.password || form.password.length < 8) e.password = 'At least 8 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e = {}
    if (!form.vehicleMake) e.vehicleMake = 'Select a make'
    if (!form.vehicleModel.trim()) e.vehicleModel = 'Enter your model'
    if (!form.vehicleYear || form.vehicleYear < 1950 || !Number.isInteger(Number(form.vehicleYear)) || form.vehicleYear > new Date().getFullYear()+1) e.vehicleYear = 'Enter a valid year'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleForgot = async () => {
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrors(e => ({ ...e, email: 'Enter your email first, then tap reset' }))
      return
    }
    setErrors({})
    setResetState('sending')
    const { error } = await resetPassword(form.email)
    if (error) { setResetError(error.message); setResetState('error') }
    else setResetState('sent')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (loading || !validateLogin()) return
    setLoading(true)
    const { error } = await signIn(form.email, form.password)
    if (error?.code === 'email_not_confirmed') setMode('verify')
    else if (error) setErrors({ general: error.message })
    else navigate('/app',{replace:true})
    setLoading(false)
  }

  const handleStep1 = (e) => {
    e.preventDefault()
    if (validateStep1()) setMode('vehicle')
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    if (loading || !validateStep2()) return
    setLoading(true)
    const vehicle = { make:form.vehicleMake, model:form.vehicleModel.trim(), year:form.vehicleYear, type:form.vehicleType }
    const { data, error } = await signUp(form.email, form.password, form.username, vehicle)
    if (error) setErrors({ general: error.message })
    else if (data.session) navigate('/app',{replace:true})
    else setMode('verify')
    setLoading(false)
  }

  if (recovering) return (
    <main style={{maxWidth:460, margin:'10vh auto',padding:24,color:C.text}}>
      <form style={{display:'grid',gap:20}} onSubmit={async e=>{
        e.preventDefault()
        if (loading) return
        if (form.password.length < 8) return setErrors({password:'Use at least 8 characters.'})
        if (form.password !== form.confirmPassword) return setErrors({confirmPassword:'Passwords do not match.'})
        setLoading(true)
        const {error} = await updatePassword(form.password)
        if (error) setErrors({general:error.message})
        else navigate('/app',{replace:true})
        setLoading(false)
      }}>
        <h1 style={{fontSize:28,fontWeight:700}}>Set a new password</h1>
        <InputField label="New password" type="password" value={form.password} onChange={v=>u('password',v)} error={errors.password}/>
        <InputField label="Confirm password" type="password" value={form.confirmPassword} onChange={v=>u('confirmPassword',v)} error={errors.confirmPassword}/>
        {errors.general && <p role="alert">{errors.general}</p>}
        <SubmitBtn loading={loading} label="Update password"/>
        <button type="button" disabled={loading} onClick={async ()=>{
          const {error}=await signOut()
          if(error) setErrors({general:error.message})
          else navigate('/auth',{replace:true})
        }}>Cancel and sign out</button>
      </form>
    </main>
  )

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:C.bg, fontFamily:D.body }}>
      <div style={{width:'min(100%, 484px)', margin:'auto', padding:'2rem 1.25rem'}}>
        <Link to="/" style={{display:'inline-flex', alignItems:'center', minHeight:44, marginBottom:32, fontFamily:"Barlow Condensed", fontSize:30, color:C.text}}>TORQUE<span style={{color:C.coral}}>GRID</span></Link>
        <div style={{ width:'100%', maxWidth:420, animation:'fadeIn 0.4s ease' }}>

          {/* ══ LOGIN ══ */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
              <div>
                <h2 style={{ fontFamily:D.display, fontSize:'2rem', fontWeight:700, color:C.text, lineHeight:1, marginBottom:'0.5rem', letterSpacing:'-0.02em' }}>Welcome back</h2>
                <p style={{ fontFamily:D.body, fontSize:'0.9rem', color:C.textMuted }}>Your garage is waiting.</p>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <InputField label="Email" type="email" value={form.email} onChange={v => u('email', v)} placeholder="you@example.com" error={errors.email} />
                <InputField label="Password" type={showPass ? 'text' : 'password'} value={form.password} onChange={v => u('password', v)} placeholder="Your password"
                  error={errors.password}
                  suffix={
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      aria-pressed={showPass}
                      style={{ width:44, height:44, margin:'0 -0.75rem', background:'none', border:'none', cursor:'pointer', color:C.textMuted, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  } />
              </div>

              {errors.general && (
                <div role="alert" style={{ background:C.dangerBg, border:`1px solid ${C.red}`, borderRadius:10, padding:'0.75rem 1rem', fontFamily:D.body, fontSize:'0.85rem', color:C.red }}>
                  {errors.general}
                </div>
              )}

              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <SubmitBtn loading={loading} label="Sign In" icon="→" />
                <div style={{ textAlign:'center' }}>
                  <button type="button" onClick={handleForgot} disabled={resetState === 'sending'}
                    style={{ fontFamily:D.body, fontSize:'0.82rem', color:C.textMuted, background:'none', border:'none', cursor: resetState === 'sending' ? 'default' : 'pointer', minHeight:44, padding:'0 0.75rem' }}>
                    {resetState === 'sending' ? 'Sending…' : 'Forgot password?'}
                  </button>
                  {resetState === 'sent' && (
                    <div style={{ fontFamily:D.body, fontSize:'0.78rem', color:C.green, marginTop:'0.25rem' }}>
                      If the account exists, check your inbox for a reset link.
                    </div>
                  )}
                  {resetState === 'error' && (
                    <div style={{ fontFamily:D.body, fontSize:'0.78rem', color:C.red, marginTop:'0.25rem' }}>
                      {resetError}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ textAlign:'center', fontFamily:D.body, fontSize:'0.88rem', color:C.textMuted }}>
                No account?{' '}
                <button type="button" onClick={() => { setMode('signup'); setShowPass(false); setErrors({}) }}
                  style={{ color:C.coral, background:'none', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.88rem' }}>
                  Create one free →
                </button>
              </div>
            </form>
          )}

          {/* ══ SIGNUP STEP 1 ══ */}
          {mode === 'signup' && (
            <form onSubmit={handleStep1} style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
              {/* Steps */}
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                  <StepDot n="1" active={true} done={false} />
                  <div style={{ flex:1, height:2, background:`linear-gradient(to right, ${C.coral}, var(--border-mid))`, borderRadius:1 }} />
                  <StepDot n="2" active={false} done={false} />
                  <div style={{ flex:1, height:2, background:'var(--surface-3)', borderRadius:1 }} />
                  <StepDot n="3" active={false} done={false} />
                </div>
                <h2 style={{ fontFamily:D.display, fontSize:'2rem', fontWeight:700, color:C.text, lineHeight:1, marginBottom:'0.4rem', letterSpacing:'-0.02em' }}>Create account</h2>
                <p style={{ fontFamily:D.body, fontSize:'0.88rem', color:C.textMuted }}>Step 1 of 3 — Your credentials</p>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <InputField label="Username" value={form.username} onChange={v => u('username', v)} placeholder="your_garage_name" error={errors.username} />
                <InputField label="Email" type="email" value={form.email} onChange={v => u('email', v)} placeholder="you@example.com" error={errors.email} />
                <InputField label="Password" type={showPass ? 'text' : 'password'} value={form.password} onChange={v => u('password', v)} placeholder="At least 8 characters"
                  error={errors.password}
                  suffix={
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      aria-pressed={showPass}
                      style={{ width:44, height:44, margin:'0 -0.75rem', background:'none', border:'none', cursor:'pointer', color:C.textMuted, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  } />

                {/* Password strength */}
                {form.password && (
                  <div>
                    <div style={{ display:'flex', gap:'0.3rem', marginBottom:'0.4rem' }}>
                      {[1,2,3,4].map(i => {
                        const strength = form.password.length >= 12 ? 4 : form.password.length >= 10 ? 3 : form.password.length >= 8 ? 2 : 1
                        return <div key={i} style={{ flex:1, height:3, borderRadius:2, backgroundColor: i <= strength ? (strength >= 4 ? C.green : strength >= 3 ? '#f5a623' : strength >= 2 ? C.coral : C.red) : 'var(--surface-3)', transition:'background-color 0.3s' }} />
                      })}
                    </div>
                    <div style={{ fontFamily:D.body, fontSize:'0.72rem', color:C.textMuted }}>
                      {form.password.length >= 12 ? '✓ Strong password' : form.password.length >= 10 ? 'Good — add more chars' : form.password.length >= 8 ? 'Fair — could be stronger' : 'Too short'}
                    </div>
                  </div>
                )}

                <InputField label="Confirm Password" type="password" value={form.confirmPassword} onChange={v => u('confirmPassword', v)} placeholder="Repeat your password"
                  error={errors.confirmPassword}
                  suffix={form.confirmPassword && form.password === form.confirmPassword ? <span style={{ color:C.green, fontSize:'1rem' }}>✓</span> : null} />
              </div>

              <SubmitBtn loading={false} label="Next: Add Your Ride" icon="→" />

              <div style={{ textAlign:'center', fontFamily:D.body, fontSize:'0.88rem', color:C.textMuted }}>
                Already have an account?{' '}
                <button type="button" onClick={() => { setMode('login'); setShowPass(false); setErrors({}) }}
                  style={{ color:C.coral, background:'none', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.88rem' }}>
                  Sign in
                </button>
              </div>
            </form>
          )}

          {/* ══ SIGNUP STEP 2 — Vehicle ══ */}
          {mode === 'vehicle' && (
            <form onSubmit={handleSignup} style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
              {/* Steps */}
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                  <StepDot n="1" active={false} done={true} />
                  <div style={{ flex:1, height:2, background:C.coral, borderRadius:1 }} />
                  <StepDot n="2" active={true} done={false} />
                  <div style={{ flex:1, height:2, background:'var(--surface-3)', borderRadius:1 }} />
                  <StepDot n="3" active={false} done={false} />
                </div>
                <h2 style={{ fontFamily:D.display, fontSize:'2rem', fontWeight:700, color:C.text, lineHeight:1, marginBottom:'0.4rem', letterSpacing:'-0.02em' }}>Add your ride</h2>
                <p style={{ fontFamily:D.body, fontSize:'0.88rem', color:C.textMuted }}>Step 2 of 3 — Your machine</p>
              </div>

              {/* Vehicle type toggle */}
              <div>
                <span style={{ fontFamily:D.body, fontSize:'0.75rem', fontWeight:600, color:C.textMuted, letterSpacing:'0.06em', textTransform:'uppercase', display:'block', marginBottom:'0.5rem' }}>Vehicle Type</span>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                  {[['car','🚗 Car'],['bike','🏍️ Bike']].map(([val, label]) => (
                    <button key={val} type="button" onClick={() => u('vehicleType', val)}
                      style={{ padding:'0.85rem', borderRadius:12, backgroundColor: form.vehicleType===val ? C.accentBg : C.surface2, border:`1.5px solid ${form.vehicleType===val ? C.coral : C.border}`, cursor:'pointer', fontFamily:D.body, fontWeight:600, fontSize:'0.9rem', color: form.vehicleType===val ? C.coral : C.textMuted, transition:'background-color 0.2s, border-color 0.2s, color 0.2s', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <SelectField label="Make / Brand" value={form.vehicleMake} onChange={v => u('vehicleMake', v)} options={CAR_MAKES} error={errors.vehicleMake} />
                <InputField label="Model" value={form.vehicleModel} onChange={v => u('vehicleModel', v)} placeholder="e.g. Civic, Duke 390" error={errors.vehicleModel} />
                <InputField label="Year" type="number" value={form.vehicleYear} onChange={v => u('vehicleYear', v)} placeholder="e.g. 2022" error={errors.vehicleYear} />
              </div>

              {errors.general && (
                <div role="alert" style={{ background:C.dangerBg, border:`1px solid ${C.red}`, borderRadius:10, padding:'0.75rem 1rem', fontFamily:D.body, fontSize:'0.85rem', color:C.red }}>
                  {errors.general}
                </div>
              )}

              <SubmitBtn loading={loading} label="Create account" icon="→" />

              <button type="button" onClick={() => setMode('signup')}
                style={{ background:'none', border:'none', cursor:'pointer', fontFamily:D.body, fontSize:'0.85rem', color:C.textMuted, textAlign:'center', padding:'0.25rem' }}>
                ← Back
              </button>
            </form>
          )}

          {/* ══ STEP 3 — Email Verification ══ */}
          {mode === 'verify' && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem', textAlign:'center', animation:'fadeIn 0.4s ease' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'0.5rem' }}>
                <StepDot n="1" active={false} done={true} />
                <div style={{ flex:1, height:2, background:C.coral, borderRadius:1 }} />
                <StepDot n="2" active={false} done={true} />
                <div style={{ flex:1, height:2, background:C.coral, borderRadius:1 }} />
                <StepDot n="3" active={true} done={false} />
              </div>

              <h2 style={{fontSize:28,fontWeight:700,color:C.text}}>Check your inbox</h2>
              <p style={{color:C.textSoft}}>Open the confirmation link sent to {form.email.trim()} before signing in.</p>
              <p role="status" style={{color:C.text}}>{errors.general}</p>
              <button disabled={loading} style={{color:C.coral,minHeight:44}} onClick={async ()=>{
                setLoading(true)
                const {error}=await resend(form.email)
                setErrors({general:error?.message || 'Check your inbox and spam folder for the new link.'})
                setLoading(false)
              }}>{loading?'Sending…':'Resend confirmation'}</button>
              <button style={{color:C.text,minHeight:44}} onClick={()=>{
                setErrors({})
                setShowPass(false)
                setMode('login')
              }}>Back to sign in</button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
