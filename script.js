import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  addDoc,
  collection,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZo8UjFHhEVf6r1rTk9_-EG8pC4cFDIjE",
  authDomain: "read-me-for-you.firebaseapp.com",
  projectId: "read-me-for-you",
  storageBucket: "read-me-for-you.firebasestorage.app",
  messagingSenderId: "1076387628259",
  appId: "1:1076387628259:web:b710d5e7029950a51d31d6",
  measurementId: "G-50P6H6H6C5",
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const lettersCollection = collection(db, "letters");

const defaultLetters = [
  {
    author: "Maya",
    title: "For a hard day",
    body: "You do not have to solve your whole life tonight. Drink water, breathe slowly, and let tomorrow carry one small piece.",
    category: "Advice",
    color: "cream",
    font: "handwritten",
    date: "Jun 3, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Arjun",
    title: "I stayed",
    body: "I almost gave up on my dream last year. Today I took one tiny step again. It still counts. Tiny steps are real steps.",
    category: "Motivation",
    color: "mint",
    font: "typewriter",
    date: "Jun 2, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Nila",
    title: "Dear stranger",
    body: "Some people are quietly proud of you and you may never know it. I hope this note reaches you at the correct hour.",
    category: "Gratitude",
    color: "rose",
    font: "classic",
    date: "Jun 1, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Dev",
    title: "A little truth",
    body: "Healing was not pretty for me. It was boring, slow, and full of trying again. But one morning I laughed without forcing it.",
    category: "Story",
    color: "sky",
    font: "journal",
    date: "May 31, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Sara",
    title: "Missing home",
    body: "Make one corner of your room gentle. A cup, a song, a clean pillow. Sometimes home begins as a small ritual.",
    category: "Heartbreak",
    color: "lavender",
    font: "clean",
    date: "May 30, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Ishan",
    title: "Tiny brave thing",
    body: "Today I said no without explaining my whole soul. I am writing it here because I want to remember that it mattered.",
    category: "Confession",
    color: "kraft",
    font: "marker",
    date: "May 29, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Leah",
    title: "Keep going",
    body: "The version of you who survives this week deserves a soft chair, a good meal, and proof that you did not quit.",
    category: "Motivation",
    color: "cream",
    font: "sketch",
    date: "May 28, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Ravi",
    title: "After rain",
    body: "I thought the sad season would never end. It did not end loudly. It ended one ordinary afternoon when the air felt lighter.",
    category: "Story",
    color: "sky",
    font: "handwritten",
    date: "May 27, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Ava",
    title: "Be gentle",
    body: "Talk to yourself like someone you are responsible for protecting. It changes more than you think.",
    category: "Advice",
    color: "mint",
    font: "clean",
    date: "May 26, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Noor",
    title: "Thank you",
    body: "To the friend who remembered my exam day and sent one small message: you made a frightening morning feel less lonely.",
    category: "Gratitude",
    color: "rose",
    font: "journal",
    date: "May 25, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Kiran",
    title: "Late night note",
    body: "If you are reading this after midnight, please let the day close. You can return to the problem with daylight.",
    category: "Advice",
    color: "charcoal",
    font: "typewriter",
    date: "May 24, 2026",
    url: "",
    photo: "",
  },
  {
    author: "Meera",
    title: "New start",
    body: "I cleaned my desk and opened the window. It was not a new life, but it was a doorway, and I stepped through it.",
    category: "Story",
    color: "lavender",
    font: "classic",
    date: "May 23, 2026",
    url: "",
    photo: "",
  },
];

const storageKey = "social-letter-box-v2";
const wall = document.querySelector("#letterWall");
const welcomeModal = document.querySelector("#welcomeModal");
const composerModal = document.querySelector("#composerModal");
const readerModal = document.querySelector("#readerModal");
const readerContent = document.querySelector("#readerContent");
const form = document.querySelector("#letterForm");
const toolkit = document.querySelector("#toolkit");
const paperColor = document.querySelector("#paperColor");
const themeSelect = document.querySelector("#themeSelect");
const fontSelect = document.querySelector("#fontSelect");

let letters = defaultLetters;

function saveLocalDrafts() {
  localStorage.setItem(storageKey, JSON.stringify(letters));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[char];
  });
}

function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatFirebaseDate(value) {
  if (!value) return formatDate();
  if (typeof value === "string") return value;
  if (value.toDate) return formatDate(value.toDate());
  return formatDate(new Date(value));
}

function getLidColor(color) {
  const colors = {
    cream: "#f6dfaa",
    rose: "#f4b9c2",
    mint: "#b9d6bd",
    sky: "#b9d0e7",
    lavender: "#cfc4ef",
    kraft: "#b78b61",
    charcoal: "#57514b",
  };

  return colors[color] || colors.cream;
}

function renderLetters() {
  wall.innerHTML = "";

  letters.forEach((letter, index) => {
    const button = document.createElement("button");
    const tilt = `${(index % 2 === 0 ? -1 : 1) * (((index * 3) % 5) + 0.5)}deg`;
    button.className = `letter paper-${letter.color} font-${letter.font}`;
    button.style.setProperty("--tilt", tilt);
    button.innerHTML = `
      <span class="mailbox-face">
        <span class="letter-title">${escapeHtml(letter.title)}</span>
        ${letter.url || letter.photo ? '<span class="attachment-dot">attached</span>' : ""}
      </span>
      <span class="letter-byline">
        <span>by ${escapeHtml(letter.author || "Anonymous")}</span>
        <span class="letter-date">${escapeHtml(letter.date || "Today")}</span>
      </span>
    `;
    button.addEventListener("click", () => openReader(letter));
    wall.appendChild(button);
  });
}

function openReader(letter) {
  const safeUrl = letter.url && /^https?:\/\//i.test(letter.url) ? letter.url : "";
  toolkit.classList.remove("is-open");
  readerContent.className = `modal-card reader font-${letter.font}`;
  readerContent.style.setProperty("--lid-color", getLidColor(letter.color));
  readerContent.innerHTML = `
    <div class="reader-shell">
      <div class="reader-lid"></div>
      <div class="reader-page">
        <div class="reader-topline">
          <p class="letter-meta">${escapeHtml(letter.category)}</p>
          <button type="button" class="close-button" aria-label="Close">x</button>
        </div>
        <h2 id="readerTitle">${escapeHtml(letter.title)}</h2>
        <p class="reader-author">Written by ${escapeHtml(letter.author || "Anonymous")} on ${escapeHtml(letter.date || "Today")}</p>
        <p class="reader-body">${escapeHtml(letter.body)}</p>
        ${safeUrl ? `<a class="reader-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Open attached link</a>` : ""}
        ${letter.photo ? `<img class="letter-photo" src="${letter.photo}" alt="Attached photo" />` : ""}
      </div>
    </div>
  `;
  readerContent.querySelector(".close-button").addEventListener("click", closeReader);
  readerModal.classList.add("is-open");
}

function openComposer() {
  composerModal.classList.add("is-open");
  toolkit.classList.remove("is-open");
}

function closeComposer() {
  composerModal.classList.remove("is-open");
}

function closeReader() {
  readerModal.classList.remove("is-open");
}

function readPhoto(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }

    if (!file.type.startsWith("image/") || file.size > 550000) {
      alert("Please choose an image under 550 KB.");
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

document.querySelector("#enterWall").addEventListener("click", () => {
  welcomeModal.classList.remove("is-open");
});

document.querySelector("#openTools").addEventListener("click", () => {
  toolkit.classList.toggle("is-open");
});

document.querySelector("#closeTools").addEventListener("click", () => {
  toolkit.classList.remove("is-open");
});

document.querySelector("#writeMessage").addEventListener("click", openComposer);
document.querySelector("#closeComposer").addEventListener("click", closeComposer);

themeSelect.addEventListener("change", (event) => {
  document.body.dataset.theme = event.target.value;
});

composerModal.addEventListener("click", (event) => {
  if (event.target === composerModal) closeComposer();
});

readerModal.addEventListener("click", (event) => {
  if (event.target === readerModal) closeReader();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const photo = await readPhoto(document.querySelector("#letterPhoto").files[0]);
  const letter = {
    author: document.querySelector("#authorName").value.trim(),
    title: document.querySelector("#letterTitle").value.trim(),
    body: document.querySelector("#letterBody").value.trim(),
    category: document.querySelector("#letterCategory").value,
    color: paperColor.value,
    font: fontSelect.value,
    date: formatDate(),
    url: document.querySelector("#letterUrl").value.trim(),
    photo,
  };

  if (!letter.author || !letter.title || !letter.body) return;

  letters = [letter, ...letters];
  saveLocalDrafts();
  renderLetters();

  try {
    await addDoc(lettersCollection, {
      ...letter,
      createdAt: serverTimestamp(),
    });

    form.reset();
    closeComposer();
  } catch (error) {
    console.error("Could not save the letter online.", error);
    alert("The online message wall is not ready yet. Please enable Firestore in Firebase, then try again.");
  }
});

renderLetters();

const sharedLettersQuery = query(lettersCollection, orderBy("createdAt", "desc"), limit(120));

onSnapshot(
  sharedLettersQuery,
  (snapshot) => {
    const sharedLetters = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        author: data.author || "Anonymous",
        title: data.title || "Untitled",
        body: data.body || "",
        category: data.category || "Story",
        color: data.color || "cream",
        font: data.font || "handwritten",
        date: formatFirebaseDate(data.createdAt || data.date),
        url: data.url || "",
        photo: data.photo || "",
      };
    });

    letters = sharedLetters.length ? sharedLetters : defaultLetters;
    renderLetters();
  },
  (error) => {
    console.warn("Shared letters are not available yet.", error);
    const localLetters = JSON.parse(localStorage.getItem(storageKey) || "null");
    letters = localLetters || defaultLetters;
    renderLetters();
  },
);
