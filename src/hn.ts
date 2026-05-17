import axios from "axios";

const HN_BASE_URL = "https://hacker-news.firebaseio.com/v0";

type StoryResponse = {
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
  const data = response.data;
  return data;
};

export const getStoryById = async (id: number): Promise<StoryResponse> => {
  const response = await axios.get(`${HN_BASE_URL}/item/${id}.json`);
  const data = response.data;
  return data;
};

export const getTopStories = async (limit = 5) => {
  const topStories = await getTopStoryIds();
  const topLimitedStories = topStories.slice(0, limit);
  const promiseArray = topLimitedStories.map(async (id) => {
    try {
      return await getStoryById(id);
    } catch (err) {
      const errorMessage = err.message || "";
      return {
        id: id,
        type: "error",
        title: errorMessage,
      };
    }
  });
  return await Promise.allSettled(promiseArray);
};

export const getHotStories = async (minScore = 5, limit = 5) => {
  const topLimitedStories = await getTopStories(150);
  const filteredStories = topLimitedStories.filter(
    (item) => item.score > minScore,
  );
  return filteredStories.slice(0, limit);
};

export const searchStories = async (query: string, limit: number) => {
  const resp = await axios.get(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}`,
  );
  const hits = resp.data.hits;
  return hits.slice(0, limit);
};

const data = await getTopStories();
console.log("data", data);
