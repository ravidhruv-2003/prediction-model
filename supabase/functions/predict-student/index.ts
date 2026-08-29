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
    // USE SERVICE ROLE KEY to bypass RLS for server-side operations
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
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

    // Domain Recommendation via Gemini AI
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
    let recommended_domain = 'General Software Development'
    let secondary_domains: string[] = []
    let confidence = 'LIMITED DATA'
    let prediction_summary = 'Insufficient data to generate AI insights.'

    if (GEMINI_API_KEY && (aptRecords.length > 0 || programmingData.length > 0)) {
      try {
        const prompt = `
          Analyze the following student performance data and recommend suitable technical career domains.
          
          Aptitude Score: ${aptScore.toFixed(1)}% (${aptStatus})
          Strongest Aptitude Topic: ${strongestApt || 'N/A'}
          Weakest Aptitude Topic: ${weakestApt || 'N/A'}
          
          Programming Score: ${progScore.toFixed(1)}% (${progStatus})
          Most Comfortable Language: ${topLanguage || 'N/A'}
          Secondary Language: ${secondaryLanguage || 'N/A'}
          Weakest Language: ${weakestLanguage || 'N/A'}
          
          Based on this profile, provide a JSON response (without markdown formatting) with exactly this structure:
          {
            "recommended_domain": "Primary Technical Career Path (e.g., Backend Engineering, Data Science)",
            "secondary_domains": ["Path 2", "Path 3"],
            "confidence": "HIGH" | "MEDIUM" | "LOW",
            "prediction_summary": "A 2-sentence personalized summary explaining why these domains are a good fit and what they should focus on improving."
          }
        `

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: "application/json"
            }
          })
        })

        const geminiData = await response.json()
        if (geminiData.candidates?.[0]?.content?.parts?.[0]?.text) {
          const result = JSON.parse(geminiData.candidates[0].content.parts[0].text)
          recommended_domain = result.recommended_domain || recommended_domain
          secondary_domains = result.secondary_domains || []
          confidence = result.confidence || confidence
          prediction_summary = result.prediction_summary || 'AI generated insight.'
        }
      } catch (e) {
        console.error("Gemini API Error:", e)
        prediction_summary = 'Failed to generate AI insights. Using deterministic fallback.'
        
        // Fallback deterministic logic
        const DOMAIN_MAPPING: any = {
          'Java': ['Backend Development', 'Enterprise Application Development', 'Android Development'],
          'Python': ['Artificial Intelligence', 'Data Science', 'Backend Development'],
          'C': ['Embedded Systems', 'IoT', 'Systems Programming'],
          'C++': ['Game Development', 'High Performance Applications'],
          'JavaScript': ['Frontend Development', 'Full Stack Development', 'Node.js Backend'],
        }
        const fallbackDomains = topLanguage ? (DOMAIN_MAPPING[topLanguage] || ['General Software Development']) : ['No Data']
        recommended_domain = fallbackDomains[0]
        secondary_domains = fallbackDomains.slice(1)
        if (aptRecords.length >= 5 && programmingData.length >= 1) confidence = 'HIGH'
        else if (aptRecords.length >= 3) confidence = 'MEDIUM'
      }
    } else if (!GEMINI_API_KEY) {
       prediction_summary = 'AI insights disabled (API key missing). Using deterministic fallback.'
       const DOMAIN_MAPPING: any = {
          'Java': ['Backend Development', 'Enterprise Application Development', 'Android Development'],
          'Python': ['Artificial Intelligence', 'Data Science', 'Backend Development'],
          'C': ['Embedded Systems', 'IoT', 'Systems Programming'],
          'C++': ['Game Development', 'High Performance Applications'],
          'JavaScript': ['Frontend Development', 'Full Stack Development', 'Node.js Backend'],
        }
        const fallbackDomains = topLanguage ? (DOMAIN_MAPPING[topLanguage] || ['General Software Development']) : ['No Data']
        recommended_domain = fallbackDomains[0]
        secondary_domains = fallbackDomains.slice(1)
    }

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
      recommended_domain,
      secondary_domains,
      confidence,
      prediction_summary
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
