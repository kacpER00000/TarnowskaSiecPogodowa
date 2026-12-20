"use client";

import { useState } from "react";
import { Button } from "@base-ui/react";
import { User } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, usersApi } from "@/src/api";
import { UserDTO } from "@/src/api/types/users";

type AdminAccountCardProps = {
    account: UserDTO;
};

const AccountCard = ({ account }: AdminAccountCardProps) => {
    const queryClient = useQueryClient();
    const [status, setStatus] = useState(account.active);

    const changeStatusMutation = useMutation({
        mutationFn: () =>
            usersApi.changeUserActiveStatus(account.userId, { active: !status }),
        onSuccess: async () => {
            setStatus(prev => !prev);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["adminUsers"] }),
                queryClient.invalidateQueries({ queryKey: ["adminStations"] }),
                queryClient.invalidateQueries({ queryKey: ["adminApiKeys"] }),
            ]);
        },
    });

    const errorMessage = changeStatusMutation.isError
        ? changeStatusMutation.error instanceof ApiError
            ? changeStatusMutation.error.message
            : `Nie udało się ${status ? "dezaktywować" : "aktywować"} konta.`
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
                    onClick={() => changeStatusMutation.mutate()}
                    disabled={changeStatusMutation.isPending}
                    className={`${status ? "bg-[#D90404] hover:bg-[#b50303] text-white" : "bg-[#FFE200] hover:bg-[#d0b800] text-black"} text-xs font-medium px-4 py-2 rounded-lg cursor-pointer duration-200 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                    {status ? 
                        "Dezaktywuj" : 
                        changeStatusMutation.isPending ? 
                        "W toku" : "Aktywuj"}
                </Button>
            </div>
        </div>
    );
};

export default AccountCard;
