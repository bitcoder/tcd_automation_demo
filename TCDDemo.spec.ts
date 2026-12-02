import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

const records = parse(fs.readFileSync(path.join(__dirname, 'mortgage.csv')), {
 columns: true,
 skip_empty_lines: true
});


test.afterEach(async ({ page }, testInfo) => {
  // console.log(`Finished ${testInfo.title} with status ${testInfo.status}`);
  // if (testInfo.status !== testInfo.expectedStatus)
  //  console.log(`Did not run as expected, ended up at ${page.url()}`);

	const calcresults = await page.screenshot();
	await testInfo.attach('calcresults.png', { body: calcresults, contentType: 'image/png' });

	await page.getByRole('button', { name: 'Clear all' }).click();
});


for (const record of records) {
 test(`FM: Loan Amount=${record.LoanAmount}, Interest Rate=${record.InterestRate}, Term Length=${record.TermLength}, Age=${record.Age}, Children=${record.Children}`, async ({ page }, testInfo) => {
	testInfo.annotations.push({ type: 'requirements', description: 'CALC-28' });
	testInfo.annotations.push({ type: 'test_description', description: `Confirm the calculation is successful for Loan Amount=${record.LoanAmount}, Interest Rate=${record.InterestRate}, Term Length=${record.TermLength}, Age=${record.Age}, Children=${record.Children}` });

	console.log(record.LoanAmount, record.InterestRate, record.TermLength, record.Age, record.Children);

	await page.goto('http://127.0.0.1:3000');
	await expect(page.getByRole('heading', { name: 'Welcome to LCB (Low-Cost Bank): Loan & Mortgage Calculator' })).toBeVisible();

	// Find Mortage is selected by default, skipping it..

	// fill FM fields
	await page.getByLabel('Loan Amount').fill(record.LoanAmount);
	await page.getByLabel('Interest Rate (%)').fill(record.InterestRate);
	await page.getByLabel('Term Length (Yrs)').fill(record.TermLength);
	await page.getByLabel('Age').fill(record.Age);
	await page.getByLabel('Children').fill(record.Children);


	const completeinputs = await page.screenshot();
	await testInfo.attach('completeinputs.png', { body: completeinputs, contentType: 'image/png' });

	// Confirm that the calculation of results is successful for a given combination of factors/ parameter values (i.e. no error page)
	// Since we don't know the formula behind this web app, we are not validating the actual number returned
	// Although, if we did know the formula, that would be possible by adding it as a column to the CSV after the export from TCD
	await page.getByRole('button', { name: 'CALCULATE' }).click();

	await expect(page.locator('.resultText')).toContainText(/Result: Mortgage = \$\d+(\.\d+)?/);
	
	});

 };
