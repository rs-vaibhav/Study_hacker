import { useState, useCallback } from 'react';
import { useApp } from '../contexts/AppContext';
import * as gemini from '../services/gemini';

export function useAI() {
  const { state, toast } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiKey = state.user.apiKey;
  const hasKey = Boolean(apiKey);

  const execute = useCallback(
    async (fn, ...args) => {
      if (!apiKey) {
        toast('Please set your Gemini API key in Settings to use AI features.', 'warning');
        return null;
      }
      setLoading(true);
      setError(null);
      try {
        const result = await fn(apiKey, ...args);
        return result;
      } catch (err) {
        const msg = err.message || 'AI request failed';
        setError(msg);
        toast(msg, 'error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiKey, toast]
  );

  const breakdownTask = useCallback(
    (title, subject) => execute(gemini.breakdownTask, title, subject),
    [execute]
  );

  const generateStudyPlan = useCallback(
    (params) => execute(gemini.generateStudyPlan, params),
    [execute]
  );

  const generatePanicPlan = useCallback(
    (params) => execute(gemini.generatePanicPlan, params),
    [execute]
  );

  const chatMessage = useCallback(
    (messages) => execute(gemini.chat, messages),
    [execute]
  );

  const generateInsights = useCallback(
    (data) => execute(gemini.generateInsights, data),
    [execute]
  );

  const parseNaturalLanguage = useCallback(
    (text) => execute(gemini.parseNaturalLanguage, text),
    [execute]
  );

  return {
    loading,
    error,
    hasKey,
    breakdownTask,
    generateStudyPlan,
    generatePanicPlan,
    chatMessage,
    generateInsights,
    parseNaturalLanguage,
  };
}
