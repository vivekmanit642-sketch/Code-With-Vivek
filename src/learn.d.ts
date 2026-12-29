import type { ProgramLanguage } from './programs'
export interface LearnConfig {
  key: string
  language: ProgramLanguage
  source: string
  input: string
  expected?: string
  question: string
  explain: (line: string, index: number) => string
}
export function mountLearn(root: Element | null, config: LearnConfig): void
