/**
 * Waits for a POST that looks like the marketing contact funnel for dynamgenix.com.
 * @param {import('@playwright/test').Page} page
 */
export function captureContactSubmission(page) {
  return page.waitForResponse(
    (res) => {
      if (res.request().method() !== 'POST') return false;
      const body = res.request().postData();
      if (!body) return false;
      return /fullName|companyName|inquiryType|message/i.test(body) && /@|email|%40/i.test(body);
    },
    { timeout: 35000 },
  );
}
