import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const SIZES = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-10 h-10',
};

const Spinner = ({ size = 'md', className }) => (
  <Loader2 className={cn('animate-spin text-primary', SIZES[size], className)} />
);

export const FullPageSpinner = ({ label }) => (
  <div className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-4">
    <Spinner size="lg" />
    {label && <p className="text-on-surface-variant text-body-md">{label}</p>}
  </div>
);

export default Spinner;
