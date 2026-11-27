# 🤖 Playwright AI Web UI Test Automation Framework

A production-grade, end-to-end test automation framework built with **Playwright** and **TypeScript** specifically designed to test **AI-powered search & reasoning interfaces** (LLM assistants, RAG applications, and generative streaming UIs).

This repository includes both:
1. **`app/`**: A self-contained, zero-dependency Mock AI Web Application simulating real-time Server-Sent Events (SSE) token streaming, reasoning traces, citations, and error states.
2. **`automation/`**: A robust Playwright test suite using the Page Object Model (POM), component abstractions, network mocking, and performance telemetry assertions.

---

## 📑 Table of Contents
- [Architecture & Folder Structure](#-architecture--folder-structure)
- [Unique AI UI Testing Challenges Solved](#-unique-ai-ui-testing-challenges-solved)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Running the Mock AI Web Application](#-running-the-mock-ai-web-application)
- [Running the Automation Tests](#-running-the-automation-tests)
- [Test Suite Breakdown](#-test-suite-breakdown)
- [Framework Design Patterns](#-framework-design-patterns)

---

## 🏛 Architecture & Folder Structure

```
playwright_ai_test_automation/
├── app/                                # Self-Contained Mock AI Web Application
│   ├── server.js                       # Native Node.js HTTP server (zero extra npm deps)
│   ├── mockData.js                     # Pre-canned AI reasoning, streaming tokens & citations
│   └── public/
│       ├── index.html                  # Accessible UI with dedicated data-testid attributes
│       ├── style.css                   # Modern dark UI theme with glassmorphic cards
│       └── app.js                      # SSE client, markdown parser, code copy & metrics
│
├── automation/                         # Playwright Automation Framework
│   ├── pages/                          # Page Object Model (POM)
│   │   ├── BasePage.ts                 # Base page with navigation & clipboard helpers
│   │   └── AiSearchPage.ts             # Orchestrates input, stream, citations, and code
│   ├── components/                     # Reusable Component Objects
│   │   ├── QueryInput.ts               # Input textarea, send, stop, clear, and preset buttons
│   │   ├── ResponseStream.ts           # Streaming container, reasoning trace, loaders
│   │   ├── CitationsPanel.ts           # Inline citation pills [1], source cards & modal
│   │   └── CodeBlock.ts                # Code syntax blocks, language tags & copy button
│   ├── fixtures/
│   │   ├── testData.ts                 # Test queries, expected tokens, and SLAs
│   │   └── mockNetworkFixtures.ts      # page.route mocks (429 rate limit, 500 GPU error)
│   ├── utils/
│   │   ├── aiAssertions.ts             # Custom assertions (streaming completed, citation mapped)
│   │   └── performanceMetrics.ts       # Parses TTFT (Time To First Token) in ms
│   ├── tests/
│   │   ├── 01_streaming_and_stop.spec.ts    # Token stream, reasoning traces, Stop generation
│   │   ├── 02_citations_and_sources.spec.ts # Citation badges, tooltips & source preview modal
│   │   ├── 03_code_generation_copy.spec.ts  # Code syntax block & clipboard verification
│   │   ├── 04_error_and_resilience.spec.ts  # 429 Rate Limit recovery & 500 error mocks
│   │   └── 05_performance_ttft.spec.ts      # Time To First Token (TTFT < 1500ms) SLA benchmark
│   ├── playwright.config.ts            # Configured with auto-boot webServer, reporting & video
│   ├── tsconfig.json                   # TypeScript compiler configuration
│   └── package.json                    # Framework dependencies
│
├── package.json                        # Root package.json with unified execution scripts
├── .gitignore
└── README.md
```

---

## 💡 Unique AI UI Testing Challenges Solved

Testing generative AI applications presents challenges that traditional web test suites don't encounter:

| Challenge | Why It Fails in Traditional Frameworks | How This Framework Solves It |
|---|---|---|
| **Non-Deterministic Text** | Hardcoded text equality checks (`toBe('...')`) fail due to LLM variability. | Uses semantic keyword checks, markdown structural matchers, and structural assertions. |
| **Streaming Responses (SSE)** | Dynamic DOM updates cause race conditions and flaky selectors. | Monitors the streaming lifecycle (`waitForStreamToStart`, `waitForStreamToFinish`) via stateful button and loader transitions. |
| **User Abort / Cancellation** | Clicking "Stop" requires graceful stream termination without leaving inputs disabled. | Dedicated test verifies immediate abort, stream halt indicator, and re-enabled input state. |
| **Citations & Sources** | Floating citation pills `[1]` must reliably map to sources. | Component objects locate dynamic citation chips and verify modal preview contents. |
| **Clipboard Copying in Headless Mode** | Modern browsers restrict clipboard access in automation. | Grants browser permissions (`clipboard-read`, `clipboard-write`) and verifies copied output. |
| **Latency / Performance SLA** | AI inference is latency-sensitive; users churn on slow initial response. | Extracts and asserts **Time To First Token (TTFT)** against target SLA thresholds (< 1500ms). |

---

## 📦 Prerequisites

* **Node.js**: v14.x or higher (tested on Node 14, 18, and 20+)
* **npm**: v6.x or higher
* **OS**: macOS, Linux, or Windows

---

## ⚡ Quick Start

Clone the repository and install test dependencies in one command:

```bash
# 1. Navigate to the project directory
cd playwright_ai_test_automation

# 2. Install Playwright test dependencies
npm run install:all
```

---

## 🖥 Running the Mock AI Web Application

You can run the web app standalone to manually interact with it:

```bash
npm run app:start
```

Open your browser at **[http://localhost:3000](http://localhost:3000)**.

### Features in the Web App:
* **Interactive Query Presets**:
  * 🔬 **Quantum & Citations**: Demonstrates reasoning steps, streaming tokens, table formatting, and `[1]`, `[2]`, `[3]` citation cards.
  * 💻 **Python Code Gen**: Streams Python code with language badges and a working "Copy Code" button.
  * 🛑 **Long Stream**: Continuous stream ideal for testing the **"Stop Generation"** abort button.
  * ⚠️ **429 Rate Limit**: Simulates HTTP 429 rate limit error banner with a "Retry Query" button.
* **Live Telemetry Pills**: Displays real-time **TTFT** (Time To First Token in ms) and **Speed** (tokens/sec).

---

## 🧪 Running the Automation Tests

> **Note:** You do **not** need to manually start the web server before running tests! `playwright.config.ts` includes a built-in `webServer` hook that automatically starts the app on port 3000 and tears it down when finished.

### Run All Tests (Headless)
```bash
npm test
```

### Run Tests in Headed Mode (Watch Browser Execution)
```bash
npm run test:headed
```

### Run Tests in Interactive Playwright UI Mode
Playwright's UI mode provides time-travel debugging, DOM inspection, and watch mode:
```bash
npm run test:ui
```

### View Interactive HTML Test Report
```bash
npm run test:report
```

---

## 🎯 Test Suite Breakdown

| Test File | Scenarios Covered | Assertion Highlights |
|---|---|---|
| `01_streaming_and_stop.spec.ts` | • Initial empty UI & model badge<br>• Streaming tokens & reasoning trace<br>• Abort generation mid-stream | Verifies stop button halts SSE stream, restores input, and appends `[Generation stopped by user]`. |
| `02_citations_and_sources.spec.ts` | • Citation pill rendering `[1]`, `[2]`<br>• Mapping pills to source cards<br>• Modal preview open/close | Verifies citation chip click opens modal with correct domain, snippet, and external link. |
| `03_code_generation_copy.spec.ts` | • Python syntax code block<br>• Copy Code button feedback<br>• Clipboard verification | Reads `navigator.clipboard` directly to verify identical code copy. |
| `04_error_and_resilience.spec.ts` | • 429 Rate Limit error banner<br>• Retry button recovery<br>• 500 GPU memory error via `page.route` | Demonstrates network interception to validate client error boundaries without touching backend. |
| `05_performance_ttft.spec.ts` | • Time To First Token (TTFT)<br>• Token streaming speed (t/s) | Validates that TTFT is recorded and strictly adheres to latency SLA (< 1500ms). |

---

## 🏗 Framework Design Patterns

### 1. Component Object Model (COM)
Instead of giant monolithic Page Objects, UI responsibilities are broken into composable components:
* `QueryInput`: Handles textarea, enter-key submissions, presets, and stop buttons.
* `ResponseStream`: Handles stream buffering, reasoning accordion, and completion states.
* `CitationsPanel`: Handles inline citation pills and modal interactions.
* `CodeBlock`: Handles syntax blocks and clipboard actions.

### 2. Network Mocking Fixtures
In CI environments where calling live LLM models is slow, expensive, and unpredictable, the framework provides `mockCustomAiStream` and `mockGpuExhaustionError` via Playwright's `page.route()`. This allows zero-cost regression testing of streaming states and error toasts.

### 3. Latency & Performance Assertions
AI interfaces require monitoring user perceived latency. The framework parses client-side performance marks (`performance.now()`) to assert that the Time To First Token remains within SLA requirements.
