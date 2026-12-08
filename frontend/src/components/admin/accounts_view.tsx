import AccountCard from "@/src/components/cards/account_card";
import {Button} from "@base-ui/react";

const mockAccounts = [
    { id: "1", userName: "Jan Kowalski" },
    { id: "2", userName: "Jan Kowalski" },
    { id: "3", userName: "Jan Kowalski" },
];

const AccountsView = () => {
    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie kontami
                    </h1>
                </div>
            </div>
            <div className="flex flex-col gap-3">
                {mockAccounts.map((account) => (
                    <AccountCard
                        key={account.id}
                        userName={account.userName}
                    />
                ))}
            </div>
            <div className="flex justify-center mt-5">
                <Button className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-6 py-2 rounded-lg cursor-pointer duration-200">
                    Załaduj więcej
                </Button>
            </div>
        </section>
    );
};

export default AccountsView;
