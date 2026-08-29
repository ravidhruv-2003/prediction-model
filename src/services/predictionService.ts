import type { Database } from '../types/supabase';

type AptitudeRecord = Database['public']['Tables']['aptitude_topics']['Row'];
type ProgrammingRecord = Database['public']['Tables']['programming_performance']['Row'];

export const classifyPerformance = (percentage: number): string => {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 80) return 'Strong';
  if (percentage >= 70) return 'Good';
  if (percentage >= 60) return 'Moderate';
  return 'Needs Improvement';
};

export const calculateAptitudeScore = (records: AptitudeRecord[]) => {
  const coveredRecords = records.filter(r => r.covered && r.max_score > 0);
  if (coveredRecords.length === 0) {
    return { score: 0, status: 'NOT COVERED', coveredCount: 0 };
  }

  const totalPercentage = coveredRecords.reduce((sum, r) => {
    return sum + ((r.score || 0) / (r.max_score || 1)) * 100;
  }, 0);

  const averageScore = totalPercentage / coveredRecords.length;
  return { 
    score: Number(averageScore.toFixed(2)), 
    status: classifyPerformance(averageScore),
    coveredCount: coveredRecords.length
  };
};

export const findStrongTopics = (records: AptitudeRecord[], limit: number = 3) => {
  const coveredRecords = records.filter(r => r.covered && r.max_score > 0);
  return coveredRecords
    .map(r => ({ topic: r.topic, percentage: ((r.score || 0) / (r.max_score || 1)) * 100 }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, limit);
};

export const findWeakTopics = (records: AptitudeRecord[], limit: number = 3) => {
  const coveredRecords = records.filter(r => r.covered && r.max_score > 0);
  return coveredRecords
    .map(r => ({ topic: r.topic, percentage: ((r.score || 0) / (r.max_score || 1)) * 100 }))
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, limit);
};

export const calculateLanguageComfort = (records: ProgrammingRecord[]) => {
  if (records.length === 0) return { languages: [], topLanguage: null };

  const langMap = new Map<string, { totalPercentage: number, count: number, questionsSolved: number }>();

  records.forEach(r => {
    const lang = r.language;
    if (!langMap.has(lang)) {
      langMap.set(lang, { totalPercentage: 0, count: 0, questionsSolved: 0 });
    }
    const data = langMap.get(lang)!;
    const percentage = r.max_score > 0 ? ((r.score_obtained || 0) / r.max_score) * 100 : 0;
    data.totalPercentage += percentage;
    data.count += 1;
    data.questionsSolved += (r.questions_solved || 0);
  });

  // Normalize usage across languages (find max questions solved to normalize)
  let maxQuestions = 0;
  langMap.forEach(data => {
    if (data.questionsSolved > maxQuestions) maxQuestions = data.questionsSolved;
  });

  const languageScores = Array.from(langMap.entries()).map(([language, data]) => {
    const perfScore = data.totalPercentage / data.count;
    
    let comfortScore = perfScore;
    if (maxQuestions > 0) {
      const usageScore = (data.questionsSolved / maxQuestions) * 100;
      comfortScore = (0.7 * perfScore) + (0.3 * usageScore);
    }

    return {
      language,
      performanceScore: Number(perfScore.toFixed(2)),
      questionsSolved: data.questionsSolved,
      comfortScore: Number(comfortScore.toFixed(2)),
      status: classifyPerformance(perfScore)
    };
  });

  languageScores.sort((a, b) => b.comfortScore - a.comfortScore);

  return {
    languages: languageScores,
    topLanguage: languageScores.length > 0 ? languageScores[0] : null,
    secondaryLanguage: languageScores.length > 1 ? languageScores[1] : null,
    weakestLanguage: languageScores.length > 0 ? languageScores[languageScores.length - 1] : null
  };
};

const DOMAIN_MAPPING: Record<string, string[]> = {
  'Java': ['Backend Development', 'Enterprise Application Development', 'Software Engineering', 'API Development', 'Android Development'],
  'Python': ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Data Analytics', 'Automation', 'Backend Development'],
  'C': ['Embedded Systems', 'IoT', 'Systems Programming', 'Operating Systems'],
  'C++': ['Competitive Programming', 'Game Development', 'Systems Programming', 'High Performance Applications'],
  'JavaScript': ['Frontend Development', 'Full Stack Development', 'Web Development', 'Node.js Backend Development'],
  'TypeScript': ['Frontend Development', 'Full Stack Development', 'Web Application Development'],
  'C#': ['.NET Development', 'Backend Development', 'Game Development', 'Enterprise Software']
};

export const recommendDomains = (topLanguage: string | null) => {
  if (!topLanguage) return { recommended: 'No Data', secondary: [] };

  const domains = DOMAIN_MAPPING[topLanguage] || ['General Software Development'];
  return {
    recommended: domains[0],
    secondary: domains.slice(1)
  };
};

export const calculateConfidence = (aptitudeCovered: number, programmingLanguages: number, totalQuestions: number) => {
  if (aptitudeCovered === 0 && programmingLanguages === 0) return 'LIMITED DATA';
  
  if (aptitudeCovered >= 5 && programmingLanguages >= 1 && totalQuestions >= 15) {
    return 'HIGH';
  }
  
  if (aptitudeCovered >= 3 || (programmingLanguages >= 1 && totalQuestions >= 5)) {
    return 'MEDIUM';
  }
  
  return 'LIMITED DATA';
};

export const generateOverallProfile = (aptitudeScore: number, programmingScore: number) => {
  if (aptitudeScore === 0 && programmingScore === 0) return 'No Data';

  const isAptitudeStrong = aptitudeScore >= 70;
  const isAptitudeWeak = aptitudeScore > 0 && aptitudeScore < 60;
  const isProgrammingStrong = programmingScore >= 70;
  const isProgrammingWeak = programmingScore > 0 && programmingScore < 60;

  if (isAptitudeStrong && isProgrammingStrong) return 'Balanced Technical Profile';
  if (isAptitudeStrong && isProgrammingWeak) return 'Strong Logical Foundation – Programming Needs Improvement';
  if (isAptitudeWeak && isProgrammingStrong) return 'Strong Programming Potential – Aptitude Needs Improvement';
  if (isAptitudeWeak && isProgrammingWeak) return 'Foundation Development Required';
  if (isProgrammingStrong && !isAptitudeWeak) return 'Programming-Oriented Profile';
  if (isAptitudeStrong && !isProgrammingWeak) return 'Strong Analytical Potential';
  
  return 'Developing Profile';
};

const SUGGESTION_MAPPING: Record<string, string> = {
  'Number System': 'Practice divisibility rules, HCF, LCM, remainders and numerical problem solving.',
  'Percentage': 'Practice percentage conversion, percentage increase/decrease, profit-loss and comparison problems.',
  'Number Series': 'Practice identifying arithmetic, geometric and mixed numerical patterns.',
  'Coding Decoding': 'Practice alphabet positions, substitution patterns and logical encoding problems.',
  'Direction Sense': 'Practice direction diagrams, distance calculations and coordinate-based reasoning.',
  'Ranking Test': 'Practice ordering, ranking and position-based reasoning problems.',
  'Statement & Conclusion': 'Practice identifying logical relationships, assumptions and valid conclusions.',
  'Odd One Out': 'Practice classification, pattern recognition and identifying common properties.',
  'Alphabet Series': 'Practice alphabet positions, sequences and pattern-based reasoning.'
};

export const generateSuggestions = (weakAptitudeTopics: any[], languageComfort: any) => {
  const suggestions: { category: string, topic: string, suggestion: string, priority: string }[] = [];

  // Aptitude
  weakAptitudeTopics.forEach(topic => {
    if (topic.percentage < 70) {
      suggestions.push({
        category: 'Aptitude',
        topic: topic.topic,
        suggestion: SUGGESTION_MAPPING[topic.topic] || `Practice more problems related to ${topic.topic}.`,
        priority: topic.percentage < 60 ? 'HIGH' : 'MEDIUM'
      });
    }
  });

  // Programming
  if (languageComfort.topLanguage) {
    suggestions.push({
      category: 'Programming',
      topic: languageComfort.topLanguage.language,
      suggestion: `Continue ${languageComfort.topLanguage.language} problem solving to build on your strengths.`,
      priority: 'LOW'
    });
  }

  if (languageComfort.weakestLanguage && languageComfort.weakestLanguage.language !== languageComfort.topLanguage?.language) {
    suggestions.push({
      category: 'Programming',
      topic: languageComfort.weakestLanguage.language,
      suggestion: `Increase ${languageComfort.weakestLanguage.language} problem-solving activity.`,
      priority: 'HIGH'
    });
  }

  return suggestions;
};
