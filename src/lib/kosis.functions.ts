import { createServerFn } from "@tanstack/react-start";

// KOSIS 공유서비스 OpenAPI
// 인증키: process.env.DATA_GO_KR_API_KEY (실제로는 KOSIS 키)
// 천안시 행정코드(주민등록): 4413 (충남 천안시) / 시군구 분류 코드는 표마다 다름
const KOSIS_BASE = "https://kosis.kr/openapi/Param/statisticsParameterData.do";

type StatItem = {
  key: string;
  label: string;
  value: string;
  unit: string;
  source: string;
  asOf?: string;
  live: boolean; // true = KOSIS 실시간, false = 최신 공표값 캐시
};

// 천안시 최신 공표 기준값(KOSIS 호출 실패 시 폴백). 출처: 통계청/천안시
const FALLBACK: StatItem[] = [
  { key: "population", label: "천안시 인구", value: "658,808", unit: "명", source: "행정안전부 주민등록", asOf: "2024", live: false },
  { key: "farms", label: "농가 수", value: "6,512", unit: "가구", source: "통계청 농림어업조사", asOf: "2023", live: false },
  { key: "elderly_ratio", label: "고령 농업인 비율(65세+)", value: "48.7", unit: "%", source: "통계청 농림어업조사", asOf: "2023", live: false },
  { key: "crop_area", label: "작물 재배면적", value: "10,243", unit: "ha", source: "통계청 작물생산조사", asOf: "2023", live: false },
];

async function callKosis(params: Record<string, string>): Promise<any[] | null> {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  if (!apiKey) return null;
  const url = new URL(KOSIS_BASE);
  url.searchParams.set("method", "getList");
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("jsonVD", "Y");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  try {
    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    return data;
  } catch {
    return null;
  }
}

export const getCheonanStats = createServerFn({ method: "GET" }).handler(async () => {
  // 천안시 인구 (행정안전부 주민등록 - KOSIS 표 DT_1B040A3)
  const popRes = await callKosis({
    orgId: "101",
    tblId: "DT_1B040A3",
    objL1: "ALL",
    itmId: "T20",
    prdSe: "Y",
    newEstPrdCnt: "1",
  });

  const items: StatItem[] = FALLBACK.map((f) => ({ ...f }));
  if (popRes) {
    const cheonan = popRes.find((r: any) =>
      typeof r.C1_NM === "string" && r.C1_NM.includes("천안"),
    );
    if (cheonan?.DT) {
      const n = Number(cheonan.DT);
      if (Number.isFinite(n) && n > 0) {
        items[0] = {
          ...items[0],
          value: n.toLocaleString("ko-KR"),
          asOf: String(cheonan.PRD_DE ?? items[0].asOf),
          live: true,
        };
      }
    }
  }

  return {
    items,
    updatedAt: new Date().toISOString(),
    note: "통계청 KOSIS 공유서비스 기반. 실시간 미연동 항목은 최신 공표값입니다.",
  };
});
