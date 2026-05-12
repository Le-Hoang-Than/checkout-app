import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lqwslnevfcuprkozysvh.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxxd3NsbmV2ZmN1cHJrb3p5c3ZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1ODAyMDcsImV4cCI6MjA5NDE1NjIwN30.SrgzTWEivC-UrvZqgIKfjTtI2QHnJgrXxkIk9WGuqao'

export const supabase = createClient(supabaseUrl, supabaseKey)