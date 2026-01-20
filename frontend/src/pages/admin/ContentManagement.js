import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, BookOpen, FileText, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function ContentManagement({ user }) {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseDialog, setCourseDialog] = useState(false);
  const [noteDialog, setNoteDialog] = useState(false);
  const [quizDialog, setQuizDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  
  const [newCourse, setNewCourse] = useState({
    title: '', description: '', difficulty: 'Beginner', image_url: ''
  });
  
  const [newNote, setNewNote] = useState({
    course_id: '', title: '', content: '', difficulty: 'Beginner'
  });
  
  const [newQuiz, setNewQuiz] = useState({
    course_id: '', title: '', difficulty: 'Beginner',
    questions: [{ question: '', options: ['', '', '', ''], correct_answer: '' }]
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
      if (response.data.length > 0 && !selectedCourse) {
        setSelectedCourse(response.data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post('/courses', newCourse);
      toast.success('Course created successfully');
      setCourseDialog(false);
      setNewCourse({ title: '', description: '', difficulty: 'Beginner', image_url: '' });
      fetchCourses();
    } catch (error) {
      toast.error('Failed to create course');
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notes', { ...newNote, course_id: selectedCourse });
      toast.success('Note created successfully');
      setNoteDialog(false);
      setNewNote({ course_id: '', title: '', content: '', difficulty: 'Beginner' });
    } catch (error) {
      toast.error('Failed to create note');
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      await api.post('/quizzes', { ...newQuiz, course_id: selectedCourse });
      toast.success('Quiz created successfully');
      setQuizDialog(false);
      setNewQuiz({
        course_id: '', title: '', difficulty: 'Beginner',
        questions: [{ question: '', options: ['', '', '', ''], correct_answer: '' }]
      });
    } catch (error) {
      toast.error('Failed to create quiz');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="content-management-page">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate('/admin')} data-testid="back-button">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Content Management</h1>
          <p className="text-muted-foreground">Create and manage courses, notes, and quizzes</p>
        </motion.div>

        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="courses" data-testid="courses-tab">
              <BookOpen className="w-4 h-4 mr-2" />
              Courses
            </TabsTrigger>
            <TabsTrigger value="notes" data-testid="notes-tab">
              <FileText className="w-4 h-4 mr-2" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="quizzes" data-testid="quizzes-tab">
              <Brain className="w-4 h-4 mr-2" />
              Quizzes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            <div className="flex justify-end mb-6">
              <Dialog open={courseDialog} onOpenChange={setCourseDialog}>
                <DialogTrigger asChild>
                  <Button className="rounded-full" data-testid="add-course-button">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Course
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Course</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateCourse} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Title</label>
                      <Input
                        data-testid="course-title"
                        value={newCourse.title}
                        onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Description</label>
                      <Textarea
                        data-testid="course-description"
                        value={newCourse.description}
                        onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Difficulty</label>
                      <select
                        data-testid="course-difficulty"
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                        value={newCourse.difficulty}
                        onChange={(e) => setNewCourse({ ...newCourse, difficulty: e.target.value })}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <Button type="submit" className="w-full" data-testid="create-course-submit">
                      Create Course
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Card key={course.id} className="p-6 border shadow-sm" data-testid={`course-${course.id}`}>
                  <div className="mb-4">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-semibold">
                      {course.difficulty}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-muted-foreground text-sm">{course.description}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="notes">
            <div className="mb-6">
              <div className="flex justify-between items-center">
                <select
                  data-testid="select-course-notes"
                  className="h-10 px-4 rounded-lg border border-input bg-background"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <Dialog open={noteDialog} onOpenChange={setNoteDialog}>
                  <DialogTrigger asChild>
                    <Button className="rounded-full" data-testid="add-note-button">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Note
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Note</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateNote} className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Title</label>
                        <Input
                          data-testid="note-title"
                          value={newNote.title}
                          onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Content</label>
                        <Textarea
                          data-testid="note-content"
                          rows={6}
                          value={newNote.content}
                          onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Difficulty</label>
                        <select
                          data-testid="note-difficulty"
                          className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                          value={newNote.difficulty}
                          onChange={(e) => setNewNote({ ...newNote, difficulty: e.target.value })}
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <Button type="submit" className="w-full" data-testid="create-note-submit">
                        Create Note
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            <Card className="p-8 text-center border shadow-sm">
              <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Select a course and add notes</p>
            </Card>
          </TabsContent>

          <TabsContent value="quizzes">
            <div className="mb-6">
              <div className="flex justify-between items-center">
                <select
                  data-testid="select-course-quiz"
                  className="h-10 px-4 rounded-lg border border-input bg-background"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <Dialog open={quizDialog} onOpenChange={setQuizDialog}>
                  <DialogTrigger asChild>
                    <Button className="rounded-full" data-testid="add-quiz-button">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Quiz
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create New Quiz</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateQuiz} className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Quiz Title</label>
                        <Input
                          data-testid="quiz-title"
                          value={newQuiz.title}
                          onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Difficulty</label>
                        <select
                          data-testid="quiz-difficulty"
                          className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                          value={newQuiz.difficulty}
                          onChange={(e) => setNewQuiz({ ...newQuiz, difficulty: e.target.value })}
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      {newQuiz.questions.map((q, idx) => (
                        <Card key={idx} className="p-4">
                          <h4 className="font-medium mb-3">Question {idx + 1}</h4>
                          <Input
                            data-testid={`quiz-question-${idx}`}
                            placeholder="Question"
                            className="mb-3"
                            value={q.question}
                            onChange={(e) => {
                              const updated = [...newQuiz.questions];
                              updated[idx].question = e.target.value;
                              setNewQuiz({ ...newQuiz, questions: updated });
                            }}
                            required
                          />
                          {q.options.map((opt, optIdx) => (
                            <Input
                              key={optIdx}
                              data-testid={`quiz-option-${idx}-${optIdx}`}
                              placeholder={`Option ${optIdx + 1}`}
                              className="mb-2"
                              value={opt}
                              onChange={(e) => {
                                const updated = [...newQuiz.questions];
                                updated[idx].options[optIdx] = e.target.value;
                                setNewQuiz({ ...newQuiz, questions: updated });
                              }}
                              required
                            />
                          ))}
                          <Input
                            data-testid={`quiz-correct-${idx}`}
                            placeholder="Correct Answer"
                            value={q.correct_answer}
                            onChange={(e) => {
                              const updated = [...newQuiz.questions];
                              updated[idx].correct_answer = e.target.value;
                              setNewQuiz({ ...newQuiz, questions: updated });
                            }}
                            required
                          />
                        </Card>
                      ))}
                      <Button type="submit" className="w-full" data-testid="create-quiz-submit">
                        Create Quiz
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            <Card className="p-8 text-center border shadow-sm">
              <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Select a course and add quizzes</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}