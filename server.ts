import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { exec } from "child_process";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Serve the vanilla app static sandbox under '/sandbox'
  app.use('/sandbox', express.static(path.join(process.cwd(), 'frontend-testing/src')));

  // API Route: Run Jest tests on the server and return stdout/stderr + JSON coverage summary
  app.post("/api/run-tests", (req, res) => {
    // Run npx jest with coverage
    exec("npx jest --config=jest.config.cjs --coverage", (error, stdout, stderr) => {
      // Jest outputs test results to stderr and summary coverage to stdout/stderr.
      // We join them so we get a complete command line logging experience.
      const output = stdout + "\n" + stderr;
      
      // Attempt to retrieve the parsed coverage report
      let coverageSummary = null;
      try {
        const summaryPath = path.join(process.cwd(), "coverage", "coverage-summary.json");
        if (fs.existsSync(summaryPath)) {
          const raw = fs.readFileSync(summaryPath, "utf-8");
          coverageSummary = JSON.parse(raw);
        }
      } catch (err) {
        console.error("Error reading coverage summary:", err);
      }

      res.json({
        success: !error || error.code === 0,
        output: output,
        coverage: coverageSummary
      });
    });
  });

  // API Route: Get the latest coverage summary from the disk
  app.get("/api/coverage-summary", (req, res) => {
    try {
      const summaryPath = path.join(process.cwd(), "coverage", "coverage-summary.json");
      if (fs.existsSync(summaryPath)) {
        const raw = fs.readFileSync(summaryPath, "utf-8");
        return res.json(JSON.parse(raw));
      }
      return res.status(404).json({ error: "Coverage report not found. Run tests first!" });
    } catch (err) {
      return res.status(500).json({ error: "Failed to read coverage summary" });
    }
  });

  // API Route: Get files list and content for the visual code viewer
  app.get("/api/files", (req, res) => {
    const fileList = [
      { path: "frontend-testing/src/taskManager.js", label: "taskManager.js", type: "source" },
      { path: "frontend-testing/src/validation.js", label: "validation.js", type: "source" },
      { path: "frontend-testing/src/storage.js", label: "storage.js", type: "source" },
      { path: "frontend-testing/src/utils.js", label: "utils.js", type: "source" },
      { path: "frontend-testing/tests/taskManager.test.js", label: "taskManager.test.js", type: "test" },
      { path: "frontend-testing/tests/validation.test.js", label: "validation.test.js", type: "test" },
      { path: "frontend-testing/tests/storage.test.js", label: "storage.test.js", type: "test" },
      { path: "frontend-testing/tests/utils.test.js", label: "utils.test.js", type: "test" },
      { path: "frontend-testing/package.json", label: "package.json", type: "config" },
      { path: "frontend-testing/jest.config.js", label: "jest.config.js", type: "config" },
      { path: "frontend-testing/babel.config.js", label: "babel.config.js", type: "config" },
      { path: "frontend-testing/README.md", label: "README.md", type: "docs" }
    ];

    try {
      const result = fileList.map(item => {
        const fullPath = path.join(process.cwd(), item.path);
        let content = "";
        if (fs.existsSync(fullPath)) {
          content = fs.readFileSync(fullPath, "utf-8");
        }
        return {
          ...item,
          content
        };
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Failed to load files list" });
    }
  });

  // Vite development middleware vs production bundle server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
