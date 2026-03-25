const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('[Gemini] 경고: GEMINI_API_KEY 환경변수가 설정되지 않았습니다.');
}

app.use(express.json({ limit: '2mb' }));

// 정적 파일 서빙 (index.html 등)
app.use(express.static(__dirname));

// Gemini API 프록시 엔드포인트
app.post('/api/hair', async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY 환경변수가 설정되어 있지 않습니다.' });
    }

    const { sourceImage, targetImage, templateTitle, styleTitle } = req.body || {};

    if (!sourceImage || !targetImage) {
      return res.status(400).json({ error: 'sourceImage와 targetImage는 필수입니다.' });
    }

    const prompt = [
      '다음은 헤어 스타일 전송을 상상하는 가상의 시뮬레이션입니다.',
      '사용자의 얼굴 사진(source_image)과 참고용 헤어 스타일 사진(target_image)이 주어졌다고 가정하고,',
      '사용자에게 어떤 스타일의 머리가 적용될지 상세하고 친절하게 설명해 주세요.',
      templateTitle ? `선택된 템플릿: ${templateTitle}` : '',
      styleTitle ? `선택된 스타일: ${styleTitle}` : '',
      '',
      '설명에는 다음 내용을 포함해 주세요:',
      '- 전체적인 실루엣과 길이 (숏/미디/롱 등)',
      '- 앞머리/옆머리/뒷머리의 구체적인 모양',
      '- 컬이나 볼륨, 질감(층, 레이어, C컬/S컬 등)',
      '- 스타일이 주는 인상 (단정함, 세련됨, 귀여움 등)',
      '',
      '출력은 한국어로 작성하고, 자연스러운 한두 단락 정도 분량으로 설명해 주세요.',
    ]
      .filter(Boolean)
      .join('\n');

    const body = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const url =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Gemini] API 오류', data);
      return res.status(response.status).json({ error: data });
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join(' ')
        .trim() || null;

    return res.json({
      resultText: text,
      // 원하면 프론트에서 더 자세한 디버깅을 위해 raw를 참고할 수 있음
      // raw: data,
    });
  } catch (err) {
    console.error('[Gemini] /api/hair 처리 중 오류', err);
    return res.status(500).json({ error: err.message || String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`salong ai 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});


