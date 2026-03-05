// GET /api/predictions/:id → Replicate GET /v1/predictions/:id
export async function handler(event) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  // Extract id from path: /.netlify/functions/prediction-status?id=xxx
  // or from the redirect path segment via queryStringParameters
  const id =
    event.queryStringParameters?.id ||
    event.path.split('/').filter(Boolean).pop();

  if (!id || id === 'prediction-status') {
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
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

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
