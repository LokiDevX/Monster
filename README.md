# Monster Energy: Scroll Animation Experience

A high-performance, cinematic scroll-driven animation website built with React, TypeScript, and Vite. This project delivers a premium visual experience through frame-by-frame canvas rendering, mapping scroll progress to an immersive animation sequence.

![Project Preview](public/preview.png) *(Note: Placeholder for preview image)*

## 🚀 Features

- **High-Performance Canvas Rendering**: Utilizing the HTML5 Canvas API for buttery-smooth 60FPS frame animations.
- **Scroll-Driven Logic**: Seamless mapping of scroll position to 590+ high-quality animation frames.
- **Preloading System**: Custom image loader with a visual progress bar to ensure a smooth transition from loading to experience.
- **Cinematic Post-Processing**: Integrated grain, vignette, color grading, and dark overlays for a professional filmic look.
- **Responsive Typography**: Floating text components that trigger based on scroll depth to tell a compelling brand story.
- **Optimized Performance**: Efficient memory management and image caching to prevent UI jank during rapid scrolling.

## 🛠️ Tech Stack

- **Framework**: [React 18](https://reactjs.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Vanilla CSS (Custom properties & modern layout techniques)
- **Animation**: requestAnimationFrame & Scroll-based LERPing

## 📦 Getting Started

### Prerequisites

- Node.js (v16.0.0 or higher)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/LokiDevX/Monster.git
   cd Monster
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 🎨 Design Aesthetic

The project follows a "Fuel the Chaos" theme, inspired by the Monster Energy brand identity. It features:
- Deep black backgrounds with neon green accents.
- Brutalist-inspired background typography.
- Glassmorphism effects on floating UI elements.
- Cinematic grain and texture overlays.

## 📂 Project Structure

```text
├── src/
│   ├── components/       # UI Components (CanvasPlayer, FloatingText, etc.)
│   ├── hooks/            # Custom React hooks (useImageLoader, etc.)
│   ├── styles.css        # Main stylesheet with design system
│   ├── App.tsx           # Application entry point & layout
│   └── main.tsx          # React DOM mounting
├── public/               # Static assets (images, frames)
└── index.html            # Main HTML entry
```

## 🤝 Contributing

Contributions are welcome! If you'd like to improve the animation performance, add new sections, or fix bugs, feel free to open a PR.

## 📄 License

This project is licensed under the MIT License.

---
*Created with ⚡ by [Lokii.dev](https://github.com/LokiDevX)*
