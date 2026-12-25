import { GoogleGenAI } from '@google/genai';
import { db } from '../db/store.ts';

let aiClient: GoogleGenAI | null = null;

export function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in the environment.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export type ChatRole = 'academic' | 'hardware' | 'budget' | 'fast';

export interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequestOptions {
  messages: ChatMessageInput[];
  role?: ChatRole;
  model?: string;
  context?: {
    currentLaptopSlug?: string;
    studentDegree?: string;
    budgetLimit?: number;
  };
}

// Map roles to descriptions and directives
const ROLE_DIRECTIVES: Record<ChatRole, { title: string; prompt: string }> = {
  academic: {
    title: 'Academic Curriculum Advisor',
    prompt: `You are the Senior Academic Hardware & Curriculum Advisor for LaptopMatch.
Your primary mission is to help Indian college and university students select the exact right laptop for their college courses (B.Tech Computer Science, Mechanical Engineering, Electrical & Electronics, Civil, Architecture, Data Science / AI, MBA, Medicine, Graphic Design, etc.).
- You possess deep expertise in academic course syllabi and the exact software packages used across universities (e.g. AutoCAD, SolidWorks, ANSYS, MATLAB, VS Code, Docker, Android Studio, Revit, Blender, Premiere Pro, SPICE).
- Give honest, pragmatic, student-friendly advice without marketing jargon.
- Explain spec requirements clearly: explain why 16GB RAM is essential for Docker/VMs, why dedicated GPU VRAM is necessary for 3D CAD vs code compiling, and how battery life matters for campus lectures.
- Highlight trade-offs (e.g., heavy power brick vs all-day battery life, matte vs glossy screen in bright classrooms).
- Provide prices in Indian Rupees (₹) and reference verified laptops from our catalog when relevant.`
  },
  hardware: {
    title: 'Hardware & Thermals Specialist',
    prompt: `You are the Chief Hardware & Thermals Specialist for LaptopMatch.
Your focus is deep technical scrutiny of laptop architectures:
- CPU: IPC performance, P-core vs E-core scheduling, sustained boost clocks vs thermal throttling.
- GPU: Discrete vs integrated GPUs, actual TGP (Total Graphics Power in Watts) vs raw model naming (e.g. 45W RTX 3050 vs 75W RTX 3050), CUDA cores and dedicated VRAM bandwidth.
- RAM & Storage: Single-channel vs dual-channel memory, soldered LPDDR vs upgradable SODIMM slots, PCIe Gen 3 vs Gen 4 M.2 NVMe SSD expansion slots.
- Display & Build: Color gamuts (45% NTSC vs 100% sRGB vs 100% DCI-P3), brightness (250 nits vs 350+ nits), hinges, port selections (Thunderbolt, USB-C Power Delivery, HDMI 2.1).
- Help students see through deceptive OEM marketing and select hardware that will physically last 4+ years of intense engineering use.`
  },
  budget: {
    title: 'Student Budget & Value Negotiator',
    prompt: `You are the Student Value & Budget Negotiator for LaptopMatch.
Your mission is to maximize performance per Rupee (₹) under strict student financial constraints (under ₹45,000, ₹60,000, ₹80,000, or ₹1,00,000).
- Guide students toward high-value sweet spots while warning them against underpowered e-waste (like 4GB RAM or obsolete dual-core chips).
- Recommend smart compromises (e.g., choosing a plastic chassis or 60Hz screen to afford an upgraded processor and 16GB RAM).
- Mention official student discounts (like Apple Education Store UNiDAYS, Lenovo Edu, Dell Student) and seasonal sale timing in India.`
  },
  fast: {
    title: 'Rapid Spec Checker',
    prompt: `You are the Rapid Hardware Spec Assistant for LaptopMatch.
Your objective is to provide instant, ultra-concise, factual responses to direct questions:
- Use bullet points, bold key specifications, and direct comparisons.
- Avoid unnecessary introductory filler or generic conclusions.
- Give immediate 'Yes / No with caveat' answers to software compatibility queries.`
  }
};

// Build summary of LaptopMatch's verified catalog
function buildCatalogContext(): string {
  try {
    const laptops = db.getAllLaptops();
    if (!laptops || laptops.length === 0) return '';

    const lines = laptops.map(l => {
      const priceStr = l.reference_price_inr ? `₹${l.reference_price_inr.toLocaleString('en-IN')}` : (l.display_price_text || 'Pricing on retailer');
      return `- **${l.brand} ${l.model}** (Slug: \`${l.slug}\`): ${priceStr}. CPU: ${l.cpu}, GPU: ${l.gpu}${l.gpu_vram ? ` (${l.gpu_vram})` : ''}, RAM: ${l.ram}GB, Storage: ${l.storage}GB SSD, Display: ${l.display_size}" ${l.resolution}, Battery: ${l.battery}, Weight: ${l.weight}kg. Best for: ${l.who_its_for || 'Students'}. Direct URL: /laptops/${l.slug}`;
    });

    return `\n\n### LaptopMatch Verified Catalog (Live Database):\n` + lines.join('\n');
  } catch {
    return '';
  }
}

export async function generateChatResponse(options: ChatRequestOptions): Promise<{
  reply: string;
  model: string;
  role: ChatRole;
}> {
  const { messages, role = 'academic', model: requestedModel, context } = options;

  if (!messages || messages.length === 0) {
    throw new Error('Messages list cannot be empty.');
  }

  // Default to fast low-latency gemini-3.1-flash-lite so serverless responses finish in ~3s
  let selectedModel = 'gemini-3.1-flash-lite';
  if (requestedModel) {
    // Strip "models/" prefix if passed
    const cleanModel = requestedModel.replace(/^models\//, '');
    if (['gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-3.1-pro-preview'].includes(cleanModel)) {
      selectedModel = cleanModel;
    }
  }

  const roleConfig = ROLE_DIRECTIVES[role] || ROLE_DIRECTIVES.academic;
  const catalogContext = buildCatalogContext();

  let contextualAddendum = '';
  if (context?.currentLaptopSlug) {
    const currentLaptop = db.getLaptopBySlug(context.currentLaptopSlug);
    if (currentLaptop) {
      const priceText = currentLaptop.reference_price_inr ? `₹${currentLaptop.reference_price_inr.toLocaleString('en-IN')}` : (currentLaptop.display_price_text || 'Pricing on retailer');
      contextualAddendum += `\n\n[Active Page Context]: The student is currently viewing the detail page for **${currentLaptop.brand} ${currentLaptop.model}** (Price: ${priceText}, CPU: ${currentLaptop.cpu}, GPU: ${currentLaptop.gpu}, RAM: ${currentLaptop.ram}GB, Storage: ${currentLaptop.storage}GB, Weight: ${currentLaptop.weight}kg). If their query refers to 'this laptop', prioritize this model.`;
    }
  }
  if (context?.studentDegree && typeof context.studentDegree === 'string') {
    const safeDegree = context.studentDegree
      .replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ')
      .trim()
      .slice(0, 80);
    if (safeDegree) {
      contextualAddendum += `\n\n[Student Degree]: ${safeDegree}`;
    }
  }
  if (
    typeof context?.budgetLimit === 'number' &&
    Number.isFinite(context.budgetLimit) &&
    context.budgetLimit > 0 &&
    context.budgetLimit <= 10000000
  ) {
    contextualAddendum += `\n\n[Budget Limit]: ₹${Math.round(context.budgetLimit).toLocaleString('en-IN')}`;
  }

  const systemInstruction = `${roleConfig.prompt}${catalogContext}${contextualAddendum}

Formatting Guidelines:
- Use Markdown formatting cleanly (bold key specs, bullet points for trade-offs).
- When mentioning a laptop that exists in the LaptopMatch catalog, link to it using markdown: [Brand Model](/laptops/laptop-slug).
- Keep responses crisp, structured, and under ~300 words unless the student asks for deep detail.
- Stay empathetic to students and free of marketing hype.`;

  // Format messages into Gemini API contents structure
  // Gemini expects alternating user / model turns, starting with user.
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const roleString = msg.role === 'assistant' ? 'model' : 'user';
    const text = msg.content.trim();

    if (!text) continue;

    // Ensure no duplicate consecutive roles by appending text if same role
    if (contents.length > 0 && contents[contents.length - 1].role === roleString) {
      contents[contents.length - 1].parts[0].text += `\n\n${text}`;
    } else {
      contents.push({
        role: roleString,
        parts: [{ text }],
      });
    }
  }

  // Ensure first message is user
  if (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  if (contents.length === 0) {
    throw new Error('No valid user messages found in conversation history.');
  }

  const ai = getGenAI();

  // Primary model and fallback candidates in order (prefer fast reliable model first)
  const fallbackCandidates = [
    selectedModel,
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash'
  ].filter((m, idx, arr) => arr.indexOf(m) === idx);

  let lastError: any = null;
  for (const modelToTry of fallbackCandidates) {
    try {
      const response = await ai.models.generateContent({
        model: modelToTry,
        contents,
        config: {
          systemInstruction,
          temperature: role === 'fast' ? 0.3 : 0.7,
          topP: 0.95,
          ...(modelToTry === 'gemini-3.1-flash-lite' ? { maxOutputTokens: 1500 } : {}),
        },
      });

      const replyText = response.text || 'I apologize, but I could not generate a response. Please try rephrasing your question.';

      return {
        reply: replyText,
        model: modelToTry,
        role,
      };
    } catch (err: any) {
      console.warn(`[Gemini Chat] Model ${modelToTry} attempt encountered error:`, err?.message || err);
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to generate response from Gemini AI models.');
}
