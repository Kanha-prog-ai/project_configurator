
# Product Configurator

This project is a web-based product configurator that allows users to customize a product according to their preferences. I built it using React and TypeScript, with the aim of making product customization simple and interactive.

Users can add their own text, upload images, change colors, and customize different parts of a product. The changes can also be viewed through a 3D preview.

## Features

- Customize different product sections independently.
- Add text and change its font, size, and color.
- Upload images and use them in product designs.
- Change product colors.
- Adjust the position and rotation of design elements.
- Preview the customized product in 3D.
- Manage design layers.
- Calculate product pricing based on customizations.

## Technologies Used

- React.js
- TypeScript
- Vite
- Three.js
- React Three Fiber
- React Three Drei
- Zustand
- HTML5 Canvas
- CSS

## Getting Started

Follow these steps to run the project on your computer.

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd configurator
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run the project

```bash
npm run dev
```

Open the local URL shown in your terminal, usually:

`http://localhost:5173/`

## Build

To create the production build, run:

```bash
npm run build
```

## Project Structure

```text
src/
├── core/
│   ├── products/
│   ├── config.ts
│   ├── store.ts
│   └── types.ts
├── editor2d/
├── preview3d/
├── render/
├── services/
│   ├── assets/
│   ├── pdf/
│   ├── pricing/
│   └── shopify/
├── shared/
├── ui/
└── App.tsx
```

## About the Project

I developed this project as part of a technical assessment to explore how 2D editing and 3D product visualization can work together in a single application.

The main focus was on learning React, TypeScript, state management, canvas rendering, and 3D visualization.

## Author

**Kanha Dhangar**

GitHub: https://github.com/Kanha-prog-ai
