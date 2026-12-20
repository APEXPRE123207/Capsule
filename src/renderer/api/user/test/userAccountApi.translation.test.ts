



import { describe, expect, it, vi } from 'vitest';

const mockRequest = vi.hoisted(() => vi.fn());

vi.mock('../userAccountApi.client', () => ({
  request: mockRequest,
}));

import { deleteOcrHistory, fetchOcrHistory } from '../userAccountApi.translation';

describe('userAccountApi.translation', () => {
  const okResult = { ok: true, code: 200, message: 'success', data: undefined };

  describe('fetchOcrHistory', () => {
    it('requests the first page with five items by default', async () => {
      mockRequest.mockResolvedValueOnce(okResult);

      await fetchOcrHistory('my-token');

      expect(mockRequest).toHaveBeenCalledWith('/v1/toolbox/ocr/history?page=1&pageSize=5', {
        method: 'GET',
        auth: 'my-token',
      });
    });

    it('uses the requested page and page size', async () => {
      mockRequest.mockResolvedValueOnce(okResult);

      await fetchOcrHistory('my-token', 3, 10);

      expect(mockRequest).toHaveBeenCalledWith('/v1/toolbox/ocr/history?page=3&pageSize=10', {
        method: 'GET',
        auth: 'my-token',
      });
    });

    it('normalizes invalid pagination values', async () => {
      mockRequest.mockResolvedValueOnce(okResult);

      await fetchOcrHistory('my-token', 0, 1000);

      expect(mockRequest).toHaveBeenCalledWith('/v1/toolbox/ocr/history?page=1&pageSize=100', {
        method: 'GET',
        auth: 'my-token',
      });
    });
  });

  describe('deleteOcrHistory', () => {
    it('sends DELETE to the OCR history endpoint with auth', async () => {
      mockRequest.mockResolvedValueOnce(okResult);

      await deleteOcrHistory('my-token', 42);

      expect(mockRequest).toHaveBeenCalledWith('/v1/toolbox/ocr/history/42', {
        method: 'DELETE',
        auth: 'my-token',
      });
    });
  });
});