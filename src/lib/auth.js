import { supabase, isSupabaseConfigured } from './supabase'

const redirect = new URL('/auth', location.origin).href
const messages = {
  invalid_credentials: 'Email or password is incorrect. Check both or reset your password.',
  email_not_confirmed: 'Confirm your email before signing in.',
  same_password: 'Choose a password different from your current one.',
  user_already_exists: 'This email is registered. Sign in or reset your password.',
  otp_expired: 'This link expired. Request a fresh link.',
}

async function request(action) {
  if (!isSupabaseConfigured) return {error:{message:'Authentication is not configured.'}}
  let result
  try { result = await action() } catch (error) { result = {error} }
  if (!result.error) return result
  const {code,status,message=''} = result.error
  let hint = messages[code] || message || 'Authentication failed. Try again.'
  if (status === 429) hint = 'Too many requests. Wait a few minutes and try again.'
  else if (/error sending.*email/i.test(message)) hint = 'The email service could not send a link. Try later or contact support.'
  else if (/failed to fetch|network ?error|load failed/i.test(message)) hint = 'Cannot reach the account service. Check your connection and try again.'
  return {error:{code,message:hint}}
}

export const signIn = (email,password) => request(() =>
  supabase.auth.signInWithPassword({email:email.trim(),password}))
export const signUp = (email,password,username,vehicle) => request(() =>
  supabase.auth.signUp({email:email.trim(),password,options:{
    emailRedirectTo:redirect,data:{username:username.trim(),vehicle},
  }}))
export const resend = email => request(() =>
  supabase.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:redirect}}))
export const resetPassword = email => request(() =>
  supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:redirect}))
export const updatePassword = password => request(() => supabase.auth.updateUser({password}))
export const signOut = () => request(() => supabase.auth.signOut({scope:'local'}))
