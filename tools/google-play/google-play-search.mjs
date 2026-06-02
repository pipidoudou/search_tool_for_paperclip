#!/usr/bin/env node
import gplayModule from "google-play-scraper";

const gplay = gplayModule.default ?? gplayModule;

function usage() {
  console.error("Usage:");
  console.error("  node google-play-search.mjs search <query> [limit]");
  console.error("  node google-play-search.mjs suggest <query> [limit]");
  console.error("  node google-play-search.mjs app <appId>");
  console.error("  node google-play-search.mjs similar <appId> [limit]");
  console.error("  node google-play-search.mjs list <topfree|toppaid|topgrossing|newfree|newpaid> [limit]");
  console.error("  node google-play-search.mjs reviews <appId> [limit]");
  process.exit(2);
}

const [mode, rawQuery, rawLimit] = process.argv.slice(2);
const limit = Number.parseInt(rawLimit ?? "10", 10);

if (!mode || !rawQuery || !Number.isFinite(limit) || limit <= 0) usage();

if (mode === "search") {
  const results = await gplay.search({ term: rawQuery, num: limit, country: "us" });
  console.log(JSON.stringify(results.map((app) => ({
    appId: app.appId,
    title: app.title,
    developer: app.developer,
    score: app.score,
    ratings: app.ratings,
    price: app.price,
    free: app.free,
    url: app.url,
    summary: app.summary,
  })), null, 2));
} else if (mode === "suggest") {
  const suggestions = await gplay.suggest({ term: rawQuery });
  console.log(JSON.stringify((suggestions ?? []).slice(0, limit).map((term) => ({
    term,
    source: "google_play_autocomplete",
  })), null, 2));
} else if (mode === "app") {
  const app = await gplay.app({ appId: rawQuery, country: "us" });
  console.log(JSON.stringify({
    appId: app.appId,
    title: app.title,
    developer: app.developer,
    genre: app.genre,
    score: app.score,
    ratings: app.ratings,
    reviews: app.reviews,
    installs: app.installs,
    minInstalls: app.minInstalls,
    maxInstalls: app.maxInstalls,
    price: app.price,
    free: app.free,
    url: app.url,
    released: app.released,
    updated: app.updated,
    recentChanges: app.recentChanges,
    summary: app.summary,
    description: app.description,
  }, null, 2));
} else if (mode === "similar") {
  const apps = await gplay.similar({ appId: rawQuery, num: limit, country: "us" });
  console.log(JSON.stringify(apps.map((app) => ({
    appId: app.appId,
    title: app.title,
    developer: app.developer,
    score: app.score,
    ratings: app.ratings,
    price: app.price,
    free: app.free,
    url: app.url,
    summary: app.summary,
  })), null, 2));
} else if (mode === "list") {
  const collectionMap = {
    topfree: gplay.collection.TOP_FREE,
    toppaid: gplay.collection.TOP_PAID,
    topgrossing: gplay.collection.GROSSING,
    newfree: gplay.collection.NEW_FREE,
    newpaid: gplay.collection.NEW_PAID,
  };
  const collection = collectionMap[rawQuery];
  if (!collection) usage();
  const apps = await gplay.list({ collection, num: limit, country: "us" });
  console.log(JSON.stringify(apps.map((app, index) => ({
    rank: index + 1,
    appId: app.appId,
    title: app.title,
    developer: app.developer,
    score: app.score,
    ratings: app.ratings,
    price: app.price,
    free: app.free,
    url: app.url,
    summary: app.summary,
  })), null, 2));
} else if (mode === "reviews") {
  const reviews = await gplay.reviews({
    appId: rawQuery,
    num: limit,
    country: "us",
    sort: gplay.sort.NEWEST,
  });
  console.log(JSON.stringify((reviews.data ?? []).map((review) => ({
    id: review.id,
    userName: review.userName,
    score: review.score,
    date: review.date,
    title: review.title,
    text: review.text,
    replyText: review.replyText,
  })), null, 2));
} else {
  usage();
}
