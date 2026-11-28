# 01 — Business process (As-Is / To-Be)

productivity-goal-tracker-web (Goal Tracker) คือกระดานเป้าหมายฝั่งเบราว์เซอร์ ผู้ใช้สร้างเป้าหมาย เพิ่ม/ติ๊ก/เปลี่ยนชื่อขั้นตอน (milestone) เก็บถาวร/คืน/ลบ พร้อม Undo 6 วินาที โดยข้อมูลอยู่ใน `localStorage` (`goal-tracker-v2`) เท่านั้น มี `/api/mcp` แบบ stateless ที่ให้เป้าหมายตัวอย่างและคำนวณความคืบหน้าจากข้อมูลที่ผู้เรียกส่งมา

Last reviewed: 2026-11-28 · commit `b1dd669`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  V["Visitor opens /"] --> LOAD["createLocalStore: read localStorage goal-tracker-v2"]
  LOAD --> PARSE{"parseGoals"}
  PARSE -->|"missing, bad JSON, not an array"| SAMPLE["sample mission (labelled Sample)"]
  PARSE -->|"array"| CLEAN["sanitizeGoals: drop malformed goals and milestones"]
  SAMPLE --> BOARD["goal cards, progress %, average over active goals"]
  CLEAN --> BOARD
  BOARD --> NEWG["add goal: Add disabled while the name is blank; first step added"]
  BOARD --> STEP["add step, tick, rename in place"]
  BOARD --> ARCH["archive; restore from the Archived list (Lists switch)"]
  BOARD --> DEL["delete goal or step: Undo toast, 6 s from the latest removal, paused while it has focus"]
  NEWG --> W["store.set builds on latest saved data"]
  STEP --> W
  ARCH --> W
  DEL --> W
  W -->|"saved"| SYNC["storage event redraws other tabs"]
  W -->|"storage blocked outright"| MEM0["kept in this tab's memory, counts as saved, no event to other tabs"]
  W -->|"write refused (full), add step or Undo"| REF["nothing changes, notice, draft or Undo kept"]
  W -->|"write refused (full), other edits"| MEM["shown in this tab only, lost on reload"]
  DEL --> UNDO["Undo pressed: restore removed goals and steps"]
  UNDO --> W
  UNDO -->|"parent goal gone in another tab"| WAIT["step stays pending in the toast until the goal is restored"]
  MCP["POST /api/mcp"] --> RPC["JSON-RPC initialize, tools/list, tools/call"]
  RPC --> T1["get_sample_goals"]
  RPC --> T2["compute_progress on goals the caller sends (sanitizeGoals)"]
  RPC -->|"bad JSON, unknown method or tool"| E["400 JSON-RPC error"]
```

Sources: `app/page.tsx`, `lib/goals.ts`, `lib/local-store.ts`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `PRODUCT.md`

ข้อเท็จจริงจากโค้ด:

- เซิร์ฟเวอร์อ่าน `localStorage` ของผู้ใช้ไม่ได้ แต่ `compute_progress` ประมวลผลเป้าหมายที่ผู้เรียกส่งมาใน request ได้; ล้าง site data แล้วข้อมูลหาย ไม่มีบัญชี ซิงก์ หรือ export
- ข้อมูลเป้าหมายไม่ออกจากเบราว์เซอร์ ยกเว้นรายงาน error ไป Sentry เมื่อมี `NEXT_PUBLIC_SENTRY_DSN` (`beforeSend` ลบ request, user, breadcrumbs, extra, ตัด query/hash ใน URL และข้อความ error, ไม่ส่ง performance transaction)
- ความคืบหน้าปัดเป็นเปอร์เซ็นต์เต็ม (199 จาก 200 ขั้นตอนอาจแสดงเต็มหลอด)
- `PRODUCT.md` §What works today ยังเขียนว่าไม่มีการเพิ่มขั้นตอน และเป้าหมายใหม่มี "First waypoint" แต่โค้ดมี `addStep` และ `addGoal` ใช้ "First step" (เอกสารล้าหลังโค้ด)
- Vercel Git link ของโปรเจกต์ `bookchaowalit-goal-tracker-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป main จึง deploy; production = `b1dd669` ส่วน main HEAD `cb61a2b` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (ไม่มี)

ไม่มี To-Be ที่เขียนไว้ `PRODUCT.md` §Known limits ระบุเฉพาะข้อจำกัดที่รับไว้ และ §What does not work ระบุสิ่งที่ไม่ทำ (due dates, reminders, export) ไม่ได้เป็นเป้าหมายที่ตั้งใจสร้าง

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | push ไป main ไม่ deploy (Vercel Git link ชี้ repo เก่า ตาม PRODUCT.md 2026-10-23) → push = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state, owner action D9; Vercel API 2026-11-28: project `bookchaowalit-goal-tracker-frontend` Git link → `bookchaowalit-website/productivity-goal-tracker-web`, production branch `main` |
| G2 | PRODUCT.md ล้าหลังโค้ด (ระบุว่าเพิ่มขั้นตอนไม่ได้ และชื่อ "First waypoint") → แก้เอกสารให้ตรงกับโค้ด | todo | claude | `PRODUCT.md` §What works today; `lib/goals.ts` `addGoal`, `app/page.tsx` `addStep` |
| G3 | ไม่มี To-Be ของกระบวนการ (due date, reminder, export) → owner กำหนด | decide | owner | `PRODUCT.md` §What does not work |

## Open questions

- ไม่มีคำถามค้างเรื่อง deploy (production ตรงกับ commit ที่ review)
