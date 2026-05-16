import { cn } from '../../utils/cn';

const Skeleton = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-lg bg-surface-container-highest/70',
      className,
    )}
  />
);

export const SkeletonText = ({ lines = 3, className }) => (
  <div className={cn('space-y-2', className)}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        className={cn('h-4', i === lines - 1 ? 'w-2/3' : 'w-full')}
      />
    ))}
  </div>
);

export default Skeleton;
