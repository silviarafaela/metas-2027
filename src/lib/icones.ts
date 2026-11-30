import {
  Heart, Dumbbell, BookOpen, Briefcase, PiggyBank, Plane, House, Leaf, Brain, Music, Palette, GraduationCap,
  Sparkles, Sun, Moon, Coffee, Apple, Bike, Users, Smile, Star, Flower2, Camera, PenLine, type LucideIcon,
} from 'lucide-react';

export const ICONES: Record<string, LucideIcon> = {
  coracao: Heart, academia: Dumbbell, livro: BookOpen, trabalho: Briefcase, dinheiro: PiggyBank, viagem: Plane,
  casa: House, natureza: Leaf, mente: Brain, musica: Music, arte: Palette, estudo: GraduationCap,
  brilho: Sparkles, sol: Sun, lua: Moon, cafe: Coffee, alimentacao: Apple, bicicleta: Bike,
  pessoas: Users, sorriso: Smile, estrela: Star, flor: Flower2, foto: Camera, escrita: PenLine,
};

export function iconePorNome(nome: string): LucideIcon {
  return ICONES[nome] ?? Star;
}
