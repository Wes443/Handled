import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Splash } from "../src/components/Page";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) return <Splash />;
    if (!user) return <Navigate to="/" replace />;
    return children;
}
