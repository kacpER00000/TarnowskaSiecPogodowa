# Dokumentacja REST API i testów endpointów

## Uwierzytelnianie
- **Użytkownicy (`user` / `admin`)**: token JWT przesyłany w ciasteczku `HttpOnly` o nazwie `access_token` (ustawianym przez `POST /api/auth/login`).
- **Stacje pogodowe (IoT)**: klucz API przesyłany w nagłówku HTTP `x-api-key` (wymagany przy `POST /api/readings`).

## Uruchomienie testów
Wszystkie testy endpointów znajdują się w katalogu `backend/tests/` i uruchamiane są na wyizolowanej instancji aplikacji z repozytoriami mockowymi (bez potrzeby uruchamiania MongoDB ani bota Telegrama):

```bash
cd backend
npm test
```

---

## 1. AuthController (`/api/auth`)
Plik testów: `backend/tests/auth.controller.test.ts`

### Opis testów
- `POST /api/auth` – poprawna rejestracja nowego użytkownika (`201 Created`).
- `POST /api/auth` – odrzucenie niepoprawnych danych walidowanych przez Zod (`400 Bad Request`).
- `POST /api/auth` – odrzucenie rejestracji na zajęty adres e-mail (`409 Conflict`).
- `POST /api/auth/login` – poprawne logowanie i ustawienie ciasteczka `HttpOnly` `access_token` (`200 OK`).
- `POST /api/auth/login` – odrzucenie błędnego hasła (`401 Unauthorized`).
- `DELETE /api/auth/logout` – wylogowanie zalogowanego użytkownika i wyczyszczenie ciasteczka (`200 OK`).
- `DELETE /api/auth/logout` – odmowa bez tokenu (`401 Unauthorized`).

### Przykłady zapytań
```bash
# Rejestracja
curl -X POST http://localhost:8000/api/auth \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nowy@test.pl",
    "login": "nowy_user",
    "password": "Password123!",
    "birthdate": "2001-03-10"
  }'

# Logowanie (zapisuje cookie do pliku cookies.txt)
curl -c cookies.txt -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login": "nowy_user",
    "password": "Password123!"
  }'

# Wylogowanie
curl -b cookies.txt -X DELETE http://localhost:8000/api/auth/logout
```

---

## 2. UserController (`/api/users`)
Plik testów: `backend/tests/users.controller.test.ts`

### Opis testów
- `GET /api/users` – odmowa bez ciasteczka JWT (`401 Unauthorized`).
- `GET /api/users?page=1` – pobranie paginowanej listy użytkowników (`200 OK`).
- `GET /api/users/:id` – użytkownik może pobrać własny profil (`200 OK`).
- `GET /api/users/:id` – użytkownik nie może pobrać cudzego profilu (`403 Forbidden`).
- `GET /api/users/:id` – administrator może pobrać profil dowolnego użytkownika (`200 OK`).
- `PUT /api/users/:id` – aktualizacja własnego loginu/danych (`200 OK`).
- `PUT /api/users/:id/status` – dezaktywacja konta (soft delete) przez administratora (`200 OK`).
- `DELETE /api/users/:id` – trwałe usunięcie użytkownika (hard delete) przez administratora (`204 No Content`, a następnie `404 Not Found` przy kolejnym `GET`).

### Przykłady zapytań
```bash
# Lista użytkowników (paginacja)
curl -b cookies.txt "http://localhost:8000/api/users?page=1"

# Pobranie profilu użytkownika
curl -b cookies.txt http://localhost:8000/api/users/1002

# Aktualizacja danych użytkownika
curl -b cookies.txt -X PUT http://localhost:8000/api/users/1002 \
  -H "Content-Type: application/json" \
  -d '{ "login": "nowy_login_2" }'

# Dezaktywacja konta (soft delete)
curl -b cookies.txt -X PUT http://localhost:8000/api/users/1003/status \
  -H "Content-Type: application/json" \
  -d '{ "active": false }'

# Trwałe usunięcie konta (hard delete)
curl -b cookies.txt -X DELETE http://localhost:8000/api/users/1003
```

---

## 3. MeshController (`/api/meshes`)
Plik testów: `backend/tests/mesh.controller.test.ts`

### Opis testów
- `GET /api/meshes` – odmowa bez uwierzytelnienia (`401 Unauthorized`).
- `POST /api/meshes` – zalogowany użytkownik tworzy nową sieć mesh (`201 Created`).
- `GET /api/meshes` – każdy zalogowany użytkownik może pobrać listę sieci mesh (`200 OK`).
- `GET /api/meshes/:id` – każdy zalogowany użytkownik może pobrać szczegóły mesha po ID (`200 OK`).
- `PUT /api/meshes/:id` – inny użytkownik nie może edytować cudzego mesha (`403 Forbidden`).
- `PUT /api/meshes/:id` – właściciel może zaktualizować swój mesh (`200 OK`).
- `DELETE /api/meshes/:id` – administrator może usunąć dowolny mesh (`204 No Content`, kaskadowo dezaktywując jego stacje).

### Przykłady zapytań
```bash
# Utworzenie sieci mesh
curl -b cookies.txt -X POST http://localhost:8000/api/meshes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tarnów Centrum",
    "description": "Sieć pomiarowa w centrum miasta"
  }'

# Pobranie wszystkich sieci mesh
curl -b cookies.txt http://localhost:8000/api/meshes

# Aktualizacja mesha
curl -b cookies.txt -X PUT http://localhost:8000/api/meshes/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tarnów Śródmieście",
    "description": "Zaktualizowany opis"
  }'

# Usunięcie mesha
curl -b cookies.txt -X DELETE http://localhost:8000/api/meshes/1
```

---

## 4. StationController (`/api/stations`)
Plik testów: `backend/tests/stations.controller.test.ts`

### Opis testów
- `GET /api/stations` – odmowa bez uwierzytelnienia (`401 Unauthorized`).
- `POST /api/stations` – zalogowany użytkownik dodaje nową stację (`201 Created`, domyślnie `active: false`).
- `GET /api/stations?meshId=...` – każdy zalogowany użytkownik pobiera listę stacji z filtrowaniem po `meshId` (`200 OK`).
- `GET /api/stations/:id` – każdy zalogowany użytkownik pobiera szczegóły stacji (`200 OK`).
- `PUT /api/stations/:id` – inny użytkownik nie może edytować cudzej stacji (`403 Forbidden`).
- `PUT /api/stations/:id` – właściciel aktualizuje nazwę i wysokość n.p.m. stacji (`200 OK`).
- `DELETE /api/stations/:id` – administrator wykonuje soft delete stacji (`204 No Content`; stacja pozostaje w bazie z `active: false` dla zachowania historii odczytów).

### Przykłady zapytań
```bash
# Dodanie stacji
curl -b cookies.txt -X POST http://localhost:8000/api/stations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tarnów Rynek",
    "lat": 50.0121,
    "lng": 20.9886,
    "elevation": 225,
    "meshId": "1"
  }'

# Lista stacji w danym meshu
curl -b cookies.txt "http://localhost:8000/api/stations?meshId=1"

# Aktualizacja stacji
curl -b cookies.txt -X PUT http://localhost:8000/api/stations/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tarnów Rynek Północ",
    "elevation": 230
  }'

# Dezaktywacja stacji (soft delete)
curl -b cookies.txt -X DELETE http://localhost:8000/api/stations/1
```

---

## 5. ApiKeyController (`/api/api-keys`)
Plik testów: `backend/tests/api_keys.controller.test.ts`

### Opis testów
- `POST /api/api-keys` – zalogowany użytkownik generuje nowy klucz API (`201 Created`, jednorazowo zwraca jawne `apiKey`).
- `GET /api/api-keys` – zwykły użytkownik otrzymuje `403 Forbidden`.
- `GET /api/api-keys` – administrator pobiera listę wszystkich kluczy API (`200 OK`).
- `GET /api/api-keys/:id` – właściciel pobiera swój klucz (`200 OK`), inny użytkownik otrzymuje `403 Forbidden`.
- `PUT /api/api-keys/:id/assign` – nawet administrator nie może przypisać cudzego klucza do cudzej stacji (`403 Forbidden`).
- `PUT /api/api-keys/:id/assign` – właściciel przypisuje swój klucz do własnej stacji, co jednocześnie ją aktywuje (`200 OK`).
- `DELETE /api/api-keys/:id` – administrator może unieważnić klucz dowolnemu użytkownikowi (`204 No Content`, ustawia `revokedAt` i odpina `stationId`).

### Przykłady zapytań
```bash
# Wygenerowanie nowego klucza API
curl -b cookies.txt -X POST http://localhost:8000/api/api-keys

# Pobranie wszystkich kluczy (tylko admin)
curl -b admin_cookies.txt http://localhost:8000/api/api-keys

# Przypisanie klucza do własnej stacji
curl -b cookies.txt -X PUT http://localhost:8000/api/api-keys/1/assign \
  -H "Content-Type: application/json" \
  -d '{ "stationId": "1" }'

# Unieważnienie klucza API (właściciel lub admin)
curl -b admin_cookies.txt -X DELETE http://localhost:8000/api/api-keys/1
```

---

## 6. ReadingController (`/api/readings`)
Plik testów: `backend/tests/readings.controller.test.ts`

### Opis testów
- `POST /api/readings` – odmowa bez nagłówka `x-api-key` (`401 Unauthorized`).
- `POST /api/readings` – zapis odczytu przy poprawnym kluczu API przypisanym do aktywnej stacji (`201 Created`, `stationId` odczytywane z klucza).
- `POST /api/readings` – odrzucenie nierealistycznych wartości pogodowych przez walidację miesięczną (`400 Bad Request`).
- `GET /api/readings/station/:stationId` – publiczne pobranie wszystkich odczytów danej stacji (`200 OK`).
- `GET /api/readings/station/:stationId/latest?hours=2` – publiczne pobranie odczytów z ostatnich `N` godzin (`200 OK`).
- `GET /api/readings/station/:stationId/range` – walidacja wymaganego `startDate` (`400 Bad Request`) oraz publiczne pobranie odczytów z zakresu dat (`200 OK`).
- `POST /api/readings` – odrzucenie odczytu wysłanego z unieważnionym kluczem API (`403 Forbidden`).

### Przykłady zapytań
```bash
# Wysłanie odczytu ze stacji pogodowej
curl -X POST http://localhost:8000/api/readings \
  -H "Content-Type: application/json" \
  -H "x-api-key: mesh_live_TWOJ_KLUCZ_API" \
  -d '{
    "temperature": 8.5,
    "feelTemperature": 6.5,
    "pressure": 1015,
    "humidity": 70,
    "dewPoint": 3.5,
    "windCurrentSpeed": 3.2,
    "windGustSpeed": 5.5,
    "windDirection": 180,
    "rainPerHour": 0,
    "indexUV": 1,
    "pm25": 15,
    "pm10": 25
  }'

# Pobranie wszystkich odczytów stacji (publiczne)
curl http://localhost:8000/api/readings/station/1

# Pobranie odczytów z ostatnich 2 godzin (publiczne)
curl "http://localhost:8000/api/readings/station/1/latest?hours=2"

# Pobranie odczytów z przedziału dat (publiczne)
curl "http://localhost:8000/api/readings/station/1/range?startDate=2026-11-26T00:00:00.000Z"
```

---

## 7. ForecastController (`/api/forecasts`)
Plik testów: `backend/tests/forecasts.controller.test.ts`

### Opis testów
- `GET /api/forecasts/latest` – zwraca `404 Not Found`, gdy w bazie nie ma jeszcze żadnej prognozy.
- `GET /api/forecasts/latest` – publicznie zwraca najnowszą 6-godzinną prognozę (`200 OK`, tablica 6 kroków `predictions`).
- `GET /api/forecasts/range` – zwraca `400 Bad Request` przy braku parametru `startDate`.
- `GET /api/forecasts/range?startDate=...` – publicznie zwraca historyczne prognozy z zadanego przedziału dat (`200 OK`).

### Przykłady zapytań
```bash
# Najnowsza 6-godzinna prognoza dla Tarnowa (publiczne)
curl http://localhost:8000/api/forecasts/latest

# Prognozy z przedziału dat (publiczne)
curl "http://localhost:8000/api/forecasts/range?startDate=2026-11-26T00:00:00.000Z"
```
