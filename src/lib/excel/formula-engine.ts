export type CellRawValue = string | number;
export type CellGrid = Record<string, CellRawValue>;

export interface EvaluatedCell {
  raw: CellRawValue;
  display: string;
  value: string | number | boolean;
  isError: boolean;
  isFormula: boolean;
}

const EXCEL_ERRORS = new Set(["#N/A", "#VALUE!", "#NAME?", "#DIV/0!", "#REF!", "#ERROR!"]);

export function isExcelError(val: unknown): boolean {
  return typeof val === "string" && EXCEL_ERRORS.has(val);
}

export function colLetterToIndex(col: string): number {
  let idx = 0;
  const clean = col.replace(/\$/g, "").toUpperCase();
  for (let i = 0; i < clean.length; i++) {
    idx = idx * 26 + (clean.charCodeAt(i) - 64);
  }
  return idx - 1;
}

export function indexToColLetter(idx: number): string {
  let s = "";
  let n = idx + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function normalizeCellRef(ref: string): string {
  return ref.replace(/\$/g, "").toUpperCase();
}

export function parseCellCoord(ref: string): { col: number; row: number } | null {
  const m = normalizeCellRef(ref).match(/^([A-Z]+)(\d+)$/);
  if (!m) return null;
  return { col: colLetterToIndex(m[1]), row: parseInt(m[2], 10) };
}

export function expandRangeToMatrix(
  rangeStr: string,
  grid: CellGrid,
  visited: Set<string>
): (string | number | boolean)[][] {
  const parts = rangeStr.split(":");
  if (parts.length !== 2) return [];
  const start = parseCellCoord(parts[0]);
  const end = parseCellCoord(parts[1]);
  if (!start || !end) return [];

  const minC = Math.min(start.col, end.col);
  const maxC = Math.max(start.col, end.col);
  const minR = Math.min(start.row, end.row);
  const maxR = Math.max(start.row, end.row);

  const matrix: (string | number | boolean)[][] = [];
  for (let r = minR; r <= maxR; r++) {
    const rowArr: (string | number | boolean)[] = [];
    for (let c = minC; c <= maxC; c++) {
      const cellKey = `${indexToColLetter(c)}${r}`;
      const res = evaluateCell(cellKey, grid, visited);
      rowArr.push(res.value);
    }
    matrix.push(rowArr);
  }
  return matrix;
}

function toNumber(v: unknown): number | null {
  if (typeof v === "number") return Number.isNaN(v) ? null : v;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "string") {
    const trimmed = v.trim();
    if (trimmed === "") return null;
    const n = Number(trimmed);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function toStringVal(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return String(v);
}

// Tokenizer & Parser
type TokenType = "NUMBER" | "STRING" | "IDENT" | "CELL" | "RANGE" | "OP" | "LPAREN" | "RPAREN" | "COMMA" | "BOOL";

interface Token {
  type: TokenType;
  value: string;
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // String literal "..."
    if (ch === '"') {
      let str = "";
      i++;
      while (i < expr.length) {
        if (expr[i] === '"' && expr[i + 1] === '"') {
          str += '"';
          i += 2;
        } else if (expr[i] === '"') {
          i++;
          break;
        } else {
          str += expr[i++];
        }
      }
      tokens.push({ type: "STRING", value: str });
      continue;
    }

    // Multi-char operators
    const two = expr.slice(i, i + 2);
    if (two === ">=" || two === "<=" || two === "<>" || two === "!=") {
      tokens.push({ type: "OP", value: two });
      i += 2;
      continue;
    }

    if ("+-*/&=<>".includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i++;
      continue;
    }

    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i++;
      continue;
    }

    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i++;
      continue;
    }

    if (ch === "," || ch === ";") {
      tokens.push({ type: "COMMA", value: "," });
      i++;
      continue;
    }

    // Number
    if (/\d/.test(ch) || (ch === "." && /\d/.test(expr[i + 1] || ""))) {
      let num = "";
      while (i < expr.length && /[\d.]/.test(expr[i])) {
        num += expr[i++];
      }
      tokens.push({ type: "NUMBER", value: num });
      continue;
    }

    // Identifiers, Cell refs ($A$1), Ranges ($A$1:$B$5)
    if (/[A-Za-z_$]/.test(ch)) {
      let word = "";
      while (i < expr.length && /[A-Za-z0-9_$:]/.test(expr[i])) {
        word += expr[i++];
      }
      const upper = word.toUpperCase();
      if (upper === "TRUE" || upper === "FALSE") {
        tokens.push({ type: "BOOL", value: upper });
      } else if (/^\$?[A-Z]+\$?\d+:\$?[A-Z]+\$?\d+$/.test(upper)) {
        tokens.push({ type: "RANGE", value: upper });
      } else if (/^\$?[A-Z]+\$?\d+$/.test(upper)) {
        tokens.push({ type: "CELL", value: upper });
      } else {
        tokens.push({ type: "IDENT", value: upper });
      }
      continue;
    }

    throw new Error("#ERROR!");
  }

  return tokens;
}

class FormulaParser {
  private pos = 0;
  private tokens: Token[];
  private grid: CellGrid;
  private visited: Set<string>;

  constructor(tokens: Token[], grid: CellGrid, visited: Set<string>) {
    this.tokens = tokens;
    this.grid = grid;
    this.visited = visited;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  public parseExpression(): unknown {
    return this.parseComparison();
  }

  private parseComparison(): unknown {
    let left = this.parseConcat();
    while (this.peek()?.type === "OP" && ["=", "<>", "!=", ">", "<", ">=", "<="].includes(this.peek()!.value)) {
      const op = this.consume().value;
      const right = this.parseConcat();
      if (isExcelError(left)) return left;
      if (isExcelError(right)) return right;

      const ln = toNumber(left);
      const rn = toNumber(right);

      if (op === "=") {
        if (ln !== null && rn !== null) left = ln === rn;
        else left = toStringVal(left).toLowerCase() === toStringVal(right).toLowerCase();
      } else if (op === "<>" || op === "!=") {
        if (ln !== null && rn !== null) left = ln !== rn;
        else left = toStringVal(left).toLowerCase() !== toStringVal(right).toLowerCase();
      } else if (ln !== null && rn !== null) {
        if (op === ">") left = ln > rn;
        else if (op === "<") left = ln < rn;
        else if (op === ">=") left = ln >= rn;
        else if (op === "<=") left = ln <= rn;
      } else {
        const ls = toStringVal(left).toLowerCase();
        const rs = toStringVal(right).toLowerCase();
        if (op === ">") left = ls > rs;
        else if (op === "<") left = ls < rs;
        else if (op === ">=") left = ls >= rs;
        else if (op === "<=") left = ls <= rs;
      }
    }
    return left;
  }

  private parseConcat(): unknown {
    let left = this.parseAddSub();
    while (this.peek()?.type === "OP" && this.peek()!.value === "&") {
      this.consume();
      const right = this.parseAddSub();
      if (isExcelError(left)) return left;
      if (isExcelError(right)) return right;
      left = toStringVal(left) + toStringVal(right);
    }
    return left;
  }

  private parseAddSub(): unknown {
    let left = this.parseMulDiv();
    while (this.peek()?.type === "OP" && (this.peek()!.value === "+" || this.peek()!.value === "-")) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      if (isExcelError(left)) return left;
      if (isExcelError(right)) return right;
      const ln = toNumber(left) ?? 0;
      const rn = toNumber(right) ?? 0;
      left = op === "+" ? ln + rn : ln - rn;
    }
    return left;
  }

  private parseMulDiv(): unknown {
    let left = this.parseUnary();
    while (this.peek()?.type === "OP" && (this.peek()!.value === "*" || this.peek()!.value === "/")) {
      const op = this.consume().value;
      const right = this.parseUnary();
      if (isExcelError(left)) return left;
      if (isExcelError(right)) return right;
      const ln = toNumber(left);
      const rn = toNumber(right);
      if (ln === null || rn === null) return "#VALUE!";
      if (op === "/") {
        if (rn === 0) return "#DIV/0!";
        left = ln / rn;
      } else {
        left = ln * rn;
      }
    }
    return left;
  }

  private parseUnary(): unknown {
    if (this.peek()?.type === "OP" && (this.peek()!.value === "-" || this.peek()!.value === "+")) {
      const op = this.consume().value;
      const val = this.parsePrimary();
      if (isExcelError(val)) return val;
      const num = toNumber(val);
      if (num === null) return "#VALUE!";
      return op === "-" ? -num : num;
    }
    return this.parsePrimary();
  }

  private parsePrimary(): unknown {
    const tok = this.peek();
    if (!tok) return "";

    if (tok.type === "NUMBER") {
      this.consume();
      return parseFloat(tok.value);
    }

    if (tok.type === "STRING") {
      this.consume();
      return tok.value;
    }

    if (tok.type === "BOOL") {
      this.consume();
      return tok.value === "TRUE";
    }

    if (tok.type === "CELL") {
      this.consume();
      const res = evaluateCell(normalizeCellRef(tok.value), this.grid, this.visited);
      return res.value;
    }

    if (tok.type === "RANGE") {
      this.consume();
      return { __isRange: true, matrix: expandRangeToMatrix(tok.value, this.grid, this.visited) };
    }

    if (tok.type === "LPAREN") {
      this.consume();
      const val = this.parseExpression();
      if (this.peek()?.type === "RPAREN") this.consume();
      return val;
    }

    if (tok.type === "IDENT") {
      const fnName = this.consume().value;
      if (this.peek()?.type === "LPAREN") {
        this.consume(); // '('
        const args: unknown[] = [];
        if (this.peek()?.type !== "RPAREN") {
          args.push(this.parseExpression());
          while (this.peek()?.type === "COMMA") {
            this.consume();
            args.push(this.parseExpression());
          }
        }
        if (this.peek()?.type === "RPAREN") this.consume();
        return this.executeFunction(fnName, args);
      }
      return "#NAME?";
    }

    this.consume();
    return "#ERROR!";
  }

  private flattenArgs(args: unknown[]): (string | number | boolean)[] {
    const out: (string | number | boolean)[] = [];
    for (const arg of args) {
      if (arg && typeof arg === "object" && "__isRange" in arg && "matrix" in arg) {
        const matrix = (arg as unknown as { matrix: (string | number | boolean)[][] }).matrix;
        for (const row of matrix) {
          for (const cell of row) {
            out.push(cell);
          }
        }
      } else {
        out.push(arg as string | number | boolean);
      }
    }
    return out;
  }

  private getRangeMatrix(arg: unknown): (string | number | boolean)[][] {
    if (arg && typeof arg === "object" && "__isRange" in arg && "matrix" in arg) {
      return (arg as unknown as { matrix: (string | number | boolean)[][] }).matrix;
    }
    return [[arg as string | number | boolean]];
  }

  private executeFunction(name: string, args: unknown[]): unknown {
    switch (name) {
      case "IFERROR": {
        const val = args[0];
        const fallback = args.length > 1 ? args[1] : "";
        return isExcelError(val) ? fallback : val;
      }
      case "ISERROR":
        return isExcelError(args[0]);
      case "ISNA":
        return args[0] === "#N/A";
      case "IF": {
        const cond = Boolean(args[0]);
        if (isExcelError(args[0])) return args[0];
        if (cond) return args.length > 1 ? args[1] : true;
        return args.length > 2 ? args[2] : false;
      }
      case "AND": {
        const flat = this.flattenArgs(args);
        return flat.every((v) => Boolean(v) && v !== "FALSE");
      }
      case "OR": {
        const flat = this.flattenArgs(args);
        return flat.some((v) => Boolean(v) && v !== "FALSE");
      }
      case "NOT":
        return !Boolean(args[0]);

      case "SUM": {
        const flat = this.flattenArgs(args);
        let sum = 0;
        for (const v of flat) {
          if (isExcelError(v)) return v;
          const n = toNumber(v);
          if (n !== null && typeof v !== "boolean") sum += n;
        }
        return sum;
      }
      case "AVERAGE": {
        const flat = this.flattenArgs(args);
        let sum = 0;
        let count = 0;
        for (const v of flat) {
          if (isExcelError(v)) return v;
          if (typeof v === "number" || (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)))) {
            sum += Number(v);
            count++;
          }
        }
        return count === 0 ? "#DIV/0!" : Math.round((sum / count) * 100) / 100;
      }
      case "MIN": {
        const nums = this.flattenArgs(args)
          .map(toNumber)
          .filter((n): n is number => n !== null);
        return nums.length ? Math.min(...nums) : 0;
      }
      case "MAX": {
        const nums = this.flattenArgs(args)
          .map(toNumber)
          .filter((n): n is number => n !== null);
        return nums.length ? Math.max(...nums) : 0;
      }
      case "COUNT": {
        return this.flattenArgs(args).filter(
          (v) => typeof v === "number" || (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)))
        ).length;
      }
      case "COUNTA": {
        return this.flattenArgs(args).filter((v) => v !== "" && v !== null && v !== undefined).length;
      }
      case "ROUND": {
        const n = toNumber(args[0]);
        const digits = toNumber(args[1]) ?? 0;
        if (n === null) return "#VALUE!";
        const factor = Math.pow(10, digits);
        return Math.round(n * factor) / factor;
      }

      // Text Functions
      case "LEFT": {
        if (isExcelError(args[0])) return args[0];
        const s = toStringVal(args[0]);
        const count = toNumber(args[1]) ?? 1;
        if (count < 0) return "#VALUE!";
        return s.slice(0, count);
      }
      case "RIGHT": {
        if (isExcelError(args[0])) return args[0];
        const s = toStringVal(args[0]);
        const count = toNumber(args[1]) ?? 1;
        if (count < 0) return "#VALUE!";
        return count === 0 ? "" : s.slice(-count);
      }
      case "MID": {
        if (isExcelError(args[0])) return args[0];
        if (isExcelError(args[1])) return args[1];
        if (isExcelError(args[2])) return args[2];
        const s = toStringVal(args[0]);
        const start = toNumber(args[1]);
        const len = toNumber(args[2]);
        if (start === null || len === null || start < 1 || len < 0) return "#VALUE!";
        return s.slice(start - 1, start - 1 + len);
      }
      case "FIND":
      case "SEARCH": {
        if (isExcelError(args[0])) return args[0];
        if (isExcelError(args[1])) return args[1];
        const findText = toStringVal(args[0]);
        const withinText = toStringVal(args[1]);
        const startPos = (toNumber(args[2]) ?? 1) - 1;
        const idx =
          name === "FIND"
            ? withinText.indexOf(findText, startPos)
            : withinText.toLowerCase().indexOf(findText.toLowerCase(), startPos);
        return idx === -1 ? "#VALUE!" : idx + 1;
      }
      case "LEN":
        return isExcelError(args[0]) ? args[0] : toStringVal(args[0]).length;
      case "TRIM":
        return isExcelError(args[0]) ? args[0] : toStringVal(args[0]).trim().replace(/\s+/g, " ");
      case "UPPER":
        return isExcelError(args[0]) ? args[0] : toStringVal(args[0]).toUpperCase();
      case "LOWER":
        return isExcelError(args[0]) ? args[0] : toStringVal(args[0]).toLowerCase();
      case "CONCAT":
      case "CONCATENATE":
        return this.flattenArgs(args).map(toStringVal).join("");
      case "SUBSTITUTE": {
        const text = toStringVal(args[0]);
        const oldT = toStringVal(args[1]);
        const newT = toStringVal(args[2]);
        return text.split(oldT).join(newT);
      }

      // Lookup Functions
      case "VLOOKUP": {
        const lookupVal = args[0];
        if (isExcelError(lookupVal)) return lookupVal;
        const table = this.getRangeMatrix(args[1]);
        const colIdx = toNumber(args[2]);
        const approx = args.length > 3 ? Boolean(args[3]) && args[3] !== "FALSE" : true;
        if (!colIdx || colIdx < 1 || table.length === 0 || colIdx > (table[0]?.length || 0)) {
          return "#REF!";
        }

        const needle = toStringVal(lookupVal).toLowerCase();
        for (const row of table) {
          const cellStr = toStringVal(row[0]).toLowerCase();
          if (cellStr === needle) {
            return row[colIdx - 1];
          }
        }
        if (approx) {
          const numNeedle = toNumber(lookupVal);
          if (numNeedle !== null) {
            let bestRow: (string | number | boolean)[] | null = null;
            for (const row of table) {
              const rn = toNumber(row[0]);
              if (rn !== null && rn <= numNeedle) bestRow = row;
            }
            if (bestRow) return bestRow[colIdx - 1];
          }
        }
        return "#N/A";
      }

      case "XLOOKUP": {
        const lookupVal = args[0];
        if (isExcelError(lookupVal)) return lookupVal;
        const lookupArr = this.flattenArgs([args[1]]);
        const returnArr = this.flattenArgs([args[2]]);
        const ifNotFound = args.length > 3 ? args[3] : "#N/A";
        const needle = toStringVal(lookupVal).toLowerCase();
        const idx = lookupArr.findIndex((v) => toStringVal(v).toLowerCase() === needle);
        if (idx === -1) return ifNotFound;
        return returnArr[idx] ?? "#N/A";
      }

      case "MATCH": {
        const lookupVal = args[0];
        if (isExcelError(lookupVal)) return lookupVal;
        const arr = this.flattenArgs([args[1]]);
        const needle = toStringVal(lookupVal).toLowerCase();
        const idx = arr.findIndex((v) => toStringVal(v).toLowerCase() === needle);
        return idx === -1 ? "#N/A" : idx + 1;
      }

      case "INDEX": {
        const matrix = this.getRangeMatrix(args[0]);
        const rowNum = toNumber(args[1]);
        const colNum = args.length > 2 ? toNumber(args[2]) : 1;
        if (!rowNum || !colNum || rowNum < 1 || colNum < 1) return "#REF!";
        // Support 1D horizontal array
        if (matrix.length === 1 && rowNum > 1 && colNum === 1 && matrix[0].length >= rowNum) {
          return matrix[0][rowNum - 1];
        }
        const row = matrix[rowNum - 1];
        if (!row || colNum > row.length) return "#REF!";
        return row[colNum - 1];
      }

      // Conditional Aggregations
      case "COUNTIF": {
        const range = this.flattenArgs([args[0]]);
        const crit = args[1];
        return range.filter((v) => matchesCriteria(v, crit)).length;
      }
      case "SUMIF": {
        const range = this.flattenArgs([args[0]]);
        const crit = args[1];
        const sumRange = args.length > 2 ? this.flattenArgs([args[2]]) : range;
        let total = 0;
        range.forEach((v, i) => {
          if (matchesCriteria(v, crit)) {
            const n = toNumber(sumRange[i]);
            if (n !== null) total += n;
          }
        });
        return total;
      }
      case "AVERAGEIF": {
        const range = this.flattenArgs([args[0]]);
        const crit = args[1];
        const avgRange = args.length > 2 ? this.flattenArgs([args[2]]) : range;
        let total = 0;
        let count = 0;
        range.forEach((v, i) => {
          if (matchesCriteria(v, crit)) {
            const n = toNumber(avgRange[i]);
            if (n !== null) {
              total += n;
              count++;
            }
          }
        });
        return count === 0 ? "#DIV/0!" : Math.round((total / count) * 100) / 100;
      }

      default:
        return "#NAME?";
    }
  }
}

function matchesCriteria(val: string | number | boolean, criteria: unknown): boolean {
  const critStr = toStringVal(criteria).trim();
  const numVal = toNumber(val);

  const matchOp = critStr.match(/^(>=|<=|<>|>|<|=)(.*)$/);
  if (matchOp) {
    const op = matchOp[1];
    const rhsRaw = matchOp[2].trim();
    const rhsNum = toNumber(rhsRaw);
    if (numVal !== null && rhsNum !== null) {
      if (op === ">=") return numVal >= rhsNum;
      if (op === "<=") return numVal <= rhsNum;
      if (op === "<>") return numVal !== rhsNum;
      if (op === ">") return numVal > rhsNum;
      if (op === "<") return numVal < rhsNum;
      if (op === "=") return numVal === rhsNum;
    }
    const lhsStr = toStringVal(val).toLowerCase();
    const rhsStr = rhsRaw.toLowerCase();
    if (op === "=") return lhsStr === rhsStr;
    if (op === "<>") return lhsStr !== rhsStr;
    return false;
  }

  return toStringVal(val).toLowerCase() === critStr.toLowerCase();
}

export function evaluateCell(
  cellRef: string,
  grid: CellGrid,
  visited: Set<string> = new Set()
): EvaluatedCell {
  const key = normalizeCellRef(cellRef);
  const raw = grid[key] ?? "";

  if (typeof raw === "number") {
    return { raw, display: String(raw), value: raw, isError: false, isFormula: false };
  }

  const trimmed = String(raw).trim();
  if (!trimmed.startsWith("=")) {
    const maybeNum = trimmed !== "" && !Number.isNaN(Number(trimmed)) ? Number(trimmed) : trimmed;
    return { raw, display: trimmed, value: maybeNum, isError: false, isFormula: false };
  }

  if (visited.has(key)) {
    return { raw, display: "#REF!", value: "#REF!", isError: true, isFormula: true };
  }

  const nextVisited = new Set(visited);
  nextVisited.add(key);

  try {
    const tokens = tokenize(trimmed.slice(1));
    const parser = new FormulaParser(tokens, grid, nextVisited);
    const result = parser.parseExpression();
    const err = isExcelError(result);
    const display =
      typeof result === "boolean"
        ? result
          ? "TRUE"
          : "FALSE"
        : typeof result === "number"
        ? Number.isInteger(result)
          ? String(result)
          : String(Math.round(result * 100) / 100)
        : String(result ?? "");

    return {
      raw,
      display,
      value: (result as string | number | boolean) ?? "",
      isError: err,
      isFormula: true,
    };
  } catch {
    return { raw, display: "#ERROR!", value: "#ERROR!", isError: true, isFormula: true };
  }
}

export function formulaUsesRequiredFunctions(formula: string, requiredFunctions: string[]): boolean {
  if (!requiredFunctions || requiredFunctions.length === 0) return true;
  const upper = formula.toUpperCase();
  return requiredFunctions.every((fn) => upper.includes(fn.toUpperCase()));
}
