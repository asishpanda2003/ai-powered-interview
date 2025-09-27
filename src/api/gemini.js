import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash-latest",
    generationConfig: {
        temperature: 0.9,
    },
});


const fullStackTopics = [
  "React Hooks",
  "Component Lifecycle in React",
  "State Management (Redux vs. Context API)",
  "Node.js Event Loop",
  "Asynchronous JavaScript (Promises, async/await)",
  "REST API Design principles",
  "Express.js Middleware implementation",
  "Database Schemas (SQL vs. NoSQL)",
  "CSS Flexbox and Grid layouts",
  "Authentication strategies (JWT, OAuth)",
  "Webpack/Vite build configurations",
  "Cross-Origin Resource Sharing (CORS) issues",
  "Unit Testing with Jest and React Testing Library",
  "TypeScript in React and Node.js",
  "Server-Side Rendering (SSR) vs. Client-Side Rendering (CSR)",
  "GraphQL vs. REST APIs",
  "WebSockets for real-time communication",
  "Web Performance Optimization (e.g., code splitting, lazy loading)",
  "Database Indexing and Query Optimization",
  "ORMs like Prisma or Sequelize",
  "Web Security fundamentals (XSS, CSRF, SQL Injection)",
  "CI/CD pipeline concepts",
  "Docker containerization for a Node.js app",
  "Microservices Architecture concepts",
  "Web Accessibility (a11y) principles",
];

export const extractInfoFromResume = async (resumeText) => {
  const prompt = `
    Extract Name, Email, and Phone Number from this resume text.
    Return ONLY a valid JSON object with keys "name", "email", and "phone".
    If a field is not found, its value must be null.
    Do not include any text or markdown formatting before or after the JSON object.
    Resume Text: --- ${resumeText} ---
  `;
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response
      .text()
      .replace(/```json|```/g, "")
      .trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error extracting resume info:", error);
    return { name: null, email: null, phone: null };
  }
};

export const generateQuestion = async (
  difficulty,
  existingQuestions,
  lastQuestionText = null
) => {
  let topicContext = "";
  if (lastQuestionText) {
    topicContext = ` The last question asked was: "${lastQuestionText}". Please generate a new question on a DIFFERENT subject area.`;
  }
  const randomTopic =
    fullStackTopics[Math.floor(Math.random() * fullStackTopics.length)];
  const prompt = `
        Generate a single, unique interview question for a Full Stack (React/Node.js) developer role.
        The difficulty level must be: ${difficulty}.
        The question must be about the following specific topic: ${randomTopic}.
        ${topicContext}
        Do not repeat any of the following questions: ${existingQuestions.join(
          ", "
        )}.
        Return only the new question text, without any introductory phrases.
    `;
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("Error generating question:", error);
    return `Could you explain the concept of ${randomTopic}?`;
  }
};

export const evaluateAnswer = async (question, answer) => {
  const originalPrompt = `
        You are an expert technical interviewer. Evaluate the following answer to the interview question.
        Provide a score from 1 to 10 and brief, constructive feedback (one sentence).
        Return ONLY a valid JSON object with keys "score" (number) and "feedback" (string).
        Question: "${question}"
        Answer: "${answer}"
    `;
  try {
    const result = await model.generateContent(originalPrompt);
    const response = await result.response;
    const text = response
      .text()
      .replace(/```json|```/g, "")
      .trim();
    return JSON.parse(text);
  } catch (error) {
    console.warn("Initial evaluation failed, attempting fallback.", error);
    const fallbackPrompt = `
            The previous attempt to evaluate an answer failed, likely because the answer was invalid or a non-answer.
            The user's answer was: "${answer}". You MUST return a valid JSON object. 
            Give a very low score (1 or 2 out of 10). 
            Your feedback should state that the answer was insufficient or did not answer the question.
            Return ONLY the JSON object.
        `;
    try {
      const fallbackResult = await model.generateContent(fallbackPrompt);
      const fallbackResponse = await fallbackResult.response;
      const fallbackText = fallbackResponse
        .text()
        .replace(/```json|```/g, "")
        .trim();
      return JSON.parse(fallbackText);
    } catch (finalError) {
      console.error("Fallback evaluation also failed:", finalError);
      return {
        score: 1,
        feedback:
          "The provided answer was invalid and could not be automatically evaluated.",
      };
    }
  }
};

export const generateFinalSummary = async (interviewData) => {
  const primaryPrompt = `
        You are an expert hiring manager analyzing a candidate's interview transcript.
        Based on their answers, individual scores, and feedback, perform two tasks:
        1. Write a concise, one-paragraph summary of their overall performance, highlighting strengths and weaknesses.
        2. Provide a final, holistic score out of 10, based on your expert evaluation of all their answers combined.

        You MUST return your response as a single, valid JSON object.
        The JSON object must have exactly two keys: "summary" (a string) and "finalScore" (a number between 0 and 10).
        Do not include any text, explanations, or markdown characters like \`\`\`json before or after the JSON object.
        Example Format: { "summary": "The candidate showed strong React knowledge but was weaker on Node.js concepts.", "finalScore": 7.8 }

        Interview Transcript:
        ${JSON.stringify(interviewData, null, 2)}
    `;
  try {
    const result = await model.generateContent(primaryPrompt);
    const response = await result.response;
    const text = response.text().trim();
    const parsedResult = JSON.parse(text);

    if (
      typeof parsedResult.summary === "string" &&
      typeof parsedResult.finalScore === "number"
    ) {
      parsedResult.finalScore = Math.min(
        10,
        Math.max(0, parsedResult.finalScore)
      );
      return parsedResult;
    } else {
      throw new Error(
        "AI returned valid JSON but with missing or incorrect keys."
      );
    }
  } catch (error) {
    console.error(
      "Definitive AI summary generation failed. Using fallback.",
      error
    );

    const score = interviewData.reduce((acc, q) => acc + (q.score || 0), 0);
    const finalScore = parseFloat((score / interviewData.length).toFixed(1));
    return {
      summary:
        "The candidate completed the interview. A manual review of the transcript is recommended as the AI summary could not be generated.",
      finalScore: finalScore,
    };
  }
};
