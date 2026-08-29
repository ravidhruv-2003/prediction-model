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

    const { id } = await req.json()

    if (!id) {
      throw new Error('Student profile ID is required')
    }

    // 1. Get the profile to find the auth_user_id
    const { data: profile, error: fetchError } = await supabaseClient
      .from('profiles')
      .select('auth_user_id')
      .eq('id', id)
      .single()

    if (fetchError) {
      throw new Error(`Profile not found: ${fetchError.message}`)
    }

    // 2. Delete the auth user if it exists
    if (profile.auth_user_id) {
      const { error: deleteAuthError } = await supabaseClient.auth.admin.deleteUser(
        profile.auth_user_id
      )
      
      if (deleteAuthError) {
        console.error("Failed to delete auth user, proceeding to delete profile anyway", deleteAuthError)
      }
    }

    // 3. Delete the profile (this will cascade to predictions, etc. based on foreign keys)
    const { error: deleteProfileError } = await supabaseClient
      .from('profiles')
      .delete()
      .eq('id', id)

    if (deleteProfileError) {
      throw deleteProfileError
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Student deleted successfully.' }),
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
