# JSON Compare (Next.js Version)

Modern JSON comparison tool built with Next.js, Framer Motion, and Monaco Editor.

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose (Recommended if Node.js is not installed locally)
- OR Node.js 18+

### Running with Docker (Recommended)
If you don't have Node.js installed, you can use the provided Docker configuration.

1.  **Start Docker Desktop** on your machine.
2.  Run the following command in the project root:
    ```bash
    docker-compose up --build
    ```
3.  Open [http://localhost:3000](http://localhost:3000) in your browser.

### Local Development
If you have Node.js installed:

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

## ☁️ Deployment

### Vercel
This project is fully compatible with Vercel. 
1. Push your changes to GitHub (Current version is already pushed to `main`).
2. Link the repository in the Vercel dashboard.
3. Vercel will automatically detect Next.js and deploy the site.

## 🛠️ Tech Stack
- **Framework**: [Next.js](https://nextjs.org) (App Router)
- **Styling**: Tailwind CSS
- **Editor**: Monaco Editor (@monaco-editor/react)
- **Animations**: Framer Motion
- **Containerization**: Docker
