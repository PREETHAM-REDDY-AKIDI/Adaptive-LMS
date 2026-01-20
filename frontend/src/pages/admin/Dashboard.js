import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, BookOpen, Brain, TrendingUp, LogOut, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function AdminDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/admin/analytics');
      setAnalytics(response.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Mon', attempts: 12 },
    { name: 'Tue', attempts: 19 },
    { name: 'Wed', attempts: 15 },
    { name: 'Thu', attempts: 25 },
    { name: 'Fri', attempts: 22 },
    { name: 'Sat', attempts: 18 },
    { name: 'Sun', attempts: 14 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">Admin Panel</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/admin/users')} data-testid="users-button">
              <Users className="w-4 h-4 mr-2" />
              Users
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/content')} data-testid="content-button">
              <BookOpen className="w-4 h-4 mr-2" />
              Content
            </Button>
            <Button variant="ghost" onClick={onLogout} data-testid="logout-button">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground">Monitor system performance and user activity</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <Card className="p-6 border shadow-sm" data-testid="total-users-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Students</p>
                  <p className="text-3xl font-bold">{analytics?.total_users || 0}</p>
                </div>
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
            <Card className="p-6 border shadow-sm" data-testid="total-courses-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Courses</p>
                  <p className="text-3xl font-bold">{analytics?.total_courses || 0}</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-xl">
                  <BookOpen className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
            <Card className="p-6 border shadow-sm" data-testid="total-quizzes-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Quizzes</p>
                  <p className="text-3xl font-bold">{analytics?.total_quizzes || 0}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Brain className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
            <Card className="p-6 border shadow-sm" data-testid="quiz-attempts-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Quiz Attempts</p>
                  <p className="text-3xl font-bold">{analytics?.total_attempts || 0}</p>
                </div>
                <div className="p-3 bg-rose-100 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-rose-600" />
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 border shadow-sm">
            <h3 className="text-xl font-bold mb-6">Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="attempts" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 border shadow-sm">
            <h3 className="text-xl font-bold mb-4">Recent Quiz Attempts</h3>
            <div className="space-y-3">
              {analytics?.recent_attempts?.slice(0, 5).map((attempt, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg" data-testid={`attempt-${idx}`}>
                  <div>
                    <p className="font-medium">Quiz Attempt</p>
                    <p className="text-sm text-muted-foreground">User: {attempt.user_id.slice(0, 8)}...</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    attempt.score >= 70 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {Math.round(attempt.score)}%
                  </span>
                </div>
              )) || (
                <p className="text-center text-muted-foreground py-8">No recent attempts</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}