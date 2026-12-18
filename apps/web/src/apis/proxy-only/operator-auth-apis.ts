const API_URL = process.env.API_URL;
if (!API_URL) {
  throw new Error('Missing API_URL env variable');
}

export async function operatorRefreshAccessTokenApi(refreshToken: string): Promise<Response> {
  return fetch(`${API_URL}/auth/operator/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
}
