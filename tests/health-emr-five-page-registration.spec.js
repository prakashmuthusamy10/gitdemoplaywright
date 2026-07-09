//To test the github repos
// tests/health-emr-five-page-registration.spec.js

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const data = require('../test-data/patient-data.json');

let page;

test.describe('Health EMR Five Page Registration Flow', () => {

  // =====================================================
  // beforeAll
  // =====================================================
  test.beforeAll(async ({ browser }) => {

    page = await browser.newPage();

    if (!fs.existsSync('screenshots')) {
      fs.mkdirSync('screenshots', { recursive: true });
    }
  });

  // =====================================================
  // beforeEach
  // =====================================================
  test.beforeEach(async () => {

    await page.goto(data.login.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
  });

  // =====================================================
  // afterEach
  // =====================================================
  test.afterEach(async ({}, testInfo) => {

    testInfo.annotations.push({
      type: 'execution',
      description: 'Completed'
    });
  });

  // =====================================================
  // afterAll
  // =====================================================
  test.afterAll(async () => {
    await page.close();
  });

  // =====================================================
  // Main Assignment Flow
  // =====================================================
  test(
    '@smoke @navigation @validation TC01-TC08 Health EMR Patient Registration Flow',
    async ({}, testInfo) => {

      testInfo.annotations.push({
        type: 'requirement',
        description: 'Patient Registration Workflow'
      });

      testInfo.annotations.push({
        type: 'assignment',
        description: 'Five Page Validation'
      });

      // =====================================================
      // TC01 - Login Page Validation
      // =====================================================

      await expect(page.locator('#username_id')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();
      await expect(page.locator('#login')).toBeVisible();

      await page.screenshot({
        path: 'screenshots/login-page.png',
        fullPage: true
      });

      await page.locator('#username_id').fill(data.login.username);
      await page.locator('#password').fill(data.login.password);

      await expect(page.locator('#username_id'))
        .toHaveValue(data.login.username);

      await expect(page.locator('#password'))
        .toHaveValue(data.login.password);

      await page.locator('#login').click();

      await page
        .locator('h3:has-text("Connecting to Danphe app")')
        .waitFor({
          state: 'detached',
          timeout: 15000
        });

      await expect(page.locator('body')).toBeVisible();

      await page.screenshot({
        path: 'screenshots/login-success.png',
        fullPage: true
      });

      console.log('TC01 - Login Successful');

      // =====================================================
      // TC02 - Dashboard Validation
      // =====================================================

      const patientMenu =
        page.locator('a[href="#/Patient"]:visible');

      await expect(patientMenu).toBeVisible();

      await expect(page.locator('body'))
        .toContainText(/Patient|Dashboard|Danphe/i);

      await page.screenshot({
        path: 'screenshots/dashboard-patient-menu.png',
        fullPage: true
      });

      console.log('TC02 - Dashboard Validated');

      // =====================================================
      // Helper - Expand Patient Menu
      // =====================================================

      async function expandPatientMenu() {

        const arrow =
          patientMenu.locator('span.ad-sign');

        const searchPatientLink =
          page.locator(
            'ul#Patient a:has-text("Search Patient")'
          );

        const submenuVisibleBefore =
          await searchPatientLink.isVisible();

        if (!submenuVisibleBefore) {

          console.log('📎 Expanding Patient menu...');

          await arrow.evaluate(el => el.click());

          await page.waitForFunction(() => {

            const el =
              document.querySelector(
                'a[href="#/Patient"] > span.ad-sign'
              );

            return el &&
              !el.classList.contains('collapsed');

          });

          await searchPatientLink.waitFor({
            state: 'visible',
            timeout: 10000
          });

          console.log('Patient menu expanded');
        }
      }

      // =====================================================
      // TC03 - Patient Menu Expansion
      // =====================================================

      await expandPatientMenu();

      const searchPatientLinkCheck = page
        .locator('#Patient')
        .locator('a[href="#/Patient/SearchPatient"]');

      const registerPatientLinkCheck = page
        .locator('#Patient')
        .locator('a[href="#/Patient/RegisterPatient"]');

      await searchPatientLinkCheck.waitFor({
        state: 'visible',
        timeout: 10000
      });

      await registerPatientLinkCheck.waitFor({
        state: 'visible',
        timeout: 10000
      });

      await expect(searchPatientLinkCheck).toBeVisible();
      await expect(registerPatientLinkCheck).toBeVisible();

      await page.screenshot({
        path: 'screenshots/patient-menu-expanded.png',
        fullPage: true
      });

      console.log('TC03 - Patient Menu Verified');

      // =====================================================
      // TC04 - Register Patient Page
      // =====================================================

      const registerPatientLink = page
        .locator('ul#Patient a')
        .filter({ hasText: 'Register Patient' })
        .first();

      await registerPatientLink.waitFor({
        state: 'visible',
        timeout: 10000
      });

      await registerPatientLink.click();

      await expect(page.locator('body'))
        .toContainText(
          /Register Patient|Basic Information|First Name/i,
          { timeout: 15000 }
        );

      await expect(
        page.getByRole('textbox', {
          name: 'First Name'
        })
      ).toBeVisible();

      await expect(
        page.getByRole('textbox', {
          name: 'Last Name',
          exact: true
        })
      ).toBeVisible();

      await expect(page.locator('#Gender'))
        .toBeVisible();

      await page.screenshot({
        path: 'screenshots/register-basic-information.png',
        fullPage: true
      });

      console.log('TC04 - Register Patient Page Validated');

      // =====================================================
      // TC06 - JSON Parameterization
      // =====================================================

      await page.getByRole('textbox', {
        name: 'First Name'
      }).fill(data.patient.firstName);

      await page.getByRole('textbox', {
        name: 'Middle Name'
      }).fill(data.patient.middleName);

      await page.getByRole('textbox', {
        name: 'Last Name',
        exact: true
      }).fill(data.patient.lastName);

      
      await page.locator('#date')
        .fill(data.patient.dateOfBirth);

      await expect(page.locator('#date'))
        .toHaveValue(data.patient.dateOfBirth);


      await page.getByRole('textbox', {
        name: 'phone number'
      }).fill(data.patient.phoneNumber);

      await page.getByRole('textbox', {
        name: 'phone number'
      }).fill(data.patient.phoneNumber);

      await page.locator('#Gender')
        .selectOption('Male');

      //await page.locator('#ddlCountry')
      //.selectOption('78'); 


      //await page.getByRole('textbox', {name: 'Enter County'}).fill(data.patient.county);

      await page.getByRole('spinbutton', {
        name: 'Ward Number :'
      }).fill(data.patient.wardNumber);

      await page.getByRole('textbox', {
        name: 'Address'
      }).fill(data.patient.address);

      await page.getByRole('textbox', {
        name: 'email'
      }).fill(data.patient.email);

      await expect(
        page.getByRole('textbox', {
          name: 'First Name'
        })
      ).toHaveValue(data.patient.firstName);

      await expect(
        page.getByRole('textbox', {
          name: 'Last Name',
          exact: true
        })
      ).toHaveValue(data.patient.lastName);

      await page.screenshot({
        path: 'screenshots/json-data-fill.png',
        fullPage: true
      });

            
      const registerBtn = page.getByRole('button', {name: 'Register Patient'});

      await registerBtn.scrollIntoViewIfNeeded(); 
      await expect(registerBtn).toBeVisible();

      await registerBtn.click();
     

      console.log('TC06 - JSON Data Filled');

      // =====================================================
      // TC05 - Mandatory Validation
      // =====================================================

      await page.reload();

      await expandPatientMenu();

      const registerPatientValidation = page
        .locator('ul#Patient a')
        .filter({ hasText: 'Register Patient' })
        .first();

      await registerPatientValidation.click();

      await registerBtn.click();

      const validationMsg =
        page.locator('.danphe-msgbox .main-message');

      await expect(validationMsg).toBeVisible({
        timeout: 10000
      });

      await expect(validationMsg)
        .toContainText(
          'One or more fields are invalid'
        );

      await page.screenshot({
        path: 'screenshots/mandatory-validation-errors.png',
        fullPage: true
      });

      console.log('TC05 - Mandatory Validation Verified');

      // =====================================================
      // Page 5 - Address / Validation / Evidence
      // =====================================================

      await expect(page.locator('body'))
        .toContainText(/Address|Country|County/i);

      // =====================================================
      // Search Patient Navigation
      // =====================================================

      await expandPatientMenu();

      const searchPatientLink = page
        .locator('ul#Patient a')
        .filter({ hasText: 'Search Patient' })
        .first();

      await searchPatientLink.waitFor({
        state: 'visible',
        timeout: 10000
      });

      await searchPatientLink.click();

      await expect(page.locator('body'))
        .toContainText(/Search|Patient/i);

      await page.screenshot({
        path: 'screenshots/search-patient-page.png',
        fullPage: true
      });

      console.log('✅ Search Patient page opened');
      console.log('✅ TC07 Evidence Captured');
      console.log('✅ TC08 HTML Report Ready');
    }
  );
});
