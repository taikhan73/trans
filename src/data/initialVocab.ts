import { VocabItem, PresetVocabTheme } from "../types";

export const INITIAL_VOCAB_ITEMS: VocabItem[] = [
  {
    id: "preset_reluctant",
    word: "reluctant",
    phonetic: "/rɪˈlʌktənt/",
    partOfSpeech: "형용사",
    meanings: ["마지못해 하는", "꺼리는", "주저하는"],
    examples: [
      { en: "She was reluctant to leave her hometown for college.", kr: "그녀는 대학 진학을 위해 고향을 떠나기를 꺼려했다." },
      { en: "He gave a reluctant agreement to the plan.", kr: "그는 그 계획에 마지못해 동의했다." }
    ],
    memoryTip: "💡 [re(다시) + luct(버티다)] -> 내키지 않아서 마음속으로 계속 거부하며 버티는 모습! '마지못해 꺼리는'",
    synonyms: ["unwilling", "hesitant", "loath"],
    antonyms: ["eager", "willing"],
    difficulty: "고2~고3 수능 필수",
    isMemorized: false,
    createdAt: new Date().toISOString(),
    tags: ["수능필수", "고2~3"]
  },
  {
    id: "preset_persevere",
    word: "persevere",
    phonetic: "/ˌpɜːrsəˈvɪr/",
    partOfSpeech: "동사",
    meanings: ["인내하다", "끈기 있게 계속하다"],
    examples: [
      { en: "If you persevere in your study routine, your grades will improve.", kr: "공부 루틴을 끈기 있게 유지한다면 성적이 향상될 것이다." },
      { en: "The research team persevered despite initial setbacks.", kr: "연구팀은 초기 걸림돌에도 불구하고 인내하며 계속해 나갔다." }
    ],
    memoryTip: "💡 [per(끝까지) + severe(매서운)] -> 시험이나 시련이 아무리 매서워도 끝까지 참아내는 모습! '끈기 있게 버티다'",
    synonyms: ["persist", "endure", "continue"],
    antonyms: ["quit", "give up"],
    difficulty: "고2~고3 수능 필수",
    isMemorized: false,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    tags: ["수능필수", "동사"]
  },
  {
    id: "preset_meticulous",
    word: "meticulous",
    phonetic: "/məˈtɪkjələs/",
    partOfSpeech: "형용사",
    meanings: ["꼼꼼한", "세심한", "주의 깊은"],
    examples: [
      { en: "The teacher appreciated her meticulous proofreading of the essay.", kr: "선생님은 그녀의 세심한 에세이 교정에 감탄하셨다." },
      { en: "He prepared a meticulous schedule for the college entrance exam.", kr: "그는 수능 시험을 위해 매우 꼼꼼한 계획표를 작성했다." }
    ],
    memoryTip: "💡 [meti(두려움) + culous(가득한)] -> 혹시 틀릴까 봐 두려워하며 하나하나 조심조심 확인하는 모습! '매우 꼼꼼한'",
    synonyms: ["thorough", "precise", "painstaking"],
    antonyms: ["careless", "sloppy"],
    difficulty: "EBS/수능 고난도",
    isMemorized: true,
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    tags: ["고난도어휘", "형용사"]
  },
  {
    id: "preset_inevitable",
    word: "inevitable",
    phonetic: "/ɪnˈevɪtəbl/",
    partOfSpeech: "형용사",
    meanings: ["피할 수 없는", "필연적인"],
    examples: [
      { en: "Technological advancement is an inevitable trend in modern society.", kr: "기술 발전은 현대 사회에서 피할 수 없는 흐름이다." },
      { en: "With dark storm clouds gathering, delay was inevitable.", kr: "어두운 폭풍우 구름이 밀려오자 지연은 피할 수 없어 보였다." }
    ],
    memoryTip: "💡 [in(불가능) + evit(피하다) + able(가능한)] -> 아무리 애써도 피하는 것이 불가능한! '필연적인'",
    synonyms: ["unavoidable", "certain"],
    antonyms: ["avoidable", "preventable"],
    difficulty: "고1 필수",
    isMemorized: false,
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    tags: ["고1필수", "EBS"]
  },
  {
    id: "preset_ubiquitous",
    word: "ubiquitous",
    phonetic: "/juːˈbɪkwɪtəs/",
    partOfSpeech: "형용사",
    meanings: ["어디에나 있는", "아주 흔한"],
    examples: [
      { en: "Wireless internet has become ubiquitous in high schools.", kr: "무선 인터넷은 고등학교에서 어디에나 존재하게 되었다." },
      { en: "Convenience stores are ubiquitous in Korean cities.", kr: "한국 도시에서는 편의점을 어디서나 흔하게 볼 수 있다." }
    ],
    memoryTip: "💡 [ubi(어디든) + quique(모두)] -> 유비쿼터스 네트워크처럼, 어디를 가도 동시에 도처에 나타나는 모습! '어디에나 존재하는'",
    synonyms: ["omnipresent", "widespread"],
    antonyms: ["rare", "scarce"],
    difficulty: "EBS/수능 고난도",
    isMemorized: false,
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    tags: ["수능특강", "고난도어휘"]
  }
];

export const PRESET_THEMES: PresetVocabTheme[] = [
  {
    title: "수능 빈출 핵심 어휘 TOP 10",
    badge: "수능 필수",
    description: "최근 5년간 수능 영어 영역 및 EBS 연계 교재에 가장 자주 출제된 핵심 어휘 10선",
    icon: "Target",
    words: [
      { word: "reluctant", meanings: ["마지못해 하는", "꺼리는"], difficulty: "고2~3", memoryTip: "re(다시)+luct(버티다) -> 꺼려하며 거부하는" },
      { word: "persevere", meanings: ["인내하다", "끈기 있게 계속하다"], difficulty: "고2~3", memoryTip: "per(끝까지)+severe(매서운) -> 시련을 끝까지 참아냄" },
      { word: "meticulous", meanings: ["꼼꼼한", "세심한"], difficulty: "고3/수능", memoryTip: "meti(두려움) -> 틀릴까 조심조심 확인" },
      { word: "inevitable", meanings: ["피할 수 없는", "필연적인"], difficulty: "고1~2", memoryTip: "in(불) + evit(피하다) -> 피할 수 없는" },
      { word: "ubiquitous", meanings: ["어디에나 있는", "아주 흔한"], difficulty: "고3/수능", memoryTip: "ubi(어디든) -> 어디에나 존재하는" },
      { word: "ambiguous", meanings: ["모호한", "다의의"], difficulty: "고2~3", memoryTip: "ambi(양쪽) + agere(이끌다) -> 두 방향이라 모호함" },
      { word: "subtle", meanings: ["미묘한", "감지하기 힘든"], difficulty: "고2~3", memoryTip: "sub(아래)+tela(직물) -> 실처럼 가느다란 미묘한 차이" },
      { word: "vulnerable", meanings: ["취약한", "상처받기 쉬운"], difficulty: "고1~2", memoryTip: "vulner(상처)+able -> 상처 입기 쉬운" },
      { word: "lucrative", meanings: ["수익성이 좋은", "돈벌이가 되는"], difficulty: "고3/수능", memoryTip: "lucre(이익/돈) -> 돈벌이가 되는" },
      { word: "resilient", meanings: ["회복력 있는", "탄력 있는"], difficulty: "고2~3", memoryTip: "re(다시)+silier(튀어오르다) -> 다시 튀어오르는 회복력" }
    ]
  },
  {
    title: "헷갈리기 쉬운 유사철자 & 다의어",
    badge: "오답률 UP",
    description: "철자는 비슷하지만 뜻이 전혀 다르거나 수능에서 다의어로 자주 함정을 파는 단어 모음",
    icon: "Sparkles",
    words: [
      { word: "complement", meanings: ["보완하다", "보충물"], difficulty: "고2~3", memoryTip: "comple(채우다) -> 'e'가 채워 보완함 (vs compliment 칭찬)" },
      { word: "compliment", meanings: ["칭찬하다", "경의"], difficulty: "고2~3", memoryTip: "i(나) -> 나에게 해주는 예쁜 칭찬!" },
      { word: "attribute", meanings: ["~의 탓으로 돌리다", "속성/특징"], difficulty: "고2~3", memoryTip: "at(~에)+tribute(주다) -> 원인을 그쪽에 줌" },
      { word: "contribute", meanings: ["기여하다", "기부하다"], difficulty: "고1~2", memoryTip: "con(다함께)+tribute(주다) -> 다 같이 힘을 보탬" },
      { word: "principal", meanings: ["주요한", "교장선생님"], difficulty: "고1~2", memoryTip: "prince(왕)+al -> 으뜸가는 알짜 사람" },
      { word: "principle", meanings: ["원칙", "원리"], difficulty: "고1~2", memoryTip: "ple(룰/규칙) -> 지켜야 할 철학 법칙" }
    ]
  },
  {
    title: "고득점을 만드는 수능 숙어 & 구동사",
    badge: "숙어 특집",
    description: "단어 하나 뜻으로 풀면 틀리기 쉬운 수능 주요 구동사 및 필수 관용 표현",
    icon: "BookOpen",
    words: [
      { word: "come across", meanings: ["~을 우연히 발견하다", "인상을 주다"], difficulty: "고1~2", memoryTip: "길을 가로지르다(across)가 우연히 마주침!" },
      { word: "give rise to", meanings: ["~을 일으키다", "~의 원인이 되다"], difficulty: "고2~3", memoryTip: "어떤 결과를 수면 위로 떠오르게(rise) 함" },
      { word: "take for granted", meanings: ["~을 당연하게 여기다"], difficulty: "고2~3", memoryTip: "이미 허락된(granted) 것으로 취급해 버림" },
      { word: "turn out to be", meanings: ["결국 ~임이 밝혀지다"], difficulty: "고1~2", memoryTip: "상자를 열어 밖으로 돌려보니(turn out) 밝혀짐" }
    ]
  }
];
