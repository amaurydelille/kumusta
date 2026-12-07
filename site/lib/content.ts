// Copy shown on the home page. Tagalog follows supabase/catalog/tagalog-v1/STYLE.md:
// everyday Metro Manila spelling, po/opo where respect is due, no stress marks.

// Mirrors TukoMood in Kumusta/Features/Practice/LivePracticeView.swift.
export const moods = [
  { title: "Friendly", tagalog: "Palakaibigan", icon: "😊", summary: "Warm and patient. Cheers you on.", sample: "Kumusta! Kumusta ang araw mo?" },
  { title: "Familiar", tagalog: "Barkada", icon: "👋", summary: "Like an old friend. Casual words, lots of teasing.", sample: "Uy, bes! Ang tagal nating hindi nagkita!" },
  { title: "Grumpy", tagalog: "Masungit", icon: "🔥", summary: "Short-tempered palengke energy. Keep up!", sample: "Ano na naman? Bilisan mo!" },
  { title: "Strict", tagalog: "Istrikto", icon: "🎓", summary: "A demanding teacher. Every mistake gets fixed.", sample: "Ulitin mo. Buong pangungusap." },
];

export const decodedSentence = {
  english: "It smells so good, Lola! What did you cook?",
  words: [
    { text: "Ang bango", word: "Ang bango", note: "ang + adjective means “so …!”. Here: it smells so good!" },
    { text: "po", word: "po", note: "adds respect. You're talking to your Lola, so you use it." },
    { text: "dito,", word: "dito", note: "here." },
    { text: "Lola!", word: "Lola", note: "Grandma. Lolo is Grandpa." },
    { text: "Ano", word: "Ano", note: "what." },
    { text: "pong", word: "pong", note: "po again, joined to the next word with -ng." },
    { text: "niluto", word: "niluto", note: "cooked, from luto (to cook). The -in- marks a finished action." },
    { text: "ninyo?", word: "ninyo", note: "by you. The plural “you” is extra polite with elders." },
  ],
};

export const phraseCards = [
  { context: "On the jeepney", tl: "Bayad po.", meaning: "Here's my fare. You pass it along to the driver." },
  { context: "At the palengke", tl: "Magkano po 'to?", meaning: "How much is this? “Po” keeps it polite." },
  { context: "With family", tl: "Tara, kain tayo!", meaning: "Come on, let's eat! You'll hear it at every handaan." },
  { context: "With friends", tl: "Wag kang mahiya.", meaning: "Don't be shy. Usually followed by more food." },
  { context: "Asking nicely", tl: "Pwede po bang pa-picture?", meaning: "Can I take a photo, please?" },
  { context: "Catching up", tl: "Kumusta ka na?", meaning: "How have you been? The “na” means it's been a while." },
  { context: "Getting off", tl: "Para po!", meaning: "Stop here, please! Say it loud enough for the driver." },
  { context: "Saying bye", tl: "Sige, ingat ka!", meaning: "Okay, take care! The everyday goodbye." },
];

// Unit titles from supabase/catalog/*-tagalog-v1.json (25 lessons per level).
export const levels = [
  {
    name: "Beginner",
    blurb: "Get by from day one.",
    units: ["Say hello", "Eat and pay", "Out and about", "Get by", "All about me", "Day by day", "Shop and sort it out", "Being a good guest"],
  },
  {
    name: "Intermediate",
    blurb: "Join the conversation at the table.",
    units: ["The people you love", "Plans and practicalities", "Work, celebrations and fixes", "Errands, Manila style", "Home and neighbours", "Traditions", "Closer ties", "Work life"],
  },
  {
    name: "Advanced",
    blurb: "Hold your own, and joke back.",
    units: ["Hold your own", "Sound like a local", "Life's big moments", "Hard conversations", "Play with the language", "Family politics", "Career and money", "Belonging"],
  },
];

export const faqs = [
  { q: "Is Kumusta right for a complete beginner?", a: "Yes. During onboarding you choose your level, from “starting from zero” to “I grew up hearing it at home”. No prior Tagalog needed." },
  { q: "What kind of Tagalog does Kumusta teach?", a: "Everyday conversational Tagalog as it's spoken in Metro Manila, in the spelling people actually use (pwede, wag, yung). You'll learn when to use po and opo, and where a local would naturally mix in English." },
  { q: "How long does a lesson take?", a: "Most lessons take around five minutes. You pick a daily plan of 5, 7, 10 or 15 minutes, and Kumusta builds each day around it." },
  { q: "Who is Tuko?", a: "Tuko is your Tagalog buddy, a gecko who lives in the app. You can call him for live voice conversations and choose his mood: friendly, familiar, grumpy or strict." },
  { q: "Do I need to speak out loud?", a: "Speaking is where Kumusta shines, but listening exercises and reviews work in silence too. Use the speaking parts when you can." },
  { q: "How much does it cost?", a: "Kumusta is free to download. Full access needs a subscription, billed by Apple. You'll see the plans and prices in the app before you pay, and you can cancel any time in your Apple ID settings." },
  { q: "Is it available on Android?", a: "Not for now. Kumusta is available on iPhone and iPad." },
];
