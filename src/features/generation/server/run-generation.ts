import { revalidateTag } from "next/cache";
import { LOTTERY_DRAW_HISTORY_CACHE_TAG } from "@/entities/lottery-draw";
import { ensureLotteryDrawHistory } from "@/entities/saved-combination";
import {
  getCachedWeeklyAnalysis,
  WEEKLY_ANALYSIS_CACHE_TAG,
} from "@/features/analysis";
import {
  generateCombinations,
  type GenerationConstraints,
} from "../lib/generate-combinations";
import type { GenerationRequest } from "../model/generation-request";
import { summarizeGenerationAnalysis } from "../lib/summarize-generation-analysis";
import { getGroqRecommendation } from "./groq-recommendation";

export class GenerationInputError extends Error {}

// AI 설명은 한국어만 허용하므로 모델이 옮겨 적을 수 있는 영문 필드 이름을 쓰지 않는다.
export const DEFAULT_AI_PROMPT = [
  "홀짝과 저수·고수의 균형을 먼저 보고, 그다음 번호 구간과 연속수, 마지막으로 번호별 출현 횟수를 살펴 지원되는 조건을 추천해 주세요.",
  "보통 범위를 벗어난 통계만 근거로 쓰고, 설명에는 그 횟수와 기대값을 함께 적어 주세요.",
  "근거가 없거나 약하면 조건을 걸지 말고, 뚜렷한 특징이 없다고 설명해 주세요.",
  "출현이 적거나 오래 나오지 않았다는 이유만으로 번호를 제외하지 마세요.",
  "선택 번호와 어긋나는 조건은 추천하지 마세요.",
  "당첨 예측이나 확률 상승 주장은 하지 마세요.",
].join(" ");

export async function runGeneration(request: GenerationRequest) {
  const syncResult = await ensureLotteryDrawHistory();
  if (
    request.period.type === "recent" &&
    request.period.count > syncResult.drawCount
  ) {
    throw new GenerationInputError(
      "최근 회차 수보다 큰 기간은 선택할 수 없어요.",
    );
  }
  if (syncResult.changed) {
    revalidateTag(WEEKLY_ANALYSIS_CACHE_TAG, { expire: 0 });
    revalidateTag(LOTTERY_DRAW_HISTORY_CACHE_TAG, { expire: 0 });
  }
  const { analysis, period } = await getCachedWeeklyAnalysis(
    syncResult.latestRound,
    syncResult.latestDrawVersion,
    request.period,
  );

  const customPrompt = request.prompt?.trim();
  let recommendation;
  try {
    recommendation = await getGroqRecommendation({
      prompt: customPrompt || DEFAULT_AI_PROMPT,
      fixedNumbers: request.fixedNumbers,
      analysisSummary: analysis,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("AI 조건과 고정 번호가 충돌합니다")
    ) {
      throw new GenerationInputError(error.message);
    }
    throw error;
  }

  const constraints: GenerationConstraints = recommendation.constraints;
  let combinations;
  const seed = crypto.randomUUID();
  try {
    combinations = generateCombinations({
      analysis,
      fixedNumbers: request.fixedNumbers,
      count: request.count,
      seed,
      constraints,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      /^(Impossible generation constraints|Fixed numbers conflict|Six fixed numbers)/.test(
        error.message,
      )
    ) {
      throw new GenerationInputError(
        "적용한 조건으로 요청한 조합을 만들 수 없어요. 조건을 확인해 주세요.",
      );
    }
    throw error;
  }

  return {
    combinations,
    latestRound: syncResult.latestRound,
    isLatestVerified: syncResult.isLatestVerified,
    period,
    appliedConstraints: { fixedNumbers: request.fixedNumbers, ...constraints },
    unsupportedConditions: recommendation.unsupportedConditions,
    explanation: recommendation.explanation,
    statisticsSummary: summarizeGenerationAnalysis(analysis),
    seed,
  };
}
