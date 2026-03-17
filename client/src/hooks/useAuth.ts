import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import type { LoginCredentials, RegisterCredentials } from '@/schema/validations';

/**
 * @description Custom hook for user authentication mutations.
 */

// Query keys
export const authKeys = {
    all: ['auth'] as const,
    user: () => [...authKeys.all, 'user'] as const,
};

export const useCurrentUser = () => {
    return useQuery({
        queryKey: authKeys.user(),
        queryFn: authService.me,
        retry: false, // Don't retry auth requests
        staleTime: 5 * 60 * 1000, // 5 minutes
        select: (data) => data.user,
    });
};


/**
 * Mutation for user login.
 * On success, it can be configured to refetch user-related data.
 */
export const useLogin = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
        onSuccess: (data) => {
            if (data.success && data.user) {
                // Update user cache
                queryClient.setQueryData(authKeys.user(), data);
                // Invalidate and refetch other queries if needed
                queryClient.invalidateQueries({ queryKey: ['tickets'] });
                queryClient.invalidateQueries({ queryKey: ['kb'] });
            }
        },
    });
};

/**
 * Mutation for user registration.
 */
export const useRegister = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: RegisterCredentials) => authService.register(data),
        onSuccess: (data) => {
            if (data.success && data.user) {
                // Update user cache
                queryClient.setQueryData(authKeys.user(), data);
                // Invalidate and refetch other queries if needed
                queryClient.invalidateQueries({ queryKey: ['tickets'] });
                queryClient.invalidateQueries({ queryKey: ['kb'] });
            }
        },
    });
};

// Custom hook for logout
export const useLogout = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authService.logout,
        onSuccess: () => {
            // Clear all cached data
            queryClient.clear();
            // Redirect to login page could be handled here or in component
        },
    });
};

export const useRefreshToken = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authService.refresh,
        onSuccess: (data) => {
            if (data.success && data.user) {
                // Update user cache
                queryClient.setQueryData(authKeys.user(), data);
            }
        },
    });
};


/**
 * Custom hook to access authentication state and user information.
 *
 * @returns {Object} An object containing:
 *   - user: The current user data, or undefined if not authenticated.
 *   - isAuthenticated: Boolean indicating if the user is authenticated.
 *   - isUnauthenticated: Boolean indicating if the user is not authenticated.
 *   - isLoading: Boolean indicating if authentication data is loading or being fetched.
 *   - isInitialLoading: Boolean indicating if the initial authentication request is loading.
 *   - error: Any error encountered while fetching user data.
 *   - refetchUser: Function to manually refetch the user data.
 */
const useAuth = () => {
    const userQuery = useCurrentUser();

    // Compute authentication states
    const isAuthenticated = !!(userQuery.data && !userQuery.error);
    const isLoading = userQuery.isLoading || userQuery.isFetching;
    const isInitialLoading = userQuery.isLoading;

    const isUnauthenticated = userQuery.error?.message === 'Not authenticated' ||
        (userQuery.error as any)?.response?.status === 401;
  
    return {
        // User data
        user: userQuery.data,

        // Authentication states
        isAuthenticated,
        isUnauthenticated,
        isLoading,
        isInitialLoading,

        // Error states
        error: userQuery.error,

        // Manual refetch
        refetchUser: userQuery.refetch,
    };
};

export default useAuth;