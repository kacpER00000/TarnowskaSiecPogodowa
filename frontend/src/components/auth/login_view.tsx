"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, authApi, type LoginUserRequest } from "@/src/api";
import { socket } from "@/src/socket";

const LoginView = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");

    const loginMutation = useMutation({
        mutationFn: (payload: LoginUserRequest) => authApi.loginUser(payload),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["authUser"] });
            socket.disconnect();
            socket.connect();
            router.push("/");
            router.refresh();
        },
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        loginMutation.mutate({ login, password });
    };

    const errorMessage = loginMutation.isError
        ? loginMutation.error instanceof ApiError
            ? loginMutation.error.message
            : "Wystąpił błąd podczas logowania."
        : null;

    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-white p-4">
            <div className="w-full max-w-[580px] bg-[#264D92] rounded-xl overflow-hidden shadow-md">
                <div className="flex items-center justify-center gap-3 py-4 px-5">
                    <Image
                        src="/tarnów.png"
                        alt="Logo Tarnów"
                        width={204}
                        height={248}
                        className="h-14 w-auto object-contain"
                        loading="eager"
                    />
                    <div className="flex flex-col text-white font-slab font-bold leading-tight text-base">
                        <span>Tarnowska</span>
                        <span>Sieć</span>
                        <span>Pogodowa</span>
                    </div>
                </div>

                <div className="w-full h-[4px] bg-[#FFE200]" />

                <div className="px-8 py-8 sm:px-20 sm:py-10">
                    <form
                        onSubmit={handleSubmit}
                        className="bg-white rounded-xl px-8 py-8 flex flex-col items-center gap-4"
                    >
                        <div className="w-full max-w-[260px] flex flex-col items-center gap-2">
                            <label
                                htmlFor="login"
                                className="text-black text-base font-normal text-center"
                            >
                                Login
                            </label>
                            <input
                                id="login"
                                name="login"
                                type="text"
                                autoComplete="username"
                                required
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                                disabled={loginMutation.isPending}
                                className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20 disabled:opacity-60"
                            />
                        </div>

                        <div className="w-full max-w-[260px] flex flex-col items-center gap-2">
                            <label
                                htmlFor="password"
                                className="text-black text-base font-normal text-center"
                            >
                                Hasło
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loginMutation.isPending}
                                className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20 disabled:opacity-60"
                            />
                        </div>

                        {errorMessage && (
                            <p
                                role="alert"
                                className="w-full max-w-[260px] text-xs text-red-600 text-center"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loginMutation.isPending}
                            className="mt-1 bg-[#FFE200] hover:bg-[#d0b800] text-black text-sm font-medium px-6 py-1.5 rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loginMutation.isPending ? "Logowanie..." : "Zaloguj się"}
                        </button>

                        <Link
                            href="/register"
                            data-testid="register-link"
                            className="text-xs text-[#264D92] underline hover:text-[#1b386b] transition-colors text-center"
                        >
                            Nie masz konta? Zarejestruj się!
                        </Link>
                    </form>
                </div>
            </div>
        </main>
    );
};

export default LoginView;
