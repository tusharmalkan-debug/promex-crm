import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  'https://sororgjxyhuqzyjbnhdi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNvcm9yZ2p4eWh1cXp5amJuaGRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5MzUwNDYsImV4cCI6MjA4OTUxMTA0Nn0.EnLfdgmzYwAYURFbg9km0XeDVmkLe-H1bO2XuXcw1bw'
)
export const AGENTS = [
  { name:'Bhagyesh Bagul',  email:'bhagyesh.bagul@promextechnologies.com',  color:'#6B9FD4' },
  { name:'Jagdish Rathod',  email:'jagdish.rathod@promextechnologies.com',  color:'#5FAD8A' },
  { name:'Tanvir Shrimali', email:'tanvir.shrimali@promextechnologies.com', color:'#C9A84C' },
  { name:'Om Rajpal',       email:'om.rajpal@promextechnologies.com',        color:'#9B7FC7' },
  { name:'Mayank Vaghela',  email:'mayank.vaghela@promextechnologies.com',  color:'#D4845A' },
  { name:'Shivam Pandey',   email:'shivam.pandey@promextechnologies.com',   color:'#C46E7A' },
]
export const ADMIN_EMAIL = 'tushar.malkan@promextechnologies.com'
