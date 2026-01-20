import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, FileText, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function CourseLearning({ user }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [notes, setNotes] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const [courseRes, notesRes, quizzesRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/notes`),
        api.get(`/courses/${courseId}/quizzes`)
      ]);
      setCourse(courseRes.data);
      setNotes(notesRes.data);
      setQuizzes(quizzesRes.data);
    } catch (error) {
      toast.error('Failed to load course data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading course...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50" data-testid="course-learning-page">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate('/dashboard')} data-testid="back-button">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-semibold">{course?.title}</span>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
              {course?.difficulty}
            </span>
          </div>
          <h1 className="text-5xl font-bold mb-4">{course?.title}</h1>
          <p className="text-lg text-muted-foreground">{course?.description}</p>
        </motion.div>

        <Tabs defaultValue="notes" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="notes" className="px-6" data-testid="notes-tab">
              <FileText className="w-4 h-4 mr-2" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="px-6" data-testid="quizzes-tab">
              <Brain className="w-4 h-4 mr-2" />
              Quizzes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notes" className="space-y-6">
            {notes.map((note, index) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-8 hover:shadow-xl transition-shadow" data-testid={`note-${note.id}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-2xl font-bold">{note.title}</h3>
                    <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-semibold">
                      {note.difficulty}
                    </span>
                  </div>
                  <div className="prose max-w-none">
                    <p className="text-muted-foreground whitespace-pre-wrap">{note.content}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
            {notes.length === 0 && (
              <Card className="p-12 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No notes available for this course yet</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="quizzes" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {quizzes.map((quiz, index) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    data-testid={`quiz-card-${quiz.id}`}
                    className="p-6 hover:shadow-2xl hover:shadow-primary/10 transition-all cursor-pointer border-none"
                    onClick={() => navigate(`/quiz/${quiz.id}`)}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-primary/10 rounded-xl">
                        <Brain className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold">{quiz.title}</h3>
                        <p className="text-sm text-muted-foreground">{quiz.questions?.length || 0} questions</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold">
                        {quiz.difficulty}
                      </span>
                      <Button size="sm" className="rounded-full">
                        Start Quiz
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
            {quizzes.length === 0 && (
              <Card className="p-12 text-center">
                <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No quizzes available for this course yet</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}