import { TOPICS, topicOf } from '../data/topics.js';
import { getArticles, type Article } from './content';

export interface Topic { slug: string; name: string; icon: string; image: string; pillar: string; h1: string; title: string; description: string; intro: string; answer: string; match: RegExp }
export const topics = TOPICS as Topic[];
export const topicPath = (t: Topic) => `/learn/topic/${t.slug}`;
export const topicForArticle = (a: Article) => topicOf(a) as Topic | null;
export const topicForPage = (path: string) => topics.find((t) => t.pillar === path) || null;
export async function articlesByTopic() {
  const all = await getArticles({ limit: 300, light: true });
  return topics.map((t) => ({ topic: t, articles: all.filter((a) => topicOf(a)?.slug === t.slug) }));
}
export const articlesInTopic = async (t: Topic) => (await articlesByTopic()).find((x) => x.topic.slug === t.slug)!.articles;
