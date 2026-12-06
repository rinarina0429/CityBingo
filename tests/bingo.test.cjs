require("./register.cjs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { initialCities } = require("../src/data/cities.ts");
const { getProgress, getTotals, limitNote } = require("../src/utils/bingo.ts");
const { isCity, parseTravelData } = require("../src/utils/validation.ts");
const city = initialCities[0];
const memory = (n, c = city) => ({
  id: c.missions[n - 1].id,
  cityId: c.id,
  missionId: c.missions[n - 1].id,
  photo: "photo.jpg",
  note: "",
  completedAt: "2026-12-06T00:00:00.000Z",
  updatedAt: "2026-12-06T00:00:00.000Z",
});

test("가로·세로·대각선 및 전체 완료를 정확하게 센다", () => {
  const cases = [
    [[], 0],
    [[1, 2, 3], 1],
    [[1, 5, 9], 1],
    [[1, 2, 3, 4, 7], 2],
    [[1, 2, 3, 4], 1],
    [[1, 2, 3, 4, 5, 6, 7, 8, 9], 8],
  ];
  for (const [cells, lines] of cases)
    assert.deepEqual(
      getProgress(
        city,
        cells.map((n) => memory(n)),
      ),
      { completed: cells.length, lines },
    );
});
test("도시별 진행은 분리되고 중복 데이터로 완료 수가 늘지 않는다", () => {
  const data = [1, 2, 3].map((n) => memory(n));
  data.push(memory(1), memory(1, initialCities[1]));
  assert.deepEqual(getTotals(initialCities, data), {
    cities: 2,
    missions: 4,
    lines: 1,
  });
  assert.deepEqual(getProgress(initialCities[2], data), {
    completed: 0,
    lines: 0,
  });
});
test("한글과 이모지 입력은 동일하게 100 코드 포인트로 제한한다", () => {
  const input = "서울🙂".repeat(40);
  assert.equal(Array.from(limitNote(input)).length, 100);
  assert.equal(limitNote(""), "");
});
test("초기 도시 3개는 유효한 9개 미션을 가지고 있다", () => {
  assert.ok(initialCities.every(isCity));
  assert.equal(
    new Set(initialCities.flatMap((c) => c.missions.map((m) => m.id))).size,
    27,
  );
});
test("잘못된 미션 수·좌표·중복 제목을 거부한다", () => {
  assert.equal(isCity({ ...city, missions: city.missions.slice(0, 8) }), false);
  assert.equal(isCity({ ...city, latitude: NaN }), false);
  assert.equal(isCity({ ...city, longitude: 181 }), false);
  const duplicate = structuredClone(city);
  duplicate.missions[1].title = duplicate.missions[0].title;
  assert.equal(isCity(duplicate), false);
});
test("저장 데이터 복원 시 참조 무결성과 중복 기억을 검사한다", () => {
  const data = { version: 1, cities: initialCities, memories: [memory(1)] };
  assert.deepEqual(parseTravelData(JSON.stringify(data)), data);
  assert.throws(() => parseTravelData("{broken"));
  assert.throws(() =>
    parseTravelData(
      JSON.stringify({ ...data, memories: [memory(1), memory(1)] }),
    ),
  );
  assert.throws(() =>
    parseTravelData(
      JSON.stringify({
        ...data,
        memories: [{ ...memory(1), cityId: "missing" }],
      }),
    ),
  );
});
