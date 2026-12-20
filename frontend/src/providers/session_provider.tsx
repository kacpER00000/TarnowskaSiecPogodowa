"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, authApi, type UserDTO, usersApi } from "@/src/api";
import { useRouter } from "next/navigation";
import { socket } from "../socket";

type SessionProviderType = {
    user: UserDTO | null;
    logout: () => Promise<void>;
};

const SessionContext = createContext<SessionProviderType | undefined>(
    undefined
);

export const SessionProvider = ({ children }: { children: ReactNode }) => {
    const [isConnected, setIsConnected] = useState(false);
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

    useEffect(() => {
        if(!user){return;}
        function handleConnect() {
            setIsConnected(true);
        }
        function handleDisconnect() {
            setIsConnected(false);
        }

        if(socket.connected){
            handleConnect();
        }

        socket.on("connnect", handleConnect);
        socket.on("disconnect", handleDisconnect);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
        }
    }, [user])

    useEffect(() => {
        if(!isConnected || !user){return;}

        function handleSignal() {
            logout();
        }

        socket.on(`logout`, handleSignal);
        socket.on(`deactivation`, handleSignal);

        return () => {
            socket.off(`logout`, handleSignal);
            socket.off(`deactivation`, handleSignal);
        }

    }, [user, isConnected])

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
