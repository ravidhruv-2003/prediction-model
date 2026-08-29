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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { name, registerNumber, department, year, email } = await req.json()

    if (!registerNumber) {
      throw new Error('Register number is required')
    }

    // 1. Check if profile already exists
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('id, auth_user_id')
      .eq('register_number', registerNumber)
      .maybeSingle()

    if (existingProfile && existingProfile.auth_user_id) {
       throw new Error('A student with this register number already exists and has an auth account.')
    }

    let authUserId = existingProfile?.auth_user_id;

    // 2. Create Auth User if needed
    if (!authUserId) {
        // The auth email MUST be the register number for Login.tsx to work
        const authEmail = `${registerNumber.toLowerCase().trim()}@student.edu`;
        const { data: authUser, error: authError } = await supabaseClient.auth.admin.createUser({
            email: authEmail,
            password: 'MZCET@123', // Default password requested by user
            email_confirm: true
        });

        if (authError) throw authError;
        authUserId = authUser.user.id;
    }

    // 3. Create or Update Profile
    if (existingProfile) {
        // Update existing profile (fix PENDING AUTH)
        const { error: updateError } = await supabaseClient
            .from('profiles')
            .update({ auth_user_id: authUserId })
            .eq('id', existingProfile.id);
        
        if (updateError) throw updateError;
    } else {
        // Insert new profile
        const { error: insertError } = await supabaseClient
            .from('profiles')
            .insert([{
                name,
                register_number: registerNumber,
                department,
                year,
                email: email, // Store personal email in profile
                auth_user_id: authUserId,
                role: 'student',
                must_change_password: true
            }]);
        
        if (insertError) throw insertError;
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Student created and linked to auth successfully.' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error: any) {
    console.error(error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
