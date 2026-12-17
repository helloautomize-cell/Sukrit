import googleReviews from "@/data/google-reviews.json";
import { site } from "@/lib/site";

// Shared trust blocks (Google rating, real reviews, first-visit offer).
// Page HTML in data/pages/*.json can drop in a marker and the server swaps it for the block:
//   <!--@reviews-->        full Google reviews + trust section
//   <!--@reviews:spine-->  same, only reviews tagged "spine" (or "sports")
//   <!--@trust-->          one-line rating + patients recovered strip
//   <!--@offer-->          "25% off your 1st session" banner
// Update data/google-reviews.json when the rating, count or reviews change.

type Review = {
  name: string;
  context: string;
  stars: number;
  quote: string;
  tags?: string[];
};

const data = googleReviews as {
  rating: number;
  count: number;
  checkedOn: string;
  profileUrl: string;
  patientsRecovered: string;
  reviews: Review[];
};

const STAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

function esc(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stars(count: number, label?: string) {
  const aria = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"';
  return `<span class="tq-st"${aria}>${STAR.repeat(Math.round(count))}</span>`;
}

const ratingText = `${data.rating.toFixed(1)} out of 5 stars from ${data.count} Google reviews`;

function telHref() {
  return `tel:${site.contact.phoneE164}`;
}

export function offerHtml() {
  return `<div class="tq-offer" role="note"><b>25% off</b><span>on your 1st session<small>Mention this offer when you book</small></span></div>`;
}

export function trustStripHtml() {
  return `<a class="tq-strip" href="${esc(data.profileUrl)}" target="_blank" rel="noopener"><span class="tq-g"><b>${data.rating.toFixed(1)}</b>${stars(5, ratingText)}</span><span>${data.count} Google reviews</span><span class="tq-dot" aria-hidden="true"></span><span><b>${esc(data.patientsRecovered)}</b> patients recovered</span></a>`;
}

export function reviewsSectionHtml(tag?: string) {
  const list = data.reviews.filter((review) => !tag || !review.tags || review.tags.includes(tag));
  const cards = list
    .map(
      (review) =>
        `<figure class="tq-c">${stars(review.stars, `${review.stars} out of 5 stars`)}<blockquote>“${esc(review.quote)}”</blockquote><figcaption><b>${esc(review.name)}</b><span>${esc(review.context)} · Google review</span></figcaption></figure>`,
    )
    .join("");
  const wa = `https://wa.me/${site.contact.whatsappDigits}?text=${encodeURIComponent("Hello OptraCare, I saw your Google reviews and would like to book an assessment.")}`;
  return `<section class="sec tq" id="reviews" aria-labelledby="tq-h"><div class="in">
  <div class="tq-head">
    <div><span class="eyebrow">What patients say on Google</span><h2 id="tq-h">Real reviews, <em class="ac">from real patients.</em></h2></div>
    <a class="tq-score" href="${esc(data.profileUrl)}" target="_blank" rel="noopener"><b>${data.rating.toFixed(1)}</b><span>${stars(5, ratingText)}<small>${data.count} Google reviews</small></span><em>See them on Google</em></a>
  </div>
  <ul class="tq-figs"><li><b>${data.rating.toFixed(1)}★</b><span>Google rating</span></li><li><b>${data.count}</b><span>Google reviews</span></li><li><b>${esc(data.patientsRecovered)}</b><span>Patients recovered</span></li><li><b>45 min</b><span>First assessment</span></li></ul>
  <div class="tq-grid">${cards}</div>
  <p class="tq-note">Short extracts, quoted word for word from public Google reviews of OptraCare Koramangala. Rating and review count as shown on Google on ${esc(data.checkedOn)}. <a href="${esc(data.profileUrl)}" target="_blank" rel="noopener">Read every review on Google</a>.</p>
  <div class="tq-acts"><a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg><span>Book on WhatsApp</span></a><a class="btn btn-ghost" href="${telHref()}"><svg class="ico" aria-hidden="true"><use href="#i-phone"/></svg><span>Call ${esc(site.contact.phoneDisplay.replace(/^\+91\s*/, ""))}</span></a></div>
</div></section>`;
}

export function applyTrustBlocks(html: string) {
  if (!html.includes("<!--@")) return html;
  return html
    .replace(/<!--@reviews(?::([a-z-]+))?-->/g, (_, tag?: string) => reviewsSectionHtml(tag))
    .replace(/<!--@trust-->/g, trustStripHtml())
    .replace(/<!--@offer-->/g, offerHtml());
}
