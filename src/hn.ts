import axios from "axios";

const HN_BASE_URL = "https://hacker-news.firebaseio.com/v0";
const ALGOLIA_URL = "https://hn.algolia.com/api/v1/search";

export type Story = {
  by: string;
  descendants: number;
  id: number;
  kids: number[];
  score: number;
  time: number;
  title: string;
  type: string;
  url: string;
};

export const getTopStoryIds = async (): Promise<number[]> => {
  const response = await axios.get(`${HN_BASE_URL}/topstories.json`);
  return response.data;
};

export const getStoryById = async (id: number): Promise<Story> => {
  const response = await axios.get(`${HN_BASE_URL}/item/${id}.json`);
  return response.data;
};

export const getTopStories = async (limit = 5) => {
  const ids = await getTopStoryIds();
  const topIds = ids.slice(0, limit);
  const stories = await Promise.all(topIds.map(getStoryById));
  return stories;
};

export const getHotStories = async (minScore = 5, limit = 5) => {
  const ids = await getTopStoryIds();
  const topIds = ids.slice(0, 100);
  const stories = await Promise.all(topIds.map(getStoryById));
  return stories.filter((s) => s.score >= minScore).slice(0, limit);
};

export const searchStories = async (query: string, limit: number) => {
  const res = await axios.get(
    `${ALGOLIA_URL}?query=${encodeURIComponent(query)}&hitsPerPage=${limit}`,
  );
  const data = res.data;
  return data.hits.map((h: Record<string, unknown>) => ({
    id: h.objectID,
    title: h.title || "No title",
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    score: h.points || 0,
    by: h.author || "unknown",
    descendants: h.num_comments || 0,
    time: h.created_at_i || 0,
  }));
};
