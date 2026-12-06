<div align="center">
  <img src="docs/assets/salty-steak-mark.svg" width="96" alt="Salty Steak">
  <h1>Salty Steak</h1>
  <p><strong>Base Steak 2.0 · by MD Anik Hasan (Sawlper)</strong></p>
  <p>My private AI workspace for Windows. Built from the ground up to run my own models, use tools, write code, and get real work done.</p>

  <p>
    <img alt="Windows" src="https://img.shields.io/badge/Windows-native_desktop-38BDF8?style=flat-square&logo=windows11&logoColor=white">
    <img alt="Local first" src="https://img.shields.io/badge/runtime-local_first-34D399?style=flat-square">
    <img alt="Python" src="https://img.shields.io/badge/backend-Python-FACC15?style=flat-square&logo=python&logoColor=172554">
    <img alt="React" src="https://img.shields.io/badge/interface-React_18-22D3EE?style=flat-square&logo=react&logoColor=082F49">
    <img alt="Dotnet" src="https://img.shields.io/badge/native_host-.NET_8-A78BFA?style=flat-square&logo=dotnet&logoColor=white">
    <img alt="SQLite" src="https://img.shields.io/badge/state-SQLite_WAL-60A5FA?style=flat-square&logo=sqlite&logoColor=white">
    <img alt="WebView2" src="https://img.shields.io/badge/window-WebView2-F97316?style=flat-square&logo=microsoftedge&logoColor=white">
    <img alt="Source available" src="https://img.shields.io/badge/license-source_available-F472B6?style=flat-square">
  </p>
  <p><a href="#overview">Overview</a> · <a href="#what-the-application-can-do">Capabilities</a> · <a href="#install-and-set-up-the-source">Setup</a> · <a href="#process-architecture">Architecture</a> · <a href="#where-i-want-to-take-it">Roadmap</a></p>
</div>

## Overview

Salty Steak is my personal AI harness for Windows. I use it to run local models, chat, manage memory, research with sources, generate images, operate the computer, and prepare datasets for training and evaluation. Saved model versions live in the same workspace.

**The model can ask. The harness decides.**

The model interprets the request and proposes a job. Salty Steak owns conversation boundaries, permissions, capabilities, storage, cancellation, recovery, audit records, and verification. A model cannot grant itself a tool or declare an action successful without evidence.

The public repository contains the buildable harness. My model weights, tokenizers, learned adapters, private runtime binaries, datasets, credentials, chats, generated files, installed packages, and local workspace are excluded.

## Why I built my own harness

I use AI every day, and I wanted a setup I could keep using even when I cannot afford a hosted subscription. I wanted to choose the models, decide what they can access, and keep my conversations and working files on my computer. I also want something useful for real work beyond chatting: writing and running code, researching unfamiliar subjects, making media, and handling repetitive desktop tasks.

I'm building the harness from the ground up because I want to understand what happens between a dataset and a working assistant. That includes tokenization, training, checkpoints, inference, context management, tool execution, and the desktop application itself. I want to see how those pieces fit together and be able to fix them when they break. An API call to a hosted model would leave much of that learning out.

Training and using models should happen in the same workspace. When I prepare data, train or fine-tune a compatible model, evaluate it, save a version, and activate it, I want to follow the model's lineage and recovery state without switching between unrelated applications.

I am a CSE student building this for myself. I expect the models I run and the hardware I own to change over time. Salty Steak should be able to change with them. I would rather maintain my own runtime adapters, workflows, and permission rules than depend on someone else's roadmap for the features I need.

Owning the stack also means spending evenings fixing things like window focus and worker crashes. That's part of why I keep working on it: each failure teaches me something about the system I am trying to build.

## Where I want to take it

The larger goal is a personal assistant I can depend on for my own daily work and eventually for my business. I want Chat, Coding, and the computer-use workflow to share the right files and task context, so switching modes does not mean explaining the job from the beginning. Coding should feel like working in an editor, with real files, a terminal, previews, and tests. Computer use should observe the screen, act, check what changed, and recover when something goes wrong.

I want to improve local model routing, persistent task memory, research accuracy and efficiency, and support for specialist models for vision, speech, images, and eventually video. Connectors, MCP support, email, calendar, and reusable automation are part of that direction. External services must have an explicit permission and data boundary; the local core should remain useful without a cloud subscription. The ambition is to keep the models, tools, and context under my control while making the assistant useful across the devices and workflows I rely on.

Once the tools are stable, I plan to collect real task outcomes, build held-out evaluations, and explore reversible fine-tuning of compatible models. Farther ahead, I want the assistant to be able to propose improvements to its own harness in isolated workspaces, with tests, reviewable changes, and my approval before deployment.

These are development goals. I still need to implement or verify parts of them, and I want the assistant's quality to be measured on real tasks rather than inferred from a successful demo.

## Install and set up the source

The public source targets Windows 10 and 11.

### Prerequisites

- Python with `venv` support
- Node.js and npm
- .NET 8 SDK with Windows Desktop support
- Microsoft Edge WebView2 Runtime
- NuGet and npm access for the initial restore
- A compatible CUDA environment for GPU inference or training

### 1. Clone and install dependencies

```powershell
git clone https://github.com/mdanikhasan-me/Salty-Steak-.git
Set-Location "Salty-Steak-"

python -m venv .venv
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
npm ci
```

`requirements-dev.txt` includes the application dependencies. The current configuration uses PyTorch with CUDA 12.8 on Windows. Adjust the dependencies before installing for CPU-only use or another CUDA version.

### 2. Create machine-local configuration

The repository tracks `config/defaults.toml`. Put personal paths and device settings in `config/local.toml`, which Git ignores.

```toml
[server]
host = "127.0.0.1"

[training]
device = "cuda"
```

By default, Salty Steak stores its control database, conversations, datasets, prepared data, model versions, evaluations, model library, runtime files, artifacts, cache, and logs in `workspace/`. Git ignores the entire directory.

### 3. Start the development application

From the repository root, open two PowerShell terminals.

```powershell
npm run server
```

```powershell
npm run dev
```

Vite runs the React interface and forwards API calls to the local Python service.

### 4. Build the public source

```powershell
npm run build
npm run check:python
npm run build:hosts
```

`build:hosts` compiles the main desktop shell, structured-browser host, and UI Automation host. The result is a developer build; my installed release and private model runtimes are separate.

### 5. Add a compatible local model

The model registry looks for `model.json` files under `workspace/models/`. Keep each private artifact and its manifest in a separate bundle directory. The manifest uses `salty-steak-model-bundle-v1` to describe its role, local filename, expected size, SHA-256, runtime family, context policy, companion artifacts, and activation state.

The registry rejects paths outside the bundle, malformed companion declarations, missing files, and size or integrity mismatches. Read `app/backend/runtime/model_bundles.py` before writing a manifest.

The native GGUF path currently supports `salty_native_steak20`. A different open-weight architecture needs its own runtime adapter, tokenizer and chat-template mapping, isolated load verification, streaming, cancellation, unload, and generation acceptance checks. Renaming the runtime in a manifest will not make an incompatible GGUF work.

Do not commit model bundles, manifests containing machine-local metadata, runtime binaries, weights, tokenizers, or adapters.

## What the application can do

### Chat

<p align="center">
  <img src="docs/assets/base-steak-trainer-demo.gif" width="800" alt="A real Salty Steak session asking Base Steak 2.0 who trained it">
</p>

<p align="center"><sub>I recorded this in a fresh conversation on the installed Windows build. Base Steak generated the answer locally, without a script or overlay.</sub></p>

- Separate chats with history search, folders, pins, attachments, retries, cancellation, timing, and downloadable code artifacts.
- Instructions and generation settings are specific to each conversation. New chats do not inherit hidden preferences from unrelated chats.
- Instant and Cooking generation policies keep private scratch work out of the answer.
- The Activity view displays events as the runtime and tools report them.
- Language, vision, and image workflows can use different runtime roles.

### Memory and slash commands

I keep memory in three separate places. Conversation context belongs to the current chat. Global memory holds facts I explicitly save, and mission memory tracks places, objects, actions, and observations during longer computer tasks.

Global memory is searchable, inspectable, and removable from the application. It uses SQLite WAL and FTS search for durable storage.

Type `/` to open the command palette. The published commands are:

- `/save mem`: save the current context or the note after the command to global memory.
- `/image`: send the rest of the message to image generation.
- `/research`: send the rest of the message to source-backed research.

The composer also accepts aliases such as `/img`, `/photo`, `/search`, and `/web`.

<p align="center">
  <img src="docs/assets/slash-command-demo.gif" width="700" alt="The installed Salty Steak slash-command palette filtering to save memory">
</p>

<p align="center"><sub>I recorded this in a separate temporary chat. The demo selects `/save mem` without submitting it, so it saves no memory.</sub></p>

### Research

The research runner keeps a ledger of queries, source and publisher identity, extracted observations, claims, contradictions, confidence, and unanswered questions. Ten sites copying the same press release still count as one source.

Quick verification, ordinary research, and longer Cooking research have different budgets. A run can stop when it has enough independent evidence, when further queries stop yielding useful results, or when I cancel it.

### Agent and Windows control

The model can request registered capabilities for files, terminal commands, apps, windows, keyboard and pointer input, screenshots, Windows UI Automation, and the isolated browser. Before executing a request, the broker checks its capability, arguments, selected mode, authority, and consequences.

Single actions and multi-step plans use the same invocation boundary. Before the first step runs, the harness checks plans for missing dependencies, cycles, invalid connectors, unavailable capabilities, and missing authority. Afterward it observes the requested postconditions again. A click can succeed even if the task itself fails.

Foreground automation yields as soon as I take over the mouse or keyboard. I want to be able to use my own computer while the assistant works.

### Images and vision

Image generation and vision use separate runtime roles. The text model prepares a render brief with the purpose, subject, composition, style, required elements, and exclusions. When I ask for an edit, the runner merges that change into the existing brief and keeps the earlier requirements.

Vision inputs go through bounded staging, one-use permission, integrity checks, and an isolated worker. Permission to inspect an attachment does not extend to an unrelated screen capture.

### Datasets, training, and versions

The workbench imports TXT, JSONL, JSON, CSV, and Parquet. Before training, data preparation records source lineage, schema, tokenizer identity, split policy, packing, and truncation.

Training saves recovery checkpoints. Finalization, isolated model loading, evaluation, version registration, policy checks, and promotion each have their own stage. I can train an app-native architecture, resume a compatible verified checkpoint, evaluate saved versions, or use the protected identity post-training workflow with a compatible registered runtime.

Imported inference bundles are not necessarily trainable. I want to promote checkpoints based on evaluation and compatibility checks; a folder called `final-final-really-final` is not enough.

## Software specifications

<p align="center">
  <img src="https://skillicons.dev/icons?i=windows,py,react,vite,dotnet,sqlite,pytorch" alt="Windows, Python, React, Vite, .NET, SQLite, and PyTorch" height="48">
</p>

### Desktop and interface

- Native host: .NET 8 Windows Forms.
- Embedded interface: React 18 compiled with Vite and hosted in WebView2.
- The main window handles single-instance behavior, startup state, the native bridge, DPI-aware windowing, child-process supervision, and cleanup.
- Platform: Windows x64. The UI and automation hosts use Windows-specific APIs.

### Local service and persistence

- The Python application service binds to loopback only.
- The UI communicates over local HTTP. The service rejects non-loopback server hosts.
- Control state: SQLite with WAL, schema migration, operation reconciliation, and persistent event records.
- Global and mission memory use separate tables with FTS retrieval.
- Durable domains: conversations, messages, operations, datasets, prepared artifacts, training, versions, evaluations, image jobs, grants, notifications, connectors, audit records, and generated artifacts.

### Runtime isolation

- Language generation runs in a persistent supervised child worker over UTF-8 JSON lines and anonymous pipes.
- Vision and image generation have isolated workers with their own manifests and lifecycle.
- Structured browsing uses a separate WebView2 browser host.
- Windows accessibility uses a separate UI Automation host.
- A dedicated worker handles elevated terminal work while the main application stays unelevated.
- A Windows Job Object manages cleanup for native hosts and model workers.

### Model registry

- Bundle schema: `salty-steak-model-bundle-v1`.
- Registered roles: text generation, vision-language, image generation, speech recognition, speech generation, embeddings, and reranking.
- Routing selects one runtime per role.
- Activation fails closed if bundle-local paths, declared sizes, SHA-256 metadata, or companion validation do not pass the integrity checks.
- Implemented language paths: app-native SafeTensors checkpoints and the compatible private `salty_native_steak20` GGUF worker path.

### Files and artifacts

- Dataset input: TXT, JSONL, JSON, CSV, and Parquet.
- Chat attachments support bounded local inspection of text, source, structured documents, office documents, and supported archives.
- Complete fenced code files can be made available as byte-for-byte downloadable artifacts.
- Image jobs and their artifacts persist, with cancellation and restart reconciliation.

## How one request moves through the harness

1. React records the user turn in the selected conversation and sends an idempotency key, attachments, modes, and generation settings.
2. The loopback API validates IDs, body limits, multipart data, and staged files before accepting the request.
3. `ChatService` loads the selected conversation, budgets context, reserves room for the response, inspects bounded attachment excerpts, and retrieves relevant explicit memory if enabled.
4. The local text runtime proposes a job: an answer, single action, plan, research, image generation, or image revision.
5. Dispatch checks whether that route is available in the selected mode. JSON from the model alone grants no permission.
6. The runner handles the job through research, imaging, or the capability broker and streams live events to Chat.
7. The harness checks goal predicates against freshly observed state and records the route, timing, tokens, sources, tool results, artifacts, and completion state in the final message.

Long Agent missions keep compact task state instead of sending every screenshot and tool response back into the chat context. The conversation and the operator's working memory have separate retention rules.

## Process architecture

`Salty Steak.exe` owns the desktop window and starts the local application service. The compiled React interface runs in WebView2. Python manages the API, registry, operations, persistence, Chat, memory, research, training, imaging, and automation broker.

The language worker communicates over anonymous pipes without opening a second inference port. Each request has an ID; streamed events and the final result use that same ID. Cancellation has a separate signal path, and the harness can retire an unresponsive worker while keeping the window alive.

Vision, image generation, browsing, UI Automation, and elevated terminal work run separately. A broken accessibility tree should not be mistaken for a model failure, and unloading an image model should leave chat storage running.

## Model compatibility and training paths

### App-native checkpoints

The private workspace holds SafeTensors weights, tokenizer files, configuration, integrity metadata, and saved-version records for the trainable path. Compatible versions can be evaluated, activated in Chat, continued, recovered, and promoted through the operation system.

Architecture and training defaults are in `config/defaults.toml`. I put workstation-specific settings in ignored configuration.

### Imported bundles

The model library treats imported bundles as immutable artifacts. Registering a bundle does not run it. Its declared runtime family needs an actual adapter, and the bundle must pass the activation checks.

The current native GGUF route supports the runtime family in `app/backend/runtime/salty_native.py` and its worker. To add another open-weight model family, I need an adapter for loading, warm-up, streaming generation, cancellation, unloading, runtime description, tokenizer and template behavior, and acceptance checks. Architecture-specific logic belongs in these adapters instead of the React interface or Chat router.

Vision, diffusion, speech, embedding, and reranking models have separate role contracts. The app shows a role as available only when its worker and validation path exist.

## Source-tree guide

- `app/frontend/`: React interface, state, chat workflows, settings, Activity, memory UI, and styles.
- `app/backend/api/`: loopback routes, upload boundaries, and response contracts.
- `app/backend/chat/`: context assembly, routing, task state, runners, activity, goals, and verification.
- `app/backend/runtime/`: language, vision, and image adapters plus worker clients.
- `app/backend/automation/`: capabilities, grants, policy, audit records, files, terminal, browser, and UI Automation clients.
- `app/backend/research/`: query loop, retrieval, source processing, activity, and evidence ledger.
- `app/backend/memory/`: explicit global memory and mission state.
- `app/backend/datasets/`, `training/`, `evaluation/`, `versions/`: the model-workbench lifecycle.
- `app/desktop/native/`: main Windows/WebView2 host.
- `app/desktop/browser/`: isolated structured-browser host.
- `app/desktop/uia/`: isolated Windows accessibility host.
- `config/`: safe public defaults; private overrides stay ignored.

## Planned skill system

I want to add skills that carry their own instructions, capability requirements, input/output contracts, validation, and reusable helpers. This should let me add workflows without putting every new task into `ChatService`. The model should still be free to reason about the particular request.

## Public and private boundary

This repository includes the application source needed to understand and build the harness. I keep weights, checkpoints, tokenizers, adapters, datasets, private runtimes, installed binaries, credentials, conversations, databases, generated artifacts, local validation evidence, editor state, and recovery bundles outside Git.

The Base Steak conversation demo and the slash-command recording were made in fresh temporary chats. The first shows an actual local model response, and I deleted that conversation after recording it. The second demonstrates the command palette without saving memory.

## Reconstructed Git dates

I started Salty Steak in January 2026, before this repository existed. The source survived a drive failure and a move to another computer, but I lost its original local timestamps. The older January-to-August commit dates are reconstructed estimates that preserve the sequence of development. The commits and file changes are real; the timestamps are not forensic records.

## License

The [Salty Steak Source-Available License](LICENSE) permits viewing the source and running an unmodified copy for the uses it describes. Modification, rebranding, redistribution, sublicensing, selling, hosted-service use, or removal of attribution requires written permission from me, **MD Anik Hasan (Sawlper)**.

Third-party dependencies retain their own licenses. The repository license grants no rights to private weights, checkpoints, datasets, tokenizers, runtimes, or other artifacts excluded from the repository.

## Further project documentation

Read the [personal assistant roadmap](docs/PERSONAL_ASSISTANT_ROADMAP.md) for current priorities, data preservation, version control, and the planned approach to fine-tuning and self-improvement. The [data and verification](docs/DATA_AND_VERIFICATION.md) document explains cleanup scopes, protected data, and the coding verification contract.

<p align="center"><sub>Built and maintained by MD Anik Hasan (Sawlper).</sub></p>