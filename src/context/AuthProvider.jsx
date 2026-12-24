import { guestMode } from '../lib/access'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import * as auth from '../lib/auth'
import toast from 'react-hot-toast'

import { AuthContext } from './AuthContext'
const recoveryKey = 'tg-recovery-user'
const hash = new URLSearchParams(location.hash.slice(1))
const incomingRecovery = hash.get('type') === 'recovery'
const expired = hash.has('error') || new URLSearchParams(location.search).has('error')

export function AuthProvider({ children }) {
  const client = useQueryClient()
  const [user,setUser] = useState(null)
  const [loading,setLoading] = useState(!guestMode && isSupabaseConfigured)
  const [recovering,setRecovering] = useState(false)

  useEffect(() => {
    if (guestMode || !isSupabaseConfigured) return
    if (expired) toast.error('This email link is invalid or expired. Request a new one.',{id:'auth-link'})
    let first = true
    let previous
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session)=>{
      const current = session?.user ?? null
      if (previous && previous !== current?.id) client.clear()
      previous = current?.id
      if (current && (event === 'PASSWORD_RECOVERY' || (first && incomingRecovery))) {
        sessionStorage.setItem(recoveryKey,current.id)
      }
      if (!current) sessionStorage.removeItem(recoveryKey)
      first = false
      setRecovering(Boolean(current && sessionStorage.getItem(recoveryKey) === current.id))
      setUser(current)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  },[client])

  async function updatePassword(password) {
    const result = await auth.updatePassword(password)
    if (!result.error) {
      sessionStorage.removeItem(recoveryKey)
      setRecovering(false)
      toast.success('Password updated.')
    }
    return result
  }

  async function signUp(email,password,username,vehicle) {
    const result = await auth.signUp(email,password,username,vehicle)
    if (result.data?.session && vehicle?.make) {
      const {error} = await supabase.from('vehicles').insert({
        owner_id:result.data.user.id,...vehicle,year:Number(vehicle.year),is_primary:true,
      })
      if (error) toast.error('Account created. Add your vehicle again in Garage.')
    }
    return result
  }

  return <AuthContext.Provider value={{...auth, user, loading, recovering, updatePassword, signUp}}>
    {children}
  </AuthContext.Provider>
}
