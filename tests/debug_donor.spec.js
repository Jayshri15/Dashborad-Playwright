import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Donor Page Debug', () => {
    const logPath = path.join(process.cwd(), 'donor_network.log');

    test.beforeAll(() => {
        if (fs.existsSync(logPath)) fs.unlinkSync(logPath);
    });

    test('Debug Donor Network', async ({ page }) => {
        const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

        page.on('request', request => {
            fs.appendFileSync(logPath, `${request.method()} ${request.url()}\n`);
        });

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
            window.localStorage.setItem('user', JSON.stringify({ "id": 61, "name": "Jayshree", "email": "jghodke@navgurukul.org", "user_role_id": 1, "role_name": "ADMIN", "status": true }));
        }, authToken);

        await page.goto('https://navgurukul.github.io/Admission-Dashboard/donor');
        await page.waitForTimeout(10000);

        const bodyText = await page.innerText('body');
        fs.appendFileSync(logPath, `Body Text contains donor: ${bodyText.includes('Amazon')}\n`);
    });
});
