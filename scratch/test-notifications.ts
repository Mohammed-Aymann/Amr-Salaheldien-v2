import { supabase } from '../src/lib/supabase'

async function testNotifications() {
  console.log("Testing notifications...")
  const { data, error } = await supabase
    .from('notifications')
    .insert([{
      user_id: 'some-uuid-here',
      title: 'Test',
      message: 'Test message',
      type: 'system',
      is_read: false
    }])
    .select()

  console.log("Result:", { data, error })
}

testNotifications()
