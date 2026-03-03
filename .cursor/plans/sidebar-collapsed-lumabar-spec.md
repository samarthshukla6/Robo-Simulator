# Collapsed sidebar: LumaBar-style (vertical) — spec addendum

This doc specifies how the **collapsed** LHS navbar should look and behave, based on the horizontal LumaBar reference, adapted to a **vertical** bar on the left.

## Container

- **Glassmorphism**: `bg-white/20 dark:bg-black/20` (or app panel equivalent), `backdrop-blur-2xl`
- **Shape**: Rounded pill for a vertical bar — `rounded-2xl` (or `rounded-full`)
- **Border**: `border border-gray-200/50 dark:border-gray-700/50`
- **Shadow**: `shadow-xl`
- **Position**: Fixed/sticky left (e.g. `left-4` or `left-6`), vertical padding, `overflow-hidden`

## Active indicator

- **Visual**: Gradient blob (e.g. `from-blue-400 to-purple-500` or app accent) with `blur-2xl`, `rounded-full`, behind the active icon
- **Animation**: Moves **vertically** with the active section (reference uses `motion.div` with `layoutId="active-indicator"` and spring transition)
- **Dependency**: Reference uses `framer-motion`. Project does **not** have it. Options:
  - **A**: Add `framer-motion` and use `layoutId` + `animate={{ top: ... }}` for the same effect
  - **B**: CSS-only sliding pill (e.g. a div that repositions with `transition: top` or `transform: translateY()` based on active index)

## Nav items (5 sections)

- **Size**: Icon-only buttons, similar to reference — `w-14 h-14` or slightly smaller `w-12 h-12`
- **Hover**: `scale(1.2)` (e.g. `hover:scale-125`)
- **Active**: `scale(1.4)` (e.g. active state with `scale-140` or custom)
- **Wrapper**: Each item in a `group` for tooltip

## Tooltips

- **Position**: For a left-side vertical bar, show tooltip to the **right** of the bar:
  - `left-full ml-2`, `top-1/2 -translate-y-1/2` (centered next to icon)
- **Style**: `text-xs rounded-md bg-gray-500 text-white dark:bg-gray-200 dark:text-black`
- **Visibility**: `opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap`

## Expand button

- Same glass style as the bar; label or icon: ">>" or chevron (e.g. `ChevronRight`)
- Placed at top or bottom of the icon list

## Bottom section (unchanged)

- Theme toggle
- Profile avatar (logged in) or Login + Sign up (logged out)

---

When implementing, follow this spec for the collapsed state so the result matches the LumaBar look in a vertical layout.
