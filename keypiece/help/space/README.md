---
title: KeyPiece Help
emoji: 🧩
colorFrom: blue
colorTo: gray
sdk: gradio
sdk_version: 6.28.0
python_version: "3.12"
app_file: app.py
---

# KeyPiece Help

Copy this folder's files and the generated `../guide.pdf` to the root of a Gradio Space. Select ZeroGPU hardware to enable on-demand inference. The Space downloads the public MiniLM and Qwen models at build or startup. The website loads the Space's `https://…hf.space` address only when visitors choose Open AI chat.

The fixed PDF contains publicly available product information. This Space accepts questions and returns the answer and guide page links. It accepts no file uploads. The generation prompt receives only the current question and retrieved passages.
