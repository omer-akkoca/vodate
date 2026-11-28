import { Navigate, Outlet } from "react-router";
import { useAppSelector } from "../hooks/redux";
import FullScreenLoader from "./FullScreenLoader";

export default function GuestRoute() {
  const { session, loading } = useAppSelector((state) => state.auth);

  if (loading) return <FullScreenLoader />;
  if (session) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
