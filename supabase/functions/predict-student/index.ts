import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { student_id } = await req.json()

    // 1. Fetch data
    const { data: aptitudeData, error: aptError } = await supabaseClient
      .from('aptitude_topics')
      .select('*')
      .eq('student_id', student_id)
      .eq('covered', true)

    if (aptError) throw aptError

    const { data: programmingData, error: progError } = await supabaseClient
      .from('programming_performance')
      .select('*')
      .eq('student_id', student_id)

    if (progError) throw progError

    // 2. Logic (Duplicated for Deno Edge Function)
    const classifyPerformance = (percentage: number) => {
      if (percentage >= 90) return 'Excellent'
      if (percentage >= 80) return 'Strong'
      if (percentage >= 70) return 'Good'
      if (percentage >= 60) return 'Moderate'
      return 'Needs Improvement'
    }

    // Aptitude Calculation
    const aptRecords = aptitudeData.filter((r: any) => r.max_score > 0)
    let aptScore = 0
    let aptStatus = 'NOT COVERED'
    let strongestApt = null
    let weakestApt = null

    if (aptRecords.length > 0) {
      const totalPercentage = aptRecords.reduce((sum: number, r: any) => sum + ((r.score / r.max_score) * 100), 0)
      aptScore = totalPercentage / aptRecords.length
      aptStatus = classifyPerformance(aptScore)

      const sorted = [...aptRecords].map((r: any) => ({ topic: r.topic, percentage: (r.score / r.max_score) * 100 }))
        .sort((a, b) => b.percentage - a.percentage)
      
      strongestApt = sorted[0]?.topic
      weakestApt = sorted[sorted.length - 1]?.topic
    }

    // Programming Calculation
    let topLanguage = null
    let secondaryLanguage = null
    let weakestLanguage = null
    let progScore = 0
    let progStatus = 'NOT COVERED'

    if (programmingData.length > 0) {
      const langMap = new Map()
      let maxQuestions = 0
      programmingData.forEach((r: any) => {
        const p = (r.score_obtained / (r.max_score || 1)) * 100
        const data = langMap.get(r.language) || { sum: 0, count: 0, q: 0 }
        data.sum += p; data.count += 1; data.q += (r.questions_solved || 0)
        langMap.set(r.language, data)
        if (data.q > maxQuestions) maxQuestions = data.q
      })

      const langScores = Array.from(langMap.entries()).map(([lang, data]) => {
        const perf = data.sum / data.count
        const usage = maxQuestions > 0 ? (data.q / maxQuestions) * 100 : 0
        return { lang, score: (0.7 * perf) + (0.3 * usage) }
      }).sort((a, b) => b.score - a.score)

      topLanguage = langScores[0]?.lang
      secondaryLanguage = langScores[1]?.lang
      weakestLanguage = langScores[langScores.length - 1]?.lang

      progScore = programmingData.reduce((sum: number, r: any) => sum + ((r.score_obtained / r.max_score) * 100), 0) / programmingData.length
      progStatus = classifyPerformance(progScore)
    }

    // Domain Recommendation
    const DOMAIN_MAPPING: any = {
      'Java': ['Backend Development', 'Enterprise Application Development', 'Software Engineering', 'API Development', 'Android Development'],
      'Python': ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Data Analytics', 'Automation', 'Backend Development'],
      'C': ['Embedded Systems', 'IoT', 'Systems Programming', 'Operating Systems'],
      'C++': ['Competitive Programming', 'Game Development', 'Systems Programming', 'High Performance Applications'],
      'JavaScript': ['Frontend Development', 'Full Stack Development', 'Web Development', 'Node.js Backend Development'],
    }
    
    const domains = topLanguage ? (DOMAIN_MAPPING[topLanguage] || ['General Software Development']) : ['No Data']
    
    let confidence = 'LIMITED DATA'
    if (aptRecords.length >= 5 && programmingData.length >= 1) confidence = 'HIGH'
    else if (aptRecords.length >= 3) confidence = 'MEDIUM'

    const prediction = {
      student_id,
      aptitude_score: aptScore,
      aptitude_status: aptStatus,
      programming_score: progScore,
      programming_status: progStatus,
      strongest_aptitude_topic: strongestApt,
      weakest_aptitude_topic: weakestApt,
      comfortable_language: topLanguage,
      secondary_language: secondaryLanguage,
      weakest_language: weakestLanguage,
      recommended_domain: domains[0],
      secondary_domains: domains.slice(1),
      confidence,
      prediction_summary: 'Computed by Edge Function'
    }

    const { error: upsertError } = await supabaseClient
      .from('predictions')
      .upsert(prediction, { onConflict: 'student_id' })

    if (upsertError) throw upsertError

    return new Response(
      JSON.stringify(prediction),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
