"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, authApi, type UserDTO, usersApi } from "@/src/api";
import { useRouter } from "next/navigation";

type SessionProviderType = {
    user: UserDTO | null;
    logout: () => Promise<void>;
};

const SessionContext = createContext<SessionProviderType | undefined>(
    undefined
);

export const SessionProvider = ({ children }: { children: ReactNode }) => {
    const queryClient = useQueryClient();
    const router = useRouter();
    const { data: user } = useQuery({
        queryKey: ["authUser"],
        queryFn: async () => {
            try {
                const data = await usersApi.getLoggedUserInfo();
                return data && data.active ? data : null;
            } catch (error) {
                if (
                    error instanceof ApiError &&
                    (error.status === 401 || error.status === 403)
                ) {
                    return null;
                }
                throw error;
            }
        },
        retry: false,
    });

    const logout = async () => {
        try {
            await authApi.logoutUser();
        } catch (error) {
            console.error(error);
        } finally {
            queryClient.setQueryData(["authUser"], null);
            queryClient.removeQueries({
                predicate: (query) => query.queryKey[0] !== "authUser",
            });
            router.push("/");
            router.refresh();
        }
    };

    return (
        <SessionContext.Provider value={{ user: user ?? null, logout }}>
            {children}
        </SessionContext.Provider>
    );
};

export const useSession = () => {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error("useSession musi być używane wewnątrz SessionProvider");
    }
    return context;
};
