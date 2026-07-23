# Task: Update Join/Leave Button Styling (Orange = Search Button)

## Steps

- [x] Step 0: Read all relevant files (Communities.jsx, Activities.jsx, CommunityCard.jsx, BrandButton.jsx, tailwind.config.js)
- [x] Step 1: Get plan approved by user
- [x] Step 2: Edit **Communities.jsx** — Featured cards Join/Leave button ✅
  - Changed `duration-200` → `duration-300`
  - Changed `text-brand-white` → `text-white`
  - Added `shadow-lg`
  - Removed `hover:shadow-lg hover:shadow-brand-primary/25`
  - Changed `hover:bg-brand-primary/90` → `hover:bg-[#B75D20]`
- [x] Step 3: Edit **Activities.jsx** — Card-level Join/Leave button ✅
  - Changed "Leave" (joined) from red → orange (matches Search button)
  - Changed both Join and Leave to use same: `bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]`
  - Changed `duration-200` → `duration-300`
- [x] Step 4: Edit **Activities.jsx** — Detail modal Join/Leave button ✅
  - Changed "Leave" (joined) from red → orange (matches Search button)
  - Changed both Join and Leave to use same: `bg-brand-primary text-white shadow-lg hover:bg-[#B75D20]`
  - Changed `transition` → `transition-all duration-300`
- [x] Step 5: Edit **CommunityCard.jsx** — Join/Leave button ✅
  - Changed `text-brand-white` → `text-white`
  - Added `shadow-lg`
  - Changed `hover:bg-brand-primary/90` → `hover:bg-[#B75D20]`
  - Changed `transition` → `transition-all duration-300`
- [x] Step 6: Build/run to verify no errors ✅ (vite build completed successfully in 3.17s, no errors)

