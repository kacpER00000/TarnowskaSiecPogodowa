import {User} from "lucide-react";

type InfoCardProps = {
    title: string,
    val: string,
    aboutUser?: boolean,
    isDescription?: boolean,
}

const InfoCard = ({title, val, aboutUser = false, isDescription = false}: InfoCardProps) => {
    return(
        <div className="flex flex-col w-full bg-[#264D92] font-sans rounded-xl overflow-hidden">
            <div className="w-full text-center text-white py-2 px-3">
                <h2 className="text-sm font-semibold">{title}</h2>
            </div>
            <div className="w-full h-px bg-white" />
            <div className={`flex items-center gap-2.5 text-center bg-white m-2 p-2.5 rounded-lg ${isDescription ? "justify-start text-left" : "justify-center"}`}>
                {aboutUser && <User className="size-4 shrink-0" />}
                <p className={isDescription ? "text-sm font-normal text-black leading-relaxed" : "font-medium text-base text-black"}>{val}</p>
            </div>
        </div>
    );
}

export default InfoCard;