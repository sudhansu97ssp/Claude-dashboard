import { QUESTIONS_F1 } from './questionsF1';
import { QUESTIONS_F2 } from './questionsF2';
import { QUESTIONS_F3 } from './questionsF3';
import { QUESTIONS_F4 } from './questionsF4';
import { QUESTIONS_F5 } from './questionsF5';
import { QUESTIONS_J1 } from './questionsJ1';
import { QUESTIONS_J2 } from './questionsJ2';
import { QUESTIONS_J3 } from './questionsJ3';
import { QUESTIONS_J4 } from './questionsJ4';
import { QUESTIONS_J5 } from './questionsJ5';
import { QUESTIONS_JA1 } from './questionsJa1';
import { QUESTIONS_JA2 } from './questionsJa2';
import { QUESTIONS_JA3 } from './questionsJa3';
import { QUESTIONS_JA4 } from './questionsJa4';
import { QUESTIONS_JA5 } from './questionsJa5';
import { QUESTIONS_P1 } from './questionsP1';
import { QUESTIONS_P2 } from './questionsP2';
import { QUESTIONS_P3 } from './questionsP3';
import { QUESTIONS_P4 } from './questionsP4';
import { QUESTIONS_P5 } from './questionsP5';
import type { ExamQuestion } from '../types/certification';

export const QUESTIONS: ExamQuestion[] = [
  ...QUESTIONS_F1,
  ...QUESTIONS_F2,
  ...QUESTIONS_F3,
  ...QUESTIONS_F4,
  ...QUESTIONS_F5,
  ...QUESTIONS_P1,
  ...QUESTIONS_P2,
  ...QUESTIONS_P3,
  ...QUESTIONS_P4,
  ...QUESTIONS_P5,
  ...QUESTIONS_J1,
  ...QUESTIONS_J2,
  ...QUESTIONS_J3,
  ...QUESTIONS_J4,
  ...QUESTIONS_J5,
  ...QUESTIONS_JA1,
  ...QUESTIONS_JA2,
  ...QUESTIONS_JA3,
  ...QUESTIONS_JA4,
  ...QUESTIONS_JA5,
];
