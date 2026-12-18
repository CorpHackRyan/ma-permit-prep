import type { RouteObject } from 'react-router'
import { Layout } from './Layout'
import { RouteError } from './RouteError'

/** Route table shared by the browser router and tests. Feature pages are lazy-loaded. */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('../features/home/HomePage')).HomePage }) },
      { path: 'learn', lazy: async () => ({ Component: (await import('../features/learn/LearnPage')).LearnPage }) },
      { path: 'learn/numbers', lazy: async () => ({ Component: (await import('../features/learn/NumbersPage')).NumbersPage }) },
      { path: 'learn/:topicId', lazy: async () => ({ Component: (await import('../features/learn/LessonPage')).LessonPage }) },
      { path: 'practice', lazy: async () => ({ Component: (await import('../features/practice/PracticePage')).PracticePage }) },
      { path: 'practice/:topicId', lazy: async () => ({ Component: (await import('../features/practice/PracticeRunPage')).PracticeRunPage }) },
      { path: 'review', lazy: async () => ({ Component: (await import('../features/practice/ReviewPage')).ReviewPage }) },
      { path: 'lightning', lazy: async () => ({ Component: (await import('../features/lightning/LightningPage')).LightningPage }) },
      { path: 'signs', lazy: async () => ({ Component: (await import('../features/signs/SignsPage')).SignsPage }) },
      { path: 'exam', lazy: async () => ({ Component: (await import('../features/exam/ExamPage')).ExamPage }) },
      { path: 'progress', lazy: async () => ({ Component: (await import('../features/progress/ProgressPage')).ProgressPage }) },
      { path: 'ready', lazy: async () => ({ Component: (await import('../features/ready/ReadyPage')).ReadyPage }) },
    ],
  },
]
