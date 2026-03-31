# ⌨️ Keyboard Portfolio — Creative Legend

A premium mechanical keyboard-themed developer portfolio built with **React**, **Tailwind CSS**, and **Framer Motion** — all in a single component file.

![Keyboard Portfolio Preview](https://via.placeholder.com/1200x600/0d0d0d/00ff88?text=⌨️+Keyboard+Portfolio)

---

## ✨ Features

### 🎹 Hero Stage
- Full interactive QWERTY keyboard rendered on a PCB board background
- 3D keycaps with depth shadows and RGB rainbow wave animation (left → right)
- Typewriter hero title with mechanical typing sounds
- Scroll-triggered sticky mini nav bar with Framer Motion layout animation

### 🌈 RGB Rainbow Effects
- Continuous hue-cycling glow on every key with column-offset delay wave
- RGB ripple ring spreads from every nav key click
- RGB shimmer progress bars in the Gaming section

### 🔊 AudioContext Interactions
- Mechanical click sound on every nav key press (Web Audio API — no mp3 files)
- Soft typing sound on all typewriter text animations

### 📄 Portfolio Sections

| Key | Section | Highlights |
|-----|---------|-----------|
| `ESC` | Hero | Full keyboard stage, typewriter title |
| `F1` | About | Monitor mockup, animated stat counters, typewriter bio |
| `F2` | Skills | 15 skills as keycap cards with mastery bars, hover lift effect |
| `F3` | Projects | Terminal window, 4 projects with stack tags + difficulty badges |
| `F4` | Experience | Firmware changelog timeline (v1.0 → v3.2) |
| `F5` | Songs | Horizontal-scroll artisan keycap collector cards |
| `F6` | Poems | Letter-by-letter typewriter poems on scroll entry |
| `F7` | Gaming | RPG macro dashboard, XP bars, achievement badges |
| `↵` | Contact | Keyboard config UI, giant glowing ENTER submit key |

### 📜 Scroll Animations
- Full-width `ScrollReveal` dividers between every section
- `scale(0.82 → 1.0)` + `opacity(0.15 → 1.0)` on scroll entry via `useScroll` + `useTransform`

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **React 18** | Component architecture |
| **Framer Motion** | Animations, scroll transforms, spring physics |
| **Tailwind CSS** | Utility-first layout |
| **Vite** | Build tool & dev server |
| **Web Audio API** | Mechanical click sounds (no assets needed) |

---

## 🎨 Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| PCB Black | `#0d0d0d` | Background |
| Keycap Base | `#2a2a2e` | Key face |
| Keycap Top | `#3a3a40` | Key highlight |
| Board Frame | `#1a1a1f` | Keyboard housing |
| Text | `#f0f0f0` | Key labels |
| Accent | `#00ff88` | Hero glow, About |

**RGB Wave:** `#ff1e3c` → `#ff8c00` → `#e6e600` → `#00ff50` → `#008cff` → `#7800ff` → loop

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```
keyboard-portfolio/
├── index.html              # Vite entry point
├── vite.config.js          # Vite config
├── tailwind.config.js      # Tailwind config
├── postcss.config.js       # PostCSS config
├── package.json
└── src/
    ├── main.jsx            # React root mount
    ├── index.css           # Tailwind base imports
    └── App.jsx             # Entire portfolio (~600 lines)
        ├── GlobalCSS       # CSS animations injected via <style>
        ├── Keycap          # 3D keycap with RGB glow + ripple + press
        ├── FullKeyboard    # QWERTY layout, responsive scale
        ├── MiniNavBar      # Sticky nav on scroll
        ├── ScrollReveal    # Scroll-triggered image reveal
        ├── HeroSection
        ├── AboutSection
        ├── SkillsSection
        ├── ProjectsSection
        ├── ExperienceSection
        ├── SongsSection
        ├── PoemsSection
        ├── GamingSection
        └── ContactSection
```

---

## 🎯 Customisation

All content is defined as plain JS arrays/objects at the top of each section component — no external CMS needed:

```js
// Projects — edit in ProjectsSection
const PROJECTS = [{ name, desc, stack, diff, gh, live }, ...]

// Skills — edit in SkillsSection
const SKILL_ROWS = [[{ name, level, color }, ...], ...]

// Experience — edit in ExperienceSection
const EXPERIENCE = [{ version, company, role, period, patches }, ...]

// Songs — edit in SongsSection
const SONGS = [{ title, mood, color, emoji }, ...]
```

---

## 📝 License

MIT — use it, fork it, remap it.

---

<p align="center">
  <strong>Built with ⌨️ and React</strong><br/>
  <em>"Every key is a skill. Every keystroke is a story."</em>
</p>
