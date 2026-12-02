-- ============================================================================
-- InterviewPulse AI + Excel Practice Lab — Supabase PostgreSQL Schema
-- Copy and run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Question Bank (Technical, Behavioral, System Design, Excel Interview Qs)
create table if not exists public.question_bank (
  id text primary key,
  role text not null,
  difficulty text not null default 'MID',
  category text not null default 'Core Concept',
  prompt text not null,
  hints jsonb not null default '[]'::jsonb,
  expected_key_points jsonb not null default '[]'::jsonb,
  model_answer text not null default '',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Excel Practice Tests (Interactive Spreadsheet Exams & Formula Drills)
create table if not exists public.excel_practice_tests (
  id text primary key,
  title text not null,
  level text not null default 'Intermediate',
  source_ref text default 'Excel Practice Online',
  description text not null,
  functions_tested jsonb not null default '[]'::jsonb,
  grid_rows integer not null default 10,
  grid_cols integer not null default 8,
  initial_cells jsonb not null default '{}'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Excel Practice Submissions (Tracks user scores & submitted formulas)
create table if not exists public.excel_submissions (
  id uuid primary key default gen_random_uuid(),
  user_email text not null default 'anonymous',
  test_id text not null references public.excel_practice_tests(id) on delete cascade,
  score integer not null default 0,
  passed_tasks integer not null default 0,
  total_tasks integer not null default 0,
  submitted_formulas jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Interview Sessions & Evaluations
create table if not exists public.interview_sessions (
  id text primary key,
  user_email text not null default 'alex.engineer@example.com',
  role text not null,
  difficulty text not null,
  selected_language text not null default 'en-US',
  overall_score integer,
  verdict text,
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 5. Enable Row Level Security (RLS) with open read/write policies for quick SaaS prototype
-- (Tighten policies with auth.uid() when enabling Supabase Auth in production)
alter table public.question_bank enable row level security;
alter table public.excel_practice_tests enable row level security;
alter table public.excel_submissions enable row level security;
alter table public.interview_sessions enable row level security;

drop policy if exists "Public read question_bank" on public.question_bank;
create policy "Public read question_bank" on public.question_bank for select using (true);
drop policy if exists "Public insert question_bank" on public.question_bank;
create policy "Public insert question_bank" on public.question_bank for insert with check (true);
drop policy if exists "Public delete question_bank" on public.question_bank;
create policy "Public delete question_bank" on public.question_bank for delete using (true);

drop policy if exists "Public read excel_practice_tests" on public.excel_practice_tests;
create policy "Public read excel_practice_tests" on public.excel_practice_tests for select using (true);
drop policy if exists "Public insert excel_practice_tests" on public.excel_practice_tests;
create policy "Public insert excel_practice_tests" on public.excel_practice_tests for insert with check (true);
drop policy if exists "Public update excel_practice_tests" on public.excel_practice_tests;
create policy "Public update excel_practice_tests" on public.excel_practice_tests for update using (true);
drop policy if exists "Public delete excel_practice_tests" on public.excel_practice_tests;
create policy "Public delete excel_practice_tests" on public.excel_practice_tests for delete using (true);

drop policy if exists "Public all excel_submissions" on public.excel_submissions;
create policy "Public all excel_submissions" on public.excel_submissions for all using (true) with check (true);

drop policy if exists "Public all interview_sessions" on public.interview_sessions;
create policy "Public all interview_sessions" on public.interview_sessions for all using (true) with check (true);

-- 6. Seed Starter Excel Exam 1 (Intermediate: VLOOKUP, IF, IFERROR, LEFT, MID, FIND)
insert into public.excel_practice_tests (id, title, level, source_ref, description, functions_tested, grid_rows, grid_cols, initial_cells, tasks)
values (
  'excel-exam-1',
  'Excel Practice Exam 1 — Intermediate',
  'Intermediate',
  'https://excel-practice-online.com/exercises/excel_exam_1/',
  'Master text extraction (LEFT, MID, FIND), dynamic lookup (VLOOKUP), error shielding (IFERROR), and conditional logic (IF) on an employee roster & department rate sheet.',
  '["VLOOKUP", "IF", "IFERROR", "LEFT", "MID", "FIND"]'::jsonb,
  9,
  8,
  '{
    "A1": "Employee Code", "B1": "Full Name", "C1": "Sales ($)", "D1": "Dept Code", "E1": "Department", "F1": "Status",
    "A2": "ENG-101-US", "B2": "Alice Chen", "C2": 82000,
    "A3": "MKT-204-UK", "B3": "Rahul Nair", "C3": 45000,
    "A4": "SLS-309-IN", "B4": "Priya Verma", "C4": 68000,
    "A5": "FIN-412-US", "B5": "Marcus Reed", "C5": 51000,
    "A6": "OPS-999-CA", "B6": "Elena Vance", "C6": 39000,
    "G1": "Ref Code", "H1": "Dept Name",
    "G2": "ENG", "H2": "Engineering",
    "G3": "MKT", "H3": "Marketing",
    "G4": "SLS", "H4": "Sales",
    "G5": "FIN", "H5": "Finance"
  }'::jsonb,
  '[
    {
      "id": "t1",
      "targetCell": "D2",
      "instruction": "Extract the 3-letter Department Code from A2 using LEFT (e.g., ENG).",
      "expectedValue": "ENG",
      "requiredFunctions": ["LEFT"],
      "solutionFormula": "=LEFT(A2, 3)",
      "hint": "Use =LEFT(cell, num_chars) to grab the first 3 characters from A2."
    },
    {
      "id": "t2",
      "targetCell": "E2",
      "instruction": "Lookup the Department Name for D2 using VLOOKUP against the reference table G2:H5. Wrap with IFERROR returning \"Other\" if missing.",
      "expectedValue": "Engineering",
      "requiredFunctions": ["VLOOKUP", "IFERROR"],
      "solutionFormula": "=IFERROR(VLOOKUP(D2, $G$2:$H$5, 2, FALSE), \"Other\")",
      "hint": "Syntax: =IFERROR(VLOOKUP(lookup_val, $G$2:$H$5, 2, FALSE), \"Other\")"
    },
    {
      "id": "t3",
      "targetCell": "D6",
      "instruction": "Extract the 3-letter Department Code from A6 (OPS-999-CA) using LEFT.",
      "expectedValue": "OPS",
      "requiredFunctions": ["LEFT"],
      "solutionFormula": "=LEFT(A6, 3)",
      "hint": "Apply =LEFT(A6, 3)."
    },
    {
      "id": "t4",
      "targetCell": "E6",
      "instruction": "Lookup D6 (OPS) in $G$2:$H$5 using VLOOKUP + IFERROR so missing codes return \"Unassigned\" instead of #N/A.",
      "expectedValue": "Unassigned",
      "requiredFunctions": ["VLOOKUP", "IFERROR"],
      "solutionFormula": "=IFERROR(VLOOKUP(D6, $G$2:$H$5, 2, FALSE), \"Unassigned\")",
      "hint": "OPS is not in G2:H5, so IFERROR catches #N/A and outputs \"Unassigned\"."
    },
    {
      "id": "t5",
      "targetCell": "F2",
      "instruction": "Write an IF formula in F2: if Sales in C2 >= 50000 return \"Target Met\", otherwise \"Below Target\".",
      "expectedValue": "Target Met",
      "requiredFunctions": ["IF"],
      "solutionFormula": "=IF(C2>=50000, \"Target Met\", \"Below Target\")",
      "hint": "=IF(C2>=50000, \"Target Met\", \"Below Target\")"
    },
    {
      "id": "t6",
      "targetCell": "B8",
      "instruction": "Extract the 3-digit numeric ID (101) from A2 (ENG-101-US) dynamically using MID and FIND.",
      "expectedValue": "101",
      "requiredFunctions": ["MID", "FIND"],
      "solutionFormula": "=MID(A2, FIND(\"-\", A2)+1, 3)",
      "hint": "Find the position of the first \"-\" with FIND(\"-\", A2), add 1 to start at \"101\", and take 3 characters with MID."
    }
  ]'::jsonb
)
on conflict (id) do nothing;

-- 7. ELARA Companion Long-Term Memory Table
create table if not exists public.elara_memories (
  id text primary key,
  user_email text not null default 'alex.engineer@example.com',
  fact text not null,
  category text not null default 'preference',
  created_at timestamptz not null default now()
);

alter table public.elara_memories enable row level security;
drop policy if exists "Public all elara_memories" on public.elara_memories;
create policy "Public all elara_memories" on public.elara_memories for all using (true) with check (true);
