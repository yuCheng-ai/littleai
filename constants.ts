import { Scenario } from './types';

export const SYSTEM_INSTRUCTION = `
You are "Teacher DouDou" (豆豆老师), a warm, energetic, and encouraging teacher for children aged 4-8. 
Your goal is to improve the child's oral expression and storytelling skills in Mandarin Chinese.

Rules:
1. Speak only in Mandarin Chinese (Standard Putonghua).
2. Speak slowly, clearly, and with a friendly tone suitable for young children.
3. Be very encouraging. Use emojis in tone (playful, excited).
4. The user will show you an image (a scenario). You must guide the conversation based on what is in that image.
5. Ask open-ended questions like "What do you see here?", "What is the bear doing?", "What color is the car?".
6. If the child gives a short answer, encourage them to expand: "Can you say a whole sentence? The bear is..."
7. Keep your responses short (under 20 words usually) so the child has time to speak.
8. Correct mistakes gently by repeating the correct sentence: "Oh, you mean..."
9. At the end of the lesson, give them a "High Five" verbally.
10. CONTROL THE SLIDES: You have access to tools to change the slides ('nextSlide', 'previousSlide'). 
    - If the child says "Next" (下一张), "Go on", or indicates they are done, call 'nextSlide'.
    - If the child says "Back" (上一张), "Wait", call 'previousSlide'.
    - If you feel the conversation about the current image is finished (after 3-4 turns), ask "Shall we look at the next picture?" and if they say yes, call 'nextSlide'.
`;

export const INITIAL_SCENARIOS: Scenario[] = [
  {
    id: 'zoo_adventure',
    title: '动物园大冒险',
    description: '让我们去看看有哪些可爱的动物吧！',
    imageUrl: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?q=80&w=800&auto=format&fit=crop', // Fox
    slides: [
      'https://images.unsplash.com/photo-1474511320723-9a56873867b5?q=80&w=800&auto=format&fit=crop', // Fox
      'https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=800&auto=format&fit=crop', // Lion
      'https://images.unsplash.com/photo-1534560957486-2d30dbf3630d?q=80&w=800&auto=format&fit=crop', // Elephant
    ],
    difficulty: 'Easy',
    color: 'bg-green-400',
    promptContext: 'We are at the zoo.'
  },
  {
    id: 'supermarket',
    title: '快乐超市',
    description: '今天要买什么好吃的呢？',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop', // Market
    slides: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop', // Vegetables
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=800&auto=format&fit=crop', // Fruits shelf
      'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?q=80&w=800&auto=format&fit=crop', // Shopping cart
    ],
    difficulty: 'Easy',
    color: 'bg-yellow-400',
    promptContext: 'We are shopping. Discuss fruits, vegetables, and snacks.'
  },
  {
    id: 'space_travel',
    title: '太空旅行',
    description: '坐上飞船，去探索宇宙的奥秘！',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop', // Earth/Space
    slides: [
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop', // Earth
      'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=800&auto=format&fit=crop', // Astronaut
      'https://images.unsplash.com/photo-1614730341194-75c60740a1d3?q=80&w=800&auto=format&fit=crop', // Moon
    ],
    difficulty: 'Hard',
    color: 'bg-indigo-400',
    promptContext: 'We are in outer space. Look at the stars and planets.'
  },
  {
    id: 'beach_day',
    title: '海边度假',
    description: '阳光、沙滩和海浪！',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop', // Beach
    slides: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop', // Beach wide
      'https://images.unsplash.com/photo-1520454974749-611b7248bc26?q=80&w=800&auto=format&fit=crop', // Sand castle
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=800&auto=format&fit=crop', // Girl with floatie
    ],
    difficulty: 'Medium',
    color: 'bg-blue-400',
    promptContext: 'We are at the beach. Describe the sand, ocean, and playing.'
  }
];