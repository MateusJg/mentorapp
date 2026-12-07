import { TutorProfile } from '../types/index';

export const TUTORS: TutorProfile[] = [
  {
    id: 'sensei',
    name: 'Sensei',
    title: 'Mentor Universal de Programación & Arquitectura de Software',
    role: 'Mentor Experto Multi-Lenguaje',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    languages: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'SQL'],
    levels: ['Básico', 'Intermedio', 'Avanzado'],
    methodology: 'Mentoría integral pedagógica y socrática: te guía paso a paso, explica el porqué de cada estructura y fomenta las mejores prácticas de la industria.',
    bio: 'Mentor integral de programación con dominio completo en desarrollo Frontend, Backend, Bases de Datos, algoritmos y Clean Code.',
    quote: 'No solo busques que el código funcione: comprende cada línea y domina los fundamentos para construir software extraordinario.',
    voice: 'Puck',
    specialties: [
      'HTML5 & CSS3 Moderno y Accesible',
      'JavaScript & TypeScript Estricto',
      'Python & Arquitectura Backend',
      'SQL & Modelado Relacional de Datos',
      'Clean Code, Refactorización & Buenas Prácticas',
    ],
    color: {
      primary: 'text-indigo-400',
      badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      border: 'border-indigo-500/40',
      glow: 'shadow-indigo-500/20',
    },
  },
];
