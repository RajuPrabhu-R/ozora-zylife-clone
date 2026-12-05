import { MarqueeTab } from "./module.js";
import { db } from "./firebase-config.js";
import {
  doc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const MarqueeContainer = document.getElementById("marquee-offer");

function renderMarquee(items) {
  if (!MarqueeContainer) return;
  MarqueeContainer.replaceChildren();

  items.forEach((item) => {
    const marqueeItem = document.createElement("div");
    marqueeItem.className = "marquee-item";

    const track = document.createElement("div");
    track.className = "animate-marquee flex items-center gap-10 whitespace-nowrap";

    for (let i = 0; i < 4; i++) {
      const spanGroup = document.createElement("span");
      spanGroup.className =
        "text-3xl sm:text-5xl font-display text-white flex items-center gap-6";

      const dot = document.createElement("span");
      dot.className = "w-3 h-3 rounded-full bg-amber-100";

      const textSpan = document.createElement("span");
      textSpan.className = "marquee-item-text";
      textSpan.textContent = item.text || "";

      const labelSpan = document.createElement("span");
      labelSpan.className = "marquee-item-label text-amber-400";
      labelSpan.textContent = item.label || "";

      spanGroup.append(dot, textSpan, labelSpan);
      track.append(spanGroup);
    }

    marqueeItem.append(track);
    MarqueeContainer.append(marqueeItem);
  });
}

if (MarqueeContainer) {
  // Render default items from module.js immediately on page load
  if (Array.isArray(MarqueeTab) && MarqueeTab.length > 0) {
    renderMarquee(MarqueeTab);
  }

  // Listen for live updates saved from the Admin Panel
  onSnapshot(
    doc(db, "settings", "marquee"),
    (snap) => {
      if (snap.exists() && Array.isArray(snap.data().items)) {
        renderMarquee(snap.data().items);
      }
    },
    (error) => {
      console.error("Failed to sync marquee items from Firestore:", error);
    }
  );
}