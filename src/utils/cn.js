import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Conditional className builder: clsx resolves conditionals, twMerge dedupes
// conflicting Tailwind utilities so the last one wins.
export const cn = (...inputs) => twMerge(clsx(inputs));
