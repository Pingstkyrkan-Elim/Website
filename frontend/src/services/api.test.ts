import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import api, { setSessionExpiredHandler } from './api';

// Fake backend: each test decides what the API answers via `respond`.
type Responder = (config: InternalAxiosRequestConfig) => {
  status: number;
  data?: unknown;
};

let respond: Responder;
const seenAuthHeaders: (string | undefined)[] = [];

const fakeAdapter = async (
  config: InternalAxiosRequestConfig
): Promise<AxiosResponse> => {
  seenAuthHeaders.push(config.headers.Authorization as string | undefined);
  const { status, data = {} } = respond(config);
  const response = { data, status, statusText: '', headers: {}, config };
  if (status >= 400) {
    throw new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      config,
      null,
      response
    );
  }
  return response;
};

const okWithToken =
  (token: string): Responder =>
  config =>
    config.headers.Authorization === `Bearer ${token}`
      ? { status: 200, data: { ok: true } }
      : { status: 401 };

describe('api session renewal', () => {
  let refreshSpy: jest.SpyInstance;
  const onExpired = jest.fn();

  beforeEach(() => {
    api.defaults.adapter = fakeAdapter;
    seenAuthHeaders.length = 0;
    localStorage.setItem('access_token', 'expired-access');
    localStorage.setItem('refresh_token', 'valid-refresh');
    onExpired.mockReset();
    setSessionExpiredHandler(onExpired);
    refreshSpy = jest.spyOn(axios, 'post');
  });

  afterEach(() => {
    refreshSpy.mockRestore();
    setSessionExpiredHandler(null);
    localStorage.clear();
  });

  test('renews an expired token and retries the request', async () => {
    respond = okWithToken('new-access');
    refreshSpy.mockResolvedValue({ data: { access: 'new-access' } });

    const res = await api.post('/portal/events/', { title: 'Gudstjänst' });

    expect(res.data).toEqual({ ok: true });
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy.mock.calls[0][1]).toEqual({ refresh: 'valid-refresh' });
    expect(seenAuthHeaders).toEqual([
      'Bearer expired-access',
      'Bearer new-access',
    ]);
    expect(localStorage.getItem('access_token')).toBe('new-access');
    expect(onExpired).not.toHaveBeenCalled();
  });

  test('refreshes only once for concurrent 401 responses', async () => {
    respond = okWithToken('new-access');
    refreshSpy.mockResolvedValue({ data: { access: 'new-access' } });

    await Promise.all([
      api.get('/portal/events/'),
      api.get('/portal/announcements/'),
      api.get('/users/auth/me/'),
    ]);

    expect(refreshSpy).toHaveBeenCalledTimes(1);
  });

  test('logs out when the refresh token is rejected', async () => {
    respond = () => ({ status: 401 });
    refreshSpy.mockRejectedValue(new Error('refresh expired'));

    await expect(api.post('/portal/events/', {})).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
  });

  test('logs out when there is no refresh token', async () => {
    localStorage.removeItem('refresh_token');
    respond = () => ({ status: 401 });

    await expect(api.get('/portal/events/')).rejects.toBeTruthy();

    expect(refreshSpy).not.toHaveBeenCalled();
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  test('does not try to refresh on a failed login', async () => {
    localStorage.clear();
    respond = () => ({ status: 401 });

    await expect(
      api.post('/users/auth/login/', { email: 'a@b.se', password: 'x' })
    ).rejects.toBeTruthy();

    expect(refreshSpy).not.toHaveBeenCalled();
    expect(onExpired).not.toHaveBeenCalled();
  });

  test('passes through non-401 errors untouched', async () => {
    respond = () => ({ status: 400, data: { title: ['Required'] } });

    await expect(api.post('/portal/events/', {})).rejects.toMatchObject({
      response: { status: 400 },
    });

    expect(refreshSpy).not.toHaveBeenCalled();
    expect(onExpired).not.toHaveBeenCalled();
  });
});
