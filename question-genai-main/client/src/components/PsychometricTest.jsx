import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PsychometricTest = () => {
  const [answers, setAnswers] = useState(Array(10).fill(0)); // 0 for No, 1 for Yes
  const navigate = useNavigate();

  const questions = [
    "Do you like ice cream?",
    "Do you like horror films?",
    "Do you enjoy solving puzzles?",
    "Do you prefer reading books over watching movies?",
    "Do you like outdoor activities?",
    "Do you enjoy learning new things?",
    "Do you like working in teams?",
    "Do you prefer sweet foods over savory?",
    "Do you enjoy traveling?",
    "Do you like animals?"
  ];

  const handleChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/api/psychometric`, { answers }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/home');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-2xl">
        <h2 className="text-2xl mb-4">Psychometric Test</h2>
        {questions.map((q, i) => (
          <div key={i} className="mb-4">
            <p className="mb-2">{q}</p>
            <select
              onChange={(e) => handleChange(i, Number(e.target.value))}
              value={answers[i]}
              className="p-2 border rounded w-full"
            >
              <option value={0}>No</option>
              <option value={1}>Yes</option>
            </select>
          </div>
        ))}
        <button type="submit" className="bg-green-500 text-white p-2 rounded w-full hover:bg-green-600">Submit</button>
      </form>
    </div>
  );
};

export default PsychometricTest;