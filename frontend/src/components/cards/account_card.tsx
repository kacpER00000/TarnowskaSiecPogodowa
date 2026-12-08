import { Button } from "@base-ui/react";
import { User } from "lucide-react";

type AdminAccountCardProps = {
    userName: string;
};

const AccountCard = ({ userName }: AdminAccountCardProps) => {
    return (
        <div className="w-full rounded-xl bg-[#264D92] text-white hover:bg-[#20407a] duration-200 cursor-pointer">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3">
                    <User className="size-8 shrink-0 text-white" strokeWidth={1.75} />
                    <p className="text-lg font-bold tracking-tight">{userName}</p>
                </div>
                <Button className="bg-[#D90404] hover:bg-[#b50303] text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                    Dezaktywuj konto
                </Button>
            </div>
        </div>
    );
};

export default AccountCard;
