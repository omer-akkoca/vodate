import {
  selectAuthStatus,
  selectSession,
  selectUser,
} from "../store/auth.slice";
import { useAuthSelector } from "./useAuthStore";

/** Current session from Redux. */
export const useSession = () => {
  const session = useAuthSelector(selectSession);
  const user = useAuthSelector(selectUser);
  const status = useAuthSelector(selectAuthStatus);
  return {
    session,
    user,
    status,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
};
