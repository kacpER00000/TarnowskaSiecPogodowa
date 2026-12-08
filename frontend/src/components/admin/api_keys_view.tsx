import { Button } from "@base-ui/react";
import ApiKeyCard from "@/src/components/cards/api_key_card";

const mockApiKeys = [
    { id: "1", keyName: "Klucz - 1", ownerName: "Jan Kowalski" },
    { id: "2", keyName: "Klucz - 2", ownerName: "Jan Kowalski" },
    { id: "3", keyName: "Klucz - 3", ownerName: "Jan Kowalski" },
    { id: "4", keyName: "Klucz - 4", ownerName: "Jan Kowalski" },
    { id: "5", keyName: "Klucz - 5", ownerName: "Jan Kowalski" },
    { id: "6", keyName: "Klucz - 6", ownerName: "Jan Kowalski" },
];

const ApiKeysView = () => {
    return (
        <section className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="border-b border-gray-200 pb-2.5 min-w-[260px]">
                    <h1 className="text-2xl font-bold text-black">
                        Zarządzanie kluczami API
                    </h1>
                </div>
                <Button className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                    Dodaj klucz API
                </Button>
            </div>
            <div className="flex flex-col gap-3">
                {mockApiKeys.map((apiKey) => (
                    <ApiKeyCard
                        key={apiKey.id}
                        keyName={apiKey.keyName}
                        ownerName={apiKey.ownerName}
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

export default ApiKeysView;
