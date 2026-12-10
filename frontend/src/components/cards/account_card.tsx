"use client";

import { useState } from "react";
import { Button } from "@base-ui/react";
import { User } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, type UserDTO, usersApi } from "@/src/api";

type AdminAccountCardProps = {
    account: UserDTO;
};

const AccountCard = ({ account }: AdminAccountCardProps) => {
    const queryClient = useQueryClient();
    const [deactivated, setDeactivated] = useState(false);

    const deactivateMutation = useMutation({
        mutationFn: () =>
            usersApi.changeUserActiveStatus(account.userId, { active: false }),
        onSuccess: async () => {
            setDeactivated(true);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["adminUsers"] }),
                queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
                queryClient.invalidateQueries({ queryKey: ["adminApiKeys"] }),
            ]);
        },
    });

    const errorMessage = deactivateMutation.isError
        ? deactivateMutation.error instanceof ApiError
            ? deactivateMutation.error.message
            : "Nie udało się dezaktywować konta."
        : null;

    return (
        <div className="w-full rounded-xl bg-[#264D92] text-white hover:bg-[#20407a] duration-200">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3">
                    <User
                        className="size-8 shrink-0 text-white"
                        strokeWidth={1.75}
                    />
                    <div className="flex flex-col">
                        <p className="text-lg font-bold tracking-tight">
                            {account.login}
                        </p>
                        <p className="text-xs font-normal text-white/90">
                            {account.email}
                        </p>
                        {errorMessage && (
                            <p
                                role="alert"
                                className="text-xs text-[#FFE200] mt-1"
                            >
                                {errorMessage}
                            </p>
                        )}
                    </div>
                </div>
                <Button
                    onClick={() => deactivateMutation.mutate()}
                    disabled={deactivateMutation.isPending || deactivated}
                    className="bg-[#D90404] hover:bg-[#b50303] text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer duration-200 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {deactivated
                        ? "Dezaktywowano"
                        : deactivateMutation.isPending
                          ? "Dezaktywowanie..."
                          : "Dezaktywuj konto"}
                </Button>
            </div>
        </div>
    );
};

export default AccountCard;
