const cron = require('node-cron');
const { scrapeAllMangaAllChapters } = require('./scrapperv2.cjs');
const { newScrap } = require('./scrapperv3.cjs')
const { connectDB } = require('../models/mongo.cjs')
const Manga = require('../models/manga.cjs')
const Chapter = require("../models/mangaChapter.cjs")
require('./demonicScansScraper')
// cron.schedule('*/15 * * * *', async () => {
//   console.log('Running scraper at', new Date().toLocaleString());
//   await connectDB();
//   // await scrapeAllMangaAllChapters();
//   await newScrap();
// });
// scrapeAllMangaAllChapters();
connectDB();
newScrap();
// async function fixMangaKeys() {
//   await connectDB();
//   console.log("hit");

//   // 1. Build a map of oldKey -> newKey and detect manga duplicates
//   const allManga = await Manga.find({});
//   const keyMap = {};
//   const seenKeys = new Set();
//   const slugCount = {};

//   // First pass: count slugs
//   for (const manga of allManga) {
//     const baseSlug = slugify(manga.title);
//     slugCount[baseSlug] = (slugCount[baseSlug] || 0) + 1;
//   }

//   // Second pass: assign unique keys, delete duplicates
//   for (const manga of allManga) {
//     const oldKey = manga.key;
//     let baseSlug = slugify(manga.title);
//     let newKey = baseSlug;
//     if (seenKeys.has(newKey)) {
//       await Manga.deleteOne({ _id: manga._id });
//       console.warn(`Deleted duplicate manga: ${manga.title} (${newKey})`);
//       continue;
//     }
//     seenKeys.add(newKey);

//     if (oldKey !== newKey) {
//       manga.key = newKey;
//       try {
//         await manga.save();
//         console.log(`Updated: ${manga.title} -> ${newKey}`);
//       } catch (err) {
//         if (err.code === 11000) {
//           await Manga.deleteOne({ _id: manga._id });
//           console.warn(`Deleted conflicting manga: ${manga.title} (${newKey})`);
//           continue;
//         } else {
//           console.error(`Error updating manga ${manga.title}:`, err);
//         }
//       }
//     }
//     keyMap[oldKey] = newKey;
//   }

//   // 2. Update all chapters to use the new mangaKey, delete chapter duplicates
//   const allChapters = await Chapter.find({});
//   const seenChapterKeys = new Set();
//   for (const chapter of allChapters) {
//     const oldMangaKey = chapter.mangaKey;
//     const newMangaKey = keyMap[oldMangaKey] || oldMangaKey;
//     const chapterKey = `${newMangaKey}__${chapter.chapterNumber}`;
//     if (seenChapterKeys.has(chapterKey)) {
//       await Chapter.deleteOne({ _id: chapter._id });
//       console.warn(`Deleted duplicate chapter: ${chapter.title} (mangaKey: ${newMangaKey}, chapterNumber: ${chapter.chapterNumber})`);
//       continue;
//     }
//     seenChapterKeys.add(chapterKey);

//     if (oldMangaKey !== newMangaKey) {
//       chapter.mangaKey = newMangaKey;
//       try {
//         await chapter.save();
//         console.log(`Updated Chapter: ${chapter.title} -> ${newMangaKey}`);
//       } catch (err) {
//         if (err.code === 11000) {
//           await Chapter.deleteOne({ _id: chapter._id });
//           console.warn(`Deleted conflicting chapter: ${chapter.title} (mangaKey: ${chapter.mangaKey}, chapterNumber: ${chapter.chapterNumber})`);
//         } else {
//           console.error(`Error updating chapter ${chapter.title}:`, err);
//         }
//       }
//     }
//   }
//   console.log("done");
//   // await mongoose.disconnect();
// }
// fixMangaKeys();
// const stringSimilarity = require('string-similarity'); // npm install string-similarity

// function slugify(title) {
//   return title
//     .toLowerCase()
//     .replace(/['’]/g, '')
//     .replace(/[^a-z0-9]+/g, '-')
//     .replace(/^-+|-+$/g, '')
//     .replace(/-+/g, '-');
// }

// async function fixChapterMangaKeys() {
//   await connectDB();
//   const allManga = await Manga.find({});
//   const allChapters = await Chapter.find({});

//   // Build a map of slugified titles to manga keys
//   const mangaTitleMap = {};
//   for (const manga of allManga) {
//     mangaTitleMap[slugify(manga.title)] = manga.key;
//   }
//   const mangaTitles = Object.keys(mangaTitleMap);

//   for (const chapter of allChapters) {
//     let decoded = chapter.mangaKey;
//     try { decoded = decodeURIComponent(decoded); } catch (e) { }
//     decoded = decoded.replace(/-/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

//     // Find the most similar manga title
//     const { bestMatch } = stringSimilarity.findBestMatch(decoded, mangaTitles);
//     const bestTitle = bestMatch.target;
//     const newKey = mangaTitleMap[bestTitle];

//     if (chapter.mangaKey !== newKey) {
//       chapter.mangaKey = newKey;
//       try {
//         await chapter.save();
//         console.log(`Updated chapter ${chapter.title}: ${decoded} -> ${newKey}`);
//       } catch (err) {
//         // If duplicate key error, delete the chapter
//         if (err.code === 11000) {
//           await Chapter.deleteOne({ _id: chapter._id });
//           console.warn(`Deleted conflicting chapter: ${chapter.title} (mangaKey: ${chapter.mangaKey}, chapterNumber: ${chapter.chapterNumber})`);
//         } else {
//           // Log other errors
//           console.error(`Error updating chapter ${chapter.title}:`, err);
//         }
//       }
//     }
//   }
//   console.log("Done");
//   // await mongoose.disconnect();
// }
// fixChapterMangaKeys();