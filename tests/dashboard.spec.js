import { test, expect } from '@playwright/test';

test.describe('Admission Dashboard Tests', () => {
    // IMPORTANT: This token is likely incomplete (Header only) or expired. 
    // We are mocking Date to bypassing expiration check.
    const authToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjkzYTkzNThjY2Y5OWYxYmIwNDBiYzYyMjFkNTQ5M2UxZmZkOGFkYTEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NTQwMjI2MzM0MjktZnY0cmdjczY1NGEwZjlyMDQ2NHRsNm84anZqazNkY28uYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTAyODQ5NTQ0NTM5Mzg5MDg2NTUiLCJoZCI6Im5hdmd1cnVrdWwub3JnIiwiZW1haWwiOiJqZ2hvZGtlQG5hdmd1cnVrdWwub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5iZiI6MTc2NDE0NzYzNywibmFtZSI6IkpheXNocmkgR2hvZGtlIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0owODBlZWJSS0ZQRjMtalhpZkl4MXNMSkxOMzVqX2tsYlRCTmRQU2FvN2lLc1duaEk9czk2LWMiLCJnaXZlbl9uYW1lIjoiSmF5c2hyaSIsImZhbWlseV9uYW1lIjoiR2hvZGtlIiwiaWF0IjoxNzY0MTQ3OTM3LCJleHAiOjE3NjQxNTE1MzcsImp0aSI6IjFhZTYyMjhlMTkzMDg2OGI1Yzc1MGJiNWYxOTdhYmNkYWU0YmY5OTUifQ.SZGY-YchPK_fGdYK2qSsS7F5Q11rt0dn51ffikogCDL-QSF8_veromISgWHOL9JLHCVH9vqEUhXSA9tPn0m92YDxptZ6gr6Q72q-CsZDaRyyiD0q3xAKq-YVcC7PHaR13CY2jYd8a_qJNXwngrYuYtMYZjJ_NvUdadPWOLvZgzbjvqQ_VKsxJ0WcApU-BMJQ8HKfTjNM1JI2SLHMEIpy7KvfkrxEda8tp8EER4Rr_5MMUdDHAt86zHO60ygAdcoGRgHdHu36UHFk6lieWKc3J7cTTo-s5WmrtmjG0ViTiCsA2Cgw6iQfEfIZtBX7SfBrfnlzwzZiramHtIOew2nmVg';

    test.beforeEach(async ({ page }) => {
        // Mock API to prevent backend errors (401s on expired token)
        await page.route('**/api/v1/**', async route => {
            const url = route.request().url();
            console.log('Mocking response for:', url);

            if (url.includes('filter') || url.includes('getStudents')) {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        success: true,
                        data: {
                            students: [
                                { id: 1, name: "Student 1", email: "student1@example.com", stage: "Applied", stage_name: "Applied", phone: "1234567890" },
                                { id: 2, name: "Student 2", email: "student2@example.com", stage: "Offer Sent", stage_name: "Offer Sent", phone: "0987654321" }
                            ],
                            count: 2,
                            totalPages: 1
                        }
                    })
                });
                return;
            }
            // Default mock for other endpoints (including metrics if they use stats endpoint)
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ success: true, data: { count: 5 } }) // Generic count 5 for stats
            });
        });

        // Inject values before the page loads
        await page.addInitScript((token) => {
            // 1. Mock Date to ensure token is valid (Token valid window: Nov 24 2025)
            const validTime = 1764150000000;
            const OriginalDate = Date;
            window.Date = class extends Date {
                constructor(...args) {
                    if (args.length === 0) {
                        super(validTime);
                    } else {
                        super(...args);
                    }
                }
                static now() {
                    return validTime;
                }
            };

            // 2. Set SessionStorage (App uses this)
            window.sessionStorage.setItem('authToken', token);

            // 3. Set LocalStorage (Backup/Other use)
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
                "status": true,
                "created_at": "2025-11-10T11:06:34.260Z",
                "updated_at": "2025-11-25T10:05:22.909Z"
            }));
        }, authToken);

        // Monitor logs
        page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()));
        page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

        // Navigate to the dashboard
        await page.goto('https://navgurukul.github.io/Admission-Dashboard/');

        // Wait for a bit to allow React to render
        await page.waitForTimeout(5000);

        console.log('Current URL:', page.url());
        console.log('Page Title:', await page.title());
    });

    test('should load dashboard and display key metrics', async ({ page }) => {
        // Verify that we are on the dashboard
        await expect(page).toHaveTitle(/Dashboard|Admission|admissions/i);

        // Verify the presence of the main cards
        await expect(page.getByText('Total Applicants', { exact: true })).toBeVisible();
        await expect(page.getByText('Active Applications', { exact: true })).toBeVisible();
        await expect(page.getByText('Successfully Onboarded', { exact: true })).toBeVisible();

        // Check for the "Add Applicant" button
        await expect(page.getByRole('button', { name: 'Add Applicant' })).toBeVisible();
    });

    test('should display applicant list table', async ({ page }) => {
        // Check for the applicants section
        await expect(page.getByText('Applicants', { exact: true })).toBeVisible();

        // Check for filter options
        await expect(page.getByText('Import CSV')).toBeVisible();
        await expect(page.getByText('Export CSV')).toBeVisible();
        await expect(page.getByText('Filters')).toBeVisible();

        // Clean up mock if needed? No, auto cleaned.
    });
});
