# Wybór tematu projektu

## Temat

**Stacja pogodowa**

## Cel projektu

Celem projektu jest stworzenie aplikacji webowej, działającej w przeglądarce, która będzie zbierać, przetwarzać i prezentować dane na temat pogody w Tarnowie. Projekt opiera się nie na jednej, lecz na kilku stacjach pogodowych, które są połączone w mesh, dzięki czemu użytkownik będzie mógł odczytać zarówno dane uogólnione ze wszystkich stacji, jak i z pojedyncznej stacji.

## Zakres funkcjonalny

1. **Backend:**
    
    - Możliwość wygenerowania unikalnego API KEY, dzięki któremu, stacja pogodowa po otrzymaniu owego klucza będzie mogła wysyłać dane do serwera,
    - Autentykacja i autoryzacja użytkowników oparta na mechanizmie tokenów JWT i HttpOnly Cookies,
    - Role użytkoników (user, admin). Administrator będzie miał możliwość zarządzania statusem konta zwykłego użytkownika i kluczami API,
    - Prosty model ML, który na podstawie danych zebranych z stacji pogodywych będzie przewidywał pogode.
    - Wykorzystanie WebSockets do natychmiastowego wypychania nowych odczytów ze stacji do zalogowanych klientów, bez konieczności odświeżania strony.

2. **Frontend:**
    - Dashboard, przedstawiający wszelkie wskaźniki aktualnej pogody w Tarnowie, oraz prognoze na następne dni.
    - Generowanie interaktywnych wykresów szeregów czasowych pozwalających na analizę trendów z ostatnich godzin, dni lub tygodni
    - Zalogowani użytkownicy, będą mieli dostęp do interaktywnej mapy na której nałożone będą punkty reprezentujące aktywne stacje w Tarnowie wraz z szybkim podglądem ich aktualnych odczytów.
    - Panel administratora, w którym admin będzie mógł zarządzać kontami i kluczami API

3. **Telegram Bot** - bot w aplikacji Telegram, który po dodaniu przez użytkownika będzie wysyłał co określony czas dane serwowane przez backend na temat pogody

## Proponowane technologie
- **Frontend:** Next.js, Tailwind CSS, Chart.js, Leaflet
- **Backend:** Express.js, Socket.io , Zod
- **Baza danych:** MongoDB + Mongoose
- **Machine Learning:** TensorFlow.js
- **Telegram Bot:** Telegraf