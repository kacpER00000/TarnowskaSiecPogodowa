import http from 'k6/http';
import { check, sleep } from 'k6';


export function setup() {
    const loginRes = http.post(
        'http://localhost:8000/api/auth/login',
        JSON.stringify({
            login: __ENV.TEST_LOGIN,
            password: __ENV.TEST_PASSWORD,
        }),
        { headers: { 'Content-Type': 'application/json' } }
    );

    check(loginRes, { 'login status 200': (r) => r.status === 200 });

    return {
        token: loginRes.cookies.access_token[0].value,
    };
}


export const options = {
  scenarios: {
    users_browsing: {
      executor: 'ramping-vus',
      exec: 'userJourney',
        stages: [
            { duration: '1m', target: 25 },
            { duration: '10m', target: 25 },
            { duration: '1m', target: 0 },
        ],
    },
  },
  thresholds: {
    'http_req_duration{name:GetStations}': ['p(95) < 300'],
    'http_req_duration{name:SearchStations}': ['p(95) < 300'],
    'http_req_duration{name:GetStatistics}': ['p(95) < 300'],
    http_req_failed: ['rate<0.01'],
  },
};

export function userJourney(data) {
    const params = {
        headers: {
            Cookie: `access_token=${data.token}`,
        },
    };

    const stationsRes = http.get('http://localhost:8000/api/stations', {
        ...params,
        tags: { name: 'GetStations' },
    });
    check(stationsRes, { 'stations 200': (r) => r.status === 200 });
    sleep(1);

    const searchRes = http.get('http://localhost:8000/api/stations?search=tarn', {
        ...params,
        tags: { name: 'SearchStations' },
    });
    check(searchRes, { 'search 200': (r) => r.status === 200 });
    sleep(1);

    const statsRes = http.get(
        'http://localhost:8000/api/readings/station/6b193cfc255d1815a9e2d76a/range?metricType=rainPerHour&startDate=2026-12-28T19%3A42%3A23.600Z&endDate=2026-12-29T22%3A59%3A59.999Z',
        {
            ...params,
            tags: { name: 'GetStatistics' },
        }
    );
    check(statsRes, { 'statistics 200': (r) => r.status === 200 });
    sleep(2);
}