import { useState, useCallback } from 'react';

/**
 * useApi — thin wrapper for async API calls with loading/error state.
 *
 * Usage:
 *   const { data, loading, error, execute } = useApi(healthApi.check);
 *   useEffect(() => { execute(); }, [execute]);
 */
const useApi = (apiFn, options = {}) => {
  const { initialData = null, onSuccess, onError } = options;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiFn(...args);
        setData(result);
        onSuccess?.(result);
        return result;
      } catch (err) {
        setError(err.message);
        onError?.(err);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFn, onSuccess, onError]
  );

  const reset = useCallback(() => {
    setData(initialData);
    setError(null);
    setLoading(false);
  }, [initialData]);

  return { data, loading, error, execute, reset };
};

export default useApi;
