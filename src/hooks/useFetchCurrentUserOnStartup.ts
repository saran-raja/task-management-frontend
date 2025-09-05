import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetCurrentUserQuery } from '../services/api/authApi';
import { setUser, loginFailure } from '../redux/slices/authSlice';

/**
 * Custom hook to fetch and set the current user (with roles/permissions) on app load if token is present but user is missing.
 */
export function useFetchCurrentUserOnStartup() {
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.auth.token);
  const user = useSelector((state: any) => state.auth.user);
  const needsUserFetch = !!token && !user;

  const { data, error, isLoading } = useGetCurrentUserQuery(undefined, {
    skip: !needsUserFetch,
  });

  useEffect(() => {
    if (data && !user) {
      dispatch(setUser(data));
    }
    if (error && needsUserFetch) {
      dispatch(loginFailure('Failed to fetch user info'));
    }
  }, [data, error, user, needsUserFetch, dispatch]);

  return { isLoading };
}
