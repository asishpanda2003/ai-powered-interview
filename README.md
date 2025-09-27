# **AI-Powered Interview Assistant**

An AI-powered web application designed to automate and streamline the initial technical screening process for full-stack developers. This tool provides a dynamic, timed interview experience for candidates and a comprehensive dashboard for interviewers to review results, all powered by the Google Gemini API.

## **✨ Features**

### **Core Functionality**

* **🤖 Dynamic AI Interaction:** Powered by the Google Gemini API (gemini-1.5-flash-latest) for question generation, answer evaluation, and final summarization.  
* **📄 Resume Parsing:** Candidates can upload a PDF or DOCX resume to auto-fill their profile (Name, Email, Phone).  
* **🔄 Synced Tabs:** Two primary views, Interviewee and Interviewer, that stay in sync.  
* **💾 Local Persistence:** All candidate data and interview progress is saved to the browser's local storage, allowing users to close and reopen the app without losing data.  
* **👋 Welcome Back Modal:** If a candidate leaves an unfinished interview, they are greeted with a "Welcome Back" modal to resume their session.

### **🗣️ Interviewee Flow**

* **📝 Smart Onboarding:** The chatbot collects any information missing from the resume before the interview begins.  
* **⏱️ Timed, Multi-level Interview:**  
  * A total of 6 questions are generated dynamically.  
  * **2 Easy** (20 seconds), **2 Medium** (60 seconds), **2 Hard** (120 seconds).  
  * A visual timer tracks the time for each question.  
  * Answers are automatically submitted when the time runs out.  
* **📊 Instant Results:** Candidates receive an AI-generated summary and a final score out of 10 upon completion.

### **Dashboard Interviewer Dashboard**

* **📈 Candidate Leaderboard:** A list of all candidates, sortable by name or final score.  
* **🔍 Search Functionality:** Quickly find candidates by name.  
* **📜 Detailed Review:** Clicking on a candidate opens a detailed modal showing:  
  * Their full profile.  
  * The complete interview transcript (all questions, answers, AI feedback, and individual scores).  
  * The final AI-generated summary and score.

## **🛠️ Tech Stack**

* **Frontend:** [React](https://reactjs.org/) (with Vite)  
* **State Management:** [Redux Toolkit](https://redux-toolkit.js.org/) with [Redux Persist](https://github.com/rt2zz/redux-persist)  
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)  
* **Routing:** [React Router](https://reactrouter.com/)  
* **AI:** [Google Gemini API](https://ai.google.dev/)  
* **File Parsing:** pdfjs-dist & mammoth  
* **UI/UX:** lucide-react for icons, react-hot-toast for notifications

## **🚀 Setup and Installation**

To run this project locally, follow these steps:

### **1\. Prerequisites**

* **Node.js:** Make sure you have Node.js (v18 or higher) installed.  
* **Google AI API Key:** You must have a valid API key from [Google AI Studio](https://aistudio.google.com/app/apikey). Ensure billing is enabled on the associated Google Cloud project.

### **2\. Clone the Repository**

git clone \[https://github.com/your-username/ai-interview-assistant.git\](https://github.com/your-username/ai-interview-assistant.git)  
cd ai-interview-assistant

### **3\. Install Dependencies**

npm install

### **4\. Set Up Environment Variables**

* Create a new file named .env in the root of your project directory.  
* Add your Google AI API key to this file:  
  VITE\_GEMINI\_API\_KEY="YOUR\_GOOGLE\_AI\_API\_KEY\_HERE"

### **5\. Run the Application**

Start the development server.

npm run dev

The application should now be running on http://localhost:5173.

## **📂 Project Structure**

The project follows a standard feature-sliced structure for scalability and maintainability.

src/  
├── api/          \# Handles all Gemini API interactions  
├── app/          \# Redux store configuration  
├── components/   \# Reusable UI components (common, dashboard, interview)  
├── features/     \# Redux slices for state management  
├── lib/          \# Utility functions (e.g., resumeParser.js)  
├── pages/        \# Top-level page components for each view  
├── App.jsx       \# Main component with routing  
└── main.jsx      \# Application entry point  
