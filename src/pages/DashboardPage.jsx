import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Mail, Phone, ChevronDown, ChevronUp, Search } from 'lucide-react';

const CandidateDetail = ({ candidate, onClose }) => {
    if (!candidate) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 relative animate-fade-in">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 text-3xl leading-none">&times;</button>
                <h2 className="text-2xl font-bold text-primary mb-4">{candidate.profile.name || 'Name Not Found'}</h2>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 mb-4 text-sm text-slate-600">
                    <span className="flex items-center gap-2"><Mail size={16} /> {candidate.profile.email || 'No Email'}</span>
                    <span className="flex items-center gap-2"><Phone size={16} /> {candidate.profile.phone || 'No Phone'}</span>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                    <p className="font-bold">Final Score: <span className="text-primary">{candidate.interview.finalScore}/10</span></p>
                    <p className="mt-1"><b>Summary:</b> {candidate.interview.summary}</p>
                </div>
                <h3 className="font-bold text-lg mb-2">Interview Transcript</h3>
                <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                    {candidate.interview.questions?.map((q, i) => (
                        <div key={i} className="border-b pb-3 last:border-b-0">
                            <p className="font-semibold">Q{i+1}: {q.question}</p>
                            <p className="mt-1 pl-4 bg-slate-50 p-2 rounded"><b>A:</b> {q.answer || 'No answer provided'}</p>
                            <div className="text-xs mt-1 pl-4">Score: {q.score}/10 | Feedback: {q.feedback}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const DashboardPage = () => {
    const { candidates } = useSelector(state => state.interview);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'finalScore', direction: 'desc' });
    const [selectedCandidate, setSelectedCandidate] = useState(null);

    const completedCandidates = useMemo(() => {
        return Object.values(candidates)
            .filter(c => c.interview && c.interview.status === 'completed')
            .filter(c => (c.profile.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
    }, [candidates, searchTerm]);
    
    const sortedCandidates = useMemo(() => {
        let sortableItems = [...completedCandidates];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                let aValue = sortConfig.key === 'finalScore' ? a.interview.finalScore : (a.profile.name || '');
                let bValue = sortConfig.key === 'finalScore' ? b.interview.finalScore : (b.profile.name || '');

                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [completedCandidates, sortConfig]);

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) return null;
        return sortConfig.direction === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />;
    };

    return (
        <div className="bg-white p-4 sm:p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-primary mb-6">Interviewer Dashboard</h1>
            <div className="flex justify-between items-center mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 p-2 border rounded-lg w-64"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-100">
                            <th className="p-3 cursor-pointer" onClick={() => requestSort('name')}>
                                <span className="flex items-center gap-1">Candidate <SortIcon columnKey="name" /></span>
                            </th>
                            <th className="p-3 cursor-pointer" onClick={() => requestSort('finalScore')}>
                               <span className="flex items-center gap-1">Score <SortIcon columnKey="finalScore" /></span>
                            </th>
                            <th className="p-3 hidden md:table-cell">Summary</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedCandidates.length > 0 ? sortedCandidates.map(candidate => (
                            <tr key={candidate.profile.email} onClick={() => setSelectedCandidate(candidate)} className="border-b hover:bg-blue-50 cursor-pointer">
                                <td className="p-3">
                                    <p className="font-semibold">{candidate.profile.name || 'Name Not Found'}</p>
                                    <p className="text-sm text-slate-500">{candidate.profile.email || 'No Email Provided'}</p>
                                </td>
                                <td className="p-3">
                                    <span className="font-bold text-lg text-primary">{candidate.interview.finalScore}</span>/10
                                </td>
                                <td className="p-3 text-sm text-slate-600 max-w-sm truncate hidden md:table-cell">{candidate.interview.summary}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="3" className="text-center p-6 text-slate-500">No completed interviews found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {selectedCandidate && <CandidateDetail candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />}
        </div>
    );
};

export default DashboardPage;