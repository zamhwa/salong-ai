const { GoogleGenAI } = require("@google/genai");
const fs = require("node:fs");
const path = require("node:path");

async function run() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("환경변수 GEMINI_API_KEY 가 설정되어 있지 않습니다.");
    console.error("PowerShell 에서 다음처럼 설정한 후, 새 터미널을 열고 다시 실행하세요:");
    console.error('  setx GEMINI_API_KEY "YOUR_API_KEY_HERE"');
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey });

  // 1) 내 사진, 모델 사진 경로 (원하면 경로를 변경해서 사용)
  const imagesDir = path.join(process.cwd(), "images");
  const myPhotoPath = path.join(imagesDir, "me.jpg");
  const modelPhotoPath = path.join(imagesDir, "model.jpg");

  if (!fs.existsSync(myPhotoPath) || !fs.existsSync(modelPhotoPath)) {
    console.error("images/me.jpg 와 images/model.jpg 파일을 먼저 준비해 주세요.");
    console.error("예: c:/Users/User/Desktop/살롱ai/images/me.jpg");
    process.exit(1);
  }

  const myPhotoData = fs.readFileSync(myPhotoPath).toString("base64");
  const modelPhotoData = fs.readFileSync(modelPhotoPath).toString("base64");

  const prompt = `
첫 번째 이미지는 사용자의 얼굴 사진이고, 두 번째 이미지는 참고할 헤어스타일 사진입니다.
첫 번째 이미지에서 얼굴, 피부톤, 표정, 배경은 최대한 그대로 유지해 주세요.
두 번째 이미지와 같은 머리 길이, 컬, 앞머리 유무, 스타일, 색감을 적용해서
첫 번째 사람의 헤어스타일만 자연스럽게 변경한 인물 사진을 만들어 주세요.
얼굴 형태가 바뀌지 않도록 하고, 과한 뷰티 필터는 넣지 마세요.
  `.trim();

  const contents = [
    { text: prompt },
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: myPhotoData
      }
    },
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: modelPhotoData
      }
    }
  ];

  console.log("Gemini 이미지 모델 호출 중...");

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-image-preview",
    contents,
    config: {
      responseModalities: ["IMAGE"],
      imageConfig: {
        aspectRatio: "5:4",
        imageSize: "1K"
      }
    }
  });

  const candidate = response.candidates?.[0];
  if (!candidate) {
    console.error("응답에 candidate 가 없습니다.");
    console.error(JSON.stringify(response, null, 2));
    process.exit(1);
  }

  const partWithImage = candidate.content.parts.find(
    (p) => p.inlineData && p.inlineData.data
  );

  if (!partWithImage) {
    console.error("이미지 데이터가 응답에 없습니다.");
    console.error(JSON.stringify(candidate, null, 2));
    process.exit(1);
  }

  const buffer = Buffer.from(partWithImage.inlineData.data, "base64");

  const outputPath = path.join(process.cwd(), "hair_transfer_result.png");
  fs.writeFileSync(outputPath, buffer);

  console.log(`완료: ${outputPath} 에 저장되었습니다.`);
}

run().catch((err) => {
  console.error("에러 발생:", err);
  process.exit(1);
});

