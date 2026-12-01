import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = new URL("./", import.meta.url).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " ");
const workbook = Workbook.create();
const summary = workbook.worksheets.add("요약");
const input = workbook.worksheets.add("내역입력");
const navy = "#20364B", teal = "#247C78", pale = "#EAF3F2", gold = "#FFF2CC", ink = "#243746", muted = "#657786";

summary.showGridLines = false;
summary.tabColor = navy;
summary.getRange("A1:F1").values = [["가게부 잔액 요약", null, null, null, null, null]];
summary.getRange("A1:F1").format.font = { name: "Aptos", size: 16, bold: true, color: ink };
summary.getRange("A2:F2").values = [["시작 잔액을 입력하고, 내역입력 시트에 거래를 기록하세요. 금액은 양수로 입력합니다.", null, null, null, null, null]];
summary.getRange("A2:F2").format.font = { name: "Aptos", size: 10, italic: true, color: muted };
summary.getRange("A4:E4").values = [["항목", "시작 잔액", "수입 합계", "지출 합계", "현재 잔액"]];
summary.getRange("A4:E4").format = { fill: navy, font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" }, horizontalAlignment: "center", verticalAlignment: "center" };
summary.getRange("A5:A8").values = [["공용금"], ["개인1"], ["개인2"], ["현금"]];
summary.getRange("B5:B8").values = [[0], [0], [0], [0]];
for (let row = 5; row <= 8; row++) {
  const col = String.fromCharCode(68 + row - 5); // C:F input columns
  summary.getRange(`C${row}:E${row}`).formulas = [[
    `=SUMIFS(내역입력!$${col}$6:$${col}$305,내역입력!$C$6:$C$305,"수입")`,
    `=SUMIFS(내역입력!$${col}$6:$${col}$305,내역입력!$C$6:$C$305,"지출")`,
    `=B${row}+C${row}-D${row}`
  ]];
}
summary.getRange("A9").values = [["전체 합계"]];
summary.getRange("B9:E9").formulas = [["=SUM(B5:B8)", "=SUM(C5:C8)", "=SUM(D5:D8)", "=SUM(E5:E8)"]];
summary.getRange("A5:E8").format.font = { name: "Aptos", size: 11, color: ink };
summary.getRange("B5:B8").format.fill = gold;
summary.getRange("A9:E9").format = { fill: pale, font: { name: "Aptos", size: 11, bold: true, color: ink }, borders: { top: { style: "thin", color: teal } } };
summary.getRange("B5:E9").format.numberFormat = '"₩"#,##0;[Red]("₩"#,##0);-';
summary.getRange("A4:E9").format.verticalAlignment = "center";
summary.getRange("A4:E9").format.rowHeight = 25;
summary.getRange("A:A").format.columnWidth = 16;
summary.getRange("B:E").format.columnWidth = 16;
summary.getRange("F:F").format.columnWidth = 3;
summary.getRange("A1:F1").format.rowHeight = 30;
summary.getRange("A2:F2").format.rowHeight = 23;

input.showGridLines = false;
input.tabColor = teal;
input.getRange("A1:H1").values = [["거래 내역 입력", null, null, null, null, null, null, null]];
input.getRange("A1:H1").format.font = { name: "Aptos", size: 16, bold: true, color: ink };
input.getRange("A1:H1").format.rowHeight = 30;
input.getRange("A2:H2").values = [["한 줄에 거래 하나씩 기록하세요. 해당 항목 금액만 입력하고, 수입/지출 구분을 선택합니다.", null, null, null, null, null, null, null]];
input.getRange("A2:H2").format.font = { name: "Aptos", size: 10, italic: true, color: muted };
input.getRange("A2:H2").format.rowHeight = 23;
input.getRange("A4:H4").values = [["입력 안내", "금액은 양수로 입력", null, "해당 없는 항목은 비워두기", null, "시작 잔액은 요약 시트에서 입력", null, null]];
input.getRange("A4:H4").format.font = { name: "Aptos", size: 9, color: muted };
input.getRange("A5:H5").values = [["날짜", "내용", "구분", "공용금", "개인1", "개인2", "현금", "비고"]];
input.getRange("A5:H5").format = { fill: navy, font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" }, horizontalAlignment: "center", verticalAlignment: "center" };
input.getRange("A6:H305").format.font = { name: "Aptos", size: 10, color: ink };
input.getRange("A6:H305").format.verticalAlignment = "center";
input.getRange("A6:A305").format.numberFormat = "yyyy-mm-dd";
input.getRange("D6:G305").format.numberFormat = '"₩"#,##0;[Red]("₩"#,##0);-';
input.getRange("A6:A305").format.fill = "#F4F7FA";
input.getRange("B6:C305").format.fill = gold;
input.getRange("D6:G305").format.fill = gold;
input.getRange("H6:H305").format.fill = gold;
input.getRange("C6:C305").dataValidation = { rule: { type: "list", values: ["수입", "지출"] } };
input.getRange("A5:H305").format.borders = { insideHorizontal: { style: "thin", color: "#E6EBEF" } };
input.getRange("A5:H5").format.rowHeight = 26;
input.getRange("A:A").format.columnWidth = 14;
input.getRange("B:B").format.columnWidth = 24;
input.getRange("C:C").format.columnWidth = 12;
input.getRange("D:G").format.columnWidth = 15;
input.getRange("H:H").format.columnWidth = 24;
input.freezePanes.freezeRows(5);

workbook.recalculate();
const inspect = await workbook.inspect({ kind: "table", range: "요약!A1:E9", include: "values,formulas", tableMaxRows: 12, tableMaxCols: 6 });
console.log(inspect.ndjson);
const preview = await workbook.render({ sheetName: "요약", range: "A1:E9", scale: 2, format: "png" });
await fs.writeFile(`${outputDir}/summary-preview.png`, new Uint8Array(await preview.arrayBuffer()));
const preview2 = await workbook.render({ sheetName: "내역입력", range: "A1:H12", scale: 1, format: "png" });
await fs.writeFile(`${outputDir}/input-preview.png`, new Uint8Array(await preview2.arrayBuffer()));
const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(`${outputDir}/가게부_잔액관리.xlsx`);



