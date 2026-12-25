import { useEffect, useRef, useState } from 'react';
import { scheduleDonationPrompt } from '@/lib/donationPrompt';
import DonateDialog from './DonateDialog';

export default function AutoDonateDialog() {
  const [open, setOpen] = useState(false);
  const scheduleRef = useRef<ReturnType<typeof scheduleDonationPrompt> | null>(null);

  useEffect(() => {
    const schedule = scheduleDonationPrompt(() => setOpen(true));
    scheduleRef.current = schedule;
    return () => {
      schedule.dispose();
      scheduleRef.current = null;
    };
  }, []);

  return <DonateDialog open={open} onClose={() => { scheduleRef.current?.close(); setOpen(false); }} />;
}
