import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function QuizPage({ user }) {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      const response = await api.get(`/quizzes/${quizId}`);
      setQuiz(response.data);
    } catch (error) {
      const allQuizzes = await api.get('/courses');
      const courses = allQuizzes.data;
      for (let course of courses) {
        const quizzesRes = await api.get(`/courses/${course.id}/quizzes`);
        const found = quizzesRes.data.find(q => q.id === quizId);
        if (found) {
          setQuiz(found);
          break;
        }
      }
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== quiz.questions.length) {
      toast.error('Please answer all questions');
      return;
    }

    let correct = 0;
    const answerDetails = quiz.questions.map((q, idx) => {
      const isCorrect = answers[idx] === q.correct_answer;
      if (isCorrect) correct++;
      return { question: idx, answer: answers[idx], correct: isCorrect };
    });

    const finalScore = (correct / quiz.questions.length) * 100;
    setScore(finalScore);
    setSubmitted(true);

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    try {
      await api.post('/quiz-attempts', {
        quiz_id: quizId,
        score: finalScore,
        answers: answerDetails,
        time_spent: timeSpent
      });
      toast.success('Quiz submitted successfully!');
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading quiz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" data-testid="quiz-page">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate(-1)} data-testid="back-button">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <span className="font-semibold">{quiz.title}</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {!submitted ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-2">{quiz.title}</h1>
              <p className="text-muted-foreground">{quiz.questions.length} questions</p>
            </div>

            <div className="space-y-8">
              {quiz.questions.map((question, idx) => (
                <Card key={idx} className="p-6" data-testid={`question-${idx}`}>
                  <h3 className="text-lg font-semibold mb-4">
                    {idx + 1}. {question.question}
                  </h3>
                  <RadioGroup
                    value={answers[idx]}
                    onValueChange={(value) => setAnswers({ ...answers, [idx]: value })}
                  >
                    {question.options.map((option, optIdx) => (
                      <div key={optIdx} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-100 transition">
                        <RadioGroupItem value={option} id={`q${idx}-opt${optIdx}`} data-testid={`question-${idx}-option-${optIdx}`} />
                        <Label htmlFor={`q${idx}-opt${optIdx}`} className="cursor-pointer flex-1">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </Card>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Button size="lg" className="rounded-full px-12" onClick={handleSubmit} data-testid="submit-quiz-button">
                Submit Quiz
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="p-12 text-center">
              <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
                score >= 70 ? 'bg-emerald-100' : 'bg-rose-100'
              }`}>
                {score >= 70 ? (
                  <Check className="w-12 h-12 text-emerald-600" />
                ) : (
                  <X className="w-12 h-12 text-rose-600" />
                )}
              </div>
              <h2 className="text-3xl font-bold mb-4">Quiz Complete!</h2>
              <p className="text-5xl font-bold text-primary mb-6">{Math.round(score)}%</p>
              <p className="text-muted-foreground mb-8">
                You got {Math.round((score / 100) * quiz.questions.length)} out of {quiz.questions.length} questions correct
              </p>
              <Button className="rounded-full" onClick={() => navigate('/dashboard')} data-testid="back-to-dashboard-button">
                Back to Dashboard
              </Button>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}