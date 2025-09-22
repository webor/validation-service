# @webor_911/validation-service

A **shared validation library** built with [Zod](https://zod.dev/) that keeps your **UI** and **backend** validations perfectly in sync.

This package exports a single entry point `validateInput` and a schema registry to dynamically resolve schemas based on context.  
It is designed for **type-safe form validation** in React (via `react-hook-form`) and backend services.

---

## ✨ Features

- ✅ **Single source of truth** — the same schema is used everywhere.
- ✅ **Context-aware validation** — pass a `context` object (e.g. `productType`) to shape the schema dynamically.
- ✅ **Extensible registry** — register multiple schemas and retrieve them by key.
- ✅ **Type inference** — get full TypeScript types for safe form data handling.
- ✅ **UI + Server compatible** — works in Node, React, and any TypeScript environment.

---

## 📦 Installation

```bash
npm install @webor_911/validation-service zods