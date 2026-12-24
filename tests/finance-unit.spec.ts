import { expect, test } from '@playwright/test';
import { calculateInvestment, getDefaultInputs, validateInputs } from '../lib/finance';
import { httpsUrl } from '../lib/commercial';

test('los cálculos se ejecutan localmente y no cambian los datos de entrada', () => {
  const inputs = getDefaultInputs();
  const saved = { ...inputs };
  const result = calculateInvestment(inputs);
  expect(inputs).toEqual(saved);
  expect(result.annualRows.length).toBeGreaterThan(0);
  expect(result.withExtras.totalInterestPaid).toBeLessThanOrEqual(result.base.totalInterestPaid);
  expect(Object.keys(validateInputs({ ...inputs, propertyPrice: -1 })).length).toBeGreaterThan(0);
});

test('los enlaces externos rechazan credenciales y protocolos inseguros', () => {
  expect(httpsUrl('https://app.example.test')?.hostname).toBe('app.example.test');
  expect(httpsUrl('https://user@example.test')).toBeNull();
  expect(httpsUrl('http://app.example.test')).toBeNull();
});
