import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { processResume, setStatus, updateProfile, startNewInterview, submitAnswerAndGetNext, resetInterview } from '../features/interview/interviewSlice';
import toast from 'react-hot-toast';
import { Upload, UserCheck, MessageSquare, Loader, CheckCircle } from 'lucide-react';

// --- Reusable Components ---
const StatusIndicator = ({ currentStatus }) => {
    const steps = [
        { id: 'idle', label: 'Upload Resume', icon: <Upload/> },
        { id: 'missing_info', label: 'Confirm Details', icon: <UserCheck/> },
        { id: 'in_progress', label: 'Interview', icon: <MessageSquare/> },
        { id: 'completed', label: 'Finished', icon: <CheckCircle/> },
    ];
    
    const getStatusIndex = (s) => {
        if (['parsing', 'extracting', 'ready'].includes(s)) return 1;
        if (['evaluating', 'generating', 'summarizing'].includes(s)) return 2;
        const index = steps.findIndex(step => step.id === s);
        return index > -1 ? index : 0;
    };

    const currentIndex = getStatusIndex(currentStatus);

    return (
        <div className="flex justify-between items-center w-full max-w-lg mx-auto mb-8">
            {steps.map((step, index) => (
                <React.Fragment key={step.id}>
                    <div className="flex flex-col items-center text-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${index <= currentIndex ? 'bg-primary text-white' : 'bg-slate-200 text-slate-500'}`}>
                            {step.icon}
                        </div>
                        <p className={`mt-2 text-sm font-medium ${index <= currentIndex ? 'text-primary' : 'text-slate-500'}`}>{step.label}</p>
                    </div>
                    {index < steps.length - 1 && <div className={`flex-1 h-1 mx-2 ${index < currentIndex ? 'bg-primary' : 'bg-slate-200'}`}></div>}
                </React.Fragment>
            ))}
        </div>
    );
};


const Timer = ({ initialTime, onTimeUp }) => {
    const [time, setTime] = useState(initialTime);

    useEffect(() => {
        setTime(initialTime);
    }, [initialTime]);

    useEffect(() => {
        if (time <= 0) {
            onTimeUp();
            return;
        }
        const interval = setInterval(() => setTime(prev => prev - 1), 1000);
        return () => clearInterval(interval);
    }, [time, onTimeUp]);

    const percentage = (time / initialTime) * 100;
    const color = percentage > 50 ? 'bg-green-500' : percentage > 20 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="w-full my-4">
            <div className="text-center text-2xl font-mono mb-2">{time}s</div>
            <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div className={`${color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

// --- Main Page Component ---
const InterviewPage = () => {
    const dispatch = useDispatch();
    const { status, error, activeCandidateEmail, candidates, questions, currentQuestionIndex, timer } = useSelector(state => state.interview);
    const activeCandidate = activeCandidateEmail ? candidates[activeCandidateEmail] : null;
    
    const [file, setFile] = useState(null);
    const [answer, setAnswer] = useState('');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && (selectedFile.type === "application/pdf" || selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document")) {
            setFile(selectedFile);
        } else {
            toast.error("Please upload a PDF or DOCX file.");
            setFile(null);
        }
    };

    const handleUpload = () => {
        if (file) {
            dispatch(processResume(file));
        } else {
            toast.error("Please select a file first.");
        }
    };

    const handleDetailsSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const profile = Object.fromEntries(formData.entries());
        dispatch(updateProfile(profile));
        dispatch(setStatus('ready'));
    };

    const handleStartInterview = () => {
        dispatch(startNewInterview());
    };

    const handleAnswerSubmit = () => {
        if (!answer.trim() && status === 'in_progress') {
            toast.error("Please provide an answer.");
            return;
        }
        dispatch(submitAnswerAndGetNext(answer));
        setAnswer('');
    };

    const handleTimeUp = () => {
        if (status === 'in_progress') {
            toast.success("Time's up! Submitting your answer.");
            dispatch(submitAnswerAndGetNext(answer || "I did not provide an answer in time."));
            setAnswer('');
        }
    };
    
    const handleReset = () => {
      if (window.confirm("Are you sure you want to start over? All your progress will be lost and cannot be recovered.")) {
          dispatch(resetInterview());
      }
    };

    const renderContent = () => {
        switch (status) {
            case 'idle':
                return (
                    <div className="text-center">
                        <h2 className="text-2xl font-semibold mb-4">Welcome to Your AI Interview</h2>
                        <p className="mb-6 text-slate-600">Upload your resume to begin. We accept PDF and DOCX files.</p>
                        <input type="file" onChange={handleFileChange} className="mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-primary hover:file:bg-blue-100" accept=".pdf,.docx" />
                        <button onClick={handleUpload} disabled={!file} className="bg-primary text-white font-bold py-2 px-6 rounded-lg disabled:bg-slate-400">Upload & Begin</button>
                    </div>
                );
            case 'parsing':
            case 'extracting':
                return <div className="text-center"><Loader className="animate-spin mx-auto mb-4" /> Reading your resume...</div>;
            case 'missing_info':
                return (
                    <div>
                        <h2 className="text-2xl font-semibold mb-4">Please Confirm Your Details</h2>
                        <form onSubmit={handleDetailsSubmit} className="space-y-4">
                            <input type="text" name="name" defaultValue={activeCandidate?.profile?.name || ''} placeholder="Full Name" className="w-full p-2 border rounded" required />
                            <input type="email" name="email" defaultValue={activeCandidate?.profile?.email || ''} placeholder="Email Address" className="w-full p-2 border rounded" required />
                            <input type="tel" name="phone" defaultValue={activeCandidate?.profile?.phone || ''} placeholder="Phone Number" className="w-full p-2 border rounded" required />
                            <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg">Confirm & Proceed</button>
                        </form>
                    </div>
                );
            case 'ready':
                return (
                    <div className="text-center">
                        <h2 className="text-2xl font-semibold mb-2">You're All Set, {activeCandidate?.profile?.name || 'Candidate'}!</h2>
                        <p className="mb-6 text-slate-600">The interview consists of 6 questions. Please answer clearly and concisely.</p>
                        <button onClick={handleStartInterview} className="bg-primary text-white font-bold py-3 px-8 rounded-lg text-lg">Start Interview</button>
                    </div>
                );
            case 'generating':
            case 'evaluating':
            case 'summarizing':
                 return <div className="text-center"><Loader className="animate-spin mx-auto mb-4" /> {status.charAt(0).toUpperCase() + status.slice(1)}...</div>;
            case 'in_progress':
                const currentQuestion = questions[currentQuestionIndex];
                if (!currentQuestion) return <div><Loader className="animate-spin mx-auto" /></div>;
                return (
                    <div>
                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                            <p className="text-sm font-bold text-primary">Question {currentQuestionIndex + 1} of 6 ({currentQuestion.difficulty})</p>
                            <p className="text-lg text-slate-800">{currentQuestion.question}</p>
                        </div>
                        <Timer key={currentQuestionIndex} initialTime={timer} onTimeUp={handleTimeUp} />
                        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows="5" className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary" placeholder="Type your answer here..."></textarea>
                        <button onClick={handleAnswerSubmit} className="mt-4 bg-primary text-white font-bold py-2 px-6 rounded-lg">Submit Answer</button>
                    </div>
                );
            case 'completed':
                return (
                    <div className="text-center">
                        <h2 className="text-2xl font-semibold mb-4 text-green-600">Interview Complete!</h2>
                        <p className="mb-6 text-slate-600">Thank you for your time. The hiring team will be in touch.</p>
                        <div className="bg-slate-100 p-4 rounded-lg text-left">
                            <h3 className="font-bold">Your Score: {activeCandidate?.interview?.finalScore || 'N/A'}/10</h3>
                            <p className="mt-2"><b>Summary:</b> {activeCandidate?.interview?.summary || 'Summary not available.'}</p>
                        </div>
                        <button onClick={handleReset} className="mt-6 bg-slate-600 text-white font-bold py-2 px-6 rounded-lg">Start New Interview</button>
                    </div>
                );
            default:
                return <div>An unknown error occurred. Please refresh.</div>
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
             {status !== 'idle' && <StatusIndicator currentStatus={status} />}
            {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
            {renderContent()}
        </div>
    );
};

export default InterviewPage;