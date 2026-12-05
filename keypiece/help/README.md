# Ask KeyPiece

The website chat searches the public answers in `knowledge.json` in the browser. It links to the product page section it used. It never requires an account or sends questions to a server. If the query has too little overlap with the guide, it offers the public guide and contact information.

After editing the answers, regenerate the PDF with `python3 build-guide.py` (requires ReportLab). Serve the site over HTTP for local testing and run `node --test keypiece/help/search.test.mjs` from the repository root.

## Enable the optional Gradio chat

1. Create a Hugging Face **Gradio Space** under your account. Select **ZeroGPU** hardware if your account has access. Upload the contents of `space/` and the generated `guide.pdf` to the Space root. Use only public KeyPiece material.
2. Test three common questions, an unrelated question and whether citations open the expected guide pages.
3. Set `helpSpace` in `chat-config.mjs` to the Space’s public HTTPS `.hf.space` origin. On the site, verify that **Open AI chat** opens the Space. The built-in guide chat remains available when the Space is offline or busy.

The Gradio Space reads the PDF with pypdf, embeds overlapping passages with MiniLM, keeps its index in memory, and uses Qwen on ZeroGPU for grounded answers. This follows the [Gradio and ZeroGPU article](https://towardsdatascience.com/build-a-pdf-chatbot-for-your-website-with-gradio-and-hugging-face-zerogpu/). See the [ZeroGPU setup](https://huggingface.co/docs/hub/spaces-zerogpu) and [Space embedding documentation](https://huggingface.co/docs/hub/spaces-embed).
