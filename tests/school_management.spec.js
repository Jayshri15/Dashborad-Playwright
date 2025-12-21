import { test, expect } from '@playwright/test';

// Increase timeout for this test file
test.setTimeout(60000);

test.describe('School Management Tests', () => {
    // Auth Token
    const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

    test.beforeEach(async ({ page }) => {
        // Monitor logs
        page.on('console', msg => {
            if (msg.type() === 'error') console.log(`PAGE ERROR LOG: ${msg.text()}`);
        });

        // Mock API
        await page.route('**/api/v1/**', async route => {
            const request = route.request();
            const url = request.url();
            const method = request.method();

            // Handle GET for Campuses/Schools
            if (method === 'GET' && (url.includes('campuses') || url.includes('schools'))) {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        success: true,
                        data: {
                            campuses: [
                                { id: 101, name: "Antigravity High School" },
                                { id: 102, name: "Playwright Academy" }
                            ],
                            count: 2
                        }
                    })
                });
                return;
            }

            // Handle POST (Create)
            if (method === 'POST' && (url.includes('campuses') || url.includes('schools'))) {
                const postData = request.postDataJSON();
                console.log('MOCK: POST Create received:', postData);
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, message: 'Created' }) });
                return;
            }

            // Handle PUT/PATCH (Update)
            if ((method === 'PUT' || method === 'PATCH') && (url.includes('campuses') || url.includes('schools'))) {
                console.log('MOCK: UPDATE received');
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, message: 'Updated' }) });
                return;
            }

            // Handle DELETE
            if (method === 'DELETE' && (url.includes('campuses') || url.includes('schools'))) {
                console.log('MOCK: DELETE received');
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, message: 'Deleted' }) });
                return;
            }

            // Default Mocks
            if (url.includes('students')) {
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: { students: [], count: 0 } }) });
            } else {
                await route.fulfill({ status: 200, body: JSON.stringify({ success: true, data: { count: 5, results: [], castes: [] } }) });
            }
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
        await page.getByRole('button', { name: 'Add Applicant' }).waitFor({ timeout: 15000 });

        // Navigate to School/Campus page
        // Use regex for flexibility, but prioritize 'School' if visible
        const campusLink = page.getByRole('link', { name: /School|Campus/i }).first();
        await campusLink.click();
        await expect(page.getByText('Antigravity High School')).toBeVisible({ timeout: 10000 });
    });

    test('should close modal when Cancel is clicked', async ({ page }) => {
        // Open Modal
        await page.getByRole('button', { name: /Add Campus|Add School/i }).click();

        // Verify Modal matches specifically
        // Filter by text content likely to be in the modal like the input placeholder label or "Add"
        const modal = page.locator('div.fixed.z-50').filter({ hasText: /Enter .* name|Add/i }).last();
        await expect(modal).toBeVisible();

        // Click Cancel
        const cancelButton = modal.locator('button').filter({ hasText: 'Cancel' }).last();
        await cancelButton.click();

        // Verify Modal is hidden
        await expect(modal).toBeHidden();
    });

    test('should allow creating a school (Standard CRUD)', async ({ page }) => {
        // Open Modal
        await page.getByRole('button', { name: /Add Campus|Add School/i }).click();

        const modal = page.locator('div.fixed.z-50').filter({ hasText: /Enter .* name|Add/i }).last();
        await expect(modal).toBeVisible();

        // Fill Form
        const nameInput = page.getByPlaceholder(/Enter .* name/i);
        await nameInput.fill('New Test School');

        // Submit
        const submitButton = modal.locator('button').filter({ hasText: /Add|Save|Submit|Create/i }).last();
        await submitButton.click();

        // Verify API call happened (captured in logs) and modal closed
        await expect(modal).toBeHidden();
    });

    test('should prevent creating a school with empty name', async ({ page }) => {
        // Open Modal
        await page.getByRole('button', { name: /Add Campus|Add School/i }).click();

        const modal = page.locator('div.fixed.z-50').filter({ hasText: /Enter .* name|Add/i }).last();
        await expect(modal).toBeVisible();

        // Leave name empty
        const nameInput = page.getByPlaceholder(/Enter .* name/i);
        await nameInput.fill('');

        // Submit
        const submitButton = modal.locator('button').filter({ hasText: /Add|Save|Submit|Create/i }).last();
        await submitButton.click();

        // Expectation: Modal should still be visible OR Error message
        await expect(modal).toBeVisible();
    });

    test('should allow editing and deleting a school', async ({ page }) => {
        const row = page.locator('tr').filter({ hasText: 'Antigravity High School' });

        // --- Edit ---
        const editButton = row.locator('button').filter({ has: page.locator('svg.lucide-pencil') }).first();
        if (await editButton.isVisible()) {
            await editButton.click();
        } else {
            // Fallback
            await row.locator('button').first().click();
        }

        const modal = page.locator('div.fixed.z-50').filter({ hasText: /Enter .* name|Add|Update/i }).last();
        await expect(modal).toBeVisible();

        const nameInput = page.getByPlaceholder(/Enter .* name/i);
        await expect(nameInput).toHaveValue('Antigravity High School');
        await nameInput.fill('Edited School Name');

        const updateButton = modal.locator('button').filter({ hasText: /Update|Save|Edit/i }).last();
        await updateButton.click();

        await expect(modal).toBeHidden();

        // --- Delete ---
        // Click Delete (Red Trash)
        const deleteButton = row.locator('button').filter({ has: page.locator('svg.lucide-trash-2') }).first();
        if (await deleteButton.isVisible()) {
            await deleteButton.click();
        } else {
            await row.locator('button').nth(1).click();
        }

        // Confirm
        const confirmModal = page.locator('div.fixed.z-50').filter({ hasText: /Delete|Confirm|Yes/i }).last();
        const confirmButton = confirmModal.locator('button').filter({ hasText: /Delete|Confirm|Yes/i }).last();
        await expect(confirmButton).toBeVisible();
        await confirmButton.click();

        await expect(confirmModal).toBeHidden();
    });

    test('should display pagination controls', async ({ page }) => {
        // Verify Next and Previous buttons exist (even if disabled)
        await expect(page.getByRole('button', { name: 'Previous' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
    });
});
