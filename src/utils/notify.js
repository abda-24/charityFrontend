import { createElement } from 'react';
import { toast } from 'react-hot-toast';
import CustomToast from '../components/ui/CustomToast';

const DURATIONS = {
  success: 4000,
  error: 5500,
  warning: 5000,
  info: 4500,
  loading: Infinity,
};

/**
 * make(type) returns a (message, opts?) => toastId function.
 * opts: { id?, duration?, position? }
 */
const make = (type) =>
  (message, opts = {}) => {
    const duration = opts.duration ?? DURATIONS[type];
    return toast.custom(
      (t) => createElement(CustomToast, { t, type, message, duration }),
      { id: opts.id, duration, position: opts.position },
    );
  };

const notify = {
  success: make('success'),
  error: make('error'),
  warning: make('warning'),
  info: make('info'),
  loading: make('loading'),
  /** Dismiss a toast by ID, or all toasts if no ID given */
  dismiss: (id) => toast.dismiss(id),
};

export default notify;
