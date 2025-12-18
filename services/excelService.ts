import ExcelJS from 'exceljs';

// Mapping from Source Column Index (1-based) to Target Column Index (1-based)
// Python script: 11(K)->24(X), 12(L)->25(Y), 13(M)->31(AE), 14(N)->32(AF), 15(O)->26(Z), 16(P)->27(AA)
const TARGET_COLUMNS_MAPPING: Record<number, number> = {
  11: 24,
  12: 25,
  13: 31,
  14: 32,
  15: 26,
  16: 27
};

/**
 * Replicates the Python `convert_amount` function.
 * Converts '亿' to '万' (x10000).
 */
const convertAmount = (amount: string, unit: string): number => {
  const val = parseFloat(amount);
  if (unit === '亿') {
    return val * 10000;
  }
  return val;
};

export const processExcelFile = async (file: File): Promise<Blob> => {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  // Get specific worksheet
  const worksheet = workbook.getWorksheet('2.国内地区');
  if (!worksheet) {
    throw new Error('Worksheet "2.国内地区" not found in the uploaded file.');
  }

  // --- Task 1: Calculate Totals (Rows 10-79, Cols K-P) ---
  // Python: range(10, 80) -> 10 to 79 inclusive
  for (let row = 10; row < 80; row++) {
    // Python: range(11, 17) -> 11 to 16 inclusive (Cols K to P)
    for (let col = 11; col < 17; col++) {
      const cell = worksheet.getCell(row, col);
      // ExcelJS .text gets the string value or result of formula, .value might be object
      const text = cell.text ? cell.text.toString() : "";

      if (text) {
        // Regex to find numbers followed by 万 or 亿
        // Matches "6.30万", "6319.84万", etc.
        const regex = /(\d+(?:\.\d+)?)([万亿])/g;
        const matches = [...text.matchAll(regex)];

        if (matches.length > 0) {
          const formattedAmounts: string[] = matches.map(match => {
            const amount = match[1];
            const unit = match[2];
            return convertAmount(amount, unit).toString();
          });

          // Join with ' + '
          let totalText = formattedAmounts.join(' + ');
          
          // Prepend "=0+" to ensure it treats as a formula even if empty (though regex check prevents empty)
          totalText = `=0+${totalText}`;

          // Write to target column
          const targetCol = TARGET_COLUMNS_MAPPING[col];
          if (targetCol) {
            const targetCell = worksheet.getCell(row, targetCol);
            targetCell.value = { formula: totalText };
          }
        }
      }
    }
  }

  // --- Task 2: Rich Text Formatting (Rows 10-78, Cols K-L) ---
  // Python: min_row=10, max_row=78, min_col=11, max_col=12 (Cols K, L)
  for (let row = 10; row <= 78; row++) {
    for (let col = 11; col <= 12; col++) {
      const cell = worksheet.getCell(row, col);
      const content = cell.text ? cell.text.toString() : "";

      if (content) {
        // Regex to split by keywords
        // Keywords: 贷|债|本息|本金|提款|中票|中期票据|回款|回购
        const splitRegex = /(贷|债|本息|本金|提款|中票|中期票据|回款|回购)/g;
        
        // Split keeps the delimiters because of the capturing group in regex
        const parts = content.split(splitRegex);
        
        const richTextParts: ExcelJS.RichText[] = [];

        // Colors in ExcelJS are typically ARGB.
        // Green: 00FF00 -> FF00FF00 (Alpha FF)
        // Red: FF0000 -> FFFF0000 (Alpha FF)
        const GREEN_COLOR = { argb: 'FF00FF00' };
        const RED_COLOR = { argb: 'FFFF0000' };

        const greenKeywords = new Set(['贷', '债', '本息', '本金', '提款']);
        const redKeywords = new Set(['回款', '回购']);

        parts.forEach(part => {
          if (!part) return; // Skip empty strings from split

          if (greenKeywords.has(part)) {
            richTextParts.push({
              text: part,
              font: { color: GREEN_COLOR, name: 'DengXian' } // Preserving generic font or defaulting
            });
          } else if (redKeywords.has(part)) {
            richTextParts.push({
              text: part,
              font: { color: RED_COLOR, name: 'DengXian' }
            });
          } else {
            // Default font
            richTextParts.push({
              text: part,
              font: { name: 'DengXian' } // Explicitly setting a font ensures consistency
            });
          }
        });

        cell.value = { richText: richTextParts };
      }
    }
  }

  // Write to buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
