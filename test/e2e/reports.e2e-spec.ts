// test/e2e/reports.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { ExcelService } from '../../src/excel/excel.service';
import { ReportsController } from '../../src/reports/reports.controller';
import { ReportsService } from '../../src/reports/reports.service';

import { PrivilegesGuard } from '../../src/core/auth/guards/privileges.guard';
import { SupabaseAuthGuard } from '../../src/supabase/guards/supabase-auth.guard';

import { DailySummary } from '../../src/reports/entities/daily-summary.entity';
import { httpServer } from './utils/http-server';

// ---------- Type guard para evitar "unsafe member access" en res.body ----------
function isDailySummaryBody(x: unknown): x is {
  date: string;
  totalIncome: number;
  totalExpenses: number;
} {
  if (typeof x !== 'object' || x === null) return false;
  const r = x as Record<string, unknown>;
  return (
    typeof r.date === 'string' &&
    typeof r.totalIncome === 'number' &&
    typeof r.totalExpenses === 'number'
  );
}

describe('[E2E] Reports', () => {
  let app: INestApplication;

  const reportsService: Partial<ReportsService> = {
    getOrCreateDailySummary: jest
      .fn<Promise<DailySummary>, [string]>()
      .mockImplementation((dateStr: string) => {
        // Evita never[] tipando con los tipos del modelo
        const incomes: DailySummary['incomes'] = [];
        const expenses: DailySummary['expenses'] = [];

        // 👇 Instancia la entidad en vez de usar un objeto literal
        const summary = new DailySummary();
        summary.date = new Date(dateStr); // DailySummary.date es Date
        summary.totalIncome = 100;
        summary.totalExpenses = 50;
        summary.incomes = incomes;
        summary.expenses = expenses;

        return Promise.resolve(summary);
      }),
  };

  const excelService: Partial<ExcelService> = {
    // Firma real: exportSummaryToExcel(summary: DailySummary, options?: { includeHeaders?: boolean }): Buffer
    exportSummaryToExcel: jest
      .fn<Buffer, [DailySummary, { includeHeaders?: boolean } | undefined]>()
      .mockReturnValue(Buffer.from('xlsx-daily')),
  };

  // ---------- Bootstrap ----------
  beforeAll(async () => {
    const mod: TestingModule = await Test.createTestingModule({
      controllers: [ReportsController],
      providers: [
        { provide: ReportsService, useValue: reportsService },
        { provide: ExcelService, useValue: excelService },
      ],
    })
      .overrideGuard(SupabaseAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PrivilegesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = mod.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ---------- Tests ----------
  it('GET /reports/daily (sin query) usa fecha actual y retorna totales', async () => {
    const res = await request(httpServer(app)).get('/reports/daily').expect(200);

    expect(isDailySummaryBody(res.body)).toBe(true);
    if (isDailySummaryBody(res.body)) {
      expect(typeof res.body.date).toBe('string');
      expect(res.body.totalIncome).toBe(100);
      expect(res.body.totalExpenses).toBe(50);
    }
  });

  it('GET /reports/daily?date=2025-09-01 devuelve ese día', async () => {
    const res = await request(httpServer(app))
      .get('/reports/daily')
      .query({ date: '2025-09-01' })
      .expect(200);

    expect(isDailySummaryBody(res.body)).toBe(true);
    if (isDailySummaryBody(res.body)) {
      expect(new Date(res.body.date).toISOString().startsWith('2025-09-01')).toBe(true);
    }
  });

  it('GET /reports/daily/export retorna Excel (Buffer) con content-type correcto', async () => {
    const res = await request(httpServer(app))
      .get('/reports/daily/export')
      .query({ includeHeaders: 'true' })
      .buffer(true)
      .parse((res2, cb) => {
        const chunks: Uint8Array[] = [];
        res2.on('data', (chunk: Uint8Array) => chunks.push(chunk));
        res2.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);

    expect(res.header['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    expect(Buffer.isBuffer(res.body)).toBe(true);
    expect((res.body as Buffer).length).toBeGreaterThan(0);
  });
});
