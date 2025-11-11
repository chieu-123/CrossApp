/**
 * Base ViewModel
 * Provides common functionality for all ViewModels
 */

import { useCallback, useState } from 'react';

export interface ViewState {
  loading: boolean;
  error: string | null;
}

export class BaseViewModel {
  /**
   * Handle async operations with loading and error states
   */
  protected async executeAsync<T>(
    operation: () => Promise<T>,
    onSuccess?: (result: T) => void,
    onError?: (error: Error) => void
  ): Promise<T | null> {
    try {
      const result = await operation();
      onSuccess?.(result);
      return result;
    } catch (error) {
      const err = error as Error;
      console.error('❌ Operation failed:', err);
      onError?.(err);
      return null;
    }
  }
}

/**
 * Custom hook for managing view state
 */
export const useViewState = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startLoading = useCallback(() => {
    setLoading(true);
    setError(null);
  }, []);

  const stopLoading = useCallback(() => {
    setLoading(false);
  }, []);

  const setErrorMessage = useCallback((message: string) => {
    setError(message);
    setLoading(false);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    startLoading,
    stopLoading,
    setErrorMessage,
    clearError,
  };
};