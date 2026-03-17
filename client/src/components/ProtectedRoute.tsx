import { Navigate } from "react-router-dom";
import Layout from "./Layout";
import useAuth from "@/hooks/useAuth";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, isUnauthenticated, isLoading } = useAuth()


    if (isLoading) {
        return (
            <div className="min-h-screen  flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            </div>
        );
    }



    return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

export default ProtectedRoute;