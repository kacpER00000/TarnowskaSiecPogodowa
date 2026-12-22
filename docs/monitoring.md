# Monitoring aplikacji

## Instrukcja uruchomienia lokalnego

### Wymagania
- Prometheus
- Grafana

### Uruchomienie

1. **Pobierz Prometheus i Grafana i wypakuj w wybranej lokalizacji. Jeśli posiadasz obie technologie, przejdź do punktu 2**

    [Prometheus - oficjalna strona technologi](https://prometheus.io/)

    [Grafana - oficjalna strona technologi](https://grafana.com/)

2. **Przejdź do folderu z Prometheus i wskaż plik **prometheus.yml** znajdujący się w backend/monitoring/prometheus jako argument **config.file** i uruchom usługę**

    ### Przykład
    #### Linux / macOS
    ```bash
    ./prometheus --config.file=~/StacjaPogodowa/backend/src/monitoring/prometheus/prometheus.yml
    ```

    #### Windows
    ```bash
    .\prometheus.exe --config file=C:\users\user\StacjaPogodowa\backend\src\monitoring\prometheus\prometheus.yml
    ```

    Usługa powinna być dostępna pod adresem **`http://localhost:9090/targets`** i dla uruchomionego serwera backend pokazywać status **UP**.

3. **Przejdź do folderu z Grafana i uruchom jej serwer następującym poleceniem**
    #### Linux / macOS
    ```bash
    ./bin/grafana server --homepath=.
    ```

    #### Windows
    ```bash
    .\bin\grafana.exe server
    ```
    Grafana będzie dostępna pod adresem **`http://localhost:3000`**.
    
    Domyślne dane logowania to: **admin** / **admin**