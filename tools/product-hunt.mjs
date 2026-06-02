#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const apiUrl = "https://api.producthunt.com/v2/api/graphql";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readEnvValue(filePath, key) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const index = line.indexOf("=");
    if (index < 0) continue;
    const name = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (name === key) return value;
  }
  return null;
}

function loadToken() {
  if (process.env.PRODUCT_HUNT_TOKEN) return process.env.PRODUCT_HUNT_TOKEN;
  if (process.env.SEARCH_TOOL_ENV) return readEnvValue(process.env.SEARCH_TOOL_ENV, "PRODUCT_HUNT_TOKEN");
  const localToken = readEnvValue(path.join(__dirname, "producthunt.env"), "PRODUCT_HUNT_TOKEN");
  if (localToken) return localToken;
  const genericToken = readEnvValue(path.join(__dirname, ".env"), "PRODUCT_HUNT_TOKEN");
  if (genericToken) return genericToken;
  if (process.env.PAPERCLIP_COMPANY_ROOT) {
    return readEnvValue(path.join(process.env.PAPERCLIP_COMPANY_ROOT, "tools", "producthunt.env"), "PRODUCT_HUNT_TOKEN");
  }
  return null;
}

async function gql(query, variables = {}) {
  const token = loadToken();
  if (!token) {
    throw new Error("PRODUCT_HUNT_TOKEN is not configured");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    const text = await response.text();
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error(`Product Hunt returned non-JSON HTTP ${response.status}: ${text.slice(0, 200)}`);
    }

    if (!response.ok) {
      throw new Error(`Product Hunt HTTP ${response.status}: ${JSON.stringify(payload)}`);
    }
    if (payload.errors?.length) {
      throw new Error(`Product Hunt GraphQL errors: ${JSON.stringify(payload.errors)}`);
    }
    return payload.data;
  } finally {
    clearTimeout(timeout);
  }
}

function postNodeFields() {
  return `
    id
    name
    tagline
    slug
    url
    website
    description
    votesCount
    commentsCount
    reviewsCount
    reviewsRating
    dailyRank
    weeklyRank
    createdAt
    featuredAt
    topics { edges { node { name slug } } }
    makers { name username url }
  `;
}

function normalizePost(node) {
  return {
    id: node.id,
    name: node.name,
    tagline: node.tagline,
    slug: node.slug,
    url: node.url,
    website: node.website,
    description: node.description,
    votes_count: node.votesCount,
    comments_count: node.commentsCount,
    reviews_count: node.reviewsCount,
    reviews_rating: node.reviewsRating,
    daily_rank: node.dailyRank,
    weekly_rank: node.weeklyRank,
    created_at: node.createdAt,
    featured_at: node.featuredAt,
    topics: node.topics?.edges?.map((edge) => edge.node) || [],
    makers: node.makers || [],
  };
}

async function latest(count) {
  const data = await gql(
    `query Latest($count: Int!) {
      posts(first: $count) { edges { node { ${postNodeFields()} } } }
    }`,
    { count },
  );
  return data.posts.edges.map((edge) => normalizePost(edge.node));
}

async function post(slug) {
  const data = await gql(
    `query Post($slug: String!) {
      post(slug: $slug) { ${postNodeFields()} }
    }`,
    { slug },
  );
  return data.post ? normalizePost(data.post) : null;
}

async function comments(slug, count) {
  const data = await gql(
    `query Comments($slug: String!, $count: Int!) {
      post(slug: $slug) {
        id
        name
        slug
        url
        comments(first: $count) {
          edges {
            node {
              id
              body
              url
              createdAt
              votesCount
              user { name username url }
              replies(first: 5) {
                edges {
                  node {
                    id
                    body
                    url
                    createdAt
                    votesCount
                    user { name username url }
                  }
                }
              }
            }
          }
        }
      }
    }`,
    { slug, count },
  );
  if (!data.post) return null;
  return {
    post: {
      id: data.post.id,
      name: data.post.name,
      slug: data.post.slug,
      url: data.post.url,
    },
    comments: data.post.comments.edges.map((edge) => ({
      id: edge.node.id,
      body: edge.node.body,
      url: edge.node.url,
      created_at: edge.node.createdAt,
      votes_count: edge.node.votesCount,
      user: edge.node.user,
      replies: edge.node.replies?.edges?.map((reply) => ({
        id: reply.node.id,
        body: reply.node.body,
        url: reply.node.url,
        created_at: reply.node.createdAt,
        votes_count: reply.node.votesCount,
        user: reply.node.user,
      })) || [],
    })),
  };
}

async function topics(query, count) {
  const data = await gql(
    `query Topics($query: String!, $count: Int!) {
      topics(query: $query, first: $count) {
        edges {
          node {
            id
            name
            slug
            url
            description
            followersCount
            postsCount
          }
        }
      }
    }`,
    { query, count },
  );
  return data.topics.edges.map((edge) => edge.node);
}

async function topicPosts(slug, count) {
  const data = await gql(
    `query TopicPosts($slug: String!, $count: Int!) {
      topic(slug: $slug) {
        id
        name
        slug
        url
      }
      posts(topic: $slug, first: $count) { edges { node { ${postNodeFields()} } } }
    }`,
    { slug, count },
  );
  if (!data.topic) return null;
  return {
    topic: {
      id: data.topic.id,
      name: data.topic.name,
      slug: data.topic.slug,
      url: data.topic.url,
    },
    posts: data.posts.edges.map((edge) => normalizePost(edge.node)),
  };
}

function printUsage() {
  console.error(`Usage:
  product-hunt.mjs latest [count]
  product-hunt.mjs topics "QUERY" [count]
  product-hunt.mjs topic-posts TOPIC_SLUG [count]
  product-hunt.mjs post POST_SLUG
  product-hunt.mjs comments POST_SLUG [count]

Notes:
  - Product Hunt API supports latest/date/topic/post/comment lookup, not general keyword search over posts.
  - Use topics "QUERY" to find a relevant topic, then topic-posts TOPIC_SLUG.
  - Use Exa site:producthunt.com/posts only as a keyword-discovery fallback.`);
}

async function main() {
  const [command, arg, countArg] = process.argv.slice(2);
  const count = Math.min(Number.parseInt(countArg || "10", 10) || 10, 50);

  let result;
  if (command === "latest") result = await latest(Math.min(Number.parseInt(arg || "10", 10) || 10, 50));
  else if (command === "topics" && arg) result = await topics(arg, count);
  else if (command === "topic-posts" && arg) result = await topicPosts(arg, count);
  else if (command === "post" && arg) result = await post(arg);
  else if (command === "comments" && arg) result = await comments(arg, count);
  else {
    printUsage();
    process.exitCode = 2;
    return;
  }

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
