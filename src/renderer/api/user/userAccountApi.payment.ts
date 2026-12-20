

import { request } from './userAccountApi.client';
import type {
  UserAccountResult,
  UserPaymentChannelsData,
  UserPaymentOrderData,
  UserPaymentPricingData,
} from './userAccountApi.types';
import type { UserPaymentCreateChannel } from './types/UserPayment';
import type { AgentBalanceData } from './types/UserPayment';

export const PAYMENT_ORDERS_DEFAULT_PAGE_SIZE = 5;

export interface PaymentOrderPage {
  items: UserPaymentOrderData[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export type { UserPaymentCreateChannel, AgentBalanceData };

export function fetchProMonthPricing(token: string): Promise<UserAccountResult<UserPaymentPricingData>> {
  return request<UserPaymentPricingData>('/v1/user/payment/pricing/pro-month', {
    method: 'GET',
    auth: token,
  });
}

export function fetchPaymentChannels(token: string): Promise<UserAccountResult<UserPaymentChannelsData>> {
  return request<UserPaymentChannelsData>('/v1/user/payment/channels', {
    method: 'GET',
    auth: token,
  });
}

export function createProMonthOrder(
  token: string,
  channel: UserPaymentCreateChannel,
  email: string,
): Promise<UserAccountResult<UserPaymentOrderData>> {
  const encodedEmail = encodeURIComponent(email.trim());
  return request<UserPaymentOrderData>(`/v1/user/payment/orders/pro-month?channel=${channel}&email=${encodedEmail}`, {
    method: 'POST',
    auth: token,
  });
}

export function fetchPaymentOrder(
  token: string,
  outTradeNo: string,
): Promise<UserAccountResult<UserPaymentOrderData>> {
  return request<UserPaymentOrderData>(`/v1/user/payment/orders/${encodeURIComponent(outTradeNo)}`, {
    method: 'GET',
    auth: token,
  });
}

export function fetchUserPaymentOrders(
  token: string,
  page = 1,
  pageSize = PAYMENT_ORDERS_DEFAULT_PAGE_SIZE,
): Promise<UserAccountResult<PaymentOrderPage>> {
  const normalizedPage = Math.max(1, Math.floor(Number(page) || 1));
  const normalizedPageSize = Math.max(1, Math.min(Math.floor(Number(pageSize) || PAYMENT_ORDERS_DEFAULT_PAGE_SIZE), 50));
  return request<PaymentOrderPage>(
    `/v1/user/payment/orders?page=${normalizedPage}&pageSize=${normalizedPageSize}`,
    {
      method: 'GET',
      auth: token,
    },
  );
}

export function closeUserPaymentOrder(
  token: string,
  outTradeNo: string,
): Promise<UserAccountResult<null>> {
  return request<null>(`/v1/user/payment/orders/${encodeURIComponent(outTradeNo)}/close`, {
    method: 'POST',
    auth: token,
  });
}

export function fetchAgentBalance(token: string): Promise<UserAccountResult<AgentBalanceData>> {
  return request<AgentBalanceData>('/v1/user/payment/agent/balance', {
    method: 'GET',
    auth: token,
  });
}

export function createAgentRechargeOrder(
  token: string,
  channel: UserPaymentCreateChannel,
  amountFen: number,
  email: string,
): Promise<UserAccountResult<UserPaymentOrderData>> {
  const encodedEmail = encodeURIComponent(email.trim());
  return request<UserPaymentOrderData>(
    `/v1/user/payment/orders/agent-recharge?channel=${channel}&amountFen=${amountFen}&email=${encodedEmail}`,
    { method: 'POST', auth: token },
  );
}
