import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Home = () => {
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState('Easy'); // Default difficulty
  const [questions, setQuestions] = useState({ long: [], short: [] });
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE_URL}/api/generate-questions`, 
        { subject, difficulty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuestions(res.data.questions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h2 className="text-2xl mb-4">Generate Archetype-Based Questions</h2>
      <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter Subject"
          className="mb-4 p-2 border rounded w-full"
        />
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="mb-4 p-2 border rounded w-full"
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <button 
          onClick={handleGenerate} 
          disabled={loading}
          className={`${loading ? 'bg-blue-300' : 'bg-blue-500 hover:bg-blue-600'} text-white p-2 rounded w-full flex items-center justify-center`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </>
          ) : 'Generate Questions'}
        </button>
      </div>
      {questions.long.length > 0 && (
        <div className="mt-6 w-full max-w-2xl">
          <h3 className="text-xl mb-2">Long Answer Questions (10 marks each):</h3>
          <ul className="list-decimal pl-5 mb-6">
            {questions.long.map((q, i) => (
              <li key={i} className="mb-4">
                <div className="font-semibold mb-1">{q.question}</div>
                <div className="text-sm text-gray-700 mb-1">Total Mark: {q.totalMark}</div>
                <ul className="ml-4 list-disc">
                  {q.breakdown && q.breakdown.map((part, idx) => (
                    <li key={idx} className="mb-1">
                      <span className="font-medium capitalize">{part.level}</span> ({part.mark} mark{part.mark > 1 ? 's' : ''}): {part.text}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <h3 className="text-xl mb-2">Short Answer Questions (2 marks each):</h3>
          <ul className="list-decimal pl-5">
            {questions.short.map((q, i) => (
              <li key={i} className="mb-2">
                <div className="font-semibold">{q.question}</div>
                <div className="text-sm text-gray-600">Level: {q.level}, Mark: {q.mark}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Home;