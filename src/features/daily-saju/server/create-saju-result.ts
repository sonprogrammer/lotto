import {
  getEarthlyBranchElement,
  getHeavenlyStemElement,
  getTenGod,
  type EarthlyBranch,
  type HeavenlyStem,
  type TenGod,
} from "manseryeok";
import type { SajuProfile } from "@/entities/user";
import type { SajuAiContext } from "../model/daily-saju-input";
import { FIVE_ELEMENTS, type SajuResult } from "../model/saju-result";
import { calculateSajuContext } from "./calculate-saju-context";

const NATURE_BY_DAY_STEM: Record<HeavenlyStem, string> = {
  갑: "큰 나무처럼 곧게 뻗어 나가는 기운이에요.",
  을: "덩굴처럼 유연하게 적응하는 기운이에요.",
  병: "태양처럼 밝고 적극적인 기운이에요.",
  정: "촛불처럼 따뜻하고 섬세한 기운이에요.",
  무: "큰 산처럼 든든하고 묵직한 기운이에요.",
  기: "기름진 밭처럼 품고 길러 내는 기운이에요.",
  경: "단단한 쇠처럼 결단력 있는 기운이에요.",
  신: "보석처럼 깔끔하고 예리한 기운이에요.",
  임: "넓은 바다처럼 깊고 너그러운 기운이에요.",
  계: "맑은 빗물처럼 차분하고 세심한 기운이에요.",
};

const SELF =
  "나와 같은 기운이 드는 날이에요. 내 생각대로 움직이되 고집은 조금 내려놓아 보세요.";
const EXPRESSION =
  "내 기운을 밖으로 펼치는 날이에요. 표현하거나 새로운 일을 해 보기에 어울려요.";
const CONTROL =
  "내가 다스리는 기운이 드는 날이에요. 미뤄 둔 일을 차분히 정리하기에 어울려요.";
const DISCIPLINE =
  "나를 다잡는 기운이 드는 날이에요. 약속을 챙기고 무리하지 않는 편이 어울려요.";
const SUPPORT =
  "나를 돕는 기운이 드는 날이에요. 쉬거나 배우고 조언을 구하기에 어울려요.";

const FLOW_BY_TEN_GOD: Record<TenGod, string> = {
  비견: SELF,
  겁재: SELF,
  식신: EXPRESSION,
  상관: EXPRESSION,
  편재: CONTROL,
  정재: CONTROL,
  편관: DISCIPLINE,
  정관: DISCIPLINE,
  편인: SUPPORT,
  정인: SUPPORT,
};

/** 만세력으로 풀이합니다. 없는 윤달처럼 계산할 수 없는 날짜면 null을 반환합니다. */
export function createSajuResult(
  profile: SajuProfile,
  dateKey: string,
): SajuResult | null {
  let context: SajuAiContext;
  try {
    context = calculateSajuContext(profile, dateKey);
  } catch {
    return null;
  }

  const { year, month, day, hour } = context.birthPillars;
  const pillars: SajuResult["pillars"] = [
    createPillar("년주", year),
    createPillar("월주", month),
    createPillar("일주", day),
    ...(hour ? [createPillar("시주", hour)] : []),
  ];
  const elements = pillars.flatMap((pillar) => pillar.elements);
  const elementCounts = FIVE_ELEMENTS.map((element) => ({
    element,
    count: elements.filter((value) => value === element).length,
  }));
  const dayStem = getStem(day);
  const { dayPillar } = context.today;

  return {
    pillars,
    elementCounts,
    nature: `${dayStem}${getHeavenlyStemElement(dayStem)} · ${NATURE_BY_DAY_STEM[dayStem]}`,
    balance: describeBalance(elementCounts),
    today: {
      dateKey,
      dayPillar,
      flow: FLOW_BY_TEN_GOD[getTenGod(dayStem, getStem(dayPillar))],
    },
  };
}

function getStem(pillar: string) {
  return pillar[0] as HeavenlyStem;
}

function createPillar(
  label: SajuResult["pillars"][number]["label"],
  name: string,
): SajuResult["pillars"][number] {
  return {
    label,
    name,
    elements: [
      getHeavenlyStemElement(getStem(name)),
      getEarthlyBranchElement(name[1] as EarthlyBranch),
    ],
  };
}

function describeBalance(counts: SajuResult["elementCounts"]) {
  const highest = Math.max(...counts.map(({ count }) => count));
  const join = (target: number) =>
    counts
      .filter(({ count }) => count === target)
      .map(({ element }) => element)
      .join("·");
  const missing = join(0);
  return `${join(highest)} 기운이 가장 많${missing ? `고, ${missing} 기운은 없어요.` : "아요."}`;
}
