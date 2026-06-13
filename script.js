const form = document.querySelector("#downloadForm");
const urlInput = document.querySelector("#videoUrl");
const startButton = document.querySelector("#startButton");
const statusText = document.querySelector("#statusText");
const qualityPanel = document.querySelector("#qualityPanel");
const qualityButtons = document.querySelectorAll("[data-quality]");

let activeUrl = "";

function setStatus(message, type = "normal") {
  statusText.textContent = message;
  statusText.classList.toggle("is-error", type === "error");
}

function isSupportedUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    return (
      host.includes("instagram.com") ||
      host.includes("youtube.com") ||
      host.includes("youtu.be")
    );
  } catch {
    return false;
  }
}

function isDirectVideoUrl(value) {
  try {
    const url = new URL(value);
    return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url.pathname + url.search);
  } catch {
    return false;
  }
}

function showQualityOptions() {
  qualityPanel.classList.add("is-visible");
}

function hideQualityOptions() {
  qualityPanel.classList.remove("is-visible");
}

function beginDirectDownload(url, quality) {
  const link = document.createElement("a");
  link.href = url;
  link.download = `pal-downloader-${quality}.mp4`;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const pastedUrl = urlInput.value.trim();
  hideQualityOptions();

  if (!pastedUrl) {
    setStatus("Paste a video URL first.", "error");
    urlInput.focus();
    return;
  }

  if (!isSupportedUrl(pastedUrl)) {
    setStatus("Please paste an Instagram Reel or YouTube Shorts link.", "error");
    urlInput.focus();
    return;
  }

  activeUrl = pastedUrl;
  startButton.classList.add("is-loading");
  setStatus("Downloading in progress...");

  window.setTimeout(() => {
    startButton.classList.remove("is-loading");
    setStatus("Select the quality you need.");
    showQualityOptions();
  }, 1300);
});

urlInput.addEventListener("input", () => {
  hideQualityOptions();
  activeUrl = "";
  setStatus("Paste an Instagram Reel or YouTube Shorts link to begin.");
});

qualityButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const quality = button.dataset.quality;

    if (!activeUrl) {
      setStatus("Paste a URL and press the star first.", "error");
      return;
    }

    setStatus(`Preparing ${quality} download...`);

    if (isDirectVideoUrl(activeUrl)) {
      beginDirectDownload(activeUrl, quality);
      setStatus(`${quality} download started.`);
      return;
    }

    setStatus(
      "This design is ready. To save Instagram or YouTube videos directly, connect a permitted downloader service/API.",
    );
  });
});
