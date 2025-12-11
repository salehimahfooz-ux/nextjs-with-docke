import { redirect } from 'next/navigation'

async function submitAction() {
  'use server'
  redirect('/')
}

export default function ContactPage() {
  return (
    <div id="contact-page">
      <h1>Contact Page Content</h1>
      <form action={submitAction}>
        <button id="submit-form" type="submit">
          Submit
        </button>
      </form>
    </div>
  )
}
