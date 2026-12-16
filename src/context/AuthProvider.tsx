import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { getAuthErrorMessage } from '../utils/authErrors'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    let receivedAuthEvent = false
    let unsubscribe: (() => void) | undefined

    void import('../lib/supabseClient')
      .then(({ supabaseClient }) => {
        if (!isMounted) return null

        const {
          data: { subscription },
        } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
          receivedAuthEvent = true
          if (!isMounted) return

          setSession(nextSession)
          setAuthError(null)
          setIsLoading(false)
        })
        unsubscribe = () => subscription.unsubscribe()

        return supabaseClient.auth.getSession()
      })
      .then((result) => {
        if (!isMounted || !result) return
        const { data, error } = result
        if (error) {
          setAuthError(getAuthErrorMessage(error))
          setIsLoading(false)
          return
        }

        if (!receivedAuthEvent) setSession(data.session)
        setIsLoading(false)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        setAuthError(getAuthErrorMessage(error))
        setIsLoading(false)
      })

    return () => {
      isMounted = false
      unsubscribe?.()
    }
  }, [])

  const signOut = useCallback(async () => {
    const { supabaseClient } = await import('../lib/supabseClient')
    const { error } = await supabaseClient.auth.signOut()
    if (error) throw error
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      authError,
      signOut,
    }),
    [authError, isLoading, session, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
