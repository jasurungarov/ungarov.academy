import { getUser } from '@/actions/user.action'
import { IUser } from '@/app.types'
import { useAuth } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { useRefresh } from './use-refresh'

const useUser = () => {
  const [user, setUser] = useState<IUser | null>(null)
  const { onOpen, onClose } = useRefresh()
  const { userId, isLoaded, isSignedIn } = useAuth()

  useEffect(() => {
    let active = true
    setUser(null)

    if (isLoaded && isSignedIn && userId) {
      getUser(userId)
        .then(data => {
          if (!active) return
          if (!data) return
          if (data === 'notFound') {
            onOpen()
            return
          }
          onClose()
          setUser(data)
        })
        .catch(() => {
          if (active) setUser(null)
        })
    }

    return () => {
      active = false
    }
  }, [isLoaded, isSignedIn, userId, onOpen, onClose])

  return { user }
}

export default useUser
