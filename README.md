<div align="center">
  <img src="website/assets/salty-steak-mark.svg" width="124" alt="Salty Steak logo">

  <h1>Salty Steak</h1>

  <p>A local-first Windows AI desktop harness for local models, research, coding and computer use.</p>
  <p>By MD Anik Hasan (Sawlper) · <a href="https://mdanikhasan-me.github.io/Salty-Steak-/">Project website</a> · <a href="https://mdanikhasan.com/lab/salty-potato-ai/">How I built Salty Steak</a></p>

  <p>
    <img alt="Windows" src="https://img.shields.io/badge/Windows-Desktop-7460DB?style=flat-square&logo=windows11&logoColor=white">
    <img alt="Local inference" src="https://img.shields.io/badge/Inference-Local-7460DB?style=flat-square">
    <img alt="Intelligent routing" src="https://img.shields.io/badge/Routing-Intelligent-7460DB?style=flat-square">
    <img alt="Development" src="https://img.shields.io/badge/Status-Active_development-3B3D47?style=flat-square">
  </p>

  <p><a href="#why-i-started">Why I started</a> · <a href="#the-workspace">Workspace</a> · <a href="#engineering">Engineering</a> · <a href="#where-im-taking-it">Roadmap</a></p>
</div>

<p align="center">
  <img src="website/assets/salty-steak-intro.webp" width="100%" alt="Salty Steak — animated introduction">
</p>


## What is Salty Steak?

Salty Steak is a local-first AI harness and Windows desktop application for running local language models, researching, coding and computer use. Its Chat, Coding and Solver modes share an intelligent router, a capability broker and persistent task state. The project is in active development and its latest build is private.

[Project website](https://mdanikhasan-me.github.io/Salty-Steak-/) · [Computer use on Windows](https://mdanikhasan-me.github.io/Salty-Steak-/computer-use/) · [AI harness evaluation guide](https://mdanikhasan-me.github.io/Salty-Steak-/ai-harness/) · [Engineering validation](https://mdanikhasan-me.github.io/Salty-Steak-/engineering/#verification)

## Technical documentation

[Local model execution and API architecture](https://mdanikhasan-me.github.io/Salty-Steak-/engineering/#model-execution) · [AI harness comparison](https://mdanikhasan-me.github.io/Salty-Steak-/ai-harness/#harness-types) · [Windows automation evaluation](https://mdanikhasan-me.github.io/Salty-Steak-/computer-use/#workflow-automation) · [Availability and development status](https://mdanikhasan-me.github.io/Salty-Steak-/roadmap/#availability)

[Model and tool questions](https://mdanikhasan-me.github.io/Salty-Steak-/engineering/#runtime-questions) · [Local AI harness questions](https://mdanikhasan-me.github.io/Salty-Steak-/ai-harness/#practical-questions) · [Desktop automation questions](https://mdanikhasan-me.github.io/Salty-Steak-/computer-use/#automation-questions)

## Run the agent evaluation kit

[Download the benchmark kit](https://mdanikhasan-me.github.io/Salty-Steak-/benchmarks/) to test eight synthetic file tasks with your own AI agent. The Python checker verifies exact file outputs and unexpected files, without executing agent-generated code or calling an AI service. The kit is not a published performance result for the private Salty Steak application.

In the first task, the agent has to add two paid orders (12 and 8) and skip a pending one (40). A total of 20 still fails if the agent edits the original CSV. I use examples like this to [plan and test AI workflows](https://mdanikhasan.com/services/ai-automation/).

## Why I started

I started Salty Steak because I wanted to understand AI beyond the model itself. I use AI every day for university work, programming, research and creative projects. Eventually I want to rely on it for my own business, too. I wanted to build something I could keep using and improving regardless of which models are available or which subscriptions I can afford.

Building my own harness gives me the opportunity to study each part of an AI system in depth, from preparing a dataset and training a model to inference, computer use and the interface where I actually work. I can investigate why a tool fails, change the implementation and test whether the change made it better.

I want each part of Salty Steak to become good enough to compete with software built specifically for that kind of work. Research deserves its own retrieval and verification methods. Coding needs a proper development environment, and computer use needs an understanding of the operating system and the consequences of an action. Putting all of those features in one window is the easy part. Making them work reliably together is what interests me.

The project began in January 2026. It has changed considerably as I've learned more about local inference, agent engineering and desktop development. I'm building it for the long term, so the model I'm running today should never dictate what the harness can become tomorrow.

> The model can ask, the harness decides, and nothing leaves the machine without my permission.

## The workspace

Salty Steak has three main modes. They organize the interface and the tools available for a task while sharing the underlying application services.

| Mode | What I use it for |
| :--- | :--- |
| **Chat** | Everyday conversation, research, working with attachments and generating or revising images. |
| **Coding** | Programming, source artifacts and executable verification. |
| **Solver** | Operating the computer and carrying out tasks that require observation, action and follow-up. |

The current private build uses intelligent routing. I describe a task in natural language and the harness chooses a workflow from the request, its context and available capabilities. Clear requests can take a deterministic fast path; a local model classifier handles cases that require more interpretation. Research, image generation and memory no longer need dedicated commands. A follow-up about an existing image should carry forward the original brief and the requested changes.

### Research

Research has its own query planning, source discovery, document extraction and evidence ledger. A source is useful when it supports a particular claim. Ten websites repeating the same press release still amount to one original source.

The ledger tracks what has been read, which claims the evidence supports, contradictions and unanswered questions. The research runner can use browser observations and document text to cover different kinds of sources. I want it to recognize gaps early and spend its time investigating them, instead of collecting pages just to reach a target number.

### Coding

The coding backend includes a workspace for generated files and a verification path for running code. A test run can record its commands, exit codes, assertions and output, giving me something concrete to inspect when a program fails.

I'm developing the interface into a native-feeling coding environment with a file tree, editable source, terminal, diffs and application previews. I want to move between an explanation, an actual implementation and its running result without leaving Salty Steak.

The long-term challenge is making the assistant capable of working on unfamiliar, multi-file projects and repairing failures without changing the requirements or quietly weakening its tests.

### Solver and computer use

The automation layer supports registered capabilities for the filesystem, terminal, applications, windows, keyboard and mouse input, screenshots, accessibility inspection and browser interaction. Where structured information is available, the assistant can use it to identify the target control and its state.

Computer use is one of my biggest engineering priorities. I want Salty Steak to excel at operating real applications, including tasks it has never seen before. That requires a reliable observation loop, fresh screen state, accurate grounding and a way to verify the result of an action before taking the next one.

The goal is to handle longer tasks with a persistent record of the objective, completed steps and recent observations. When the screen changes unexpectedly or an action has an uncertain outcome, the assistant should inspect the current state and recover. I should be able to interrupt the work and take control of my own computer at any point.

### Image generation and voice

Image generation has its own runtime and job state. A render brief carries the subject, composition and constraints from the conversation so that subsequent revisions can retain the original intent. Automatic routing needs to distinguish requests for new images from edits to an existing result.

Vision and local dictation have separate runtime paths. I'm also working toward a voice interface that combines accurate speech recognition with expressive speech synthesis. Eventually I'd like to bring local video generation into the same environment, with dedicated models and resource management for each medium.

### Memory

Conversation context, retained personal memory and mission state have different purposes. The application stores them separately so that finishing a computer task doesn't turn all of its observations into permanent personal memory.

Persistent storage uses SQLite, including write-ahead logging and full-text retrieval. The agent can keep a compact record of a longer task and recover relevant information without repeatedly loading its entire history into the model.

I want memory to become more useful as the assistant learns about my work. That includes explicit control over what is retained, retrieval based on relevance and scope, and context that can be reused across tasks when I allow it.

## Engineering

<p align="center">
  <img src="https://skillicons.dev/icons?i=windows,py,react,vite,dotnet,sqlite,pytorch" height="44" alt="Windows, Python, React, Vite, .NET, SQLite and PyTorch">
</p>

The application separates model inference from task execution. A Python service coordinates the workspace through a loopback API. The Windows desktop host manages the native window and embedded interface, while separate workers and helpers handle model inference, browser interaction and operating-system automation.

| Component | Responsibility |
| :--- | :--- |
| Desktop host | Window lifecycle, WebView2 hosting, native bridge, input and child-process management. |
| Workspace interface | Chat, coding, task activity, settings and artifact presentation. |
| Router and orchestrator | Intent detection, workflow selection, context assembly and task state. |
| Runtime manager | Model role selection, loading, inference, cancellation and resource management. |
| Capability broker | Tool discovery, argument and permission checks, execution and audit records. |
| Persistence | Conversations, memory, task checkpoints, model metadata and operation state. |

### How a request moves through the harness

```mermaid
flowchart TD
    A[User request] --> B[Conversation and workspace context]
    B --> C[Intelligent routing]
    C --> D[Local model runtime]
    C --> E[Research workflow]
    C --> F[Image workflow]
    C --> G[Coding or Solver workflow]
    D --> H[Response]
    E --> I[Capability and permission checks]
    F --> I
    G --> I
    I --> J[Tools and specialized workers]
    J --> K[Observations and verification]
    K --> L[Task state and artifacts]
    L --> H
    K -->|More work needed| C
```

This is a conceptual view of the request lifecycle. Individual workflows have different execution paths and may return a direct answer without invoking a tool.

The router uses conversational context and available capabilities to select a workflow. The broker checks the scope and arguments of a requested tool separately from the model's assessment of intent. Task state tracks progress, cancellation and observed outcomes so the interface can report what happened.

### Runtime and model management

The harness organizes models by role. Language generation, vision, image generation and speech recognition have different execution requirements; speech synthesis, embeddings and reranking are also part of the model-role design.

Model bundles describe the runtime family, required assets and integrity information. Compatibility depends on a working adapter and the actual model files. The native language paths include app-native SafeTensors checkpoints and a compatible GGUF runtime. I want to support more open-weight architectures without putting model-specific assumptions into the interface or task router.

I develop on an RTX 3070 with 8 GB of VRAM. My current language-model experiments include a Bonsai 27B-class runtime, so model residency and memory usage matter. The recovered engineering work includes rendered-prompt token counting and caching, along with context compaction that retains action and observation pairs. I want to reduce unnecessary inference calls and measure time to first token, generation throughput and peak memory with actual model files under consistent hardware settings.

### Tools and interoperability

The capability registry provides a common boundary for built-in tools. Model Context Protocol (MCP) support extends that design to external tool processes and services. The recovered engineering work includes stdio and HTTP transport, request correlation, lifecycle handling and bounded deadlines.

I want skills to carry reusable instructions and the tools needed to complete a particular kind of work. Their usefulness depends on how well the harness selects them and verifies their results. A skill should not be able to expand its own permissions.

Connectors are another area I plan to develop further, particularly for email, calendars, personal files and business workflows. Local inference and storage should remain independent of whether I choose to connect an external service.

### Reliability and verification

Computer actions are checked against their target, permissions and current observations. The system records actual execution evidence and distinguishes an unverified outcome from a successful one. When a mutation times out, retrying it blindly could repeat an operation that already happened.

For coding, the same principle applies to test execution. Building a program successfully proves that it compiled. Behavioral tests are needed to establish whether it does what I asked.

### Recent engineering and validation

The December R256 recovery and subsequent engineering candidate cover changes to route selection, task cancellation, observation freshness, context retention, helper communication, SQLite retrieval and the research ledger. The MCP changes also bound exchanges by a deadline, check request correlation and reject malformed frames.

| Check | Result |
| :--- | :--- |
| Recovered baseline integrity | All 208 selected files matched the original integrity manifest. |
| Python compilation | All 171 recovered modules compiled. |
| Regression suite | Final run: 61/61 passed. The preceding run passed 60/61 after an intermittent browser screenshot failure. |
| Application service | The local backend served its health endpoint and compiled frontend assets. |
| MCP | Tested with real stdio subprocesses and loopback HTTP peers. |
| Native Windows and production inference | Full rebuild, desktop acceptance and real-model GPU performance testing remain open. |

These checks concern a recovered engineering candidate validated on Linux, not a certification of the installed Windows release. Live browser navigation was blocked by administrator policy during that validation, and the token-count tests used a deterministic fixture. I intend to judge changes against repeatable tasks on the actual Windows application before calling them release-ready.

## Model development

Salty Steak also includes a workbench for dataset preparation, training, evaluation and model versions. The training path keeps track of prepared data, tokenizer identity, checkpoints and compatible runtime configuration.

I want to use the assistant I'm building to improve the way I train and evaluate my own models. Once the tools and their contracts are stable, I plan to collect examples from real tasks, including failed attempts and their eventual resolutions. Held-out evaluations will help me judge whether a fine-tune actually improves the model's decisions, tool calls or recovery behavior.

A longer-term ambition is supervised self-improvement. I would like Salty Steak to propose and implement changes to its own harness in an isolated development workspace, test them and present the results for review. I will retain control over which changes are deployed.

## Where I'm taking it

My goal is for Salty Steak to become an everyday assistant that I can trust with increasingly difficult work. The current priorities are:

| Area | What I want to improve |
| :--- | :--- |
| Computer use | Accurate observation and action, unfamiliar applications, long-running missions and recovery from interruptions. |
| Research | Broader source coverage, claim-level evidence, contradiction handling and efficient retrieval. |
| Coding | A complete editor experience, project-wide reasoning, executable previews and stronger verification. |
| Context and memory | Accurate token budgeting, persistent project context and reliable retrieval during long tasks. |
| Models and media | Wider runtime support, efficient local inference, better voice and image workflows, and eventual video generation. |
| Skills and integrations | Reusable specialist workflows, MCP tools and controlled access to personal and business services. |
| Training | Real-task datasets, held-out evaluation, reversible fine-tuning and supervised improvement. |
| Desktop experience | Responsive native interaction, clearer activity feedback and reliable Windows installation and recovery. |

I expect to keep working on these areas for years. I want to learn the engineering behind each one, find where my system falls short and improve it with evidence from actual use.

## Repository and license

The application is under active development. As of December 2026, the public repository contains the project website and documentation while I prepare the newer private build for publication. This README describes the current project and its development direction. Application source is not included in the current repository tree.

Model weights, private runtimes, credentials, personal conversations and local workspace data are kept outside the public repository.

Salty Steak is distributed under its [source-available license](LICENSE). Third-party dependencies retain their respective licenses.

<p align="center"><sub>Built and maintained by MD Anik Hasan (Sawlper).</sub></p>
