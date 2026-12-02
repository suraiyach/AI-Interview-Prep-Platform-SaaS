import type { CellGrid } from "./formula-engine";

export interface ExcelTask {
  id: string;
  targetCell: string;
  instruction: string;
  expectedValue: string | number;
  requiredFunctions: string[];
  solutionFormula: string;
  hint: string;
}

export interface ExcelPracticeTest {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  sourceRef?: string;
  description: string;
  functionsTested: string[];
  gridRows: number;
  gridCols: number;
  initialCells: CellGrid;
  tasks: ExcelTask[];
  createdAt?: string;
}

export const INITIAL_EXCEL_TESTS: ExcelPracticeTest[] = [
  {
    id: "excel-exam-1",
    title: "Excel Practice Exam 1 — Intermediate",
    level: "Intermediate",
    sourceRef: "https://excel-practice-online.com/exercises/excel_exam_1/",
    description:
      "Simulates Excel Exam 1: combine text parsing (LEFT, MID, FIND), table lookups (VLOOKUP), error handling (IFERROR), and conditional checks (IF) across an employee roster & department lookup table.",
    functionsTested: ["VLOOKUP", "IF", "IFERROR", "LEFT", "MID", "FIND"],
    gridRows: 9,
    gridCols: 8,
    initialCells: {
      A1: "Employee Code",
      B1: "Full Name",
      C1: "Sales ($)",
      D1: "Dept Code",
      E1: "Department",
      F1: "Quota Status",
      A2: "ENG-101-US",
      B2: "Alice Chen",
      C2: 82000,
      A3: "MKT-204-UK",
      B3: "Rahul Nair",
      C3: 45000,
      A4: "SLS-309-IN",
      B4: "Priya Verma",
      C4: 68000,
      A5: "FIN-412-US",
      B5: "Marcus Reed",
      C5: 51000,
      A6: "OPS-999-CA",
      B6: "Elena Vance",
      C6: 39000,
      G1: "Ref Code",
      H1: "Dept Name",
      G2: "ENG",
      H2: "Engineering",
      G3: "MKT",
      H3: "Marketing",
      G4: "SLS",
      H4: "Sales",
      G5: "FIN",
      H5: "Finance",
      A8: "Extracted ID (A2):",
    },
    tasks: [
      {
        id: "exam1-t1",
        targetCell: "D2",
        instruction: "Extract the 3-letter Department Code from A2 (ENG-101-US) using LEFT.",
        expectedValue: "ENG",
        requiredFunctions: ["LEFT"],
        solutionFormula: "=LEFT(A2, 3)",
        hint: "Use =LEFT(A2, 3) to grab the first 3 characters.",
      },
      {
        id: "exam1-t2",
        targetCell: "E2",
        instruction:
          'Lookup D2 in $G$2:$H$5 using VLOOKUP, wrapped in IFERROR returning "Other" if not found.',
        expectedValue: "Engineering",
        requiredFunctions: ["VLOOKUP", "IFERROR"],
        solutionFormula: '=IFERROR(VLOOKUP(D2, $G$2:$H$5, 2, FALSE), "Other")',
        hint: 'Try =IFERROR(VLOOKUP(D2, $G$2:$H$5, 2, FALSE), "Other")',
      },
      {
        id: "exam1-t3",
        targetCell: "D6",
        instruction: "Extract the 3-letter Department Code from A6 (OPS-999-CA) using LEFT.",
        expectedValue: "OPS",
        requiredFunctions: ["LEFT"],
        solutionFormula: "=LEFT(A6, 3)",
        hint: "Apply =LEFT(A6, 3).",
      },
      {
        id: "exam1-t4",
        targetCell: "E6",
        instruction:
          'Lookup D6 (OPS) in $G$2:$H$5 using VLOOKUP + IFERROR so missing codes display "Unassigned".',
        expectedValue: "Unassigned",
        requiredFunctions: ["VLOOKUP", "IFERROR"],
        solutionFormula: '=IFERROR(VLOOKUP(D6, $G$2:$H$5, 2, FALSE), "Unassigned")',
        hint: 'Because OPS is missing from G2:H5, IFERROR catches #N/A and returns "Unassigned".',
      },
      {
        id: "exam1-t5",
        targetCell: "F2",
        instruction:
          'In F2, check Sales in C2: return "Target Met" if C2 >= 50000, otherwise "Below Target".',
        expectedValue: "Target Met",
        requiredFunctions: ["IF"],
        solutionFormula: '=IF(C2>=50000, "Target Met", "Below Target")',
        hint: '=IF(C2>=50000, "Target Met", "Below Target")',
      },
      {
        id: "exam1-t6",
        targetCell: "B8",
        instruction:
          'Extract the numeric ID "101" from A2 (ENG-101-US) dynamically using MID and FIND.',
        expectedValue: "101",
        requiredFunctions: ["MID", "FIND"],
        solutionFormula: '=MID(A2, FIND("-", A2)+1, 3)',
        hint: 'Use FIND("-", A2)+1 for the start index inside MID(text, start, 3).',
      },
    ],
  },
  {
    id: "excel-lookups-pro",
    title: "Lookup Mastery — VLOOKUP, XLOOKUP & INDEX/MATCH",
    level: "Intermediate",
    sourceRef: "https://excel-practice-online.com/excel-practice-tests/",
    description:
      "Retrieve pricing, stock levels, and supplier tiers across relational SKU tables using classic VLOOKUP, modern XLOOKUP, and left-lookup INDEX/MATCH.",
    functionsTested: ["VLOOKUP", "XLOOKUP", "INDEX", "MATCH"],
    gridRows: 9,
    gridCols: 8,
    initialCells: {
      A1: "SKU",
      B1: "Product",
      C1: "Unit Price",
      D1: "Warehouse",
      A2: "SKU-10",
      B2: "Cloud Router",
      C2: 249,
      D2: "West",
      A3: "SKU-20",
      B3: "NVMe Array",
      C3: 890,
      D3: "East",
      A4: "SKU-30",
      B4: "Edge Switch",
      C4: 410,
      D4: "Central",
      A5: "SKU-40",
      B5: "Fiber Patch",
      C5: 45,
      D5: "West",
      F1: "Query Input",
      G1: "Result",
      F2: "SKU-30",
      F3: "NVMe Array",
      F4: "SKU-99",
      F5: "SKU-20",
    },
    tasks: [
      {
        id: "lk-t1",
        targetCell: "G2",
        instruction: "Use VLOOKUP to find the Unit Price for SKU in F2 (SKU-30) from A2:D5.",
        expectedValue: 410,
        requiredFunctions: ["VLOOKUP"],
        solutionFormula: "=VLOOKUP(F2, $A$2:$D$5, 3, FALSE)",
        hint: "Unit Price is in column 3 of A2:D5. Use FALSE for exact match.",
      },
      {
        id: "lk-t2",
        targetCell: "G3",
        instruction:
          "Perform a left-lookup using INDEX and MATCH to find the SKU (Col A) for the product in F3 (NVMe Array).",
        expectedValue: "SKU-20",
        requiredFunctions: ["INDEX", "MATCH"],
        solutionFormula: "=INDEX($A$2:$A$5, MATCH(F3, $B$2:$B$5, 0))",
        hint: "MATCH(F3, $B$2:$B$5, 0) finds row 2, then INDEX($A$2:$A$5, 2) returns SKU-20.",
      },
      {
        id: "lk-t3",
        targetCell: "G4",
        instruction:
          'Use XLOOKUP to lookup F4 (SKU-99) in A2:A5, returning C2:C5, with fallback "Missing SKU".',
        expectedValue: "Missing SKU",
        requiredFunctions: ["XLOOKUP"],
        solutionFormula: '=XLOOKUP(F4, $A$2:$A$5, $C$2:$C$5, "Missing SKU")',
        hint: 'XLOOKUP takes (lookup_value, lookup_array, return_array, [if_not_found]).',
      },
      {
        id: "lk-t4",
        targetCell: "G5",
        instruction: "Use XLOOKUP to return the Warehouse (Col D) for F5 (SKU-20).",
        expectedValue: "East",
        requiredFunctions: ["XLOOKUP"],
        solutionFormula: "=XLOOKUP(F5, $A$2:$A$5, $D$2:$D$5)",
        hint: "Lookup F5 in A2:A5 and return D2:D5.",
      },
    ],
  },
  {
    id: "excel-conditional-kpi",
    title: "Conditional Analytics — SUMIF, COUNTIF & AVERAGE",
    level: "Beginner",
    sourceRef: "https://excel-practice-online.com/excel-practice-tests/",
    description:
      "Compute regional revenue totals, deal counts, and commission qualification flags for a SaaS sales pipeline.",
    functionsTested: ["SUMIF", "COUNTIF", "AVERAGE", "IF"],
    gridRows: 9,
    gridCols: 7,
    initialCells: {
      A1: "Rep",
      B1: "Region",
      C1: "Deal ($)",
      D1: "Tier",
      A2: "Arjun",
      B2: "APAC",
      C2: 18000,
      A3: "Maya",
      B3: "EMEA",
      C3: 32000,
      A4: "Liam",
      B4: "APAC",
      C4: 26000,
      A5: "Sofia",
      B5: "NA",
      C5: 44000,
      A6: "Zara",
      B6: "EMEA",
      C6: 15000,
      E1: "Metric",
      F1: "Formula Cell",
      E2: "APAC Revenue",
      E3: "Deals >= 25k",
      E4: "Avg Deal Size",
    },
    tasks: [
      {
        id: "kpi-t1",
        targetCell: "F2",
        instruction: 'Calculate total Deal ($) for Region "APAC" using SUMIF.',
        expectedValue: 44000,
        requiredFunctions: ["SUMIF"],
        solutionFormula: '=SUMIF(B2:B6, "APAC", C2:C6)',
        hint: 'SUMIF(criteria_range, "APAC", sum_range)',
      },
      {
        id: "kpi-t2",
        targetCell: "F3",
        instruction: 'Count how many deals in C2:C6 are >= 25000 using COUNTIF.',
        expectedValue: 3,
        requiredFunctions: ["COUNTIF"],
        solutionFormula: '=COUNTIF(C2:C6, ">=25000")',
        hint: 'Pass ">=25000" as the criteria string inside COUNTIF.',
      },
      {
        id: "kpi-t3",
        targetCell: "F4",
        instruction: "Compute the Average deal size across C2:C6 using AVERAGE.",
        expectedValue: 27000,
        requiredFunctions: ["AVERAGE"],
        solutionFormula: "=AVERAGE(C2:C6)",
        hint: "Use =AVERAGE(C2:C6).",
      },
      {
        id: "kpi-t4",
        targetCell: "D4",
        instruction: 'In D4, mark Liam as "Enterprise" if C4 >= 25000, else "Mid-Market".',
        expectedValue: "Enterprise",
        requiredFunctions: ["IF"],
        solutionFormula: '=IF(C4>=25000, "Enterprise", "Mid-Market")',
        hint: '=IF(C4>=25000, "Enterprise", "Mid-Market")',
      },
    ],
  },
  {
    id: "excel-text-cleaning",
    title: "Text & Data Cleaning — TRIM, FIND, LEFT & RIGHT",
    level: "Intermediate",
    sourceRef: "https://excel-practice-online.com/excel-practice-tests/",
    description:
      "Normalize dirty CRM exports: strip extra whitespace, isolate domain names after @, and extract trailing order codes.",
    functionsTested: ["TRIM", "FIND", "MID", "LEFT", "RIGHT", "LEN"],
    gridRows: 8,
    gridCols: 6,
    initialCells: {
      A1: "Raw Entry",
      B1: "Cleaned",
      C1: "Domain / Code",
      A2: "  alex.morgan@stripe.com  ",
      A3: "ORD-2026-9941",
      A4: "priya.nair@razorpay.in",
      A5: "  data   engineering ",
    },
    tasks: [
      {
        id: "txt-t1",
        targetCell: "B2",
        instruction: "Remove leading and trailing spaces from A2 using TRIM.",
        expectedValue: "alex.morgan@stripe.com",
        requiredFunctions: ["TRIM"],
        solutionFormula: "=TRIM(A2)",
        hint: "=TRIM(A2) removes outer spaces cleanly.",
      },
      {
        id: "txt-t2",
        targetCell: "C3",
        instruction: "Extract the last 4 digits (9941) from A3 (ORD-2026-9941) using RIGHT.",
        expectedValue: "9941",
        requiredFunctions: ["RIGHT"],
        solutionFormula: "=RIGHT(A3, 4)",
        hint: "Use =RIGHT(A3, 4).",
      },
      {
        id: "txt-t3",
        targetCell: "C4",
        instruction:
          'Extract the email domain "razorpay.in" from A4 dynamically using MID, FIND, and LEN.',
        expectedValue: "razorpay.in",
        requiredFunctions: ["MID", "FIND", "LEN"],
        solutionFormula: '=MID(A4, FIND("@", A4)+1, LEN(A4))',
        hint: 'Start at FIND("@", A4)+1 and take up to LEN(A4) characters.',
      },
      {
        id: "txt-t4",
        targetCell: "B5",
        instruction: 'Normalize "  data   engineering " in A5 to single-spaced clean text using TRIM.',
        expectedValue: "data engineering",
        requiredFunctions: ["TRIM"],
        solutionFormula: "=TRIM(A5)",
        hint: "TRIM collapses extra spaces between words too.",
      },
    ],
  },
];
