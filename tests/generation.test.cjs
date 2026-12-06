require("./register.cjs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { initialCities } = require("../src/data/cities.ts");
const { generateCity } = require("../src/server/generate-city.ts");
const { POST } = require("../src/app/api/generate-city+api.ts");
const { isCity } = require("../src/utils/validation.ts");
const signal = new AbortController().signal;
const result = (value) =>
  Response.json({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(value) }] },
      },
    ],
  });

test("Gemini 응답을 9개 미션으로 검증하고 안전한 ID를 부여한다", async (t) => {
  let sent;
  t.mock.method(global, "fetch", async (url, options) => {
    sent = { url, ...options };
    return result(initialCities[0]);
  });
  const city = await generateCity("서울", "test-key", signal);
  assert.ok(isCity(city));
  assert.equal(city.source, "ai");
  assert.ok(city.missions.every((m) => m.id.startsWith(city.id)));
  assert.equal(sent.headers["x-goog-api-key"], "test-key");
  assert.equal(sent.url.includes("test-key"), false);
  assert.equal(
    JSON.parse(sent.body).generationConfig.responseJsonSchema.type,
    "object",
  );
});
test("불완전한 AI 응답·중복 미션·HTTP 오류를 성공으로 처리하지 않는다", async (t) => {
  const mock = t.mock.method(global, "fetch", async () =>
    result({ ...initialCities[0], missions: [] }),
  );
  await assert.rejects(generateCity("없는 도시", "test-key", signal));
  mock.mock.mockImplementation(async () => result(null));
  await assert.rejects(generateCity("도쿄", "test-key", signal));
  mock.mock.mockImplementation(async () =>
    Response.json({ candidates: [{ finishReason: "MAX_TOKENS" }] }),
  );
  await assert.rejects(generateCity("도쿄", "test-key", signal));
  mock.mock.mockImplementation(async () => new Response("", { status: 429 }));
  await assert.rejects(generateCity("도쿄", "test-key", signal), /요청이 많아/);
});
test("API의 빈 입력·잘못된 JSON·키 미설정을 처리하고 외부 요청을 보내지 않는다", async (t) => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  t.after(() => {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
  });
  const mock = t.mock.method(global, "fetch", async () => {
    throw new Error("외부 요청 금지");
  });
  const request = (body) =>
    new Request("http://localhost/api/generate-city", { method: "POST", body });
  assert.equal((await POST(request("{broken"))).status, 400);
  assert.equal(
    (await POST(request(JSON.stringify({ city: "   " })))).status,
    400,
  );
  assert.equal(
    (await POST(request(JSON.stringify({ city: "도쿄" })))).status,
    503,
  );
  assert.equal(mock.mock.callCount(), 0);
});

test("Gemini 설정 오류를 구분하고 외부 오류 원문의 비밀 값은 노출하지 않는다", async (t) => {
  const mock = t.mock.method(global, "fetch", async () =>
    Response.json(
      {
        error: {
          message:
            "The Gemini API free tier is not available for this project. Please set up billing. secret-test-key",
        },
      },
      { status: 403 },
    ),
  );
  await assert.rejects(
    generateCity("도쿄", "secret-test-key", signal),
    (error) => {
      assert.match(error.message, /무료 사용이 불가능/);
      assert.match(error.message, /결제 설정/);
      assert.doesNotMatch(error.message, /secret-test-key/);
      return true;
    },
  );
  for (const [status, message, expected] of [
    [400, "API key not valid. secret-test-key", /키가 유효하지/],
    [403, "Permission denied secret-test-key", /사용 권한/],
    [404, "Model not found secret-test-key", /모델을 사용할 수 없/],
    [400, "Invalid request secret-test-key", /요청 형식/],
    [429, "Quota exceeded secret-test-key", /사용 한도/],
  ]) {
    mock.mock.mockImplementation(async () =>
      Response.json({ error: { message } }, { status }),
    );
    await assert.rejects(
      generateCity("도쿄", "secret-test-key", signal),
      (error) => {
        assert.match(error.message, expected);
        assert.doesNotMatch(error.message, /secret-test-key/);
        return true;
      },
    );
  }
  mock.mock.mockImplementation(
    async () => new Response("<html>secret-test-key</html>", { status: 503 }),
  );
  await assert.rejects(
    generateCity("도쿄", "secret-test-key", signal),
    /잠시 후 다시 시도/,
  );
});
