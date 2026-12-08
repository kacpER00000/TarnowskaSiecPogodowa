import { Button, Input } from "@base-ui/react";

const AccountManagementView = () => {
    return (
        <section className="flex-1 flex flex-col">
            <div className="p-6 border-b border-gray-200">
                <div className="border-b border-gray-200 pb-2.5 mb-5">
                    <h1 className="text-2xl font-bold text-black">
                        Zaaktualizuj konto
                    </h1>
                </div>
                <div className="flex flex-col gap-3 max-w-md">
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">E-mail</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="email"
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">Login</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="text"
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-black">Hasło</p>
                        <div className="px-3 py-2 bg-white text-black border border-gray-300 rounded-lg">
                            <Input
                                type="password"
                                className="w-full text-sm focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    <Button className="w-fit mt-1 bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200">
                        Aktualizuj
                    </Button>
                </div>
            </div>
            <div className="p-6">
                <div className="border-b border-gray-200 pb-2.5 mb-5">
                    <h2 className="text-2xl font-bold text-black">Usuń konto</h2>
                </div>
                <Button className="w-fit bg-[#D90404] hover:bg-[#b50303] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200">
                    Usuń konto
                </Button>
            </div>
        </section>
    );
};

export default AccountManagementView;
