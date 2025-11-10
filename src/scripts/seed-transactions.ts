/**
 * Script: seed-transactions.ts
 * Objetivo: Consumir los endpoints HTTP de creación de ingresos y egresos
 * y crear 50 ingresos y 50 egresos con fechas distribuidas entre
 * 2025-10-11 y 2025-11-11 (sin fechas futuras respecto al momento de ejecución).
 *
 * Requisitos previos:
 * - El servidor Nest debe estar corriendo (por defecto en http://localhost:3000)
 * - Debe existir un usuario con privilegio CREATE_TRANSACTIONS.
 * - Endpoint de login disponible en POST /auth/login
 *
 * Variables de entorno opcionales:
 * - API_BASE_URL: URL base del API (default: http://localhost:3000)
 * - AUTH_EMAIL: email de login en /auth/login (default: admin@example.com)
 * - AUTH_PASSWORD: contraseña del usuario (default: martin)
 */

// Node 18+ tiene fetch global. Este repo usa Node >= 20 (tipos @types/node 22), por lo que podemos usarlo.

type AccessTokens = {
  accessToken: string;
  refreshToken?: string;
};

type CreateIncomeBody = {
  value: number;
  additionalDetail?: string;
  date: string; // ISO
  paymentMethodCode: number;
  paymentTypeCode: number;
  incomeConceptCode: number;
  // person?: { documentNumber?: string; documentType?: string; name?: string };
};

type CreateExpenseBody = {
  value: number;
  additionalDetail?: string;
  date: string; // ISO
  paymentMethodCode: number;
  paymentTypeCode: number;
  expenseConceptCode: number;
  // person?: { documentNumber?: string; documentType?: string; name?: string };
};

const API_BASE_URL = process.env.API_BASE_URL?.trim() || 'http://localhost:8080';
const AUTH_EMAIL = process.env.AUTH_EMAIL?.trim() || 'admin@example.com';
const AUTH_PASSWORD = process.env.AUTH_PASSWORD?.trim() || 'martin';

// Rango de fechas solicitado por el usuario
const RANGE_START = new Date('2025-10-11T00:00:00Z');
const RANGE_END = new Date('2025-11-11T23:59:59Z');

function clampEndToToday(end: Date): Date {
  const now = new Date();
  return end.getTime() > now.getTime() ? now : end;
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDateInRange(start: Date, end: Date): Date {
  const startMs = start.getTime();
  const endMs = end.getTime();
  const ms = startMs + Math.random() * (endMs - startMs);
  return new Date(ms);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeRandomDetail(prefix: string): string {
  const tags = ['web', 'local', 'oficina', 'promo', 'recurrente', 'unico', 'ajuste'];
  return `${prefix} - ${pick(tags)} #${randomInt(1000, 9999)}`;
}

async function login(username: string, password: string): Promise<AccessTokens> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Login failed (${res.status}): ${text}`);
  }
  return (await res.json()) as AccessTokens;
}

async function createIncome(token: string, body: CreateIncomeBody): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/income`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Create income failed (${res.status}): ${text}`);
  }
  // Consumimos la respuesta para no dejar la conexión abierta, pero no usamos el body
  await res.json().catch(() => undefined);
}

async function createExpense(token: string, body: CreateExpenseBody): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/expense`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Create expense failed (${res.status}): ${text}`);
  }
  await res.json().catch(() => undefined);
}

function buildIncomeBody(date: Date): CreateIncomeBody {
  // Catálogos cargados en seed: paymentMethod [1..6], paymentType [1..2], incomeConcept [1..3]
  return {
    value: randomInt(10000, 500000),
    additionalDetail: makeRandomDetail('Ingreso'),
    date: date.toISOString(),
    paymentMethodCode: randomInt(1, 6),
    paymentTypeCode: randomInt(1, 2),
    incomeConceptCode: randomInt(1, 3),
  };
}

function buildExpenseBody(date: Date): CreateExpenseBody {
  // Catálogos cargados en seed: paymentMethod [1..6], paymentType [1..2], expenseConcept [1..3]
  return {
    value: randomInt(5000, 400000),
    additionalDetail: makeRandomDetail('Gasto'),
    date: date.toISOString(),
    paymentMethodCode: randomInt(1, 6),
    paymentTypeCode: randomInt(1, 2),
    expenseConceptCode: randomInt(1, 3),
  };
}

async function run() {
  const effectiveEnd = clampEndToToday(RANGE_END);
  if (effectiveEnd.getTime() <= RANGE_START.getTime()) {
    throw new Error('El rango de fechas quedó vacío (todas las fechas serían futuras).');
  }

  console.log(`API_BASE_URL: ${API_BASE_URL}`);
  console.log(`Autenticando como ${AUTH_EMAIL} ...`);
  const { accessToken } = await login(AUTH_EMAIL, AUTH_PASSWORD);
  console.log('Login OK');

  // Preparar 50 fechas para ingresos y 50 para gastos (pueden repetirse en el rango)
  const incomeDates: Date[] = Array.from({ length: 95 }, () =>
    randomDateInRange(RANGE_START, effectiveEnd)
  );
  const expenseDates: Date[] = Array.from({ length: 95 }, () =>
    randomDateInRange(RANGE_START, effectiveEnd)
  );

  // Para tener una distribución más "diaria", ajustamos las horas aleatoriamente dentro del día
  const jitterTime = (d: Date) => {
    const date = new Date(d);
    date.setUTCHours(randomInt(0, 23), randomInt(0, 59), randomInt(0, 59), randomInt(0, 999));
    return date;
  };

  const incomes = incomeDates.map((d) => buildIncomeBody(jitterTime(d)));
  const expenses = expenseDates.map((d) => buildExpenseBody(jitterTime(d)));

  // Ejecutar con concurrencia moderada
  const parallelLimit = 6;
  type WorkerError = { error: true; detail: string };
  async function runBatches<T>(
    items: T[],
    worker: (item: T) => Promise<void>
  ): Promise<(void | WorkerError)[]> {
    const results: (void | WorkerError)[] = [];
    for (let i = 0; i < items.length; i += parallelLimit) {
      const slice = items.slice(i, i + parallelLimit);
      const partial = await Promise.all(
        slice.map((item, j) =>
          worker(item).catch((err: unknown) => {
            const detail = err instanceof Error ? err.message : String(err);
            console.error(`Error en item ${i + j}:`, detail);
            const wErr: WorkerError = { error: true, detail };
            return wErr;
          })
        )
      );
      results.push(...partial);
      console.log(`Avance: ${Math.min(i + parallelLimit, items.length)}/${items.length}`);
    }
    return results;
  }

  console.log('Creando 50 ingresos...');
  const incomeResults = await runBatches(incomes, (body) => createIncome(accessToken, body));
  const okIncomes = incomeResults.filter((r) => r === undefined).length;
  console.log(`Ingresos creados OK: ${okIncomes}/${incomes.length}`);

  console.log('Creando 50 egresos...');
  const expenseResults = await runBatches(expenses, (body) => createExpense(accessToken, body));
  const okExpenses = expenseResults.filter((r) => r === undefined).length;
  console.log(`Egresos creados OK: ${okExpenses}/${expenses.length}`);

  console.log('Listo.');
}

run().catch((err) => {
  console.error('Fallo en seed-transactions:', err);
  process.exit(1);
});
