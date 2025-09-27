import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { extractInfoFromResume, generateQuestion, evaluateAnswer, generateFinalSummary } from '../../api/gemini';
import { parseResume } from '../../lib/resumeParser';

export const processResume = createAsyncThunk('interview/processResume', async (file, { dispatch }) => {
    dispatch(setStatus('parsing'));
    const text = await parseResume(file);
    dispatch(setStatus('extracting'));
    const userInfo = await extractInfoFromResume(text);
    return userInfo;
});

export const startNewInterview = createAsyncThunk('interview/startNewInterview', async (_, { dispatch, getState }) => {
    dispatch(setStatus('generating'));
    const allCandidates = getState().interview.candidates;
    const existingQs = Object.values(allCandidates)
        .filter(c => c.interview && c.interview.questions)
        .flatMap(c => c.interview.questions.map(q => q.question));
    const question = await generateQuestion('Easy', existingQs);
    return { question };
});

export const submitAnswerAndGetNext = createAsyncThunk('interview/submitAnswerAndGetNext', async (answer, { dispatch, getState }) => {
    dispatch(setStatus('evaluating'));
    const state = getState().interview;
    const currentQ = state.questions[state.currentQuestionIndex];
    const evaluation = await evaluateAnswer(currentQ.question, answer);
    dispatch(recordAnswer({ answer, ...evaluation }));
    const nextIndex = state.currentQuestionIndex + 1;
    if (nextIndex >= 6) {
        dispatch(setStatus('summarizing'));
        const finalData = await generateFinalSummary(getState().interview.questions);
        dispatch(endInterview(finalData));
        return { nextQuestion: null, isLast: true };
    }
    dispatch(setStatus('generating'));
    const difficulty = nextIndex < 2 ? 'Easy' : nextIndex < 4 ? 'Medium' : 'Hard';
    const lastQuestionText = currentQ.question; 
    const existingQs = state.questions.map(q => q.question);
    const nextQuestion = await generateQuestion(difficulty, existingQs, lastQuestionText);
    return { nextQuestion, isLast: false };
});

const initialState = {
  candidates: {},
  activeCandidateEmail: null,
  status: 'idle',
  error: null,
  currentQuestionIndex: 0,
  questions: [],
  timer: 20,
};

const interviewSlice = createSlice({
    name: 'interview',
    initialState,
    reducers: {
        setStatus: (state, action) => { state.status = action.payload; },
        setActiveCandidate: (state, action) => {
            const email = action.payload;
            if (!state.candidates[email]) {
                state.candidates[email] = { profile: { email }, interview: null };
            }
            state.activeCandidateEmail = email;
            const candidateData = state.candidates[email];
            if (candidateData.interview && candidateData.interview.status === 'in_progress') {
                state.status = 'in_progress';
                state.currentQuestionIndex = candidateData.interview.currentQuestionIndex;
                state.questions = candidateData.interview.questions;
            } else {
                state.status = 'idle';
                state.currentQuestionIndex = 0;
                state.questions = [];
            }
        },
        updateProfile: (state, action) => {
            const activeEmailKey = state.activeCandidateEmail;
            if (!activeEmailKey || !state.candidates[activeEmailKey]) return;
            const existingCandidate = state.candidates[activeEmailKey];
            const newProfile = { ...existingCandidate.profile, ...action.payload };
            const newEmailKey = newProfile.email;
            if (newEmailKey && newEmailKey !== activeEmailKey) {
                state.candidates[newEmailKey] = { ...existingCandidate, profile: newProfile };
                delete state.candidates[activeEmailKey];
                state.activeCandidateEmail = newEmailKey;
            } else {
                state.candidates[activeEmailKey].profile = newProfile;
            }
        },
        recordAnswer: (state, action) => {
            const { answer, score, feedback } = action.payload;
            state.questions[state.currentQuestionIndex] = { ...state.questions[state.currentQuestionIndex], answer, score, feedback };
        },
        endInterview: (state, action) => {
            const { summary, finalScore } = action.payload;
            state.status = 'completed';
            if (state.activeCandidateEmail) {
                state.candidates[state.activeCandidateEmail].interview = { ...state.candidates[state.activeCandidateEmail].interview, status: 'completed', summary, finalScore, questions: state.questions };
            }
        },
        resetInterview: (state) => {
            state.status = 'idle';
            state.activeCandidateEmail = null;
            state.currentQuestionIndex = 0;
            state.questions = [];
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(processResume.fulfilled, (state, action) => {
                const { name, email, phone } = action.payload;
                const candidateEmail = email || `candidate_${Date.now()}@example.com`;
                state.activeCandidateEmail = candidateEmail;
                state.candidates[candidateEmail] = { profile: { name, email, phone }, interview: null };
                if (!name || !email || !phone) { state.status = 'missing_info'; } 
                else { state.status = 'ready'; }
            })
            .addCase(processResume.rejected, (state, action) => {
                state.status = 'idle';
                state.error = action.error.message;
            })
            .addCase(startNewInterview.fulfilled, (state, action) => {
                state.status = 'in_progress';
                state.currentQuestionIndex = 0;
                state.questions = [{ question: action.payload.question, difficulty: 'Easy' }];
                state.timer = 20;
                if (state.activeCandidateEmail) {
                     state.candidates[state.activeCandidateEmail].interview = { status: 'in_progress', currentQuestionIndex: 0, questions: state.questions };
                }
            })
            .addCase(submitAnswerAndGetNext.fulfilled, (state, action) => {
                if (!action.payload.isLast) {
                    const nextIndex = state.currentQuestionIndex + 1;
                    const difficulty = nextIndex < 2 ? 'Easy' : nextIndex < 4 ? 'Medium' : 'Hard';
                    state.questions.push({ question: action.payload.nextQuestion, difficulty });
                    state.currentQuestionIndex = nextIndex;
                    state.timer = difficulty === 'Easy' ? 20 : difficulty === 'Medium' ? 60 : 120;
                    if (state.activeCandidateEmail) {
                        state.candidates[state.activeCandidateEmail].interview.currentQuestionIndex = state.currentQuestionIndex;
                        state.candidates[state.activeCandidateEmail].interview.questions = state.questions;
                    }
                    state.status = 'in_progress';
                }
            });
    },
});
export const { setStatus, setActiveCandidate, updateProfile, recordAnswer, endInterview, resetInterview } = interviewSlice.actions;
export default interviewSlice.reducer;