import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { CAPTCHA_VERIFY_TIMEOUT_MS } from '#src/_common/constants/captcha.constant.js';

import type { CaptchaConfig } from './captcha.config.js';
import { TurnstileCaptchaService } from './captcha.turnstile.service.js';

const captchaConf: CaptchaConfig = {
  driver: 'turnstile',
  turnstile: { siteKey: 'site-key', secretKey: 'secret-key' },
};

const action = 'contact_form_submit';

interface FetchInit {
  body: string;
  signal: AbortSignal;
}

type FetchMock = (url: string, init: FetchInit) => Promise<unknown>;

const createService = (outcome: unknown, ok = true) => {
  const fetchMock = jest.fn<FetchMock>(() =>
    Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(outcome) }),
  );
  global.fetch = fetchMock as unknown as typeof fetch;

  return { service: new TurnstileCaptchaService(captchaConf), fetchMock };
};

const createUnreachableService = () => {
  global.fetch = jest.fn<FetchMock>(() =>
    Promise.reject(new Error('offline')),
  ) as unknown as typeof fetch;

  return new TurnstileCaptchaService(captchaConf);
};

const verify = (service: TurnstileCaptchaService) =>
  service.verifyToken({ token: 'token', action, remoteIp: '203.0.113.7' });

describe('TurnstileCaptchaService — reading a siteverify outcome', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('accepts a successful outcome whose action matches', async () => {
    const { service, fetchMock } = createService({ success: true, action });

    await expect(verify(service)).resolves.toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(JSON.parse(init.body)).toEqual({
      secret: 'secret-key',
      response: 'token',
      remoteip: '203.0.113.7',
    });
  });

  it('refuses an outcome carried back under another action', async () => {
    const { service } = createService({ success: true, action: 'newsletter' });

    await expect(verify(service)).resolves.toBe(false);
  });

  it('refuses a spent token', async () => {
    const { service } = createService({
      success: false,
      'error-codes': ['timeout-or-duplicate'],
    });

    await expect(verify(service)).resolves.toBe(false);
  });

  it('refuses when siteverify answers with an error status', async () => {
    const { service } = createService({}, false);

    await expect(verify(service)).resolves.toBe(false);
  });

  it('refuses when siteverify cannot be reached', async () => {
    await expect(verify(createUnreachableService())).resolves.toBe(false);
  });

  it('refuses a missing token without calling siteverify', async () => {
    const { service, fetchMock } = createService({ success: true, action });

    await expect(service.verifyToken({ action, remoteIp: '203.0.113.7' })).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses when siteverify does not answer in time', async () => {
    const timeoutController = new AbortController();
    const timeoutSpy = jest
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(timeoutController.signal);
    global.fetch = jest.fn<FetchMock>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () =>
            reject(new DOMException('siteverify timed out', 'TimeoutError')),
          );
        }),
    ) as unknown as typeof fetch;

    const verifying = verify(new TurnstileCaptchaService(captchaConf));
    timeoutController.abort();

    await expect(verifying).resolves.toBe(false);
    expect(timeoutSpy).toHaveBeenCalledWith(CAPTCHA_VERIFY_TIMEOUT_MS);
  });

  it('leaves remoteip out when no client address was resolved', async () => {
    const { service, fetchMock } = createService({ success: true, action });

    await service.verifyToken({ token: 'token', action, remoteIp: '' });

    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).not.toHaveProperty('remoteip');
  });
});
