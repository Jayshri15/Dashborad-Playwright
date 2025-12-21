import { test, expect } from '@playwright/test';

test('debug dashboard content', async ({ page }) => {
    // Auth Token
    const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

    // Mock API
    await page.route('**/api/v1/**', async route => {
        const url = route.request().url();
        // Schools / Campuses (Object Structure)
        if (url.includes('campuses') || url.includes('schools')) {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        campuses: [],
                        schools: [],
                        count: 0
                    }
                })
            });
            return;
        }

        // Reference Data (Lists) - Return Arrays
        if (url.includes('getStages') || url.includes('getCasts') || url.includes('getReligions') || url.includes('getQualifications') || url.includes('question-sets')) {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: []
                })
            });
            return;
        }

        // Default Generic Mock
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                success: true,
                data: {
                    count: 5,
                    results: [],
                    castes: [],
                    students: [{ id: 1, name: "Student 1", email: "s1@example.com" }]
                }
            })
        });
    });

    // Inject Auth
    await page.addInitScript((token) => {
        const validTime = 1764150000000;
        window.Date = class extends Date {
            constructor(...args) {
                if (args.length === 0) super(validTime);
                else super(...args);
            }
            static now() { return validTime; }
        };
        window.sessionStorage.setItem('authToken', token);
        window.localStorage.setItem('role', 'ADMIN');
        window.localStorage.setItem('userRole', 'ADMIN');
        window.localStorage.setItem('user', JSON.stringify({
            "id": 61,
            "name": "Jayshree",
            "email": "jghodke@navgurukul.org",
            "profile_pic": "https://lh3.googleusercontent.com/a/ACg8ocJ080eebRKFPF3-jXifIx1sLJLN35j_klbTBNdPSao7iKsWnhI=s96-c",
            "google_user_id": "110284954453938908655",
            "user_role_id": 1,
            "role_name": "ADMIN",
            "status": true
        }));
    }, authToken);

    await page.goto('https://navgurukul.github.io/Admission-Dashboard/');
    await page.waitForTimeout(5000);

    console.log('--- PAGE BODY TEXT ---');
    console.log(await page.locator('body').innerText());
    console.log('--- END BODY TEXT ---');

    // Also dump title
    console.log('Title:', await page.title());
});
