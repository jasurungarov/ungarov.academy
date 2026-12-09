import { getUser } from '@/actions/user.action'
import { IUser } from '@/app.types'
import { useAuth } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { useRefresh } from './use-refresh'

const useUser = () => {
  const [user, setUser] = useState<IUser | null>(null)
  const { onOpen } = useRefresh()
  const { userId, isLoaded } = useAuth()

  useEffect(() => {
    let active = true
    setUser(null)

    if (isLoaded && userId) {
      getUser(userId)
        .then(data => {
          if (!active) return
          if (data === 'notFound') {
            onOpen()
            return
          }
          setUser(data)
        })
        .catch(() => {
          if (active) setUser(null)
        })
    }

    return () => {
      active = false
    }
  }, [isLoaded, userId, onOpen])

  return { user }
}

export default useUser
