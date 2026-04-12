const request = require('supertest');
const path    = require('path');
const fs      = require('fs');
const app     = require('../src/app');

describe('Landing Page – HTTP', () => {
  it('GET / returns 200 with HTML content-type', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });

  it('GET / response contains LoanFlow brand name', async () => {
    const res = await request(app).get('/');
    expect(res.text).toContain('LoanFlow');
  });

  it('GET / response contains hero headline', async () => {
    const res = await request(app).get('/');
    expect(res.text).toContain('Smart Loans');
  });

  it('GET /css/style.css returns 200', async () => {
    const res = await request(app).get('/css/style.css');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/css/);
  });

  it('GET /js/main.js returns 200', async () => {
    const res = await request(app).get('/js/main.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/javascript/);
  });

  it('unknown static asset returns 404', async () => {
    const res = await request(app).get('/nonexistent.png');
    expect(res.status).toBe(404);
  });
});

describe('Landing Page – HTML structure', () => {
  let html;

  beforeAll(() => {
    const htmlPath = path.join(__dirname, '..', 'public', 'index.html');
    html = fs.readFileSync(htmlPath, 'utf8');
  });

  it('has a <title> tag', () => {
    expect(html).toMatch(/<title>/);
  });

  it('has a meta viewport tag (mobile-ready)', () => {
    expect(html).toContain('name="viewport"');
  });

  it('has a meta description for SEO', () => {
    expect(html).toContain('name="description"');
  });

  it('has navbar with Apply Now CTA', () => {
    expect(html).toContain('Apply Now');
  });

  it('has hero section', () => {
    expect(html).toContain('class="hero"');
  });

  it('has features section', () => {
    expect(html).toContain('id="features"');
  });

  it('has how-it-works section with 4 steps', () => {
    expect(html).toContain('id="how-it-works"');
    const stepMatches = html.match(/data-testid="step-card"/g) || [];
    expect(stepMatches.length).toBe(4);
  });

  it('has stats section with 4 stat cards', () => {
    expect(html).toContain('id="stats"');
    const statMatches = html.match(/data-testid="stat-card"/g) || [];
    expect(statMatches.length).toBe(4);
  });

  it('has testimonials section with 3 cards', () => {
    expect(html).toContain('id="testimonials"');
    const testimMatches = html.match(/data-testid="testimonial-card"/g) || [];
    expect(testimMatches.length).toBe(3);
  });

  it('has EMI calculator', () => {
    expect(html).toContain('data-testid="calculator-card"');
    expect(html).toContain('id="loanAmt"');
    expect(html).toContain('id="loanRate"');
    expect(html).toContain('id="loanTenure"');
  });

  it('has application form with required fields', () => {
    expect(html).toContain('data-testid="apply-form"');
    expect(html).toContain('id="name"');
    expect(html).toContain('id="phone"');
    expect(html).toContain('id="email"');
    expect(html).toContain('id="loanType"');
  });

  it('has a footer', () => {
    expect(html).toContain('data-testid="footer"');
    expect(html).toContain('RBI');
  });

  it('links to CSS and JS assets', () => {
    expect(html).toContain('/css/style.css');
    expect(html).toContain('/js/main.js');
  });
});

describe('Loan Products section', () => {
  let html;

  beforeAll(() => {
    const htmlPath = require('path').join(__dirname, '..', 'public', 'index.html');
    html = require('fs').readFileSync(htmlPath, 'utf8');
  });

  it('has loan-products section', () => {
    expect(html).toContain('id="loan-products"');
  });

  it('has 6 loan product cards', () => {
    const matches = html.match(/data-testid="loan-product-card"/g) || [];
    expect(matches.length).toBe(6);
  });

  it('has all 6 loan types', () => {
    expect(html).toContain('Personal Loan');
    expect(html).toContain('Home Loan');
    expect(html).toContain('Business Loan');
    expect(html).toContain('Education Loan');
    expect(html).toContain('Vehicle Loan');
    expect(html).toContain('Gold Loan');
  });
});

describe('EMI Calculator – logic', () => {
  // Pure function extracted for unit testing
  function calcEMI(principal, annualRate, months) {
    if (annualRate === 0) return principal / months;
    const r = annualRate / 12 / 100;
    return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  }

  it('computes EMI correctly for ₹5L at 9.5% for 36 months', () => {
    const emi = calcEMI(500000, 9.5, 36);
    expect(emi).toBeCloseTo(16016, -2); // within ±100
  });

  it('handles 0% interest rate (interest-free loan)', () => {
    const emi = calcEMI(120000, 0, 12);
    expect(emi).toBeCloseTo(10000, 0);
  });

  it('higher principal increases EMI proportionally', () => {
    const emi1 = calcEMI(100000, 10, 24);
    const emi2 = calcEMI(200000, 10, 24);
    expect(emi2).toBeCloseTo(emi1 * 2, 0);
  });

  it('longer tenure reduces monthly EMI', () => {
    const emiShort = calcEMI(300000, 12, 12);
    const emiLong  = calcEMI(300000, 12, 60);
    expect(emiLong).toBeLessThan(emiShort);
  });
});
