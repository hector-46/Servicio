import { ReactNode, useEffect, useState } from "react";

import { onAuthStateChanged } from "firebase/auth";
import { Navigate } from "react-router-dom";

import { auth } from "../firebase/firebase";

interface Props {
  children: ReactNode;
}

function ProtectedRoute({ children }: Props) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;