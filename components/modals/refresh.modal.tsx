'use client'

import { useRefresh } from '@/hooks/use-refresh'
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import useTranslate from '@/hooks/use-translate'

function RefreshModal() {
  const { isOpen, onClose } = useRefresh()
  const t = useTranslate()

  return (
    <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent>
        <DialogTitle className='text-center font-space-grotesk text-xl font-medium'>
          {t('waitingForRefresh')}
        </DialogTitle>
        <Button onClick={() => window.location.reload()}>
          {t('checking')} ↻
        </Button>
      </DialogContent>
    </Dialog>
  )
}

export default RefreshModal
