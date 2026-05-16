import { useCallback, useEffect, useRef, useState } from 'react';
import { extractErrorMessage } from '../api/client';

/**
 * Standardizes async data fetching: data / loading / error / execute.
 *
 *   const { data, loading, error, execute } = useApi(adminService.getDashboardStats);
 *
 * @param {Function} asyncFn  returns a promise (typically a service method)
 * @param {object}   options
 * @param {boolean}  options.immediate  run on mount (default true)
 * @param {Array}    options.args       args passed to asyncFn on the immediate call
 */
export const useApi = (asyncFn, { immediate = true, args = [] } = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fnRef = useRef(asyncFn);
  const mounted = useRef(true);

  // Keep the latest asyncFn without re-creating `execute` on every render.
  useEffect(() => {
    fnRef.current = asyncFn;
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const execute = useCallback(async (...callArgs) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fnRef.current(...callArgs);
      if (mounted.current) setData(result);
      return result;
    } catch (err) {
      if (mounted.current) setError(extractErrorMessage(err));
      throw err;
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer to a microtask so the fetch's setState calls don't run
    // synchronously inside the effect body (fetch-on-mount is intentional).
    if (immediate) {
      Promise.resolve().then(() => execute(...args).catch(() => {}));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error, execute, setData };
};

export default useApi;
