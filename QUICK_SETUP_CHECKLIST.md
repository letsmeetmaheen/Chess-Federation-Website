# ✅ QUICK SETUP CHECKLIST - Chess Federation Supabase Integration

**Estimated time: 15 minutes**

---

## BEFORE YOU START

- [ ] You have Supabase account (or create one at supabase.com)
- [ ] You have your Supabase Project created
- [ ] You know your Supabase URL and API key location

---

## STEP 1: CREATE .env.local (2 min)

**Location**: Project root (same folder as `package.json`)

**File name**: `.env.local` (exactly this - no spaces)

**Content**:
```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-KEY-HERE
```

**Where to find values**:
1. Go to Supabase Dashboard
2. Click your project
3. Settings → API
4. Copy "Project URL" (for VITE_SUPABASE_URL)
5. Copy "anon public" key (for VITE_SUPABASE_ANON_KEY)

**Checkpoints**:
- [ ] File created at project root
- [ ] Filename is exactly `.env.local`
- [ ] Contains VITE_SUPABASE_URL
- [ ] Contains VITE_SUPABASE_ANON_KEY
- [ ] Values are from YOUR Supabase project

---

## STEP 2: IMPORT SQL SCHEMA (5 min)

**In Supabase Dashboard**:
1. [ ] Click your project
2. [ ] Left sidebar → SQL Editor
3. [ ] Click "New Query" button
4. [ ] In your project, open file: `supabase/schema.sql`
5. [ ] Copy ALL content (Ctrl+A, Ctrl+C)
6. [ ] Back in Supabase, Paste content (Ctrl+V)
7. [ ] Click "Run" button (▶️)
8. [ ] Wait for message: "Success" ✅

**Verify in Supabase**:
- [ ] Go to Table Editor (left sidebar)
- [ ] You should see these 9 tables:
  - [ ] `events`
  - [ ] `registrations`
  - [ ] `announcements`
  - [ ] `news`
  - [ ] `notices`
  - [ ] `committee_members`
  - [ ] `players`
  - [ ] `gallery`
  - [ ] `settings`

---

## STEP 3: REPLACE DATACONTEXT (3 min)

**Method A: Copy-Paste (Easiest)**

In your project:
1. [ ] Open file: `DATACONTEXT_COMPLETE.tsx`
2. [ ] Select All (Ctrl+A)
3. [ ] Copy (Ctrl+C)
4. [ ] Open file: `src/app/contexts/DataContext.tsx`
5. [ ] Select All (Ctrl+A)
6. [ ] Delete (Delete key)
7. [ ] Paste (Ctrl+V)
8. [ ] Save (Ctrl+S)

**Method B: Manual Replacement**

1. [ ] Open: `SUPABASE_INTEGRATION_GUIDE.md`
2. [ ] Find section: "Part 2: Complete DataContext.tsx"
3. [ ] Copy the entire code block
4. [ ] Follow steps 4-8 from Method A above

**Verify**:
- [ ] File `src/app/contexts/DataContext.tsx` contains new code
- [ ] File size is much larger than before (400+ lines)
- [ ] No syntax errors (should compile)

---

## STEP 4: RESTART DEV SERVER (2 min)

**In your terminal**:
1. [ ] Stop current server (Ctrl+C)
2. [ ] Start again: `npm run dev`
3. [ ] Wait for: "VITE ⚡ ready in XXX ms"
4. [ ] Open browser: `http://localhost:5174`

**Verify**:
- [ ] Page loads without errors
- [ ] No white/blank screen
- [ ] Page displays normally

---

## STEP 5: TEST YOUR INTEGRATION (3 min)

**Open Browser Console** (F12 key, then Console tab)

**Test 1: Data Loading**
```javascript
useData().events
```
Expected: Should show array (even if empty)
- [ ] Returns array
- [ ] Shows actual events from Supabase (or empty array)

**Test 2: Check Status**
```javascript
useData().loading
```
Expected: `false`
- [ ] Shows `false` (loading complete)

**Test 3: Create New Event**
```javascript
const { addEvent } = useData();
await addEvent({
  title: 'Test Chess Tournament',
  date: '2026-12-25',
  location: 'Dinajpur',
  category: 'Rapid'
});
```
Expected: New event appears instantly
- [ ] Command runs without error
- [ ] Event appears in event list
- [ ] UI updates immediately

**Test 4: Check for Errors**
Look at Console tab
- [ ] No red error messages
- [ ] No "Cannot read property" errors
- [ ] No "undefined" errors

---

## TROUBLESHOOTING QUICK FIXES

### Problem: Blank white screen

**Quick fix**:
1. [ ] Check browser console (F12)
2. [ ] Look for red error messages
3. [ ] If error mentions `.env`, restart server (`npm run dev`)
4. [ ] If error mentions Supabase, verify `.env.local` values

### Problem: "Cannot read property of undefined"

**Quick fix**:
1. [ ] This shouldn't happen with new DataContext
2. [ ] Verify you copied `DATACONTEXT_COMPLETE.tsx` completely
3. [ ] Check `src/app/contexts/DataContext.tsx` has 400+ lines

### Problem: "RLS policy denied" error

**Quick fix**:
1. [ ] Go to Supabase Dashboard → Table Editor
2. [ ] Click on any table (e.g., `events`)
3. [ ] Look for "RLS" tab
4. [ ] Should see multiple policy entries
5. [ ] If empty, re-run schema.sql

### Problem: Tables don't appear in Supabase

**Quick fix**:
1. [ ] Go to Supabase → SQL Editor
2. [ ] Run this query:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```
3. [ ] Should return 9 table names
4. [ ] If none, re-run entire `schema.sql` script

---

## FINAL VERIFICATION

Before declaring success:

- [ ] Dev server running (`npm run dev`)
- [ ] Page loads at http://localhost:5174
- [ ] Browser console has NO red errors
- [ ] `useData().events` returns array (not undefined)
- [ ] New event creation works (test in console)
- [ ] Page loads in under 3 seconds
- [ ] Tested offline (page doesn't crash)

✅ **If all items checked → You're done!**

---

## WHAT'S NOW WORKING

✅ Database connected
✅ All tables created
✅ React context ready
✅ Components can read/write data
✅ Admin features ready
✅ Public site ready
✅ Error handling active
✅ Type safety enabled

---

## FILES YOU SHOULD KNOW ABOUT

| Filename | What It Does | Need to Touch? |
|----------|-------------|---|
| `.env.local` | Supabase credentials | ✅ CREATE |
| `src/app/contexts/DataContext.tsx` | Data management | ✅ REPLACE |
| `supabase/schema.sql` | Database tables | ✅ RUN (once) |
| `DATACONTEXT_COMPLETE.tsx` | Source for DataContext | ✅ COPY FROM |

---

## QUICK REFERENCE

### Supabase Dashboard Path
```
Dashboard → Select Project → Settings → API
```
(This is where you get credentials)

### Supabase SQL Editor Path
```
Dashboard → Select Project → SQL Editor → New Query
```
(This is where you run schema.sql)

### Dev Server Command
```bash
npm run dev
```

### Browser Console
```
Press F12 → Click "Console" tab
```

---

## SUCCESS! 🎉

When you see:
- ✅ Page loads normally
- ✅ No console errors
- ✅ `useData()` returns data
- ✅ Can create new events

**Your Chess Federation Website has a complete Supabase backend!**

---

## NEXT: Read These (in order)

1. `COMPLETE_SETUP_INSTRUCTIONS.md` - More detailed guide
2. `IMPLEMENTATION_QUICK_START.md` - For reference
3. `SUPABASE_INTEGRATION_GUIDE.md` - For deep understanding

---

## EMERGENCY: STILL STUCK?

1. [ ] Paste error message from console
2. [ ] Check `IMPLEMENTATION_QUICK_START.md` → Part 6 (Troubleshooting)
3. [ ] Verify all files listed in "FILES YOU SHOULD KNOW ABOUT" exist
4. [ ] Restart dev server: `npm run dev`
5. [ ] Clear browser cache: Ctrl+Shift+Delete

---

**Total Time Elapsed: _____ minutes**

**Great work! You're live with Supabase!** 🚀
