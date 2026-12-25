import type { Stage, SubjectId } from '../core/types';

export interface Subject { id: SubjectId; title: string; icon: string; color: string }

export const SUBJECTS: Subject[] = [
  { id: 'math', title: 'Maths', icon: '🔢', color: '#F59E0B' },
  { id: 'english', title: 'English', icon: '🔤', color: '#FF6B6B' },
  { id: 'science', title: 'Science', icon: '🔬', color: '#10B981' },
  { id: 'gp', title: 'Global Perspectives', icon: '🌏', color: '#3B82F6' },
  { id: 'wellbeing', title: 'Wellbeing', icon: '💛', color: '#EC4899' },
  { id: 'art', title: 'Art & Design', icon: '🎨', color: '#8B5CF6' },
  { id: 'music', title: 'Music', icon: '🎵', color: '#F97316' },
  { id: 'computing', title: 'Computing', icon: '🤖', color: '#14B8A6' },
];

// The demo subjects, in picker order. A display marker only: real locking comes with the server (Phase 3).
export const DEMO_SUBJECTS: { id: SubjectId; color: string; blurbs: Partial<Record<Stage, string>> }[] = [
  { id: 'math', color: '#FFB627', blurbs: { 1: 'Counting, adding, shapes, clocks', 2: 'Times tables, money, shapes, clocks', 3: 'Times tables, fractions, area, angles' } },
  { id: 'gp', color: '#4FC8FF', blurbs: { 1: 'Asking questions, taking turns', 2: 'Sources, viewpoints, teamwork', 3: 'Causes, viewpoints, our planet' } },
  { id: 'art', color: '#FF8FC0', blurbs: { 1: 'Mixing colors, lines, patterns', 2: 'Colors, textures, patterns', 3: 'Patterns, mood boards, art detective' } },
];
