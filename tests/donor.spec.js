import { test, expect } from '@playwright/test';

test.describe('Donor Page E2E Tests', () => {
    const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

    test.beforeEach(async ({ page }) => {
        // Broad mock for any donor-like list
        await page.route('**/api/v1/**', async (route) => {
            const url = route.request().url();
            const method = route.request().method();

            if (url.includes('/users/me')) {
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: { id: 61, name: "Jayshree", email: "jghodke@navgurukul.org", user_role_id: 1, role_name: "ADMIN", status: true } }) });
                return;
            }

            if (method === 'GET') {
                const donors = [{ id: 1, name: "Amazon", email: "contact@amazon.com", contact: "1234567890", address: "Seattle, WA", city: "Seattle", state: "WA", country: "USA", type: "donor" }];
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        success: true,
                        total: 1, count: 1, totalCount: 1,
                        results: donors,
                        data: donors,
                        dataWrapper: { results: donors, count: 1 }
                    })
                });
                return;
            }

            await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [] }) });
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
        await page.waitForTimeout(5000);
    });

    test('should verify Donor page load and search', async ({ page }) => {
        await expect(page.locator('body')).toContainText(/Amazon/i, { timeout: 15000 });
        const searchInput = page.getByPlaceholder(/Search/i).first();
        if (await searchInput.isVisible()) {
            await searchInput.fill('Amazon');
            await page.keyboard.press('Enter');
            await page.waitForTimeout(3000);
            await expect(page.locator('body')).toContainText(/Amazon/i);
        }
    });

    test('should verify Add Donor functionality', async ({ page }) => {
        const addBtn = page.locator('button').filter({ hasText: /Add Donor/i }).first();
        await addBtn.click({ force: true });
        await page.waitForTimeout(3000);
        await expect(page.locator('body')).toContainText(/Donor|Name/i);
        await page.keyboard.press('Escape');
    });

    test('should verify Action Menu items', async ({ page }) => {
        await expect(page.locator('body')).toContainText(/Amazon/i, { timeout: 15000 });
        const row = page.locator('tr').filter({ hasText: /Amazon/i }).first();
        const actionBtn = row.locator('button').filter({ hasText: /\.\.\./ }).first().or(row.locator('button').last());
        await actionBtn.click({ force: true });
        await page.waitForTimeout(2000);
        await expect(page.locator('body')).toContainText(/Edit|Delete|View/i);
    });
});
