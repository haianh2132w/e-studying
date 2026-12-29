import type { ArgumentsHost, ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import ExcelJS from 'exceljs';
import { vi } from 'vitest';

export function createExecutionContext(req: Record<string, any> = {}): ExecutionContext {
  const handler = () => undefined;
  class DummyController {}
  return {
    getHandler: vi.fn(() => handler),
    getClass: vi.fn(() => DummyController),
    switchToHttp: vi.fn(() => ({
      getRequest: () => req,
      getResponse: () => ({}),
      getNext: () => undefined,
    })),
    getType: vi.fn(() => 'http'),
    getArgs: vi.fn(() => [req]),
    getArgByIndex: vi.fn(() => req),
    switchToRpc: vi.fn(),
    switchToWs: vi.fn(),
  } as unknown as ExecutionContext;
}

export function createArgumentsHost(
  req: Record<string, any>,
  res: Record<string, any>,
): ArgumentsHost {
  return {
    switchToHttp: vi.fn(() => ({
      getRequest: () => req,
      getResponse: () => res,
      getNext: () => undefined,
    })),
    getType: vi.fn(() => 'http'),
    getArgs: vi.fn(() => [req, res]),
    getArgByIndex: vi.fn((i: number) => (i === 0 ? req : res)),
    switchToRpc: vi.fn(),
    switchToWs: vi.fn(),
  } as unknown as ArgumentsHost;
}

export function createReflectorMock(returnValue?: unknown): Reflector {
  return {
    get: vi.fn(() => returnValue),
    getAll: vi.fn(() => [returnValue]),
    getAllAndMerge: vi.fn(() => returnValue),
    getAllAndOverride: vi.fn(() => returnValue),
  } as unknown as Reflector;
}

export async function buildXlsxBuffer(
  rows: unknown[][],
  sheetName = 'Data',
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  for (const row of rows) {
    ws.addRow(row);
  }
  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
