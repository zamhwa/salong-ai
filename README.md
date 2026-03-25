# 살롱 AI – 헤어스타일 전이 데모 (Nano Banana / Gemini Image)

이 프로젝트는 **Gemini 이미지 생성 모델(`gemini-3.1-flash-image-preview`, 일명 Nano Banana 2)** 을 사용해서  
**내 얼굴 사진 + 모델 사진**을 입력하면, **내 얼굴에 모델의 헤어스타일을 적용한 새 이미지를 생성**하는 간단한 Node.js 스크립트입니다.

## 1. 사전 준비

1. Node.js 18 이상 설치
2. Google AI Studio에서 **Gemini API 키 발급**  
   - 페이지: `https://ai.google.dev`
3. 해당 키가 연결된 Google Cloud 프로젝트에 **결제(빌링) 설정**

## 2. 저장소(폴더) 구조

```text
살롱ai/
  package.json
  hair-transfer.js
  README.md
  images/
    me.jpg       # 내 얼굴 사진
    model.jpg    # 헤어스타일을 참고할 모델 사진
```

## 3. 환경 변수 설정 (Windows PowerShell)

```powershell
setx GEMINI_API_KEY "발급받은_API_키"
```

터미널을 완전히 닫았다가 새로 열어야 적용됩니다.

## 4. 의존성 설치

```bash
cd "c:/Users/User/Desktop/살롱ai"
npm install
```

## 5. 이미지 준비

1. `살롱ai` 폴더 아래에 `images` 폴더를 만듭니다.
2. `images/me.jpg` : 내 정면 얼굴 사진 (해상도는 512px~2K 정도 추천)
3. `images/model.jpg` : 머리 스타일을 가져오고 싶은 모델 사진

둘 다 **정면에 가깝고, 머리 전체가 잘 보이는 사진**일수록 결과가 좋습니다.

## 6. 실행

```bash
cd "c:/Users/User/Desktop/살롱ai"
npm start
```

성공하면 프로젝트 루트에 `hair_transfer_result.png` 파일이 생성됩니다.

## 7. 동작 방식 요약

- `hair-transfer.js` 가
  - `images/me.jpg`(내 사진), `images/model.jpg`(모델 사진)를 읽어서
  - `gemini-3.1-flash-image-preview` 모델에 텍스트 프롬프트 + 두 이미지를 보내고
  - 응답으로 받은 이미지를 `hair_transfer_result.png` 로 저장합니다.

프롬프트 내용은 한국어로 되어 있으며,  
**얼굴/피부/표정은 유지하고 머리 스타일만 모델과 비슷하게 바꾸도록** 지시합니다.

