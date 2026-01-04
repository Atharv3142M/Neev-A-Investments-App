import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    
    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, investmentType } = await request.json()

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(text)
      .digest('hex')

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Create transaction record
    const { data: transaction, error: txError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        amount: amount,
        type: 'debit',
        status: 'success',
        gateway_ref_id: razorpay_payment_id,
        metadata: {
          order_id: razorpay_order_id,
          investment_type: investmentType || 'liquid',
        },
      })
      .select()
      .single()

    if (txError) {
      console.error('Transaction creation error:', txError)
      return NextResponse.json({ error: 'Failed to record transaction' }, { status: 500 })
    }

    // Update user wallet balance
    const { data: userData } = await supabase
      .from('users')
      .select('wallet_balance')
      .eq('id', user.id)
      .single()

    const newBalance = (userData?.wallet_balance || 0) + amount

    await supabase
      .from('users')
      .update({ wallet_balance: newBalance })
      .eq('id', user.id)

    // Create investment record
    const { data: investment, error: invError } = await supabase
      .from('investments')
      .insert({
        user_id: user.id,
        type: investmentType || 'liquid',
        amount: amount,
        current_value: amount, // Initial value equals investment
      })
      .select()
      .single()

    if (invError) {
      console.error('Investment creation error:', invError)
    }

    // Update transaction with investment_id
    if (investment) {
      await supabase
        .from('transactions')
        .update({ investment_id: investment.id })
        .eq('id', transaction.id)
    }

    return NextResponse.json({
      success: true,
      transactionId: transaction.id,
      investmentId: investment?.id,
    })
  } catch (error: any) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}

