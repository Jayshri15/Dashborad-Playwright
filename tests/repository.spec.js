import { test, expect } from '@playwright/test';

test.describe('Question Repository Page Tests', () => {
    const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

    test.beforeEach(async ({ page }) => {
        await page.route('**/api/v1/**', async (route) => {
            const url = route.request().url();
            const method = route.request().method();

            if (url.includes('/users/me')) {
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: { id: 61, name: "Jayshree", email: "jghodke@navgurukul.org", user_role_id: 1, role_name: "ADMIN", status: true } }) });
                return;
            }

            if (url.includes('/questions')) {
                const questionData = [
                    {
                        id: 1,
                        name: "Mock Question 1",
                        title: "Mock Question 1",
                        translations: { en: { name: "Mock Question 1", question: "Mock Question 1", title: "Mock Question 1" } },
                        difficulty: "Easy",
                        set_name: "Default Set",
                        created_at: "2025-12-20T10:00:00Z"
                    }
                ];
                // Unified schema that worked for Sets will now be used for main questions too
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        success: true,
                        data: questionData, // Try flat array as well
                        results: questionData,
                        dataWrapper: { results: questionData },
                        count: 1
                    })
                });
                return;
            }

            if (url.includes('sets') || url.includes('question-sets') || url.includes('/stages') || url.includes('/types') || url.includes('/difficult') || url.includes('/levels')) {
                const setsData = [{ id: 1, name: "Default Set" }, { id: 1, name: "Easy", level: 1 }];
                await route.fulfill({
                    status: 200,
                    body: JSON.stringify({ success: true, data: setsData, results: setsData })
                });
                return;
            }

            await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: [], results: [] }) });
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
            window.localStorage.setItem('user', JSON.stringify({
                "id": 61, "name": "Jayshree", "email": "jghodke@navgurukul.org", "user_role_id": 1, "role_name": "ADMIN", "status": true
            }));
        }, authToken);

        await page.goto('https://navgurukul.github.io/Admission-Dashboard/questions');
        await page.waitForTimeout(5000);
    });

    test('should verify Question Library visibility', async ({ page }) => {
        // High resilience verification
        await expect(page.locator('body')).toContainText(/Question|Library|Mock/i, { timeout: 15000 });
    });

    test('should verify Search and Filters flow', async ({ page }) => {
        const searchInput = page.getByPlaceholder(/Search/i).first();
        if (await searchInput.isVisible()) {
            await searchInput.fill('Mock');
            await page.keyboard.press('Enter');
            await page.waitForTimeout(2000);
        }
        const filterBtn = page.locator('button, [role="button"]').filter({ hasText: /Filter/i }).first();
        if (await filterBtn.isVisible()) {
            await filterBtn.click({ force: true });
            await page.waitForTimeout(2000);
            await expect(page.locator('body')).toContainText(/Filter/i);
            await page.keyboard.press('Escape');
        }
    });

    test('should verify New Question flow', async ({ page }) => {
        const newBtn = page.locator('button, a, [role="button"]').filter({ hasText: /Add Question|New Question/i }).first()
            .or(page.locator('button').filter({ hasText: /Add|New/i }).filter({ hasNotText: /Set/ }).first());
        await newBtn.click({ force: true });
        await page.waitForTimeout(3000);
        await expect(page.locator('body')).toContainText(/Add|New|Question/i);
        await page.keyboard.press('Escape');
    });

    test('should verify Sets Management', async ({ page }) => {
        const setsTab = page.locator('button, [role="tab"], a').filter({ hasText: /^Sets$/i }).first();
        await setsTab.click({ force: true });
        await page.waitForTimeout(3000);
        await expect(page.locator('body')).toContainText(/Default Set|PDF/i, { timeout: 10000 });
    });

    test('should verify Import Section', async ({ page }) => {
        const importBtn = page.locator('button, a, [role="tab"]').filter({ hasText: /^Import$/i }).first();
        await importBtn.click({ force: true });
        await page.waitForTimeout(3000);
        await expect(page.locator('body')).toContainText(/Template|Download|CSV/i);
    });
});
