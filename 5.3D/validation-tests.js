/**
 * SIT725 – 5.3D Validation Tests (MANDATORY TEMPLATE)
 *
 * HOW TO RUN: (Node.js 18+ is required)
 *   1. Start MongoDB
 *   2. Start your server (npm start)
 *   3. node validation-tests.js
 *
 * DO NOT MODIFY:
 *   - Output format (TEST|, SUMMARY|, COVERAGE|)
 *   - test() function signature
 *   - Exit behaviour
 *   - coverageTracker object
 *   - Logging structure
 *
 * YOU MUST:
 *   - Modify makeValidBook() to satisfy your schema rules
 *   - Add sufficient tests to meet coverage requirements
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUTS FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`,
  );
}

function logSummary() {
  const failed = results.filter((r) => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`,
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
      `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
      `|TYPE=${coverageTracker.TYPE}` +
      `|REQUIRED=${coverageTracker.REQUIRED}` +
      `|BOUNDARY=${coverageTracker.BOUNDARY}` +
      `|LENGTH=${coverageTracker.LENGTH}` +
      `|TEMPORAL=${coverageTracker.TEMPORAL}` +
      `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
      `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
      `|IMMUTABLE=${coverageTracker.IMMUTABLE}`,
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {
  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  // treat missing or invalid tags as []
  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach((tag) => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

// =============================
// STUDENT MUST MODIFY THESE
// =============================

function makeValidBook(id) {
  return {
    id,
    title: "Valid Title",
    author: "Valid Author",
    year: 2020,
    genre: "Other",
    summary: "Valid summary text that satisfies your rules.",
    price: "9.99",
  };
}

function makeValidUpdate() {
  return {
    title: "Updated Title",
    author: "Updated Author",
    year: 2021,
    genre: "Other",
    summary: "Updated summary text.",
    price: "10.50",
  };
}

// =============================
// REQUIRED BASE TESTS (DO NOT REMOVE)
// =============================

async function run() {
  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // ---- T01 Valid CREATE ----
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: [],
  });

  // ---- T02 Duplicate ID ----
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"],
  });

  // ---- T03 Immutable ID ----
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"],
  });

  // ---- T04 Unknown field CREATE ----
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now() + 1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"],
  });

  // ---- T05 Unknown field UPDATE ----
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"],
  });

  // =====================================
  // STUDENTS MUST ADD ADDITIONAL TESTS
  // =====================================
  //
  // Add tests covering:
  // - REQUIRED
  // - TYPE
  // - BOUNDARY
  // - LENGTH
  // - TEMPORAL
  // - UPDATE_FAIL
  //
  // Each test must include appropriate tags.
  //

  // ---- Required field validation ----

  let testNumber = 6;
  let recordNumber = 1;

  function nextTestId() {
    return `T${String(testNumber++).padStart(2, "0")}`;
  }

  function nextBookId() {
    return `${uniqueId}${recordNumber++}`;
  }

  const requiredFields = [
    "id",
    "title",
    "author",
    "year",
    "genre",
    "summary",
    "price",
  ];

  for (const field of requiredFields) {
    const body = makeValidBook(nextBookId());
    delete body[field];

    await test({
      id: nextTestId(),
      name: `Missing required field ${field}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body,
      tags: ["CREATE_FAIL", "REQUIRED"],
    });
  }

  // ---- Incorrect input types ----

  const invalidTypes = {
    id: 123,
    title: 123,
    author: true,
    year: "2020",
    genre: ["Classic"],
    summary: { text: "Invalid" },
    price: 9.99,
  };

  for (const [field, value] of Object.entries(invalidTypes)) {
    await test({
      id: nextTestId(),
      name: `Invalid type for ${field}`,
      method: "POST",
      path: createPath,
      expected: 400,
      body: {
        ...makeValidBook(nextBookId()),
        [field]: value,
      },
      tags: ["CREATE_FAIL", "TYPE"],
    });
  }

  // ---- Schema validation rules ----

  const invalidCases = [
    {
      field: "id",
      value: "invalid-id",
      name: "Invalid ID format",
      tags: ["BOUNDARY"],
    },
    {
      field: "id",
      value: "b" + "1".repeat(21),
      name: "ID exceeds maximum length",
      tags: ["LENGTH"],
    },
    {
      field: "id",
      value: "b",
      name: "ID has no digits",
      tags: ["LENGTH"],
    },
    {
      field: "title",
      value: "   ",
      name: "Blank title",
      tags: ["REQUIRED", "LENGTH"],
    },
    {
      field: "title",
      value: "a".repeat(251),
      name: "Title too long",
      tags: ["LENGTH"],
    },
    {
      field: "author",
      value: "   ",
      name: "Blank author",
      tags: ["REQUIRED", "LENGTH"],
    },
    {
      field: "author",
      value: "a".repeat(151),
      name: "Author too long",
      tags: ["LENGTH"],
    },
    {
      field: "year",
      value: 0,
      name: "Year below minimum",
      tags: ["BOUNDARY"],
    },
    {
      field: "year",
      value: 2020.5,
      name: "Fractional year",
      tags: ["TYPE", "BOUNDARY"],
    },
    {
      field: "year",
      value: new Date().getFullYear() + 1,
      name: "Future publication year",
      tags: ["TEMPORAL"],
    },
    {
      field: "genre",
      value: "   ",
      name: "Blank genre",
      tags: ["REQUIRED", "LENGTH"],
    },
    {
      field: "genre",
      value: "a".repeat(81),
      name: "Genre too long",
      tags: ["LENGTH"],
    },
    {
      field: "summary",
      value: "Too short",
      name: "Summary below minimum length",
      tags: ["LENGTH"],
    },
    {
      field: "summary",
      value: "a".repeat(5001),
      name: "Summary exceeds maximum length",
      tags: ["LENGTH"],
    },
    {
      field: "price",
      value: "-1.00",
      name: "Negative price",
      tags: ["BOUNDARY"],
    },
    {
      field: "price",
      value: "10000.00",
      name: "Price exceeds maximum",
      tags: ["BOUNDARY"],
    },
    {
      field: "price",
      value: "9.999",
      name: "Excess decimal precision",
      tags: ["BOUNDARY"],
    },
    {
      field: "price",
      value: "NaN",
      name: "Invalid decimal price",
      tags: ["TYPE"],
    },
    {
      field: "price",
      value: "Infinity",
      name: "Non-finite price",
      tags: ["BOUNDARY"],
    },
  ];

  for (const item of invalidCases) {
    await test({
      id: nextTestId(),
      name: item.name,
      method: "POST",
      path: createPath,
      expected: 400,
      body: {
        ...makeValidBook(nextBookId()),
        [item.field]: item.value,
      },
      tags: ["CREATE_FAIL", ...item.tags],
    });
  }

  // ---- UPDATE schema validation ----

  for (const item of invalidCases) {
    if (item.field === "id") continue;

    await test({
      id: nextTestId(),
      name: `UPDATE ${item.name}`,
      method: "PUT",
      path: updatePath(uniqueId),
      expected: 400,
      body: {
        [item.field]: item.value,
      },
      tags: ["UPDATE_FAIL", ...item.tags],
    });
  }

  // ---- Incorrect types on UPDATE ----

  for (const [field, value] of Object.entries(invalidTypes)) {
    if (field === "id") continue;

    await test({
      id: nextTestId(),
      name: `UPDATE invalid type for ${field}`,
      method: "PUT",
      path: updatePath(uniqueId),
      expected: 400,
      body: {
        [field]: value,
      },
      tags: ["UPDATE_FAIL", "TYPE"],
    });
  }

  // ---- Null values on UPDATE ----

  for (const field of requiredFields) {
    if (field === "id") continue;

    await test({
      id: nextTestId(),
      name: `UPDATE null ${field}`,
      method: "PUT",
      path: updatePath(uniqueId),
      expected: 400,
      body: {
        [field]: null,
      },
      tags: ["UPDATE_FAIL", "REQUIRED"],
    });
  }

  // ---- Additional safe-write checks ----

  await test({
    id: nextTestId(),
    name: "Reject MongoDB update operator",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: {
      $set: { price: "0.00" },
    },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"],
  });

  await test({
    id: nextTestId(),
    name: "Reject internal MongoDB ID",
    method: "POST",
    path: createPath,
    expected: 400,
    body: {
      ...makeValidBook(nextBookId()),
      _id: "invalid",
    },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"],
  });

  await test({
    id: nextTestId(),
    name: "Reject empty update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: {},
    tags: ["UPDATE_FAIL", "REQUIRED"],
  });

  await test({
    id: nextTestId(),
    name: "Update nonexistent book",
    method: "PUT",
    path: updatePath(nextBookId()),
    expected: 404,
    body: makeValidUpdate(),
    tags: ["UPDATE_FAIL"],
  });

  // ---- Successful updates ----

  await test({
    id: nextTestId(),
    name: "Valid update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: makeValidUpdate(),
    tags: [],
  });

  await test({
    id: nextTestId(),
    name: "Minimum allowed price",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: { price: "0.00" },
    tags: [],
  });

  await test({
    id: nextTestId(),
    name: "Maximum allowed price",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: { price: "9999.99" },
    tags: [],
  });

  await test({
    id: nextTestId(),
    name: "Current publication year",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: { year: new Date().getFullYear() },
    tags: [],
  });

  await test({
    id: nextTestId(),
    name: "Minimum publication year",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 200,
    body: { year: 1 },
    tags: [],
  });

  // ---- Integrity endpoint ----

  await test({
    id: nextTestId(),
    name: "Integrity check",
    method: "GET",
    path: "/api/integrity-check42",
    expected: 204,
    tags: [],
  });

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch((err) => {
  console.error("ERROR", err);
  process.exit(2);
});
