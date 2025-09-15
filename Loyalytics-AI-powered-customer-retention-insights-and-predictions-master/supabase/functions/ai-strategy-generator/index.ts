import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.53.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { customerId, customerData, userId } = await req.json();
    console.log('Generating AI strategy for customer:', customerId);

    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Generate personalized retention strategy using AI
    const strategy = await generatePersonalizedStrategy(customerData);
    
    // For demo mode, don't try to insert to database with invalid UUIDs
    if (customerId.includes('demo') || customerId.includes('C00')) {
      console.log('Demo mode detected, returning strategy without database insert');
      return new Response(JSON.stringify({ 
        strategy,
        campaignId: `demo-${Date.now()}`,
        success: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    // Store campaign in database for real customer data
    const campaign = {
      user_id: userId,
      customer_id: customerId,
      campaign_type: strategy.type,
      strategy: strategy.description,
      ai_generated_content: strategy.content,
      status: 'pending'
    };

    const { data, error } = await supabase
      .from('retention_campaigns')
      .insert(campaign)
      .select()
      .single();

    if (error) throw error;

    console.log('AI strategy generated and stored:', data.id);

    return new Response(JSON.stringify({ 
      strategy,
      campaignId: data.id,
      success: true
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in AI strategy generation:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function generatePersonalizedStrategy(customer: any) {
  const prompt = `
    Create a personalized customer retention strategy for this customer profile:
    
    Customer Profile:
    - Name: ${customer.name}
    - Total Spent: $${customer.total_spent}
    - Order Count: ${customer.order_count}
    - Days Since Last Purchase: ${customer.days_since_last_purchase}
    - Support Tickets: ${customer.support_tickets}
    - Product Returns: ${customer.product_returns}
    - Churn Risk: ${customer.risk_level || 'medium'}
    
    Generate a JSON response with:
    1. "type": Campaign type (email, discount, personal_call, loyalty_program)
    2. "description": Brief strategy description
    3. "content": Detailed personalized message/offer
    4. "timing": When to execute (immediate, 3_days, 1_week)
    5. "expected_impact": Predicted effectiveness (low, medium, high)
    
    Focus on the customer's specific behavior patterns and provide actionable, personalized recommendations.
  `;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert customer retention strategist. Generate personalized, data-driven retention strategies based on customer behavior patterns. Always respond with valid JSON.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 800
    }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${data.error?.message || 'Unknown error'}`);
  }

  try {
    const strategy = JSON.parse(data.choices[0].message.content);
    console.log('Generated strategy:', strategy);
    return strategy;
  } catch (parseError) {
    console.error('Failed to parse AI response:', parseError);
    // Fallback strategy
    return {
      type: 'email',
      description: 'Personalized re-engagement campaign',
      content: `Hi ${customer.name}, we miss you! Here's a special offer just for you.`,
      timing: 'immediate',
      expected_impact: 'medium'
    };
  }
}