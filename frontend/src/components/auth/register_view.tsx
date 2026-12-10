"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { ApiError, authApi, type RegisterUserRequest } from "@/src/api";

const RegisterView = () => {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [birthDate, setBirthDate] = useState("");

    const registerMutation = useMutation({
        mutationFn: (payload: RegisterUserRequest) =>
            authApi.registerUser(payload),
        onSuccess: () => {
            router.push("/login");
        },
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        registerMutation.mutate({
            email,
            login,
            password,
            birthdate: birthDate,
        });
    };

    const errorMessages = registerMutation.isError
        ? registerMutation.error instanceof ApiError
            ? registerMutation.error.details?.length
                ? registerMutation.error.details.map((d) => d.message)
                : [registerMutation.error.message]
            : ["Wystąpił błąd podczas rejestracji."]
        : [];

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
                                htmlFor="email"
                                className="text-black text-base font-normal text-center"
                            >
                                E-mail
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={registerMutation.isPending}
                                className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20 disabled:opacity-60"
                            />
                        </div>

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
                                disabled={registerMutation.isPending}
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
                                autoComplete="new-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={registerMutation.isPending}
                                className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20 disabled:opacity-60"
                            />
                        </div>

                        <div className="w-full max-w-[260px] flex flex-col items-center gap-2">
                            <label
                                htmlFor="birthDate"
                                className="text-black text-base font-normal text-center"
                            >
                                Data urodzenia
                            </label>
                            <input
                                id="birthDate"
                                name="birthDate"
                                type="date"
                                autoComplete="bday"
                                required
                                value={birthDate}
                                onChange={(e) => setBirthDate(e.target.value)}
                                disabled={registerMutation.isPending}
                                className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-black outline-none transition-colors focus:border-[#264D92] focus:ring-2 focus:ring-[#264D92]/20 disabled:opacity-60"
                            />
                        </div>

                        {errorMessages.length > 0 && (
                            <div
                                role="alert"
                                className="w-full max-w-[260px] flex flex-col gap-1 text-xs text-red-600 text-center"
                            >
                                {errorMessages.map((msg, idx) => (
                                    <p key={idx}>{msg}</p>
                                ))}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={registerMutation.isPending}
                            className="mt-1 bg-[#FFE200] hover:bg-[#d0b800] text-black text-sm font-medium px-6 py-1.5 rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {registerMutation.isPending
                                ? "Rejestrowanie..."
                                : "Zarejestruj się"}
                        </button>

                        <Link
                            href="/login"
                            className="text-xs text-[#264D92] underline hover:text-[#1b386b] transition-colors text-center"
                        >
                            Masz już konto? Zaloguj się!
                        </Link>
                    </form>
                </div>
            </div>
        </main>
    );
};

export default RegisterView;
