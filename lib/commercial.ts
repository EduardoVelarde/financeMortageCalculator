export const product = {
  name: 'FinanceMortgage',
  price: 299,
  currency: 'MXN',
  title: 'FinanceMortgage | Calculadora de Inversión Inmobiliaria en México',
  description: 'Simula créditos hipotecarios, analiza ingresos por renta, calcula el ahorro en intereses y proyecta tu patrimonio antes de invertir en una propiedad.',
  keywords: [
    'Calculadora hipotecaria México',
    'Calculadora de inversión inmobiliaria',
    'Rentabilidad de una propiedad',
    'Simulador de aportaciones a capital',
    'Calculadora de plusvalía',
    'Simulador de inversión en renta'
  ]
} as const;

export const financialNotice = 'FinanceMortgage es una herramienta de simulación financiera con fines informativos. Los resultados dependen de los supuestos ingresados y no constituyen asesoría financiera, fiscal o inmobiliaria profesional.';

export function httpsUrl(value?: string): URL | null {
  try {
    const url = new URL(value?.trim() ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}
