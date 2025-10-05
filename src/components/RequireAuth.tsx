import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth, type Role } from "../context/AuthContext";

type RequireAuthProps = {
  allowedRoles: Role[];
};

export default function RequireAuth({ allowedRoles }: RequireAuthProps) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallback = user.role === "driver" ? "/driver" : "/";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
