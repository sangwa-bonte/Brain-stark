import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "npm:@supabase/supabase-js@2.47.8";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface StreakReminderRequest {
  userId?: string;
  email?: string;
  displayName?: string;
  currentStreak?: number;
  batch?: boolean; // If true, send to all users who haven't completed a lesson today
}

const sendReminderEmail = async (userEmail: string, name: string, streakDays: number) => {
  return resend.emails.send({
    from: "Brain Stark <noreply@yourdomain.com>",
    to: [userEmail],
    subject: streakDays > 0 
      ? `🔥 Don't break your ${streakDays}-day streak!` 
      : "📚 Time to start your learning journey!",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <div style="background: linear-gradient(135deg, #F59E0B 0%, #EF4444 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 48px;">🔥</h1>
            <h2 style="color: #ffffff; margin: 10px 0 0 0; font-size: 24px;">Streak Reminder</h2>
          </div>
          <div style="padding: 40px 30px;">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">Hey ${name}!</h2>
            ${streakDays > 0 ? `
              <div style="background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%); border-radius: 12px; padding: 25px; margin: 20px 0; text-align: center;">
                <p style="color: #92400E; font-size: 18px; margin: 0 0 10px 0; font-weight: 600;">Your Current Streak</p>
                <p style="color: #B45309; font-size: 48px; margin: 0; font-weight: bold;">${streakDays} 🔥</p>
                <p style="color: #92400E; font-size: 14px; margin: 10px 0 0 0;">consecutive days of learning</p>
              </div>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                You're doing amazing! Don't let your hard work go to waste. Complete a quick lesson today to keep your streak alive!
              </p>
            ` : `
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                It's been a while since your last lesson. Start building your streak today - even 5 minutes of learning counts!
              </p>
            `}
            <div style="text-align: center; margin: 30px 0;">
              <a href="${Deno.env.get("SITE_URL") || "https://brainstark.com"}/courses" style="display: inline-block; background: linear-gradient(135deg, #F59E0B 0%, #EF4444 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Continue Learning
              </a>
            </div>
            <div style="background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
              <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 16px;">🏆 Streak Milestones</h3>
              <ul style="color: #4b5563; margin: 0; padding-left: 20px; line-height: 1.8; font-size: 14px;">
                <li><strong>7 days:</strong> Earn the "7-Day Streak" badge + 100 XP</li>
                <li><strong>30 days:</strong> Earn the "30-Day Streak" badge + 500 XP</li>
                <li><strong>Every day:</strong> Build consistent learning habits!</li>
              </ul>
            </div>
          </div>
          <div style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">© 2026 Brain Stark. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { userId, email, displayName, currentStreak, batch }: StreakReminderRequest = body;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Batch mode: find all users who haven't completed a lesson today
    if (batch) {
      console.log("Running batch streak reminder...");

      // Get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, display_name, streak");

      if (profilesError) throw profilesError;
      if (!profiles || profiles.length === 0) {
        return new Response(JSON.stringify({ message: "No users found" }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      // Get users who completed a lesson today
      const today = new Date().toISOString().split("T")[0];
      const { data: activeToday } = await supabase
        .from("user_progress")
        .select("user_id")
        .eq("completed", true)
        .gte("completed_at", `${today}T00:00:00Z`);

      const activeUserIds = new Set((activeToday || []).map(a => a.user_id));

      // Filter to inactive users
      const inactiveProfiles = profiles.filter(p => !activeUserIds.has(p.user_id));

      console.log(`Found ${inactiveProfiles.length} inactive users today`);

      let sent = 0;
      let errors = 0;

      for (const profile of inactiveProfiles) {
        try {
          // Get user email
          const { data: userData } = await supabase.auth.admin.getUserById(profile.user_id);
          const userEmail = userData?.user?.email;
          if (!userEmail) continue;

          const name = profile.display_name || userEmail.split("@")[0];
          await sendReminderEmail(userEmail, name, profile.streak || 0);
          sent++;
        } catch (err) {
          console.error(`Failed to send to ${profile.user_id}:`, err);
          errors++;
        }
      }

      return new Response(JSON.stringify({ sent, errors, total: inactiveProfiles.length }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Single user mode
    let userEmail = email;
    let userName = displayName;
    let streak = currentStreak;

    if (userId && !email) {
      const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
      if (userError) throw userError;
      userEmail = userData.user?.email;

      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, streak")
        .eq("user_id", userId)
        .single();

      if (profile) {
        userName = profile.display_name;
        streak = profile.streak;
      }
    }

    if (!userEmail) {
      throw new Error("Email is required");
    }

    const name = userName || userEmail.split("@")[0];
    const streakDays = streak || 0;

    const emailResponse = await sendReminderEmail(userEmail, name, streakDays);
    console.log("Streak reminder email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending streak reminder:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
