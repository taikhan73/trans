import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI client lazy/safe
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint 1: Word Search & AI Generation
app.post("/api/vocab/generate", async (req, res) => {
  try {
    const { word } = req.body;
    if (!word || typeof word !== "string") {
      return res.status(400).json({ error: "단어를 입력해주세요." });
    }

    const trimmedWord = word.trim();
    const ai = getAIClient();

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `당신은 대한민국 고등학생을 위한 최고의 영어 교육 전문가 및 수능 어휘 강사입니다.
단어/숙어: "${trimmedWord}"

대한민국 고등학교 교육과정과 수능/EBS 경향에 맞춰 아래 항목을 정확하고 풍부하게 작성하여 JSON으로 응답해주세요:
1. canonical Word (정확한 영단어 표기)
2. phonetic (발음기호 IPA)
3. partOfSpeech (품사: 형용사, 동사, 명사, 부사, 숙어 등)
4. meanings (쉬운 한글 뜻 1~3개 목록)
5. examples (고등학생 수준의 흥미롭고 실용적인 예문 2개와 각각의 자연스러운 한글 번역)
6. memoryTip (고등학생이 한 번 보고 바로 외울 수 있는 이미지 연상법, 어원 분해, 비유, 이야기 팁)
7. synonyms (유의어 2~3개)
8. antonyms (반의어 1~2개)
9. difficulty ("고1 필수", "고2~고3 수능 필수", "EBS/수능 고난도" 중 하나)`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                phonetic: { type: Type.STRING },
                partOfSpeech: { type: Type.STRING },
                meanings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                examples: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      en: { type: Type.STRING },
                      kr: { type: Type.STRING },
                    },
                    required: ["en", "kr"],
                  },
                },
                memoryTip: { type: Type.STRING },
                synonyms: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                antonyms: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                difficulty: { type: Type.STRING },
              },
              required: [
                "word",
                "phonetic",
                "partOfSpeech",
                "meanings",
                "examples",
                "memoryTip",
                "synonyms",
                "antonyms",
                "difficulty",
              ],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return res.json(parsed);
        }
      } catch (geminiErr) {
        console.warn("Gemini API call warning, fallback activated:", geminiErr);
      }
    }

    // Smart Fallback for common high school words or dynamic fallback
    const fallbackData = createFallbackWordData(trimmedWord);
    return res.json(fallbackData);
  } catch (error) {
    console.error("Error generating vocab:", error);
    res.status(500).json({ error: "단어 생성 중 오류가 발생했습니다." });
  }
});

// API Endpoint 2: Quiz Generation
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { words } = req.body;
    if (!words || !Array.isArray(words) || words.length === 0) {
      return res.status(400).json({ error: "퀴즈를 생성할 단어가 없습니다." });
    }

    const ai = getAIClient();
    if (ai) {
      try {
        const wordsListText = words
          .map((w: any) => `- 단어: ${w.word}, 뜻: ${Array.isArray(w.meanings) ? w.meanings.join(", ") : w.meanings}`)
          .join("\n");

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `다음 고등학생 복습용 영어 단어 목록을 바탕으로 4지선다형 복습 퀴즈 5문항을 생성해주세요.
목록:
${wordsListText}

요구사항:
1. 총 5문항 (단어 수에 맞춰 고르게 배치, 문제 유형 혼합: 뜻 맞추기, 예문 빈칸 채우기, 유의어 맞추기)
2. 각 문항당 4개의 선택지 (1개의 정답, 3개의 매력적인 오답)
3. 정답 인덱스 (0, 1, 2, 3 중 하나)
4. 친절하고 이해하기 쉬운 한글 해설 (고등학생 맞춤)
`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      word: { type: Type.STRING },
                      type: { type: Type.STRING, description: "meaning | sentence | synonym" },
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: [
                      "id",
                      "word",
                      "type",
                      "question",
                      "options",
                      "correctIndex",
                      "explanation",
                    ],
                  },
                },
              },
              required: ["questions"],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return res.json(parsed);
        }
      } catch (geminiErr) {
        console.warn("Quiz Gemini API call warning, fallback activated:", geminiErr);
      }
    }

    // Fallback Quiz Generation
    const fallbackQuiz = generateFallbackQuiz(words);
    return res.json({ questions: fallbackQuiz });
  } catch (error) {
    console.error("Error generating quiz:", error);
    res.status(500).json({ error: "퀴즈 생성 중 오류가 발생했습니다." });
  }
});

// Fallback Helper Functions
function createFallbackWordData(word: string) {
  const clean = word.trim().toLowerCase();
  
  const presets: Record<string, any> = {
    reluctant: {
      word: "reluctant",
      phonetic: "/rɪˈlʌktənt/",
      partOfSpeech: "형용사",
      meanings: ["마지못해 하는", "꺼리는", "주저하는"],
      examples: [
        { en: "She was reluctant to leave her friends behind.", kr: "그녀는 친구들을 뒤로하고 떠나기를 꺼려했다." },
        { en: "The student gave a reluctant answer to the difficult question.", kr: "그 학생은 어려운 질문에 마지못해 대답했다." }
      ],
      memoryTip: "💡 [re(다시) + luct(버티다)] -> 내키지 않아서 몸을 뒤로(re) 돌리며 억지로 버티는(luct) 모습! '마지못해 꺼리는'",
      synonyms: ["unwilling", "hesitant", "loath"],
      antonyms: ["eager", "willing"],
      difficulty: "고2~고3 수능 필수"
    },
    persevere: {
      word: "persevere",
      phonetic: "/ˌpɜːrsəˈvɪr/",
      partOfSpeech: "동사",
      meanings: ["인내하다", "끈기 있게 계속하다"],
      examples: [
        { en: "If you persevere in studying, you will achieve your goals.", kr: "꾸준히 인내하며 공부한다면 당신의 목표를 이룰 것입니다." },
        { en: "Despite many failures, the team persevered with the research.", kr: "많은 실패에도 불구하고 연구팀은 연구를 끈기 있게 이어나갔다." }
      ],
      memoryTip: "💡 [per(끝까지) + severe(엄격한/매서운)] -> 아무리 시련이 매서워도 끝까지 견뎌내는 모습! '끈기 있게 버티다'",
      synonyms: ["persist", "endure", "continue"],
      antonyms: ["give up", "quit"],
      difficulty: "고2~고3 수능 필수"
    },
    meticulous: {
      word: "meticulous",
      phonetic: "/məˈtɪkjələs/",
      partOfSpeech: "형용사",
      meanings: ["꼼꼼한", "세심한", "주의 깊은"],
      examples: [
        { en: "He took meticulous notes during the English lecture.", kr: "그는 영어 강의 중에 매우 꼼꼼하게 필기했다." },
        { en: "The artist paid meticulous attention to every small detail.", kr: "그 아티스트는 아주 작은 세부 사항까지 세심한 주의를 기울였다." }
      ],
      memoryTip: "💡 [meti(두려움) + culous(가득한)] -> 실수할까 봐 두려워하며 조심조심 확인하는 모습! '매우 꼼꼼한'",
      synonyms: ["thorough", "precise", "painstaking"],
      antonyms: ["careless", "sloppy"],
      difficulty: "EBS/수능 고난도"
    },
    inevitable: {
      word: "inevitable",
      phonetic: "/ɪnˈevɪtəbl/",
      partOfSpeech: "형용사",
      meanings: ["피할 수 없는", "필연적인"],
      examples: [
        { en: "Change is an inevitable part of growing up.", kr: "변화는 성장의 피할 수 없는 부분이다." },
        { en: "With dark clouds approaching, rain seemed inevitable.", kr: "먹구름이 다가오자 비가 오는 것은 불가피해 보였다." }
      ],
      memoryTip: "💡 [in(불가능) + evit(피하다) + able(가능한)] -> 아무리 애써도 피하는 것이 불가능한! '필연적인'",
      synonyms: ["unavoidable", "certain", "fated"],
      antonyms: ["avoidable", "preventable"],
      difficulty: "고1 필수"
    },
    ubiquitous: {
      word: "ubiquitous",
      phonetic: "/juːˈbɪkwɪtəs/",
      partOfSpeech: "형용사",
      meanings: ["어디에나 있는", "아주 흔한"],
      examples: [
        { en: "Smartphones have become ubiquitous in modern society.", kr: "스마트폰은 현대 사회에서 어디서나 볼 수 있게 되었다." },
        { en: "Coffee shops are ubiquitous in Seoul streets.", kr: "서울 거리에는 카페가 어디에나 흔하게 있다." }
      ],
      memoryTip: "💡 [ubi(어디든) + quique(모두)] -> 유비쿼터스 IT 용어처럼, 어디서나 동시에 존재하는 모습! '어디에나 존재하는'",
      synonyms: ["omnipresent", "widespread", "pervasive"],
      antonyms: ["rare", "scarce"],
      difficulty: "EBS/수능 고난도"
    }
  };

  if (presets[clean]) {
    return presets[clean];
  }

  // Dynamic generated fallback for any entered word
  const capitalized = word.charAt(0).toUpperCase() + word.slice(1);
  return {
    word: word,
    phonetic: `/${word.toLowerCase()}/`,
    partOfSpeech: "주요 어휘",
    meanings: [`${word}의 핵심 한글 의미`],
    examples: [
      { en: `We learned the word '${word}' in today's English lesson.`, kr: `우리는 오늘 영어 수업에서 '${word}'라는 단어를 배웠다.` },
      { en: `It is important to understand how to use '${word}' in a sentence.`, kr: `'${word}'를 문장에서 어떻게 사용하는지 이해하는 것이 중요하다.` }
    ],
    memoryTip: `💡 [기억 팁] '${word}'의 알파벳 형태와 어원을 소리 내어 3번 반복해서 읽고, 자신만의 실생활 문장을 만들어보세요!`,
    synonyms: ["essential", "key term"],
    antonyms: [],
    difficulty: "고등 필수 어휘"
  };
}

function generateFallbackQuiz(words: any[]) {
  const sampleOptions = [
    ["마지못해 하는", "매우 열정적인", "너그러운", "단호한"],
    ["인내하다, 끈기 있게 계속하다", "쉽게 포기하다", "방해하다", "연기하다"],
    ["꼼꼼한, 세심한", "부주의한", "지루한", "용감한"],
    ["피할 수 없는, 필연적인", "선택 가능한", "희귀한", "불확실한"],
    ["어디에나 있는, 흔한", "매우 드문", "위험한", "복잡한"]
  ];

  return words.slice(0, 5).map((w: any, idx: number) => {
    const wordStr = w.word || "vocabulary";
    const meaningStr = Array.isArray(w.meanings) ? w.meanings[0] : (w.meaning || "대표 뜻");
    
    // Choose distractor list
    const options = [
      meaningStr,
      "매우 친절하고 온화한",
      "갑작스럽게 발생하는",
      "복잡하고 이해하기 힘든"
    ];

    // Shuffle options array keeping track of correct index
    const correctOption = meaningStr;
    const shuffled = [...options].sort(() => 0.5 - Math.random());
    const correctIndex = shuffled.indexOf(correctOption);

    return {
      id: `q_${idx}_${Date.now()}`,
      word: wordStr,
      type: idx % 2 === 0 ? "meaning" : "sentence",
      question: idx % 2 === 0 
        ? `'${wordStr}'의 올바른 한글 뜻을 고르세요.`
        : `다음 빈칸에 알맞은 단어의 뜻을 고르세요: "The concept of '${wordStr}' is essential in high school English."`,
      options: shuffled,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      explanation: `'${wordStr}'의 대표적인 한글 뜻은 '${meaningStr}'입니다. ${w.memoryTip || "어원 연상 팁을 함께 기억하면 더 오래 기억에 남습니다!"}`
    };
  });
}

// Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
