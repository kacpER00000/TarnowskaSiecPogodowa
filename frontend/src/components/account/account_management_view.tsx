"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@base-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    ApiError,
    authApi,
    type UpdateUserRequest,
    usersApi,
} from "@/src/api";
import { useSession } from "@/src/providers/session_provider";

const AccountManagementView = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useSession();

    const [email, setEmail] = useState("");
    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const updateMutation = useMutation({
        mutationFn: (payload: UpdateUserRequest) => {
            if (!user) {
                throw new Error("Brak danych zalogowanego użytkownika.");
            }
            return usersApi.updateUser(user.userId, payload);
        },
        onSuccess: async () => {
            setEmail("");
            setLogin("");
            setPassword("");
            setValidationError(null);
            setSuccessMessage("Dane konta zostały zaktualizowane.");
            await queryClient.invalidateQueries({ queryKey: ["authUser"] });
        },
        onError: () => {
            setSuccessMessage(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async () => {
            if (!user) {
                throw new Error("Brak danych zalogowanego użytkownika.");
            }
            await usersApi.deleteUser(user.userId);
            await authApi.logoutUser().catch(() => {});
        },
        onSuccess: async () => {
            queryClient.removeQueries({ queryKey: ["authUser"] });
            router.push("/login");
            router.refresh();
        },
    });

    const isPending = updateMutation.isPending || deleteMutation.isPending;

    const handleUpdateSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) return;

        const payload: UpdateUserRequest = {};
        const trimmedEmail = email.trim();
        const trimmedLogin = login.trim();

        if (trimmedEmail && trimmedEmail !== user.email) {
            payload.email = trimmedEmail;
        }
        if (trimmedLogin && trimmedLogin !== user.login) {
            payload.login = trimmedLogin;
        }
        if (password) {
            payload.password = password;
        }

        if (Object.keys(payload).length === 0) {
            setSuccessMessage(null);
            setValidationError("Wprowadź co najmniej jedną nową wartość.");
            return;
        }

        setValidationError(null);
        updateMutation.mutate(payload);
    };

    const updateErrors = updateMutation.isError
        ? updateMutation.error instanceof ApiError
            ? updateMutation.error.details?.length
                ? updateMutation.error.details.map((d) => d.message)
                : [updateMutation.error.message]
            : ["Wystąpił błąd podczas aktualizacji konta."]
        : [];

    const deleteError = deleteMutation.isError
        ? deleteMutation.error instanceof ApiError
            ? deleteMutation.error.message
            : "Wystąpił błąd podczas usuwania konta."
        : null;

    return (
        <section className="flex-1 flex flex-col">
            <div className="p-6 border-b border-gray-200">
                <div className="border-b border-gray-200 pb-2.5 mb-5">
                    <h1 className="text-2xl font-bold text-black">
                        Zaktualizuj konto
                    </h1>
                </div>
                <form
                    onSubmit={handleUpdateSubmit}
                    className="flex flex-col gap-3 max-w-md"
                >
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">E-mail</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="email"
                                value={email}
                                placeholder={user?.email ?? "Nowy e-mail"}
                                disabled={isPending || !user}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">Login</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="text"
                                value={login}
                                placeholder={user?.login ?? "Nowy login"}
                                disabled={isPending || !user}
                                onChange={(e) => setLogin(e.target.value)}
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">Hasło</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="password"
                                value={password}
                                placeholder="Nowe hasło"
                                disabled={isPending || !user}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>

                    {validationError && (
                        <p role="alert" className="text-xs text-red-600">
                            {validationError}
                        </p>
                    )}

                    {updateErrors.length > 0 && (
                        <div
                            role="alert"
                            className="flex flex-col gap-1 text-xs text-red-600"
                        >
                            {updateErrors.map((msg, idx) => (
                                <p key={idx}>{msg}</p>
                            ))}
                        </div>
                    )}

                    {successMessage && (
                        <p className="text-xs text-green-700 font-medium">
                            {successMessage}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending || !user}
                        className="w-fit mt-1 bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {updateMutation.isPending
                            ? "Zapisywanie..."
                            : "Aktualizuj"}
                    </Button>
                </form>
            </div>
            <div className="p-6">
                <div className="border-b border-gray-200 pb-2.5 mb-5">
                    <h2 className="text-2xl font-bold text-black">
                        Usuń konto
                    </h2>
                </div>
                {deleteError && (
                    <p role="alert" className="mb-3 text-xs text-red-600">
                        {deleteError}
                    </p>
                )}
                <Button
                    onClick={() => deleteMutation.mutate()}
                    disabled={isPending || !user}
                    className="w-fit bg-[#D90404] hover:bg-[#b50303] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {deleteMutation.isPending ? "Usuwanie..." : "Usuń konto"}
                </Button>
            </div>
        </section>
    );
};

export default AccountManagementView;
