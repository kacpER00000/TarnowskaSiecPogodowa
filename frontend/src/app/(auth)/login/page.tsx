import type { Metadata } from "next";
import LoginView from "@/src/components/auth/login_view";

export const metadata: Metadata = {
    title: "Logowanie | Tarnowska Sieć Pogodowa",
};

const LoginPage = () => {
    return <LoginView />;
};

export default LoginPage;
