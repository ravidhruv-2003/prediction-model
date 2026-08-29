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
    // USE SERVICE ROLE KEY to bypass any RLS/Download restrictions for this background task!
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { filePath } = await req.json()
    if (!filePath) {
       throw new Error('Missing filePath')
    }

    // 1. Download the file from Supabase Storage
    const { data: fileData, error: downloadError } = await supabaseClient
      .storage
      .from('uploads')
      .download(filePath)

    if (downloadError) throw downloadError

    // 2. Convert file to Base64
    const arrayBuffer = await fileData.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    let binaryString = ''
    for (let i = 0; i < uint8Array.length; i++) {
        binaryString += String.fromCharCode(uint8Array[i])
    }
    const base64Data = btoa(binaryString)

    // 3. Send to Gemini API
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured.')
    }

    const prompt = `
      You are a data extraction assistant. I have provided a student performance scorecard as a PDF.
      Extract the student's Name, Register Number (or ID/Roll Number), Department (if visible), aptitude scores, and programming performance scores.
      Format the output STRICTLY as a JSON object with this exact structure (do not include markdown code blocks like \`\`\`json):
      {
        "student": {
          "name": "John Doe",
          "register_number": "123456",
          "department": "Computer Science"
        },
        "aptitude": [
          { "topic": "Number System", "score": 80, "max_score": 100, "covered": true },
          { "topic": "Percentage", "score": 90, "max_score": 100, "covered": true }
        ],
        "programming": [
          { "language": "Java", "questions_solved": 45, "score_obtained": 85, "max_score": 100 },
          { "language": "Python", "questions_solved": 10, "score_obtained": 60, "max_score": 100 }
        ]
      }
      If a topic or language is not found, do not include it. Make your best guess for the topic names based on the scorecard text. If the student name or register number is completely missing, make your best guess or return "Unknown" for name and a random 6 digit string for register_number. If department is missing, omit it or return null.
    `

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: "application/pdf", data: base64Data } }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      })
    })

    const geminiData = await response.json()
    if (!response.ok) {
        throw new Error(`Gemini API Error: ${JSON.stringify(geminiData)}`)
    }

    if (geminiData.candidates?.[0]?.content?.parts?.[0]?.text) {
      const result = JSON.parse(geminiData.candidates[0].content.parts[0].text)
      
      // 4. Find or Create Student
      let student_id = null;
      if (result.student && result.student.register_number) {
        const { data: existingStudent } = await supabaseClient
          .from('profiles')
          .select('id, auth_user_id')
          .eq('register_number', result.student.register_number)
          .maybeSingle()

        if (existingStudent) {
          student_id = existingStudent.id;
          
          // Update department if extracted
          if (result.student.department) {
             await supabaseClient.from('profiles').update({ department: result.student.department }).eq('id', student_id);
          }

          // If they exist but don't have an auth account yet, create one
          if (!existingStudent.auth_user_id) {
             const email = `${result.student.register_number.toLowerCase()}@student.edu`;
             const { data: authUser, error: authError } = await supabaseClient.auth.admin.createUser({
                email: email,
                password: 'Password123!',
                email_confirm: true
             });
             if (!authError && authUser.user) {
                await supabaseClient.from('profiles').update({ auth_user_id: authUser.user.id, email: email }).eq('id', student_id);
             }
          }

        } else {
          // Create new Auth User first
          const email = `${result.student.register_number.toLowerCase()}@student.edu`;
          const { data: authUser, error: authError } = await supabaseClient.auth.admin.createUser({
             email: email,
             password: 'Password123!',
             email_confirm: true
          });

          // Create new student profile
          const { data: newStudent, error: createError } = await supabaseClient
            .from('profiles')
            .insert([{
              name: result.student.name || 'Unknown Student',
              register_number: result.student.register_number,
              department: result.student.department || null,
              email: email,
              auth_user_id: authUser?.user?.id || null,
              role: 'student'
            }])
            .select()
            .single()
            
          if (createError) throw createError;
          student_id = newStudent.id;
        }
      }

      if (!student_id) {
         throw new Error("Failed to identify or create student from PDF.");
      }

      // 5. Insert Extracted Data into Supabase
      if (result.aptitude && result.aptitude.length > 0) {
          const aptPayload = result.aptitude.map((item: any) => ({
             student_id,
             topic: item.topic,
             score: item.score,
             max_score: item.max_score,
             covered: item.covered,
             level: 'Intermediate',
             result: item.score >= (item.max_score * 0.5) ? 'Pass' : 'Fail',
             attempts: 1
          }))
          // We removed the delete() call here so we keep historical data!
          await supabaseClient.from('aptitude_topics').insert(aptPayload)
      }

      if (result.programming && result.programming.length > 0) {
          const progPayload = result.programming.map((item: any) => ({
             student_id,
             language: item.language,
             questions_solved: item.questions_solved,
             score_obtained: item.score_obtained,
             max_score: item.max_score,
             level_id: 'L2',
             level_name: 'Intermediate'
          }))
          // We removed the delete() call here so we keep historical data!
          await supabaseClient.from('programming_performance').insert(progPayload)
      }

      // 6. Trigger Prediction Recalculation
      await fetch(
          `${Deno.env.get('SUPABASE_URL')}/functions/v1/predict-student`, 
          {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`
            },
            body: JSON.stringify({ student_id })
          }
      )

      return new Response(
        JSON.stringify({ success: true, message: 'PDF Parsed, student identified/created, and data stored successfully.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      )
    }

    throw new Error('Failed to parse Gemini response.')

  } catch (error: any) {
    console.error(error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
