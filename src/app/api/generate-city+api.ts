import { generateCity } from "../../server/generate-city";

// 단일 개발 서버의 과도한 요청을 제한합니다. 공개 배포 시 공유 저장소 기반 제한이 필요합니다.
let requests: number[] = [];
export async function POST(request: Request) {
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 1024)
      return Response.json(
        { error: "도시 이름을 짧게 입력해 주세요." },
        { status: 400 },
      );
    body = JSON.parse(raw);
  } catch {
    return Response.json(
      { error: "도시 이름을 입력해 주세요." },
      { status: 400 },
    );
  }
  if (
    !body ||
    typeof body.city !== "string" ||
    !body.city.trim() ||
    body.city.trim().length > 60
  )
    return Response.json(
      { error: "도시 이름을 1~60자로 입력해 주세요." },
      { status: 400 },
    );
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return Response.json(
      {
        error:
          "새로운 도시 생성 서비스가 아직 준비되지 않았어요. 준비된 도시에서 먼저 여행을 시작해 주세요.",
      },
      { status: 503 },
    );
  const now = Date.now();
  requests = requests.filter((time) => now - time < 60000);
  if (requests.length >= 6)
    return Response.json(
      { error: "잠시 후 다시 시도해 주세요." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  requests.push(now);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  const abort = () => controller.abort();
  request.signal.addEventListener("abort", abort);
  try {
    return Response.json({
      city: await generateCity(body.city.trim(), key, controller.signal),
    });
  } catch (e) {
    return Response.json(
      {
        error: controller.signal.aborted
          ? "생성이 오래 걸리고 있어요. 다시 시도해 주세요."
          : e instanceof Error
            ? e.message
            : "미션을 생성하지 못했어요.",
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", abort);
  }
}
