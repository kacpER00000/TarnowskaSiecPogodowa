# Stacja Pogodowa

Aplikacja webowa służąca do zbierania, przetwarzania i prezentowania danych na temat pogody w Tarnowie. Projekt opiera się nie na jednej, lecz na kilku stacjach pogodowych, które są połączone w mesh, dzięki czemu użytkownik będzie mógł odczytać zarówno dane uogólnione ze wszystkich stacji, jak i z pojedyncznej stacji.

## Wymagania
- Node.js >= 20.9.0
- npm

## Uruchomienie aplikacji
1. **Sklonuj repozytorium**:
    
        git clone https://github.com/TWwAIRII/StacjaPogodowa.git
        cd StacjaPogodowa

2.  Skopiuj **.env.example** jako **.env** i uzupełnij

        MONGODB_URI={YOUR MONGODB URI}
        JWT_SECRET={YOUR JWT SECRET KEY}

3. **Wejdź do katalogu i uruchom polecenie:**
        
        cd backend
        npm run dev

    Serwer wystartuje pod adresem: `http://localhost:8000`

4. **Wyjdź do katalogu głównego, wejdź do katalogu frontend i uruchom polecenie:**

        cd ..
        cd frontend
        npm run dev
    Serwer wystartuje pod adresem: `http://localhost:3000`

