import type { Metadata } from "next";
import RegisterView from "@/src/components/auth/register_view";

export const metadata: Metadata = {
    title: "Rejestracja | Tarnowska Sieć Pogodowa",
};

const RegisterPage = () => {
    return <RegisterView />;
};

export default RegisterPage;
