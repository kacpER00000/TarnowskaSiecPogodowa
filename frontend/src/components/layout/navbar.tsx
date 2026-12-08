import Image from "next/image";
import Link from "next/link";



const Navbar = () => {
    return(
        <header className={`flex flex-col w-full`}>
            <div className="flex flex-1 px-5 py-2.5 bg-[#264D92] justify-between items-center">
                <Link href="/" className="flex gap-3 justify-center items-center">
                    <div className="relative">
                        <Image
                            src="/tarnów.png"
                            alt="Logo Tarnów"
                            width={204}
                            height={248}
                            className="h-12 w-auto object-contain"
                            loading="eager"
                        />
                    </div>
                    <div className="flex flex-col text-white font-slab font-bold leading-tight">
                        <span>Tarnowska</span>
                        <span>Sieć</span>
                        <span>Pogodowa</span>
                    </div>
                </Link>
                <Link
                    href="/login"
                    className="text-black bg-[#FFE200] h-fit px-8 py-2 rounded-lg hover:bg-[#d0b800] duration-200 cursor-pointer"
                >
                    Zaloguj się
                </Link>
            </div>
            <div className="w-full h-[4px] bg-[#FFE200]" />
        </header>
    )
}

export default Navbar;