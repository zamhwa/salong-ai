// POST /api/predictions/:id/cancel → Replicate POST /v1/predictions/:id/cancel
export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  // id from query string (set by frontend)
  const id =
    event.queryStringParameters?.id ||
    event.path.split('/').filter(s => s && s !== 'cancel' && s !== 'prediction-cancel').pop();

  if (!id) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'prediction id가 필요합니다.' }),
    };
  }

  const token =
    process.env.REPLICATE_API_TOKEN ||
    event.headers['x-replicate-token'] ||
    '';

  if (!token) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'REPLICATE_API_TOKEN이 설정되지 않았습니다.' }),
    };
  }

  try {
    const res = await fetch(
      `https://api.replicate.com/v1/predictions/${id}/cancel`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await res.json();
    return {
      statusCode: res.status,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message }),
    };
  }
}
