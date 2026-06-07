"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import api from "@/lib/api";
import { User } from "@/types";

interface UserContextType {
  dbUser: User | null;
  loading: boolean;
  refetchUser: () => void;
}

const UserContext = createContext<UserContextType>({
  dbUser: null,
  loading: true,
  refetchUser: () => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    if (!session?.user?.email) {
      setDbUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.post("/api/auth/jwt", { email: session.user.email });
      setDbUser(res.data.user);
    } catch {
      setDbUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isPending) fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending]);

  return (
    <UserContext.Provider value={{ dbUser, loading, refetchUser: fetchUser }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
