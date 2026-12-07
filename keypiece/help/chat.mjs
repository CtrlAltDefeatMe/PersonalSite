import { helpSpace } from "./chat-config.mjs";
import { findAnswer } from "./search.mjs";

const help = document.querySelector("#ask-keypiece");
if (help) {
  const log = help.querySelector(".kp-help-log");
  const form = help.querySelector("form");
  const input = form.querySelector("#kp-question");
  let knowledge;
  let requestPending = false;

  function post(name, message, link) {
    const entry = document.createElement("div");
    entry.className = "kp-help-message";
    if (name === "You") entry.classList.add("kp-help-user");
    const speaker = document.createElement("strong");
    const content = document.createElement("p");
    speaker.textContent = name;
    content.textContent = message;
    entry.append(speaker, content);
    if (link) {
      const source = document.createElement("a");
      source.href = link.href;
      source.textContent = link.label;
      entry.append(source);
    }
    log.append(entry);
    while (log.childElementCount > 30) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  async function ask(raw) {
    const question = raw.trim().slice(0, input.maxLength);
    if (!question || requestPending) return;
    requestPending = true;
    input.value = "";
    post("You", question);
    form.querySelector("button").disabled = true;
    try {
      knowledge ??= fetch(new URL("knowledge.json", import.meta.url)).then(response => {
        if (!response.ok) throw new Error("Guide unavailable");
        return response.json();
      });
      const matches = findAnswer(question, await knowledge);
      const answer = matches[0];
      if (answer) {
        post("KeyPiece help", answer.answer, { href: "#" + answer.section, label: "Related product information" });
      } else {
        post("KeyPiece help", "I couldn’t find an answer in the public guide. Try asking about Excel import, ownership history or a KeyPiece view.",
          { href: "mailto:thomas@herr.net?subject=KeyPiece%20question", label: "Ask Thomas" });
      }
    } catch {
      knowledge = undefined;
      post("KeyPiece help", "The guide couldn’t load. You can open the PDF and try again later.",
        { href: "help/guide.pdf", label: "Open the KeyPiece guide (PDF)" });
    } finally {
      requestPending = false;
      form.querySelector("button").disabled = false;
    }
  }

  post("KeyPiece help", "What would you like to know about KeyPiece?");
  form.addEventListener("submit", event => {
    event.preventDefault();
    void ask(input.value);
  });
  form.hidden = false;
  for (const example of help.querySelectorAll("[data-question]")) {
    example.addEventListener("click", () => {
      void ask(example.dataset.question);
      input.focus();
    });
  }

  // Load the third-party iframe only after a visitor chooses the hosted chat.
  if (/^https:\/\/[a-z0-9-]+\.hf\.space\/?$/i.test(helpSpace)) {
    const space = help.querySelector(".kp-help-space");
    const launch = space.querySelector("button");
    space.hidden = false;
    launch.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.className = "kp-help-frame";
      frame.title = "KeyPiece help on Hugging Face";
      frame.referrerPolicy = "no-referrer";
      frame.src = helpSpace;
      space.replaceChild(frame, launch);
      frame.focus();
    });
  }
}
