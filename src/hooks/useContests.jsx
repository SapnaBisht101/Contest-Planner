import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as service from '../services/contestService.js';
import { useAuth } from './useAuth.jsx';

const ContestsContext = createContext(null);

export function ContestsProvider({ children }) {
  const { user, profile } = useAuth();
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setContests(await service.listContests());
    } catch (e) {
      setError(e.message || 'Could not load your contests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) reload();
    else {
      setContests([]);
      setLoading(false);
    }
  }, [user, reload]);

  const settings = useMemo(
    () => ({ default_reminder_time: profile.default_reminder_time, min_prep_minutes: profile.min_prep_minutes }),
    [profile.default_reminder_time, profile.min_prep_minutes],
  );

  // Mutations throw on failure so the calling form can show the message.
  const addContest = useCallback(
    async (input) => {
      const result = await service.createContest(input, settings);
      setContests(await service.listContests());
      return result;
    },
    [settings],
  );

  const editContest = useCallback(
    async (id, input) => {
      const result = await service.updateContest(id, input, settings);
      setContests(await service.listContests());
      return result;
    },
    [settings],
  );

  const removeContest = useCallback(async (id) => {
    await service.deleteContest(id);
    setContests((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const value = useMemo(
    () => ({ contests, loading, error, reload, addContest, editContest, removeContest }),
    [contests, loading, error, reload, addContest, editContest, removeContest],
  );

  return <ContestsContext.Provider value={value}>{children}</ContestsContext.Provider>;
}

export function useContests() {
  const ctx = useContext(ContestsContext);
  if (!ctx) throw new Error('useContests must be used inside <ContestsProvider>');
  return ctx;
}
