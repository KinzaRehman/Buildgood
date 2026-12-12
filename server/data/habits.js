// The 7 habits. Hadith wordings are used exactly as given — do not reword them.
// Sources are shown on every hadith card in the app.
const HABITS = [
  {
    slug: "sleep",
    name: "Sleep & Waking Early",
    tagline: "Rise with the dawn, rested and ready.",
    description:
      "Sleep early, wake for Fajr, and start the day before the world does.",
    hadith:
      "The two rak'ahs before Fajr are better than the world and everything in it.",
    hadithSource: "Sahih Muslim 725",
    steps: [
      "Set your alarm for Fajr and put your phone across the room.",
      "Be in bed by 10pm, no screens for the last 30 minutes.",
      "Sleep on your right side, as the Prophet did.",
    ],
  },
  {
    slug: "eating",
    name: "Eating in Moderation",
    tagline: "Eat to live, not live to eat.",
    description:
      "A full stomach makes a heavy heart. Leave room, eat slowly, and stop before you are full.",
    hadith:
      "The son of Adam does not fill any vessel worse than his stomach. It is enough for the son of Adam to eat a few mouthfuls to keep his back straight. But if he must, then one third for his food, one third for his drink, and one third for his breath.",
    hadithSource: "Jami` at-Tirmidhi 2380",
    steps: [
      "Stop eating before you feel full.",
      "Eat slowly, put your fork down between bites.",
      "Leave one third of your stomach empty.",
    ],
  },
  {
    slug: "movement",
    name: "Movement & Strength",
    tagline: "A strong body carries a strong faith.",
    description:
      "The Prophet walked, raced, and swam. Move your body every day, even a little.",
    hadith:
      "The strong believer is better and more beloved to Allah than the weak believer, and in each there is good.",
    hadithSource: "Sahih Muslim 2664",
    steps: [
      "Walk for 20 minutes today.",
      "Do 10 push-ups or squats.",
      "Take the stairs instead of the lift.",
    ],
  },
  {
    slug: "calm",
    name: "Calm & Remembering Allah",
    tagline: "A quiet heart in a noisy day.",
    description:
      "Dhikr is the rest your heart is looking for. A few minutes a day is enough to start.",
    hadith: "Keep your tongue moist with the remembrance of Allah.",
    hadithSource: "Jami` at-Tirmidhi 3375",
    steps: [
      "Say SubhanAllah, Alhamdulillah, Allahu Akbar 33 times each after a prayer.",
      "Pause and take three slow breaths before you react.",
      "Spend 5 minutes in quiet dhikr.",
    ],
  },
  {
    slug: "smiling",
    name: "Smiling & Kindness",
    tagline: "Kindness costs nothing and gives everything.",
    description:
      "A smile is charity. It costs you nothing and it can change someone's whole day.",
    hadith: "Your smile for your brother is charity.",
    hadithSource: "Jami` at-Tirmidhi 1956",
    steps: [
      "Smile at three people today.",
      "Say a kind word to someone who looks tired.",
      "Greet someone you usually walk past.",
    ],
  },
  {
    slug: "patience",
    name: "Patience",
    tagline: "Light for the hard moments.",
    description:
      "Patience is not giving up. It is holding steady, and letting the light in.",
    hadith: "Endurance is a brightness.",
    hadithSource: "Sahih Muslim 223",
    steps: [
      "When you feel annoyed, pause and count to ten before you speak.",
      "Let one small thing go today without complaining.",
      "Thank Allah for one difficulty and what it taught you.",
    ],
  },
  {
    slug: "cleanliness",
    name: "Cleanliness",
    tagline: "Clean body, clean heart, clean home.",
    description:
      "Purity is half of faith. Start with your body, your wudu, and one small space.",
    hadith: "Purity is half of faith.",
    hadithSource: "Sahih Muslim 223",
    steps: [
      "Use miswak or brush your teeth after every meal.",
      "Make wudu with care, not in a rush.",
      "Tidy one small space in your home.",
    ],
  },
];

module.exports = { HABITS };
