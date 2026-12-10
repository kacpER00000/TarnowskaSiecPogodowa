# Stacja Pogodowa

## Cel projektu

Celem projektu jest stworzenie aplikacji webowej, działającej w przeglądarce, która będzie zbierać, przetwarzać i prezentować dane na temat pogody w Tarnowie. Projekt opiera się nie na jednej, lecz na kilku stacjach pogodowych, które są połączone w mesh, dzięki czemu użytkownik będzie mógł odczytać zarówno dane uogólnione ze wszystkich stacji, jak i z pojedyncznej stacji.


## Instrukcja uruchomienia

### Wymagania
- Node.js >= 20.9.0
- npm

### Uruchomienie aplikacji
1. **Sklonuj repozytorium**:
    
        git clone https://github.com/TWwAIRII/StacjaPogodowa.git
        cd StacjaPogodowa

2.  Wejdź do katalogu **backend** i skopiuj **.env.example** jako **.env** i uzupełnij:

        MONGODB_URI={YOUR_MONGODB_URI}
        JWT_SECRET={YOUR_JWT_SECRET}
        TELEGRAM_TOKEN={YOUR_TELEGRAM_TOKEN}
        NODE_ENV=production
        FRONTEND_URL=http://localhost:3000

3. **Wejdź do katalogu i uruchom polecenie:**
        
        cd backend
        npm run dev

    Serwer wystartuje pod adresem: `http://localhost:8000`

4. **Wyjdź do katalogu głównego, wejdź do katalogu frontend:**

        cd ..
        cd frontend

5. Skopiuj **.env.example** jako **.env** i uzupełnij:

        JWT_SECRET={SAME_JWT_SECRET_AS_IN_BACKEND_ENV}
        NEXT_PUBLIC_API_URL=http://localhost:8000

    Serwer wystartuje pod adresem: `http://localhost:3000`

## Użyte technologie
- **Frontend:** Next.js, Tailwind CSS, Chart.js, Leaflet
- **Backend:** Express.js, Socket.io , Zod
- **Baza danych:** MongoDB + Mongoose
- **Machine Learning:** TensorFlow.js
- **Telegram Bot:** Telegraf

## Dokumentacja projektowa
- **[Diagram ERD](/docs/erd.svg)**
- **[Diagram przypadków użycia use case](/docs/diagram_przypadkow_uzycia.png)**
- **[Opis tematu projektu](/docs/topic-selection.md)**
- **[Projekt interfejsu użytkownika](https://www.figma.com/design/PKcGCpzcI1lfbIbRVv01gW/stacja-pogodowa?node-id=0-1&t=sAyhfenraw0tQkLc-1)**