import { redirect } from 'next/navigation'

async function submitAction() {
  'use server'
  redirect('/contact')
}

export default function AboutPage() {
  return (
    <div id="about-page">
      <h1>About Page Content</h1>
      <form action={submitAction}>
        <button id="submit-form" type="submit">
          Submit
        </button>
      </form>
    </div>
  )
}
