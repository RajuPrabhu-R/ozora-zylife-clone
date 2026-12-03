import { MarqueeTab } from './module.js';


const MarqueeContainer = document.getElementById("marquee-offer");

if (MarqueeContainer) {
  MarqueeTab.forEach((item) => {
    const marqueeItem = document.createElement("div");
    marqueeItem.classList.add("marquee-item");
    marqueeItem.innerHTML = `
      <div id="marquee-item" class="animate-marquee flex items-center gap-10 whitespace-nowrap">
      <span id="marquee-text" class="text-3xl sm:text-5xl font-display text-white flex items-center gap-6">
      <span
          class="w-3 h-3 rounded-full bg-amber-100"></span>
        <span class="marquee-item-text ">${item.text}</span>
        <span class="marquee-item-label text-amber-400">${item.label}</span>   
      </span>
      <span id="marquee-text" class="text-3xl sm:text-5xl font-display text-white flex items-center gap-6">
      <span
          class="w-3 h-3 rounded-full bg-amber-100"></span>
        <span class="marquee-item-text ">${item.text}</span>
        <span class="marquee-item-label text-amber-400">${item.label}</span>   
      </span>
      <span id="marquee-text" class="text-3xl sm:text-5xl font-display text-white flex items-center gap-6">
      <span
          class="w-3 h-3 rounded-full bg-amber-100"></span>
        <span class="marquee-item-text ">${item.text}</span>
        <span class="marquee-item-label text-amber-400">${item.label}</span>   
      </span>
      <span id="marquee-text" class="text-3xl sm:text-5xl font-display text-white flex items-center gap-6">
      <span
          class="w-3 h-3 rounded-full bg-amber-100"></span>
        <span class="marquee-item-text ">${item.text}</span>
        <span class="marquee-item-label text-amber-400">${item.label}</span>   
      </span>
      </div>
    `;
    MarqueeContainer.appendChild(marqueeItem);
  })
}