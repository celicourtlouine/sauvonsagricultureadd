import { useEffect, useState } from 'react';
import { scheduleDonationPrompt } from '@/lib/donationPrompt';
import DonateDialog from './DonateDialog';

export default function AutoDonateDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => scheduleDonationPrompt(() => setOpen(true)), []);

  return <DonateDialog open={open} onClose={() => setOpen(false)} />;
}
