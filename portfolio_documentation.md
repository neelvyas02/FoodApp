# 🍽️ Restaurant AI Copilot: A Premium Technical Case Study

## 1. Project Overview
**What problem it solves:**
Restaurant margins are notoriously thin. Owners often lose money on food delivery apps due to hidden commission structures, fail to identify their most profitable "hidden gem" items, and lack the bandwidth to handle phone orders efficiently during peak hours.

**Why it exists:**
To empower restaurant owners with enterprise-grade data intelligence and an AI-driven automated voice ordering system. It bridges the gap between operational execution (taking orders) and strategic growth (maximizing revenue per order).

**Who can use it:**
Restaurant owners, cloud kitchen operators, and POS managers who want actionable data rather than raw numbers.

**Real-world use case:**
A busy cloud kitchen uses the AI Voice Copilot to take phone orders automatically in English and Hindi, never missing a call. Simultaneously, the Revenue Dashboard alerts the owner that their "Chicken Burger" is losing ₹15 per order on Zomato after commissions, suggesting a channel-specific price increase and bundling it with a high-margin beverage.

**Main goal of the system:**
To maximize restaurant profitability through data-driven price optimization, smart AI bundling, and automated voice-based order ingestion.

---

## 2. Short Portfolio Description

**Short Description:**
An AI-powered restaurant intelligence platform combining real-time revenue optimization analytics with an automated, multi-lingual Twilio voice-ordering copilot.

**Medium Description:**
Restaurant AI Copilot is a full-stack SaaS application built to maximize restaurant profitability. It features a custom AI engine that analyzes sales velocity and channel commissions to recommend price optimizations and combos. Additionally, it includes a robust Twilio-integrated voice agent capable of processing natural language orders in English and Hindi with smart upsell capabilities.

**Premium Detailed Description:**
Engineered for scale and business impact, the Restaurant AI Copilot is an end-to-end ecosystem that transforms raw restaurant data into actionable revenue strategies. Leveraging React, Vercel Serverless Functions, and Supabase, the platform provides real-time margin analytics—factoring in complex delivery platform commissions. Its crown jewel is a custom NLP-driven Voice Copilot built on Twilio, capable of understanding Hinglish, parsing modifiers, resolving ambiguities via Levenshtein distance algorithms, and autonomously executing data-backed cross-sells. This project demonstrates a deep intersection of product strategy, advanced algorithmic logic, and modern cloud architecture.

---

## 3. Key Features

**📊 Revenue Intelligence & Margin Engine**
- **Channel-Aware Profitability:** Calculates real-time margins factoring in distinct commission rates for Zomato, Swiggy, and Offline channels.
- **Hidden Star Detection:** Identifies items with high profit margins (>55%) but low sales velocity, suggesting promotional campaigns.
- **Unprofitable SKU Alerts:** Flags items that mathematically lose money after delivery commissions are applied, recommending precise price adjustments.

**🤖 Algorithmic Combo & Upsell Generator**
- **Co-Occurrence Matrix:** Builds a matrix of items frequently bought together to dynamically suggest optimized combo deals with calculated AOV (Average Order Value) impacts.
- **Contextual Voice Upselling:** During a voice call, the AI calculates the probability of an upsell (e.g., *P(Fries|Burger)*) and seamlessly pitches high-margin additions to the customer.

**📞 Multi-Lingual Voice Ordering Copilot**
- **NLP & Intent Recognition:** Custom Regex and fuzzy matching engine processes English and Hindi (Hinglish) seamlessly.
- **Ambiguity Resolution:** When a customer says "burger", the engine detects ambiguity between "Chicken Burger" and "Veg Burger", prompting a targeted clarification question.
- **Modifier Parsing:** Accurately extracts modifiers like "spicy", "no onions", "extra cheese" directly from unstructured speech.

**📈 Sales Velocity Scoring**
- **Recency & Growth Decay Algorithms:** Calculates a 0-100 velocity score using exponential decay on order recency and week-over-week growth to label items as "Hot Seller", "Trending Up", or "Cold Item".

---

## 4. Complete Project Flow

**1. Voice Customer Flow (Twilio Integration)**
1. Customer dials the restaurant number.
2. Twilio triggers a Webhook to the Vercel API (`/api/process-order`).
3. Vercel hydrates the serverless state from Supabase (`call_logs`).
4. Speech is converted to text and routed to the `voiceEngine.ts`.
5. Intent is extracted ("place_order", "remove_item").
6. Engine uses Levenshtein fuzzy matching to link speech to exact Database Menu Items.
7. AI checks the co-occurrence matrix and suggests an upsell: *"Would you like to add Coke for ₹40?"*.
8. Customer confirms. TwiML response is generated. Order is written to Supabase.

**2. Analytics & Admin Flow**
1. Admin logs into the React Dashboard (Supabase Auth).
2. The UI fetches orders and menu items.
3. `aiEngine.ts` processes thousands of rows locally on the client (memoized for performance) to build the Co-occurrence Matrix and Sales Velocity scores.
4. The dashboard renders urgent Risk Alerts (e.g., "SKU losing money") and Opportunity Cards (e.g., "Festival coming up, bundle these 2 items").

---

## 5. Architecture Breakdown

- **Frontend Architecture:** React 18 + Vite. Component-driven architecture using `shadcn/ui` and Tailwind CSS. State is managed via React Context and Hooks. Data visualization is powered by Recharts.
- **Backend Architecture:** Vercel Serverless APIs (`/api`). Designed to be entirely stateless. Webhook endpoints ingest Twilio data, hydrate state, process logic, and respond in <200ms to prevent call latency.
- **Database Architecture:** Supabase (PostgreSQL). Features strict Row Level Security (RLS). Uses robust schemas with foreign keys (`restaurants`, `menu_items`, `orders`, `channels`, `call_logs`). Triggers automatically inject `updated_at` timestamps.
- **Algorithm Layer (Edge/Client):** Core business logic (`aiEngine.ts`, `voiceEngine.ts`) is decoupled from the database, allowing it to run entirely in-memory for lightning-fast dashboard rendering and immediate voice-call processing.

---

## 6. Technical Deep Dive

**1. `voiceEngine.ts` - Custom NLP Implementation**
Instead of relying on expensive third-party LLMs for every interaction, I built a highly optimized Regex and Fuzzy-Matching intent engine. It uses **Levenshtein Distance** to gracefully handle typos, accents, and poor speech-to-text transcriptions. It categorizes intents (Greeting, Order, Modify, Cancel) and uses an extraction loop for item modifiers.

**2. `aiEngine.ts` - Data Science in TypeScript**
The AI engine builds a mathematical **Co-Occurrence Matrix**. It maps `Item A` and `Item B` intersections across all historical orders. Using Bayesian-like probability, it calculates the likelihood of a cross-sell. Furthermore, the **Sales Velocity Engine** uses an exponential decay lambda (`Math.exp(-DECAY_LAMBDA * daysSinceLast)`) to give higher weight to recent orders, accurately spotting micro-trends.

**3. Stateless Twilio Hydration (`process-order.ts`)**
Serverless functions are ephemeral, but phone conversations are stateful. To solve this, every Vercel API execution pulls the current call state from Supabase (`hydrateSessionFromCallLog`), processes the user's speech, determines the next conversation node, updates the state in PostgreSQL, and returns TwiML instructions. 

---

## 7. Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, Framer Motion.
- **Backend:** Node.js, Vercel Serverless Functions.
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Auth).
- **Telephony & Voice:** Twilio Voice API, TwiML.
- **Data Processing:** PapaParse (CSV imports).

---

## 8. Challenges Faced

**1. Maintaining State in Serverless Voice Calls**
*Problem:* Vercel functions shut down immediately after responding. A voice conversation requires memory of what the user ordered 2 minutes ago.
*Solution:* Built a robust dehydration/hydration cycle. Every webhook triggers a Supabase read to restore the `VoiceSessionState` (current items, unresolved ambiguities).

**2. Handling Hinglish and Fuzzy Voice Transcriptions**
*Problem:* Speech-to-text often misinterprets Indian menu items (e.g., "paneer tikka" as "pan ear tikka").
*Solution:* Implemented an alias system in the database combined with a custom Levenshtein distance algorithm that tolerates up to a 15% character mismatch, vastly improving accuracy.

**3. Complex Profit Margin Calculus**
*Problem:* A ₹200 item is profitable offline, but loses money on Zomato due to 25% commission + fixed delivery fees.
*Solution:* Engineered a channel-aware analytics system that separates revenue streams and alerts the owner *only* when the net contribution margin drops below zero on specific platforms.

---

## 9. Security & Performance

- **Database Security:** Supabase Row Level Security (RLS) ensures that a restaurant owner can only fetch orders and call logs associated with their `restaurant_id`.
- **API Protection:** Twilio webhooks validate the `CallSid`.
- **Performance Optimization:** 
  - `aiEngine.ts` calculates matrix multiplications locally. To prevent UI freezing, heavy computations are memoized.
  - Used connection pooling in Supabase for high-frequency Twilio webhook invocations.
  - O(N^2) combo calculations are limited by a `DynamicComboLimit` based on dataset size to ensure constant performance regardless of scale.

---

## 10. Future Improvements

1. **Direct POS Integration:** Connect directly to Petpooja/UrbanPiper APIs to push voice orders straight to the kitchen display system (KDS).
2. **Generative AI Fallback:** While the Regex engine is fast and cheap, integrating an LLM (like GPT-4o-mini) strictly as a fallback for entirely unparseable sentences would yield 100% intent capture.
3. **WhatsApp Bot Integration:** Use the exact same NLP logic (`voiceEngine.ts`) to power a text-based WhatsApp ordering system.

---

## 11. Resume-Friendly Points

- **Architected a full-stack Restaurant Intelligence SaaS** using React, Vercel Serverless, and Supabase, processing thousands of simulated order rows with sub-200ms latency.
- **Engineered a custom NLP Voice Copilot** integrating Twilio API with a proprietary Levenshtein fuzzy-matching algorithm to autonomously process customer orders in English and Hindi.
- **Developed a mathematical Revenue Optimization Engine** in TypeScript, utilizing exponential time-decay formulas and co-occurrence matrices to automatically suggest dynamic pricing and high-margin combos.
- **Designed a stateless Webhook hydration architecture** to manage long-running synchronous voice call states across ephemeral Vercel serverless environments using PostgreSQL.

---

## 12. Visual Suggestions for Portfolio

1. **Hero Section:** An isometric mockup showing the dark-mode Analytics Dashboard on a laptop, and a mobile phone next to it displaying a Twilio active call.
2. **Architecture Diagram:** A clean Mermaid.js flow chart showing the Twilio Webhook -> Vercel Serverless -> Supabase Hydration loop.
3. **Feature Cards (GIFs):** 
   - A short GIF of the "Risk Alert" component highlighting an unprofitable SKU.
   - A short GIF of the CSV Menu bulk upload process.
4. **Code Snippet Showcase:** Display the beautiful, clean TypeScript logic of the `calculateSalesVelocity` function to demonstrate senior-level code quality and mathematical reasoning.

---

## 13. Recruiter Impact Analysis

**Why this project stands out:**
Instead of a generic CRUD app, this project solves a **real business problem** (restaurant profitability). It proves you understand that code is just a tool to generate business value. 

**What technical strengths it shows:**
1. **Algorithmic Thinking:** You didn't just plug in an OpenAI API. You wrote raw mathematical logic for co-occurrence, exponential decay, and string-distance matching. This screams "Software Engineer", not just "Framework User".
2. **System Architecture:** Handling stateful voice calls in a stateless serverless environment proves you understand the limitations of the cloud and how to design around them.
3. **Product Mindset:** You built "Hidden Star Detection" and "Unprofitable SKU Alerts". This shows you think like a Product Manager/Founder who cares about the user's ROI.
