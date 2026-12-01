import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { fetchAcademicDataset } from '../services/academicService';
import { buildAcademicAnalytics } from '../utils/analytics';

const AcademicDataContext = createContext(null);

export function AcademicDataProvider({ children }) {
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAcademicDataset();
      setDataset(result);
    } catch (err) {
      setError({
        message: err.message || 'Failed to load academic records from Supabase.',
        code: err.code || null,
        details: err.details || null,
        hint: err.hint || null,
        table: err.table || null,
        isConfigError: Boolean(err.isConfigError),
        isPermissionError: Boolean(err.isPermissionError),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const analytics = useMemo(() => {
    if (!dataset) return null;
    return buildAcademicAnalytics(dataset);
  }, [dataset]);

  const value = useMemo(
    () => ({
      dataset,
      analytics,
      loading,
      error,
      refresh: loadData,
    }),
    [dataset, analytics, loading, error, loadData]
  );

  return (
    <AcademicDataContext.Provider value={value}>
      {children}
    </AcademicDataContext.Provider>
  );
}

export function useAcademicData() {
  const ctx = useContext(AcademicDataContext);
  if (!ctx) {
    throw new Error('useAcademicData must be used inside AcademicDataProvider');
  }
  return ctx;
}
