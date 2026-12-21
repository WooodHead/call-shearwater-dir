import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync, strFromU8 } from "fflate";
import { buildProcurementWorkbook } from "../src/lib/workbook";

test("sample workbook generates 5 sheets with valid OOXML and formulas", () => {
  const bytes = buildProcurementWorkbook({ mode: "sample", inputs: { seats: 5, numbers: 3, monthlySms: 2500, cycle: "annual" } });
  const files = unzipSync(bytes);
  assert.ok(files["xl/workbook.xml"]);
  const wbXml = strFromU8(files["xl/workbook.xml"]);
  assert.equal((wbXml.match(/<sheet /g) || []).length, 5);
  const sheet2 = strFromU8(files["xl/worksheets/sheet2.xml"]);
  assert.ok(sheet2.includes("<f>"));
});

test("pro workbook generates full formulas for annual and monthly cycles", () => {
  for (const cycle of ["annual", "monthly"] as const) {
    const bytes = buildProcurementWorkbook({ mode: "pro", inputs: { seats: 10, numbers: 5, monthlySms: 10000, cycle } });
    const files = unzipSync(bytes);
    const sheet2 = strFromU8(files["xl/worksheets/sheet2.xml"]);
    assert.ok((sheet2.match(/<f>/g) || []).length >= 100);
  }
});

test("workbook contains non-telecom-advice disclaimer", () => {
  const bytes = buildProcurementWorkbook({ mode: "sample", inputs: { seats: 3, numbers: 2, monthlySms: 500, cycle: "annual" } });
  const files = unzipSync(bytes);
  const sheet1 = strFromU8(files["xl/worksheets/sheet1.xml"]);
  const shared = files["xl/sharedStrings.xml"] ? strFromU8(files["xl/sharedStrings.xml"]) : "";
  assert.match(`${sheet1}${shared}`, /TCPA|E911|informational/i);
});
