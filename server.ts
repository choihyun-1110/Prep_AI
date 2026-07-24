import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI Client lazily/safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  };

  // Health Check Endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Defense-Data Nexus (DDN)' });
  });

  // Gemini AI Analysis Endpoint for AX Defense Intelligence
  app.post('/api/gemini-analyze', async (req, res) => {
    try {
      const { queryType, contextData, userPrompt } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback response for offline closed-net without Gemini key
        return res.json({
          success: true,
          isOfflineFallback: true,
          analysis: `[폐쇄망 자율 분석 시스템] 
한화에어로스페이스 DDN 규칙 엔진의 로컬 가이드:
1. 입력 데이터 규칙: MIL-STD-1275E (28V DC 버스 전력 규격) 준수 확인.
2. 커넥터 Pin 할당: 핀 간 상호 간섭(Cross-talk) 방지를 위해 차폐 처리 및 인접 Pin 접지 이격 권장.
3. C++ 코드 반영: 생성된 헤더 파일의 #pragma pack(push, 1) 바이트 얼라인먼트를 대조하십시오.`
        });
      }

      const promptText = `
당신은 한화에어로스페이스의 방산 무기체계 ICD(인터페이스 제어 문서) 및 AX 전환 데이터 전문 AI 엔지니어입니다.
요청 유형: ${queryType || 'General ICD Analysis'}
컨텍스트 데이터: ${JSON.stringify(contextData || {})}
사용자 질의: ${userPrompt || 'ICD 오류 분석 및 C++ 반영 가이드를 작성해줘.'}

다음 지침에 따라 간결하고 전문적인 한국어 가이드를 작성해주십시오:
1. 방산 체계(K9A1, Redback, FA-50 등)의 특성을 고려한 핀/전압/프로토콜 검증 조언.
2. C++ 구동 환경(VxWorks/RTOS)에서의 실무 반영 시 주의점.
3. 가독성 높은 마크다운 목록 형식.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: promptText,
        config: {
          systemInstruction: '당신은 대한민국 최고 수준의 방산 체계 소프트웨어/하드웨어 인터페이스 설계 전문가입니다.'
        }
      });

      return res.json({
        success: true,
        analysis: response.text || '분석 결과를 생성하지 못했습니다.'
      });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      return res.status(500).json({
        error: err.message || 'Gemini API call failed',
        isOfflineFallback: true,
        analysis: 'AI 분석 요청 처리 중 오류가 발생했습니다. 로컬 규칙 검증 결과를 참고하십시오.'
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Defense-Data Nexus (DDN) server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
