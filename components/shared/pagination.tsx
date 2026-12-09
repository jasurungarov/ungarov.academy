'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Button } from '../ui/button'

interface Props {
  pageNumber: number
  isNext: boolean
}

function Pagination({ isNext, pageNumber }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const pageHref = (page: number) => {
    const query = new URLSearchParams(searchParams.toString())
    if (page === 1) query.delete('page')
    else query.set('page', String(page))
    const search = query.toString()
    return search ? pathname + '?' + search : pathname
  }

  if (!isNext && pageNumber === 1) return null

  const buttonClass = 'flex min-h-[36px] items-center justify-center gap-2 border'

  return (
    <nav aria-label="Pagination" className='flex w-full items-center justify-center gap-2'>
      {pageNumber === 1 ? (
        <Button disabled className={buttonClass}>Prev</Button>
      ) : (
        <Button asChild className={buttonClass}><Link href={pageHref(pageNumber - 1)}>Prev</Link></Button>
      )}
      <div aria-current="page" className='flex items-center justify-center rounded-md px-3.5 py-2 font-space-grotesk'>{pageNumber}</div>
      {!isNext ? (
        <Button disabled className={buttonClass}>Next</Button>
      ) : (
        <Button asChild className={buttonClass}><Link href={pageHref(pageNumber + 1)}>Next</Link></Button>
      )}
    </nav>
  )
}

export default Pagination
